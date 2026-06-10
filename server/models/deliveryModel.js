const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema({
    cowId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Cow',
        required: true
    },
    lastDeliveryDate: [{
        type: Date,
        default: null
    }],
    vpPeriod: {
        type: Number,
        default: 60
    },
    pregnancyStatus: {
        type: String,
        enum: ['-', '?', '+'],
        default: '-'
    },
    inseminationDates: [{
        type: Date,
        default: null
    }],
    pregnancyHistory: {
        type: String,
        enum: ['未経産', '経産'],
        default: '未経産'
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Add index for better query performance
deliverySchema.index({ cowId: 1, user: 1 });

module.exports = mongoose.model('Delivery', deliverySchema); 