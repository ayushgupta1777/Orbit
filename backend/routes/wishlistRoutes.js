const express = require('express');
const { check } = require('express-validator');
const validate = require('../middleware/validationMiddleware');
const { protect } = require('../middleware/authMiddleware');
const {
    getWishlist,
    addToWishlist,
    removeFromWishlist
} = require('../controllers/wishlistController');

const router = express.Router();

router.use(protect); // All wishlist routes require authentication

router
    .route('/')
    .get(getWishlist)
    .post(
        [
            check('productId', 'Product ID is required').not().isEmpty()
        ],
        validate,
        addToWishlist
    );

router
    .route('/:productId')
    .delete(removeFromWishlist);

module.exports = router;
