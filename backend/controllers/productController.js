const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const Product = require('../models/Product');
const File = require('../models/File');
const { getCategory } = require('../middleware/uploadMiddleware');

// @desc    Get all products (supports Page/Offset and Cursor based pagination + filtering)
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
    try {
        const { page, limit, cursor, category, search, minPrice, maxPrice, sort } = req.query;
        
        let query = {};
        
        // Search filter
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { category: { $regex: search, $options: 'i' } },
            ];
        }

        // Category filter
        if (category && category !== 'all') {
            query.category = category;
        }

        // Price range filter
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        const limitNum = parseInt(limit, 10) || 12;

        // Sorting options
        let sortOption = { createdAt: -1 };
        if (sort === 'price_asc') sortOption = { price: 1 };
        else if (sort === 'price_desc') sortOption = { price: -1 };
        else if (sort === 'oldest') sortOption = { createdAt: 1 };
        else if (sort === 'title') sortOption = { title: 1 };

        // Cursor-based pagination
        if (cursor) {
            query._id = { $gt: cursor };
            const products = await Product.find(query)
                .limit(limitNum)
                .sort({ _id: 1 });
            
            const nextCursor = products.length > 0 ? products[products.length - 1]._id : null;
            
            return res.status(200).json({
                success: true,
                count: products.length,
                pagination: {
                    type: 'cursor',
                    nextCursor,
                    hasMore: products.length === limitNum
                },
                data: products
            });
        }
        
        // Offset / Page-based pagination
        const pageNum = parseInt(page, 10) || 1;
        const startIndex = (pageNum - 1) * limitNum;
        const total = await Product.countDocuments(query);
        
        const products = await Product.find(query)
            .sort(sortOption)
            .skip(startIndex)
            .limit(limitNum);
        
        res.status(200).json({
            success: true,
            count: products.length,
            total,
            pagination: {
                type: 'offset',
                page: pageNum,
                limit: limitNum,
                totalPages: Math.ceil(total / limitNum) || 1
            },
            data: products
        });
        
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
const getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ success: false, error: 'Product not found' });
        }

        res.status(200).json({ success: true, data: product });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Create new product
// @route   POST /api/products
// @access  Private
const createProduct = async (req, res) => {
    try {
        const productData = { ...req.body };
        productData.user = req.user.id;

        // If file uploaded via form
        if (req.file) {
            const folder = 'products';
            const relativePath = `uploads/${req.user.id}/${folder}/${req.file.filename}`;
            productData.image = `/api/files/preview-path?path=${encodeURIComponent(relativePath)}`;
            
            // Also log into File model
            await File.create({
                user: req.user.id,
                filename: req.file.filename,
                originalName: req.file.originalname,
                mimeType: req.file.mimetype,
                size: req.file.size,
                path: relativePath,
                folder: folder,
                category: 'image',
            });
        }

        // Parse price and stock as numbers if strings
        if (productData.price) productData.price = parseFloat(productData.price);
        if (productData.stock) productData.stock = parseInt(productData.stock, 10);

        const product = await Product.create(productData);

        res.status(201).json({
            success: true,
            data: product
        });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private
const updateProduct = async (req, res) => {
    try {
        let product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ success: false, error: 'Product not found' });
        }

        // Make sure user is product owner or admin
        if (product.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ success: false, error: 'Not authorized to update this product' });
        }

        const updateData = { ...req.body };

        // If new image uploaded
        if (req.file) {
            const folder = 'products';
            const relativePath = `uploads/${req.user.id}/${folder}/${req.file.filename}`;
            updateData.image = `/api/files/preview-path?path=${encodeURIComponent(relativePath)}`;
            
            await File.create({
                user: req.user.id,
                filename: req.file.filename,
                originalName: req.file.originalname,
                mimeType: req.file.mimetype,
                size: req.file.size,
                path: relativePath,
                folder: folder,
                category: 'image',
            });
        }

        if (updateData.price) updateData.price = parseFloat(updateData.price);
        if (updateData.stock) updateData.stock = parseInt(updateData.stock, 10);

        product = await Product.findByIdAndUpdate(req.params.id, updateData, {
            new: true,
            runValidators: true
        });

        res.status(200).json({ success: true, data: product });
    } catch (error) {
        res.status(400).json({ success: false, error: error.message });
    }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private
const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ success: false, error: 'Product not found' });
        }

        // Make sure user is product owner or admin
        if (product.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ success: false, error: 'Not authorized to delete this product' });
        }

        await product.deleteOne();

        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Bulk import products via Excel (.xlsx, .xls) or CSV
// @route   POST /api/products/bulk-import
// @access  Private (Admin / Authenticated)
const bulkImportProducts = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, error: 'Please upload an Excel or CSV file' });
        }

        const filePath = req.file.path;
        const workbook = xlsx.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const rawRows = xlsx.utils.sheet_to_json(sheet);

        if (!rawRows || rawRows.length === 0) {
            return res.status(400).json({ success: false, error: 'The uploaded spreadsheet contains no data rows.' });
        }

        const validProducts = [];
        const errors = [];

        rawRows.forEach((row, index) => {
            const rowNumber = index + 2; // considering 1-based header row
            const title = row.title || row.Title || row.Name || row.name;
            const description = row.description || row.Description || 'No description provided';
            const price = parseFloat(row.price || row.Price || 0);
            const stock = parseInt(row.stock || row.Stock || 0, 10);
            const category = row.category || row.Category || 'General';
            const image = row.image || row.Image || row.imageUrl || row.image_url || '';

            if (!title) {
                errors.push({ row: rowNumber, error: 'Missing title/name' });
                return;
            }

            if (isNaN(price) || price < 0) {
                errors.push({ row: rowNumber, title, error: 'Invalid price value' });
                return;
            }

            validProducts.push({
                title: String(title).trim(),
                description: String(description).trim(),
                price: price,
                stock: isNaN(stock) ? 0 : stock,
                category: String(category).trim(),
                image: String(image).trim(),
                user: req.user.id
            });
        });

        let insertedDocs = [];
        if (validProducts.length > 0) {
            insertedDocs = await Product.insertMany(validProducts);
        }

        // Also track this spreadsheet import file in File model
        const relativePath = `uploads/${req.user.id}/spreadsheets/${req.file.filename}`;
        await File.create({
            user: req.user.id,
            filename: req.file.filename,
            originalName: req.file.originalname,
            mimeType: req.file.mimetype,
            size: req.file.size,
            path: relativePath,
            folder: 'spreadsheets',
            category: 'spreadsheet',
        }).catch(() => {});

        res.status(201).json({
            success: true,
            totalRows: rawRows.length,
            importedCount: insertedDocs.length,
            errorsCount: errors.length,
            errors: errors,
            data: insertedDocs
        });
    } catch (error) {
        res.status(500).json({ success: false, error: `Failed to parse file: ${error.message}` });
    }
};

// @desc    Download sample product import spreadsheet template
// @route   GET /api/products/sample-template
// @access  Public
const getSampleTemplate = async (req, res) => {
    try {
        const wb = xlsx.utils.book_new();
        const sampleData = [
            {
                title: 'Quantum Pro Wireless Headphones',
                description: 'Studio sound with active noise cancellation and 40h battery life.',
                price: 249.99,
                stock: 50,
                category: 'Electronics',
                image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600'
            },
            {
                title: 'Ergonomic Mechanical Keyboard 75%',
                description: 'Hot-swappable tactile switches with per-key RGB backlighting.',
                price: 139.50,
                stock: 35,
                category: 'Computers',
                image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600'
            },
            {
                title: 'Ultra-wide Curved Gaming Monitor 34"',
                description: '165Hz refresh rate, 1ms response time, HDR400 immersive display.',
                price: 499.00,
                stock: 15,
                category: 'Computers',
                image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600'
            },
            {
                title: 'Smart Fitness Tracker Band',
                description: 'AMOLED display, 24/7 heart rate, SpO2 sensor and 14-day battery.',
                price: 59.99,
                stock: 100,
                category: 'Fitness',
                image: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600'
            },
            {
                title: 'Stainless Steel Insulated Tumbler',
                description: 'Triple vacuum insulation keeps cold 24h, hot 12h, leak-proof lid.',
                price: 28.50,
                stock: 120,
                category: 'Accessories',
                image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600'
            }
        ];

        const ws = xlsx.utils.json_to_sheet(sampleData);
        xlsx.utils.book_append_sheet(wb, ws, 'Products');

        const buffer = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });

        res.setHeader('Content-Disposition', 'attachment; filename="orbit_products_import_template.xlsx"');
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

module.exports = {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    bulkImportProducts,
    getSampleTemplate
};
