const multer = require('multer');
const path = require('path');
const storage = multer.memoryStorage();
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const ok = file.fieldname === 'pdf'
    ? file.mimetype === 'application/pdf' && ext === '.pdf'
    : /^image\/(jpeg|png|webp)$/.test(file.mimetype) && ['.jpg', '.jpeg', '.png', '.webp'].includes(ext);
  cb(ok ? null : new Error(file.fieldname === 'pdf' ? 'Only PDF files can be uploaded as the book file.' : 'Covers must be JPG, PNG or WebP images.'), ok);
};
module.exports = multer({ storage, fileFilter, limits: { fileSize: 4 * 1024 * 1024 } })
  .fields([{ name: 'pdf', maxCount: 1 }, { name: 'cover', maxCount: 1 }]);
