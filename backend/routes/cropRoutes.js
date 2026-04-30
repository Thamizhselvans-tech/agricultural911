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
} = require('../controllers/cropController');

router.get('/', getAllCrops);
router.get('/supported', getSupportedCrops);
router.get('/:id', getCropById);
router.post('/', createCrop);
router.put('/:id', updateCrop);
router.patch('/:id/schedule/:scheduleId', updateScheduleItem);
router.delete('/:id', deleteCrop);

module.exports = router;
