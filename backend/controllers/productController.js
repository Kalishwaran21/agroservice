const Product = require('../models/Product');
const fs = require('fs');
const path = require('path');

const logToFile = (message) => {
    const logPath = path.join(__dirname, '../debug.log');
    const timestamp = new Date().toISOString();
    fs.appendFileSync(logPath, `[${timestamp}] ${message}\n`);
};

// @desc    Fetch all products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
    try {
        const products = await Product.find({});
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Fetch single product
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id).populate('farmer', 'name email address');

        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Farmer/Admin
const createProduct = async (req, res) => {
    try {
        const { name, price, description, image, category, quantity, unit, location } = req.body;

        const product = new Product({
            name,
            price,
            description,
            image,
            category,
            quantity,
            unit,
            location,
            farmer: req.user._id,
        });

        const createdProduct = await product.save();
        res.status(201).json(createdProduct);
    } catch (error) {
        res.status(400).json({ message: 'Invalid product data' });
    }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Farmer/Admin
const deleteProduct = async (req, res) => {
    try {
        logToFile(`Attempting to delete product: ${req.params.id}`);
        logToFile(`User requesting delete: ${req.user._id}`);

        const product = await Product.findById(req.params.id);

        if (product) {
            logToFile(`Product found. Owner: ${product.farmer}`);

            // Check if user is authorized to delete (Admin or Owner)
            if (req.user.role !== 'admin') {
                if (!product.farmer || product.farmer.toString() !== req.user._id.toString()) {
                    logToFile(`Authorization failed. User: ${req.user._id}, Owner: ${product.farmer}`);
                    return res.status(401).json({ message: 'Not authorized to delete this product' });
                }
            }

            await product.deleteOne();
            logToFile(`Product deleted successfully: ${req.params.id}`);
            res.json({ message: 'Product removed' });
        } else {
            logToFile(`Product not found: ${req.params.id}`);
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        logToFile(`Delete Product Error: ${error.message} \nStack: ${error.stack}`);
        console.error('Delete Product Error:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    deleteProduct,
};
