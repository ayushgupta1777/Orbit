const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true,
        },
        filename: {
            type: String,
            required: true,
        },
        originalName: {
            type: String,
            required: true,
        },
        mimeType: {
            type: String,
            required: true,
        },
        size: {
            type: Number,
            required: true,
        },
        path: {
            type: String,
            required: true,
        },
        folder: {
            type: String,
            default: 'general',
        },
        category: {
            type: String,
            enum: ['image', 'document', 'spreadsheet', 'other'],
            default: 'other',
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('File', fileSchema);
