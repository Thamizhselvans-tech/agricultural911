const express = require('express');
const router = express.Router();
const {
  getAllWorkers,
  getWorkerById,
  createWorker,
  updateWorker,
  markAttendance,
  deleteWorker,
  getWorkerSummary,
} = require('../controllers/workerController');

router.get('/', getAllWorkers);
router.get('/summary', getWorkerSummary);
router.get('/:id', getWorkerById);
router.post('/', createWorker);
router.put('/:id', updateWorker);
router.post('/:id/attendance', markAttendance);
router.delete('/:id', deleteWorker);

module.exports = router;
