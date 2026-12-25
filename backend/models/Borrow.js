const { Schema, model } = require('mongoose');
module.exports = model('Borrow', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  book: { type: Schema.Types.ObjectId, ref: 'Book', required: true },
  borrowDate: { type: Date, default: Date.now },
  dueDate: { type: Date, required: true },
  returnDate: Date,
  fine: { type: Number, default: 0 },
  status: { type: String, enum: ['borrowed', 'returned'], default: 'borrowed', index: true }
}, { timestamps: true }));
