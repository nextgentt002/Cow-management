const Cow = require('../models/cowModel');
const Delivery = require('../models/deliveryModel');

// Create new cow
const createCow = async (req, res) => {
    try {
        const cow = await Cow.create({
            ...req.body,
            user: req.user._id
        });
        res.status(201).json(cow);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Get all cows
const getCows = async (req, res) => {
    try {
        const cows = await Cow.find({ user: req.user._id });
        
        // Get delivery data for all cows
        const deliveryData = await Delivery.find({ 
            cowId: { $in: cows.map(cow => cow._id) },
            user: req.user._id 
        });
        
        // Create a map of cow IDs to delivery data
        const deliveryMap = deliveryData.reduce((map, delivery) => {
            map[delivery.cowId.toString()] = delivery;
            return map;
        }, {});
        
        // Add delivery data to cow objects
        const cowsWithDelivery = cows.map(cow => {
            const cowObj = cow.toObject();
            const delivery = deliveryMap[cow._id.toString()];
            
            if (delivery) {
                cowObj.deliveryCount = delivery.lastDeliveryDate ? 
                    (Array.isArray(delivery.lastDeliveryDate) ? delivery.lastDeliveryDate.length : 0) : 0;
            } else {
                cowObj.deliveryCount = 0;
            }
            
            return cowObj;
        });
        
        res.json(cowsWithDelivery);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Get single cow by ID
const getCowById = async (req, res) => {
    try {
        const cow = await Cow.findOne({
            _id: req.params.id,
            user: req.user._id
        });
        
        if (!cow) {
            return res.status(404).json({ message: '牛が見つかりません' });
        }
        
        res.json(cow);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Update cow
const updateCow = async (req, res) => {
    try {
        const cow = await Cow.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },
            req.body,
            { new: true, runValidators: true }
        );

        if (!cow) {
            return res.status(404).json({ message: '牛が見つかりません' });
        }

        res.json(cow);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const deleteCow = async (req, res) => {
    try {
        const cow = await Cow.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!cow) {
            return res.status(404).json({ message: '牛が見つかりません' });
        }

        res.json({ message: '牛を削除しました' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = {
    createCow,
    getCows,
    getCowById,
    updateCow,
    deleteCow
}; 