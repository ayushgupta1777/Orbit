const path = require('path');
const fs = require('fs');
const File = require('../models/File');
const { getCategory } = require('../middleware/uploadMiddleware');

// @desc    Upload single file
// @route   POST /api/files/upload-single
// @access  Private
const uploadSingleFile = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, error: 'Please upload a file' });
        }

        const folder = req.query.folder || req.body.folder || 'general';
        const relativePath = `uploads/${req.user.id}/${folder}/${req.file.filename}`;
        const category = getCategory(req.file.mimetype, req.file.originalname);

        const newFile = await File.create({
            user: req.user.id,
            filename: req.file.filename,
            originalName: req.file.originalname,
            mimeType: req.file.mimetype,
            size: req.file.size,
            path: relativePath,
            folder: folder,
            category: category,
        });

        res.status(201).json({
            success: true,
            data: {
                ...newFile.toObject(),
                previewUrl: `/api/files/${newFile._id}/preview`,
                downloadUrl: `/api/files/${newFile._id}/download`
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Upload multiple files
// @route   POST /api/files/upload-multiple
// @access  Private
const uploadMultipleFiles = async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ success: false, error: 'Please upload at least one file' });
        }

        const folder = req.query.folder || req.body.folder || 'general';
        const fileDocs = [];

        for (const file of req.files) {
            const relativePath = `uploads/${req.user.id}/${folder}/${file.filename}`;
            const category = getCategory(file.mimetype, file.originalname);

            fileDocs.push({
                user: req.user.id,
                filename: file.filename,
                originalName: file.originalname,
                mimeType: file.mimetype,
                size: file.size,
                path: relativePath,
                folder: folder,
                category: category,
            });
        }

        const createdFiles = await File.insertMany(fileDocs);

        const formatted = createdFiles.map(file => ({
            ...file.toObject(),
            previewUrl: `/api/files/${file._id}/preview`,
            downloadUrl: `/api/files/${file._id}/download`
        }));

        res.status(201).json({
            success: true,
            count: formatted.length,
            data: formatted
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get all user files with filters & pagination
// @route   GET /api/files
// @access  Private
const getFiles = async (req, res) => {
    try {
        const { category, folder, search, page, limit } = req.query;

        let query = { user: req.user.id };

        if (category && category !== 'all') {
            query.category = category;
        }

        if (folder && folder !== 'all') {
            query.folder = folder;
        }

        if (search) {
            query.originalName = { $regex: search, $options: 'i' };
        }

        const pageNum = parseInt(page, 10) || 1;
        const limitNum = parseInt(limit, 10) || 20;
        const startIndex = (pageNum - 1) * limitNum;

        const total = await File.countDocuments(query);
        const files = await File.find(query)
            .sort({ createdAt: -1 })
            .skip(startIndex)
            .limit(limitNum);

        // Calculate overall stats for this user
        const allUserFiles = await File.find({ user: req.user.id });
        const totalStorageBytes = allUserFiles.reduce((acc, f) => acc + (f.size || 0), 0);
        const totalFilesCount = allUserFiles.length;

        const formattedFiles = files.map(file => ({
            ...file.toObject(),
            previewUrl: `/api/files/${file._id}/preview`,
            downloadUrl: `/api/files/${file._id}/download`
        }));

        res.status(200).json({
            success: true,
            count: formattedFiles.length,
            total,
            pagination: {
                page: pageNum,
                limit: limitNum,
                totalPages: Math.ceil(total / limitNum) || 1
            },
            stats: {
                totalFiles: totalFilesCount,
                totalStorageBytes,
                totalStorageMB: (totalStorageBytes / (1024 * 1024)).toFixed(2)
            },
            data: formattedFiles
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get single file metadata
// @route   GET /api/files/:id
// @access  Private
const getFile = async (req, res) => {
    try {
        const file = await File.findById(req.params.id);

        if (!file) {
            return res.status(404).json({ success: false, error: 'File not found' });
        }

        if (file.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, error: 'Not authorized to access this file' });
        }

        res.status(200).json({
            success: true,
            data: {
                ...file.toObject(),
                previewUrl: `/api/files/${file._id}/preview`,
                downloadUrl: `/api/files/${file._id}/download`
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Preview file inline (e.g. image, PDF, text)
// @route   GET /api/files/:id/preview
// @access  Public or Private (token in header or query param)
const previewFile = async (req, res) => {
    try {
        const file = await File.findById(req.params.id);

        if (!file) {
            return res.status(404).json({ success: false, error: 'File not found' });
        }

        const absolutePath = path.join(__dirname, '..', file.path);

        if (!fs.existsSync(absolutePath)) {
            return res.status(404).json({ success: false, error: 'Physical file not found on server disk' });
        }

        res.setHeader('Content-Type', file.mimeType || 'application/octet-stream');
        res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(file.originalName)}"`);

        const stream = fs.createReadStream(absolutePath);
        stream.pipe(res);
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Download file attachment
// @route   GET /api/files/:id/download
// @access  Public or Private
const downloadFile = async (req, res) => {
    try {
        const file = await File.findById(req.params.id);

        if (!file) {
            return res.status(404).json({ success: false, error: 'File not found' });
        }

        const absolutePath = path.join(__dirname, '..', file.path);

        if (!fs.existsSync(absolutePath)) {
            return res.status(404).json({ success: false, error: 'Physical file not found on server disk' });
        }

        res.download(absolutePath, file.originalName);
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Delete file
// @route   DELETE /api/files/:id
// @access  Private
const deleteFile = async (req, res) => {
    try {
        const file = await File.findById(req.params.id);

        if (!file) {
            return res.status(404).json({ success: false, error: 'File not found' });
        }

        if (file.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, error: 'Not authorized to delete this file' });
        }

        const absolutePath = path.join(__dirname, '..', file.path);
        if (fs.existsSync(absolutePath)) {
            fs.unlinkSync(absolutePath);
        }

        await file.deleteOne();

        res.status(200).json({ success: true, message: 'File deleted successfully', data: {} });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Preview file by relative path
// @route   GET /api/files/preview-path
// @access  Public
const previewByPath = async (req, res) => {
    try {
        const relativePath = req.query.path;
        if (!relativePath) {
            return res.status(400).json({ success: false, error: 'Path query parameter is required' });
        }

        // Prevent directory traversal
        const safePath = path.normalize(relativePath).replace(/^(\.\.[\/\\])+/, '');
        const absolutePath = path.join(__dirname, '..', safePath);

        if (!fs.existsSync(absolutePath)) {
            return res.status(404).json({ success: false, error: 'File not found' });
        }

        const ext = path.extname(absolutePath).toLowerCase();
        let mimeType = 'application/octet-stream';
        if (['.jpg', '.jpeg'].includes(ext)) mimeType = 'image/jpeg';
        else if (ext === '.png') mimeType = 'image/png';
        else if (ext === '.webp') mimeType = 'image/webp';
        else if (ext === '.gif') mimeType = 'image/gif';
        else if (ext === '.svg') mimeType = 'image/svg+xml';
        else if (ext === '.pdf') mimeType = 'application/pdf';

        res.setHeader('Content-Type', mimeType);
        const stream = fs.createReadStream(absolutePath);
        stream.pipe(res);
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

module.exports = {
    uploadSingleFile,
    uploadMultipleFiles,
    getFiles,
    getFile,
    previewFile,
    previewByPath,
    downloadFile,
    deleteFile
};
