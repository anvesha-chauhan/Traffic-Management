import express from 'express';
import {
  getIntersections,
  getIntersectionById,
  createIntersection,
  updateIntersection,
  deleteIntersection,
  updateDensity,
  setSignalState,
  getTrafficLogs,
  simulateTraffic,
  getStats,
} from '../controllers/intersectionController.js';

const router = express.Router();

router.get('/', getIntersections);
router.get('/logs', getTrafficLogs);
router.get('/stats', getStats);
router.get('/:id', getIntersectionById);
router.post('/:id/simulate', simulateTraffic);
router.post('/', createIntersection);
router.put('/:id', updateIntersection);
router.delete('/:id', deleteIntersection);
router.patch('/:id/density', updateDensity);
router.patch('/:id/signal', setSignalState);

export default router;
