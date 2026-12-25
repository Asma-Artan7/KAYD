const { Schema, model } = require('mongoose');
module.exports = model('ActivityLog', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  action: { type: String, required: true },
  detail: String
}, { timestamps: true }));
