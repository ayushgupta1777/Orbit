const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Task = require('./models/Task');
const Product = require('./models/Product');

// Load env vars
dotenv.config();

mongoose.connect(process.env.MONGO_URI);

const users = [
    {
        name: 'Ayush Gupta',
        email: 'ayush@example.com',
        role: 'admin',
        password: 'password123',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'
    },
    {
        name: 'Sarthak Jain',
        email: 'sarthak@example.com',
        role: 'user',
        password: 'password123',
        avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150'
    },
    {
        name: 'Ayush Gupta',
        email: 'alice@example.com',
        role: 'admin',
        password: 'password123',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'
    },
    {
        name: 'Sarthak Jain',
        email: 'bob@example.com',
        role: 'user',
        password: 'password123',
        avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150'
    }
];

const products = [
    {
        title: 'Wireless Noise-Canceling Headphones',
        description: 'Experience premium sound quality with active noise cancellation, 30-hour battery life, and ultra-comfortable ear cups.',
        price: 299.99,
        stock: 50,
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800'
    },
    {
        title: 'Minimalist Mechanical Keyboard',
        description: 'Compact 75% layout mechanical keyboard with tactile switches, RGB backlighting, and hot-swappable PCB.',
        price: 149.50,
        stock: 35,
        category: 'Computers',
        image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800'
    },
    {
        title: 'Ergonomic Office Chair',
        description: 'Adjustable lumbar support, breathable mesh back, and 3D armrests for maximum comfort during long work sessions.',
        price: 199.99,
        stock: 20,
        category: 'Furniture',
        image: 'https://images.unsplash.com/photo-1580481077195-a228f4115160?w=800'
    },
    {
        title: 'Smart Fitness Watch',
        description: 'Track your heart rate, sleep patterns, and workouts with this waterproof smartwatch featuring a 1.4-inch AMOLED display.',
        price: 129.99,
        stock: 100,
        category: 'Fitness',
        image: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=800'
    },
    {
        title: 'Stainless Steel Water Bottle',
        description: 'Double-wall vacuum insulated 32oz water bottle that keeps drinks cold for 24 hours or hot for 12 hours.',
        price: 24.99,
        stock: 200,
        category: 'Accessories',
        image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800'
    },
    {
        title: 'Portable SSD 1TB',
        description: 'Ultra-fast NVMe solid state drive with USB-C connection, perfect for backing up photos and videos on the go.',
        price: 109.99,
        stock: 75,
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800'
    },
    {
        title: '4K Ultra HD Monitor',
        description: '27-inch 4K monitor with HDR support and 144Hz refresh rate for stunning visuals and smooth gaming.',
        price: 349.99,
        stock: 30,
        category: 'Computers',
        image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800'
    },
    {
        title: 'Wireless Gaming Mouse',
        description: 'Ultra-lightweight wireless gaming mouse with 20,000 DPI sensor and customizable RGB lighting.',
        price: 79.99,
        stock: 120,
        category: 'Computers',
        image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800'
    },
    {
        title: 'Noise-Canceling Earbuds',
        description: 'True wireless earbuds with active noise cancellation and a compact charging case.',
        price: 149.99,
        stock: 80,
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800'
    },
    {
        title: 'Adjustable Standing Desk',
        description: 'Electric height adjustable standing desk with memory presets and a spacious wooden top.',
        price: 299.99,
        stock: 15,
        category: 'Furniture',
        image: 'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?w=800'
    },
    {
        title: 'Mechanical Gaming Keyboard',
        description: 'Full-size mechanical keyboard with Cherry MX Red switches and programmable macro keys.',
        price: 129.99,
        stock: 45,
        category: 'Computers',
        image: 'https://images.unsplash.com/photo-1541140532154-b024d705b909?w=800'
    },
    {
        title: 'Smart Home Security Camera',
        description: '1080p HD security camera with two-way audio, motion detection, and cloud storage.',
        price: 59.99,
        stock: 200,
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1557324232-b8917d3c3dcb?w=800'
    },
    {
        title: 'Yoga Mat with Alignment Lines',
        description: 'Non-slip, eco-friendly yoga mat with alignment lines to help perfect your poses.',
        price: 39.99,
        stock: 150,
        category: 'Fitness',
        image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800'
    },
    {
        title: 'Dumbbell Set with Rack',
        description: 'Complete set of dumbbells ranging from 5 to 25 lbs, perfect for home workouts.',
        price: 199.99,
        stock: 10,
        category: 'Fitness',
        image: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800'
    },
    {
        title: 'Premium Leather Wallet',
        description: 'Minimalist leather wallet with RFID blocking technology and multiple card slots.',
        price: 49.99,
        stock: 300,
        category: 'Accessories',
        image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800'
    },
    {
        title: 'Bluetooth Portable Speaker',
        description: 'Waterproof Bluetooth speaker with 360-degree sound and 20-hour playtime.',
        price: 89.99,
        stock: 60,
        category: 'Electronics',
        image: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800'
    },
    {
        title: 'Ergonomic Vertical Mouse',
        description: 'Reduces wrist strain with an ergonomic vertical design, adjustable DPI, and quiet clicks.',
        price: 29.99,
        stock: 90,
        category: 'Computers',
        image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800'
    }
];

const importData = async () => {
    try {
        await User.deleteMany();
        await Task.deleteMany();
        await Product.deleteMany();

        const createdUsers = await User.create(users);

        const tasks = [];
        const statuses = ['Todo', 'In Progress', 'Done'];
        const priorities = ['Low', 'Medium', 'High'];

        for (let i = 1; i <= 25; i++) {
            tasks.push({
                title: `Task Item ${i}`,
                description: `This is the detailed description for task item ${i}. It contains a lot of text to demonstrate the layout.`,
                status: statuses[Math.floor(Math.random() * statuses.length)],
                priority: priorities[Math.floor(Math.random() * priorities.length)],
                assignedTo: createdUsers[Math.floor(Math.random() * createdUsers.length)]._id,
                dueDate: new Date(Date.now() + Math.random() * 10 * 24 * 60 * 60 * 1000)
            });
        }

        await Task.insertMany(tasks);

        // Assign a random user to each product and insert
        const productsWithUsers = products.map(product => {
            return {
                ...product,
                user: createdUsers[0]._id // Admin created
            };
        });

        await Product.insertMany(productsWithUsers);

        console.log('Data Imported successfully with Admin User alice@example.com (password123)!');
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

if (process.argv[2] === '-i') {
    importData();
} else {
    console.log('Please provide -i to import');
    process.exit();
}
