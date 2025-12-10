const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    // Role-Based Access Control (RBAC) field
    role: { type: String, enum: ['User', 'Manager'], default: 'User' } 
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);