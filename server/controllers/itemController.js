const Item = require('../models/itemModel');

// Get all items
const getItems = async (req, res) => {
    try {
        const items = await Item.find({ user: req.user._id });
        res.json(items);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Create new item
const createItem = async (req, res) => {
    try {
        const item = await Item.create({
            ...req.body,
            user: req.user._id
        });
        res.status(201).json(item);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Update item
const updateItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);
        
        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        // Check if user owns the item
        if (item.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        const updatedItem = await Item.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        res.json(updatedItem);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Delete item
const deleteItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);
        
        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        if (item.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await item.remove();
        res.json({ id: req.params.id });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = {
    getItems,
    createItem,
    updateItem,
    deleteItem
}; 