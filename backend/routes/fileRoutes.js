const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');
const {
    uploadSingleFile,
    uploadMultipleFiles,
    getFiles,
    getFile,
    previewFile,
    previewByPath,
    downloadFile,
    deleteFile
} = require('../controllers/fileController');

const router = express.Router();

// Upload routes
router.post('/upload-single', protect, (req, res, next) => {
    upload.single('file')(req, res, (err) => {
        if (err) {
            return res.status(400).json({ success: false, error: err.message });
        }
        next();
    });
}, uploadSingleFile);

router.post('/upload-multiple', protect, (req, res, next) => {
    upload.array('files', 10)(req, res, (err) => {
        if (err) {
            return res.status(400).json({ success: false, error: err.message });
        }
        next();
    });
}, uploadMultipleFiles);

// Files listing & single file meta
router.get('/', protect, getFiles);
router.get('/:id', protect, getFile);

// Preview & Download
router.get('/preview-path', previewByPath);
router.get('/:id/preview', previewFile);
router.get('/:id/download', downloadFile);

// Delete file
router.delete('/:id', protect, deleteFile);

module.exports = router;
