const { Schema, model } = require('mongoose');
const s = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin', 'user'], default: 'user' },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  downloads: { type: Number, default: 0 },
  readingGoal: { type: Number, default: 12 }
}, { timestamps: true });
module.exports = model('User', s);
