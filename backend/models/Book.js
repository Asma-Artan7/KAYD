const { Schema, model } = require('mongoose');
const s = new Schema({
  title: { type: String, required: true, trim: true, maxlength: 200, index: true },
  author: { type: String, required: true, trim: true, maxlength: 120, index: true },
  isbn: { type: String, required: true, unique: true, trim: true },
  category: { type: Schema.Types.ObjectId, ref: 'Category', index: true },
  publisher: { type: String, default: '' },
  year: Number,
  description: { type: String, default: '', maxlength: 3000 },
  pdf: { type: String, select: false },
  hasPdf: { type: Boolean, default: false },
  cover: String,
  quantity: { type: Number, default: 1, min: 0 },
  availableQuantity: { type: Number, default: 1, min: 0 }
}, { timestamps: true });
s.virtual('available').get(function () { return this.availableQuantity > 0; });
s.set('toJSON', { virtuals: true, transform: (_, r) => { delete r.id; delete r.__v; return r; } });
module.exports = model('Book', s);
