const mongoose = require('mongoose');

const cowSchema = new mongoose.Schema({
    fullId: {
        type: String,
        required: [true, '個体識別番号（10桁）は必須です'],
        unique: true,
        trim: true
    },
    shortId: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    name: {
        type: String,
        required: [true, '名前は必須です'],
        trim: true
    },
    birthDate: {
        type: Date,
        required: [true, '生年月日は必須です']
    },
    parityNumber: {
        type: Number,
        min: 0
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Index for better search performance
cowSchema.index({ shortId: 1 });
cowSchema.index({ user: 1 });

module.exports = mongoose.model('Cow', cowSchema); 