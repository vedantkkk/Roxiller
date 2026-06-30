const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const pool = require('../db');
const { validateFields } = require('../utils/validation');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Apply admin guards to all endpoints in this file
router.use(authenticateToken);
router.use(requireRole(['admin']));

// GET /stats - Dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const [userCount] = await pool.query('SELECT COUNT(*) AS totalUsers FROM users');
    const [storeCount] = await pool.query('SELECT COUNT(*) AS totalStores FROM stores');
    const [ratingCount] = await pool.query('SELECT COUNT(*) AS totalRatings FROM ratings');

    return res.json({
      totalUsers: userCount[0].totalUsers,
      totalStores: storeCount[0].totalStores,
      totalRatings: ratingCount[0].totalRatings
    });
  } catch (error) {
    console.error('Stats fetch error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// POST /users - Add user (Normal or Admin)
router.post('/users', async (req, res) => {
  const { name, email, password, address, role } = req.body;

  // Validate role
  if (!role || !['normal', 'admin'].includes(role)) {
    return res.status(400).json({ errors: { role: 'Role must be either "normal" or "admin".' } });
  }

  // Validate fields
  const validation = validateFields({ name, email, password, address });
  if (!validation.isValid) {
    return res.status(400).json({ errors: validation.errors });
  }

  try {
    // Check if email already exists
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(400).json({ errors: { email: 'Email is already in use.' } });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert user
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, address, role]
    );

    return res.status(201).json({
      message: 'User created successfully.',
      user: { id: result.insertId, name, email, address, role }
    });
  } catch (error) {
    console.error('Admin user addition error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// POST /stores - Add Store (Creates Store and Store Owner User)
router.post('/stores', async (req, res) => {
  const { storeName, storeEmail, storeAddress, ownerName, ownerPassword } = req.body;

  // Validate fields
  const validation = validateFields({
    name: ownerName,
    email: storeEmail,
    password: ownerPassword,
    address: storeAddress
  });

  const errors = validation.errors || {};

  // Custom validation for storeName (min 20, max 60)
  if (!storeName || storeName.trim().length < 20 || storeName.trim().length > 60) {
    errors.storeName = 'Store Name must be between 20 and 60 characters.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Check if email is in use (owner uses storeEmail to login)
    const [existingUser] = await connection.query('SELECT id FROM users WHERE email = ?', [storeEmail]);
    if (existingUser.length > 0) {
      await connection.rollback();
      return res.status(400).json({ errors: { storeEmail: 'Email is already in use by another user.' } });
    }

    const [existingStore] = await connection.query('SELECT id FROM stores WHERE email = ?', [storeEmail]);
    if (existingStore.length > 0) {
      await connection.rollback();
      return res.status(400).json({ errors: { storeEmail: 'Email is already registered for another store.' } });
    }

    // Hash password for store owner
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(ownerPassword, salt);

    // 1. Create owner user
    const [userResult] = await connection.query(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, "owner")',
      [ownerName, storeEmail, hashedPassword, storeAddress]
    );
    const ownerId = userResult.insertId;

    // 2. Create store
    const [storeResult] = await connection.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
      [storeName, storeEmail, storeAddress, ownerId]
    );

    await connection.commit();

    return res.status(201).json({
      message: 'Store and Store Owner created successfully.',
      store: {
        id: storeResult.insertId,
        name: storeName,
        email: storeEmail,
        address: storeAddress,
        ownerId: ownerId,
        ownerName: ownerName
      }
    });
  } catch (error) {
    await connection.rollback();
    console.error('Store addition transaction error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  } finally {
    connection.release();
  }
});

// GET /users - List normal/admin/owner users (with sorting and filtering)
router.get('/users', async (req, res) => {
  const { name, email, address, role, sortBy, sortOrder } = req.query;

  // Build filters
  let whereClauses = [];
  let queryParams = [];

  if (name) {
    whereClauses.push('u.name LIKE ?');
    queryParams.push(`%${name}%`);
  }
  if (email) {
    whereClauses.push('u.email LIKE ?');
    queryParams.push(`%${email}%`);
  }
  if (address) {
    whereClauses.push('u.address LIKE ?');
    queryParams.push(`%${address}%`);
  }
  if (role) {
    whereClauses.push('u.role = ?');
    queryParams.push(role);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  // Handle sorting
  const allowedSortFields = ['name', 'email', 'address', 'role', 'average_rating'];
  const allowedSortOrders = ['ASC', 'DESC'];

  const finalSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'u.created_at';
  const finalSortOrder = allowedSortOrders.includes(sortOrder?.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

  // Map sort fields if they map to aggregates or qualified names
  let orderBySql = '';
  if (finalSortBy === 'average_rating') {
    orderBySql = `ORDER BY average_rating ${finalSortOrder}`;
  } else if (['name', 'email', 'address', 'role'].includes(finalSortBy)) {
    orderBySql = `ORDER BY u.${finalSortBy} ${finalSortOrder}`;
  } else {
    orderBySql = `ORDER BY ${finalSortBy} ${finalSortOrder}`;
  }

  const sql = `
    SELECT 
      u.id, 
      u.name, 
      u.email, 
      u.address, 
      u.role, 
      u.created_at,
      s.name AS store_name,
      ROUND(AVG(r.rating), 2) AS average_rating
    FROM users u
    LEFT JOIN stores s ON u.id = s.owner_id
    LEFT JOIN ratings r ON s.id = r.store_id
    ${whereSql}
    GROUP BY u.id, s.name
    ${orderBySql}
  `;

  try {
    const [rows] = await pool.query(sql, queryParams);
    return res.json(rows);
  } catch (error) {
    console.error('List users query error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// GET /stores - List stores (with sorting and filtering)
router.get('/stores', async (req, res) => {
  const { name, email, address, sortBy, sortOrder } = req.query;

  // Build filters
  let whereClauses = [];
  let queryParams = [];

  if (name) {
    whereClauses.push('s.name LIKE ?');
    queryParams.push(`%${name}%`);
  }
  if (email) {
    whereClauses.push('s.email LIKE ?');
    queryParams.push(`%${email}%`);
  }
  if (address) {
    whereClauses.push('s.address LIKE ?');
    queryParams.push(`%${address}%`);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  // Handle sorting
  const allowedSortFields = ['name', 'email', 'address', 'average_rating'];
  const allowedSortOrders = ['ASC', 'DESC'];

  const finalSortBy = allowedSortFields.includes(sortBy) ? sortBy : 's.created_at';
  const finalSortOrder = allowedSortOrders.includes(sortOrder?.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

  let orderBySql = '';
  if (finalSortBy === 'average_rating') {
    orderBySql = `ORDER BY average_rating ${finalSortOrder}`;
  } else if (['name', 'email', 'address'].includes(finalSortBy)) {
    orderBySql = `ORDER BY s.${finalSortBy} ${finalSortOrder}`;
  } else {
    orderBySql = `ORDER BY ${finalSortBy} ${finalSortOrder}`;
  }

  const sql = `
    SELECT 
      s.id, 
      s.name, 
      s.email, 
      s.address, 
      s.owner_id,
      u.name AS owner_name,
      ROUND(AVG(r.rating), 2) AS average_rating
    FROM stores s
    LEFT JOIN users u ON s.owner_id = u.id
    LEFT JOIN ratings r ON s.id = r.store_id
    ${whereSql}
    GROUP BY s.id, u.name
    ${orderBySql}
  `;

  try {
    const [rows] = await pool.query(sql, queryParams);
    return res.json(rows);
  } catch (error) {
    console.error('List stores query error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

module.exports = router;
