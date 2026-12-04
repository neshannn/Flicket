import express from 'express';
import { verifyToken, isAdmin } from '../middleware/authMiddleware.js';
import { getShows, createShow, deleteShow } from '../controllers/showController.js';

const router = express.Router();

router.get('/', getShows);
router.post('/', verifyToken, isAdmin, createShow);
router.delete('/:id', verifyToken, isAdmin, deleteShow);

export default router;
