const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Determine category from MIME or extension
const getCategory = (mimeType, originalName) => {
    const ext = path.extname(originalName).toLowerCase();
    if (mimeType.startsWith('image/')) return 'image';
    if (
        ext === '.xlsx' ||
        ext === '.xls' ||
        ext === '.csv' ||
        mimeType.includes('spreadsheet') ||
        mimeType.includes('excel') ||
        mimeType.includes('csv')
    ) {
        return 'spreadsheet';
    }
    if (
        ext === '.pdf' ||
        ext === '.doc' ||
        ext === '.docx' ||
        ext === '.txt' ||
        mimeType === 'application/pdf' ||
        mimeType.includes('word') ||
        mimeType.includes('text')
    ) {
        return 'document';
    }
    return 'other';
};

// Allowed file extensions and mimes
const ALLOWED_EXTENSIONS = [
    '.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg',
    '.pdf', '.doc', '.docx', '.txt',
    '.xlsx', '.xls', '.csv'
];

// Configure Storage Engine with dynamic user-specific folders
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const userId = req.user ? req.user.id.toString() : 'public';
        const folder = req.query.folder || req.body.folder || 'general';
        const targetDir = path.join(__dirname, '..', 'uploads', userId, folder);

        // Ensure directory exists
        fs.mkdirSync(targetDir, { recursive: true });
        cb(null, targetDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        const cleanName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
        cb(null, `${uniqueSuffix}-${cleanName}`);
    }
});

// File Filter for restrictions
const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (ALLOWED_EXTENSIONS.includes(ext)) {
        cb(null, true);
    } else {
        cb(new Error(`File type '${ext}' is not supported. Allowed formats: Images (PNG/JPG/WEBP), Docs (PDF/DOCX/TXT), Spreadsheets (XLSX/CSV).`), false);
    }
};

// Multer Upload Instance with 10MB limit
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit per file
    },
    fileFilter: fileFilter,
});

module.exports = {
    upload,
    getCategory
};
