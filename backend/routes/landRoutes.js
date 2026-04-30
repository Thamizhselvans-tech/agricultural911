const express = require('express');
const router = express.Router();
const {
  getLandBySurvey,
  getAllLands,
  createLand,
  updateLand,
  deleteLand,
} = require('../controllers/landController');

router.get('/', getAllLands);
router.get('/survey/:surveyNumber', getLandBySurvey);
router.post('/', createLand);
router.put('/:id', updateLand);
router.delete('/:id', deleteLand);

module.exports = router;
