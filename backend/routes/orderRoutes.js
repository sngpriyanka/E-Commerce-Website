const express = require('express');
const router = express.Router();
const {
  createOrder, getMyOrders, getOrderById,
  getAllOrders, updateOrderStatus, getAdminStats
} = require('../controllers/orderController');
const { protect, admin } = require('../middleware/auth');

router.get('/admin/stats', protect, admin, getAdminStats);
router.get('/admin/all', protect, admin, getAllOrders);
router.put('/:id/status', protect, admin, updateOrderStatus);
router.route('/')
  .post(protect, createOrder);
router.get('/my', protect, getMyOrders);
router.get('/:id', protect, getOrderById);

module.exports = router;