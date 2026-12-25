const { Schema, model } = require('mongoose');
module.exports = model('Notification', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  message: String,
  read: { type: Boolean, default: false }
}, { timestamps: true }));
