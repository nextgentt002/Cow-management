const Delivery = require('../models/deliveryModel');
const Cow = require('../models/cowModel');

// Create new delivery record
const createDelivery = async (req, res) => {
    try {
        // Check if cow exists
        const cow = await Cow.findById(req.params.id);
        if (!cow) {
            return res.status(404).json({ message: '牛が見つかりません' });
        }

        // Check if delivery record already exists
        const existingDelivery = await Delivery.findOne({ 
            cowId: req.params.id,
            user: req.user._id 
        });
        
        if (existingDelivery) {
            return res.status(400).json({ message: 'この牛の分娩記録は既に存在します' });
        }

        const delivery = await Delivery.create({
            ...req.body,
            cowId: req.params.id,
            user: req.user._id
        });

        res.status(201).json(delivery);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Get all deliveries for user
const getAllDeliveries = async (req, res) => {
    try {
        const deliveries = await Delivery.find({ user: req.user._id })
            .populate('cowId', 'shortId fullId name');
        res.json(deliveries);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Get delivery data for a specific cow
const getDeliveryData = async (req, res) => {
    try {
        const delivery = await Delivery.findOne({ 
            cowId: req.params.id,
            user: req.user._id 
        }).populate('cowId', 'shortId fullId name');

        if (!delivery) {
            return res.status(404).json({ message: '分娩記録が見つかりません' });
        }

        res.json(delivery);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Update delivery data
const updateDeliveryData = async (req, res) => {
    try {
        // Check if cow exists
        const cow = await Cow.findById(req.params.id);
        if (!cow) {
            return res.status(404).json({ message: '牛が見つかりません' });
        }

        let delivery = await Delivery.findOne({
            cowId: req.params.id,
            user: req.user._id
        });

        if (!delivery) {
            // If no delivery record exists, create one
            delivery = await Delivery.create({
                ...req.body,
                cowId: req.params.id,
                user: req.user._id
            });
            return res.status(201).json(delivery);
        }

        // Update existing delivery record
        const updatedDelivery = await Delivery.findOneAndUpdate(
            { cowId: req.params.id, user: req.user._id },
            req.body,
            { new: true, runValidators: true }
        ).populate('cowId', 'shortId fullId name');

        res.json(updatedDelivery);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Delete delivery record
const deleteDelivery = async (req, res) => {
    try {
        const delivery = await Delivery.findOne({
            cowId: req.params.id,
            user: req.user._id
        });

        if (!delivery) {
            return res.status(404).json({ message: '分娩記録が見つかりません' });
        }

        await delivery.remove();
        res.json({ message: '分娩記録を削除しました' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = {
    createDelivery,
    getAllDeliveries,
    getDeliveryData,
    updateDeliveryData,
    deleteDelivery
};
