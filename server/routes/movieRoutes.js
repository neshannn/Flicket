import express from 'express';
import { verifyToken, isAdmin } from '../middleware/authMiddleware.js';
import {
  getMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
} from '../controllers/movieController.js';

const router = express.Router();

router.get('/', getMovies);
router.get('/:id', getMovieById);
router.post('/', verifyToken, isAdmin, createMovie);
router.put('/:id', verifyToken, isAdmin, updateMovie);
router.delete('/:id', verifyToken, isAdmin, deleteMovie);

export default router;
