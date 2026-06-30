const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Apply normal user guards to all endpoints in this file
router.use(authenticateToken);
router.use(requireRole(['normal']));

// GET /stores - List stores for normal user (with user's rating, average rating, search and sort)
router.get('/stores', async (req, res) => {
  const { name, address, sortBy, sortOrder } = req.query;
  const userId = req.user.id;

  let whereClauses = [];
  let queryParams = [userId]; // For the user_rating subquery

  // Search filters
  if (name) {
    whereClauses.push('s.name LIKE ?');
    queryParams.push(`%${name}%`);
  }
  if (address) {
    whereClauses.push('s.address LIKE ?');
    queryParams.push(`%${address}%`);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  // Handle sorting
  const allowedSortFields = ['name', 'address', 'average_rating', 'user_rating'];
  const allowedSortOrders = ['ASC', 'DESC'];

  const finalSortBy = allowedSortFields.includes(sortBy) ? sortBy : 's.name';
  const finalSortOrder = allowedSortOrders.includes(sortOrder?.toUpperCase()) ? sortOrder.toUpperCase() : 'ASC';

  let orderBySql = '';
  if (finalSortBy === 'average_rating') {
    orderBySql = `ORDER BY average_rating ${finalSortOrder}`;
  } else if (finalSortBy === 'user_rating') {
    orderBySql = `ORDER BY user_rating ${finalSortOrder}`;
  } else if (['name', 'address'].includes(finalSortBy)) {
    orderBySql = `ORDER BY s.${finalSortBy} ${finalSortOrder}`;
  } else {
    orderBySql = `ORDER BY s.name ASC`;
  }

  const sql = `
    SELECT 
      s.id, 
      s.name, 
      s.email, 
      s.address,
      ROUND(AVG(r.rating), 2) AS average_rating,
      (SELECT rating FROM ratings WHERE user_id = ? AND store_id = s.id) AS user_rating
    FROM stores s
    LEFT JOIN ratings r ON s.id = r.store_id
    ${whereSql}
    GROUP BY s.id
    ${orderBySql}
  `;

  try {
    const [rows] = await pool.query(sql, queryParams);
    return res.json(rows);
  } catch (error) {
    console.error('User list stores query error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// POST /ratings - Submit a new rating
router.post('/ratings', async (req, res) => {
  const { storeId, rating } = req.body;
  const userId = req.user.id;

  if (!storeId || !rating) {
    return res.status(400).json({ message: 'Store ID and rating are required.' });
  }

  const numericRating = parseInt(rating, 10);
  if (isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ message: 'Rating must be an integer between 1 and 5.' });
  }

  try {
    // Check if store exists
    const [stores] = await pool.query('SELECT id FROM stores WHERE id = ?', [storeId]);
    if (stores.length === 0) {
      return res.status(404).json({ message: 'Store not found.' });
    }

    // Check if rating already exists
    const [existing] = await pool.query(
      'SELECT id FROM ratings WHERE user_id = ? AND store_id = ?',
      [userId, storeId]
    );

    if (existing.length > 0) {
      return res.status(400).json({ message: 'You have already rated this store. Please modify your rating instead.' });
    }

    // Insert new rating
    await pool.query(
      'INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?)',
      [userId, storeId, numericRating]
    );

    return res.status(201).json({ message: 'Rating submitted successfully.' });
  } catch (error) {
    console.error('Rating submission error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// PUT /ratings - Modify an existing rating
router.put('/ratings', async (req, res) => {
  const { storeId, rating } = req.body;
  const userId = req.user.id;

  if (!storeId || !rating) {
    return res.status(400).json({ message: 'Store ID and rating are required.' });
  }

  const numericRating = parseInt(rating, 10);
  if (isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ message: 'Rating must be an integer between 1 and 5.' });
  }

  try {
    // Check if rating exists
    const [existing] = await pool.query(
      'SELECT id FROM ratings WHERE user_id = ? AND store_id = ?',
      [userId, storeId]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Rating not found. Please submit a rating first.' });
    }

    // Update rating
    await pool.query(
      'UPDATE ratings SET rating = ? WHERE user_id = ? AND store_id = ?',
      [numericRating, userId, storeId]
    );

    return res.json({ message: 'Rating updated successfully.' });
  } catch (error) {
    console.error('Rating modification error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

module.exports = router;
