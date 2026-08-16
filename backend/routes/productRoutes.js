const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');
const {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    bulkImportProducts,
    getSampleTemplate
} = require('../controllers/productController');

const router = express.Router();

// Bulk import & Sample template routes
router.get('/sample-template', getSampleTemplate);

router.post('/bulk-import', protect, (req, res, next) => {
    upload.single('file')(req, res, (err) => {
        if (err) {
            return res.status(400).json({ success: false, error: err.message });
        }
        next();
    });
}, bulkImportProducts);

// Standard CRUD routes
router
    .route('/')
    .get(getProducts)
    .post(protect, (req, res, next) => {
        upload.single('image')(req, res, (err) => {
            if (err) {
                return res.status(400).json({ success: false, error: err.message });
            }
            next();
        });
    }, createProduct);

router
    .route('/:id')
    .get(getProduct)
    .put(protect, (req, res, next) => {
        upload.single('image')(req, res, (err) => {
            if (err) {
                return res.status(400).json({ success: false, error: err.message });
            }
            next();
        });
    }, updateProduct)
    .delete(protect, deleteProduct);

module.exports = router;
