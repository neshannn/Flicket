import express from 'express';
import { verifyToken, isAdmin } from '../middleware/authMiddleware.js';
import {
  getShows,
  createShow,
  deleteShow,
  getShowSeats,
  lockSeats,
  releaseSeats,
} from '../controllers/showController.js';

const router = express.Router();

router.get('/', getShows);
router.get('/:id/seats', getShowSeats);
router.post('/:id/lock-seats', verifyToken, lockSeats);
router.post('/:id/release-seats', verifyToken, releaseSeats);
router.post('/', verifyToken, isAdmin, createShow);
router.delete('/:id', verifyToken, isAdmin, deleteShow);

export default router;
