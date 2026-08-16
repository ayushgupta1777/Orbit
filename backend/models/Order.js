const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.ObjectId,
        ref: 'Product',
        required: true
    },
    title: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        default: 1
    },
    image: {
        type: String
    }
}, { _id: false });

const trackingStepSchema = new mongoose.Schema({
    status: {
        type: String,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    },
    note: {
        type: String
    }
}, { _id: false });

const orderSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.ObjectId,
            ref: 'User',
            required: true
        },
        orderNumber: {
            type: String,
            required: true,
            unique: true
        },
        items: [orderItemSchema],
        shippingAddress: {
            fullName: { type: String, required: true },
            phone: { type: String, required: true },
            addressLine: { type: String, required: true },
            city: { type: String, required: true },
            state: { type: String, required: true },
            postalCode: { type: String, required: true },
            country: { type: String, default: 'India' }
        },
        coupon: {
            code: { type: String },
            discountAmount: { type: Number, default: 0 }
        },
        subtotal: {
            type: Number,
            required: true
        },
        tax: {
            type: Number,
            required: true,
            default: 0
        },
        discount: {
            type: Number,
            default: 0
        },
        totalAmount: {
            type: Number,
            required: true
        },
        paymentMethod: {
            type: String,
            default: 'Razorpay Sandbox'
        },
        paymentResult: {
            paymentId: { type: String },
            orderId: { type: String },
            status: { type: String, default: 'Success' },
            method: { type: String, default: 'UPI/Card' }
        },
        isPaid: {
            type: Boolean,
            default: true
        },
        paidAt: {
            type: Date,
            default: Date.now
        },
        orderStatus: {
            type: String,
            enum: ['Processing', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'],
            default: 'Processing'
        },
        trackingSteps: [trackingStepSchema]
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Order', orderSchema);
