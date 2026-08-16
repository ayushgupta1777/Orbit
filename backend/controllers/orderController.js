const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Razorpay = require('razorpay');
const crypto = require('crypto');

const getRazorpayInstance = () => {
    if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
        return new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET
        });
    }
    return null;
};

// Valid coupon definitions
const COUPONS = {
    'ORBIT20': { code: 'ORBIT20', type: 'percentage', value: 20, description: '20% off entire order' },
    'AURORA50': { code: 'AURORA50', type: 'flat', value: 500, description: '₹500 flat discount' },
    'WELCOME10': { code: 'WELCOME10', type: 'percentage', value: 10, description: '10% welcome discount' },
    'SAVE100': { code: 'SAVE100', type: 'flat', value: 100, description: '₹100 instant discount' }
};

// @desc    Validate coupon code
// @route   POST /api/orders/validate-coupon
// @access  Private
exports.validateCoupon = async (req, res) => {
    try {
        const { code, subtotal } = req.body;
        if (!code) {
            return res.status(400).json({ success: false, error: 'Please provide a coupon code' });
        }

        const coupon = COUPONS[code.toUpperCase()];
        if (!coupon) {
            return res.status(404).json({ success: false, error: 'Invalid or expired coupon code' });
        }

        let discountAmount = 0;
        if (coupon.type === 'percentage') {
            discountAmount = (subtotal * coupon.value) / 100;
        } else if (coupon.type === 'flat') {
            discountAmount = Math.min(coupon.value, subtotal);
        }

        return res.status(200).json({
            success: true,
            data: {
                code: coupon.code,
                description: coupon.description,
                discountAmount: Number(discountAmount.toFixed(2)),
                type: coupon.type,
                value: coupon.value
            }
        });
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Create new order & complete checkout
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res) => {
    try {
        const {
            items,
            shippingAddress,
            couponCode,
            paymentMethod,
            paymentId
        } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ success: false, error: 'No order items specified' });
        }

        if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.addressLine || !shippingAddress.city || !shippingAddress.postalCode) {
            return res.status(400).json({ success: false, error: 'Please provide complete shipping address details' });
        }

        // Calculate totals from database products for security
        let calculatedSubtotal = 0;
        const verifiedOrderItems = [];

        for (const item of items) {
            const productDoc = await Product.findById(item.product);
            if (!productDoc) {
                return res.status(404).json({ success: false, error: `Product not found: ${item.title || item.product}` });
            }

            const itemPrice = Number(productDoc.price);
            const qty = Number(item.quantity) || 1;
            calculatedSubtotal += itemPrice * qty;

            verifiedOrderItems.push({
                product: productDoc._id,
                title: productDoc.title,
                price: itemPrice,
                quantity: qty,
                image: productDoc.image || item.image || ''
            });

            // Decrement stock
            productDoc.stock = Math.max(0, productDoc.stock - qty);
            await productDoc.save();
        }

        // Apply discount if coupon is present
        let discount = 0;
        let couponInfo = null;
        if (couponCode && COUPONS[couponCode.toUpperCase()]) {
            const couponObj = COUPONS[couponCode.toUpperCase()];
            if (couponObj.type === 'percentage') {
                discount = (calculatedSubtotal * couponObj.value) / 100;
            } else {
                discount = Math.min(couponObj.value, calculatedSubtotal);
            }
            couponInfo = {
                code: couponObj.code,
                discountAmount: Number(discount.toFixed(2))
            };
        }

        const tax = Number((calculatedSubtotal * 0.05).toFixed(2)); // 5% GST
        const totalAmount = Number((calculatedSubtotal + tax - discount).toFixed(2));

        // Generate unique order number
        const orderNumber = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(1000 + Math.random() * 9000)}`;

        const order = await Order.create({
            user: req.user._id,
            orderNumber,
            items: verifiedOrderItems,
            shippingAddress,
            coupon: couponInfo,
            subtotal: calculatedSubtotal,
            tax,
            discount,
            totalAmount,
            paymentMethod: paymentMethod || 'Razorpay Sandbox Demo',
            paymentResult: {
                paymentId: paymentId || `pay_rzp_${Date.now()}`,
                orderId: `order_rzp_${Date.now()}`,
                status: 'Paid',
                method: 'UPI / Cards / Netbanking'
            },
            isPaid: true,
            paidAt: new Date(),
            orderStatus: 'Processing',
            trackingSteps: [
                {
                    status: 'Order Placed',
                    timestamp: new Date(),
                    note: 'Payment received via Razorpay. Order confirmed.'
                },
                {
                    status: 'Processing',
                    timestamp: new Date(),
                    note: 'Items allocated from central fulfillment warehouse.'
                }
            ]
        });

        // Clear user's Cart in database
        await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });

        res.status(201).json({
            success: true,
            message: 'Order created successfully',
            data: order
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
exports.getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: orders.length,
            data: orders
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get single order by ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate('user', 'name email');

        if (!order) {
            return res.status(404).json({ success: false, error: 'Order not found' });
        }

        // Allow if user is owner or admin
        if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, error: 'Not authorized to view this order' });
        }

        res.status(200).json({
            success: true,
            data: order
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get all orders (Admin only)
// @route   GET /api/orders
// @access  Private/Admin
exports.getAllOrders = async (req, res) => {
    try {
        const { status, search } = req.query;
        let query = {};

        if (status && status !== 'all') {
            query.orderStatus = status;
        }

        if (search) {
            query.$or = [
                { orderNumber: { $regex: search, $options: 'i' } },
                { 'shippingAddress.fullName': { $regex: search, $options: 'i' } },
                { 'shippingAddress.city': { $regex: search, $options: 'i' } }
            ];
        }

        const orders = await Order.find(query)
            .populate('user', 'name email role')
            .sort({ createdAt: -1 });

        // Calculate summary analytics
        const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
        const processingCount = orders.filter(o => o.orderStatus === 'Processing').length;
        const deliveredCount = orders.filter(o => o.orderStatus === 'Delivered').length;

        res.status(200).json({
            success: true,
            count: orders.length,
            analytics: {
                totalRevenue: Number(totalRevenue.toFixed(2)),
                totalOrders: orders.length,
                processingCount,
                deliveredCount
            },
            data: orders
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Update order status (Admin only)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = async (req, res) => {
    try {
        const { status, note } = req.body;
        const validStatuses = ['Processing', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({ success: false, error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
        }

        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ success: false, error: 'Order not found' });
        }

        order.orderStatus = status;

        // Append tracking event
        order.trackingSteps.push({
            status,
            timestamp: new Date(),
            note: note || `Order status updated to ${status} by Administrator.`
        });

        await order.save();

        res.status(200).json({
            success: true,
            message: `Order status updated to ${status}`,
            data: order
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get Razorpay Public Key ID
// @route   GET /api/orders/razorpay/key
// @access  Public / Protected
exports.getRazorpayKey = async (req, res) => {
    res.status(200).json({
        success: true,
        keyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_demo'
    });
};

// @desc    Generate Razorpay Order
// @route   POST /api/orders/razorpay/create-order
// @access  Private
exports.createRazorpayOrder = async (req, res) => {
    try {
        const { amount } = req.body;
        if (!amount || amount <= 0) {
            return res.status(400).json({ success: false, error: 'Invalid amount for payment' });
        }

        const razorpayInstance = getRazorpayInstance();
        if (!razorpayInstance) {
            // Fallback for demo / offline
            return res.status(200).json({
                success: true,
                order: {
                    id: `order_rzp_${Date.now()}`,
                    amount: Math.round(amount * 100),
                    currency: 'INR'
                }
            });
        }

        const options = {
            amount: Math.round(amount * 100), // Amount in paise
            currency: 'INR',
            receipt: `rcpt_${Date.now().toString().slice(-8)}`
        };

        const rzpOrder = await razorpayInstance.orders.create(options);

        res.status(200).json({
            success: true,
            order: rzpOrder,
            keyId: process.env.RAZORPAY_KEY_ID
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Verify Razorpay Payment Signature and Create Order
// @route   POST /api/orders/razorpay/verify
// @access  Private
exports.verifyRazorpayPayment = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            items,
            shippingAddress
        } = req.body;

        const razorpaySecret = process.env.RAZORPAY_KEY_SECRET;

        // If secret is set, verify HMAC signature
        if (razorpaySecret && razorpay_signature && razorpay_order_id && razorpay_payment_id) {
            const body = razorpay_order_id + "|" + razorpay_payment_id;
            const expectedSignature = crypto
                .createHmac('sha256', razorpaySecret)
                .update(body.toString())
                .digest('hex');

            if (expectedSignature !== razorpay_signature) {
                return res.status(400).json({ success: false, error: 'Invalid payment signature from Razorpay' });
            }
        }

        // Calculate totals and decrement stock
        let calculatedSubtotal = 0;
        const verifiedOrderItems = [];

        for (const item of items) {
            const productDoc = await Product.findById(item.product);
            if (!productDoc) continue;

            const itemPrice = Number(productDoc.price);
            const qty = Number(item.quantity) || 1;
            calculatedSubtotal += itemPrice * qty;

            verifiedOrderItems.push({
                product: productDoc._id,
                title: productDoc.title,
                price: itemPrice,
                quantity: qty,
                image: productDoc.image || item.image || ''
            });

            productDoc.stock = Math.max(0, productDoc.stock - qty);
            await productDoc.save();
        }

        const tax = Number((calculatedSubtotal * 0.05).toFixed(2));
        const totalAmount = Number((calculatedSubtotal + tax).toFixed(2));
        const orderNumber = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(1000 + Math.random() * 9000)}`;

        const order = await Order.create({
            user: req.user._id,
            orderNumber,
            items: verifiedOrderItems,
            shippingAddress,
            subtotal: calculatedSubtotal,
            tax,
            totalAmount,
            paymentMethod: 'Razorpay Gateway',
            paymentResult: {
                paymentId: razorpay_payment_id || `pay_rzp_${Date.now()}`,
                orderId: razorpay_order_id || `order_rzp_${Date.now()}`,
                status: 'Paid',
                method: 'Razorpay Live/Test'
            },
            isPaid: true,
            paidAt: new Date(),
            orderStatus: 'Processing',
            trackingSteps: [
                {
                    status: 'Order Placed',
                    timestamp: new Date(),
                    note: 'Payment verified successfully via Razorpay.'
                },
                {
                    status: 'Processing',
                    timestamp: new Date(),
                    note: 'Assigned to central fulfillment center.'
                }
            ]
        });

        // Empty Cart
        await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });

        res.status(201).json({
            success: true,
            message: 'Payment verified and order confirmed successfully',
            data: order
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
