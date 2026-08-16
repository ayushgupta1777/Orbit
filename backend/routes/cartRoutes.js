const express = require('express');
const { check } = require('express-validator');
const validate = require('../middleware/validationMiddleware');
const { protect } = require('../middleware/authMiddleware');
const {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart
} = require('../controllers/cartController');

const router = express.Router();

router.use(protect); // All cart routes require authentication

router
    .route('/')
    .get(getCart)
    .post(
        [
            check('productId', 'Product ID is required').not().isEmpty(),
            check('quantity', 'Quantity is required and must be a number').isNumeric()
        ],
        validate,
        addToCart
    )
    .delete(clearCart);

router
    .route('/:productId')
    .put(
        [
            check('quantity', 'Quantity is required and must be a number').isNumeric()
        ],
        validate,
        updateCartItem
    )
    .delete(removeFromCart);

module.exports = router;
