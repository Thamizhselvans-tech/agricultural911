const express = require('express');
const router = express.Router();
const {
  getAllCrops,
  getCropById,
  createCrop,
  updateCrop,
  updateScheduleItem,
  deleteCrop,
  getSupportedCrops,
  uploadCropPhoto,
} = require('../controllers/cropController');
const multer = require('multer');
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });


router.get('/', getAllCrops);
router.get('/supported', getSupportedCrops);
router.get('/:id', getCropById);
router.post('/', createCrop);
router.put('/:id', updateCrop);
router.patch('/:id/schedule/:scheduleId', updateScheduleItem);
router.delete('/:id', deleteCrop);
router.post('/:id/upload-photo', upload.single('photo'), uploadCropPhoto);


module.exports = router;
