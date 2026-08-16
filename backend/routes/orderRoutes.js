const express = require('express');
const {
    createOrder,
    getMyOrders,
    getOrderById,
    getAllOrders,
    updateOrderStatus,
    validateCoupon,
    getRazorpayKey,
    createRazorpayOrder,
    verifyRazorpayPayment
} = require('../controllers/orderController');

const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Razorpay endpoints
router.get('/razorpay/key', getRazorpayKey);
router.post('/razorpay/create-order', protect, createRazorpayOrder);
router.post('/razorpay/verify', protect, verifyRazorpayPayment);

// Public / Protected Validation
router.post('/validate-coupon', protect, validateCoupon);

// Customer endpoints
router.route('/')
    .post(protect, createOrder)
    .get(protect, authorize('admin'), getAllOrders);

router.get('/myorders', protect, getMyOrders);
router.get('/:id', protect, getOrderById);

// Admin-only endpoints
router.put('/:id/status', protect, authorize('admin'), updateOrderStatus);

module.exports = router;
