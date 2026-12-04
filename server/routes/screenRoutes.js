import express from 'express';
import { verifyToken, isAdmin } from '../middleware/authMiddleware.js';
import { getScreens, createScreen, deleteScreen } from '../controllers/screenController.js';

const router = express.Router();

router.get('/', getScreens);
router.post('/', verifyToken, isAdmin, createScreen);
router.delete('/:id', verifyToken, isAdmin, deleteScreen);

export default router;
