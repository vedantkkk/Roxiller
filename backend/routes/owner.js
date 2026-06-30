const express = require('express');
const router = express.Router();
const pool = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// Apply store owner guards to all endpoints in this file
router.use(authenticateToken);
router.use(requireRole(['owner']));

// GET /store-stats - Dashboard stats and users list who rated the store
router.get('/store-stats', async (req, res) => {
  const ownerId = req.user.id;
  const { sortBy, sortOrder } = req.query;

  try {
    // 1. Fetch store owned by this user
    const [stores] = await pool.query('SELECT id, name, email, address FROM stores WHERE owner_id = ?', [ownerId]);
    if (stores.length === 0) {
      return res.status(404).json({ message: 'Store not found for this owner.' });
    }

    const store = stores[0];
    const storeId = store.id;

    // 2. Fetch average rating and count of ratings
    const [avgRatingResult] = await pool.query(
      'SELECT ROUND(AVG(rating), 2) AS averageRating, COUNT(id) AS totalRatings FROM ratings WHERE store_id = ?',
      [storeId]
    );

    const averageRating = avgRatingResult[0].averageRating || 0;
    const totalRatings = avgRatingResult[0].totalRatings || 0;

    // 3. Fetch list of users who rated, with sorting
    const allowedSortFields = ['name', 'email', 'rating', 'created_at'];
    const allowedSortOrders = ['ASC', 'DESC'];

    const finalSortBy = allowedSortFields.includes(sortBy) ? sortBy : 'created_at';
    const finalSortOrder = allowedSortOrders.includes(sortOrder?.toUpperCase()) ? sortOrder.toUpperCase() : 'DESC';

    let orderBySql = '';
    if (finalSortBy === 'name') {
      orderBySql = `ORDER BY u.name ${finalSortOrder}`;
    } else if (finalSortBy === 'email') {
      orderBySql = `ORDER BY u.email ${finalSortOrder}`;
    } else if (finalSortBy === 'rating') {
      orderBySql = `ORDER BY r.rating ${finalSortOrder}`;
    } else {
      orderBySql = `ORDER BY r.created_at ${finalSortOrder}`;
    }

    const ratingsSql = `
      SELECT 
        r.id AS rating_id,
        r.rating,
        r.created_at AS rated_at,
        u.name AS user_name,
        u.email AS user_email,
        u.address AS user_address
      FROM ratings r
      INNER JOIN users u ON r.user_id = u.id
      WHERE r.store_id = ?
      ${orderBySql}
    `;

    const [ratings] = await pool.query(ratingsSql, [storeId]);

    return res.json({
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address
      },
      stats: {
        averageRating,
        totalRatings
      },
      ratings
    });
  } catch (error) {
    console.error('Owner dashboard stats error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

module.exports = router;
