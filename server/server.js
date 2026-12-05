import express from 'express';
import cors from 'cors';
import pool from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import screenRoutes from './routes/screenRoutes.js';
import movieRoutes from './routes/movieRoutes.js';
import showRoutes from './routes/showRoutes.js';
import { startLockSweeper } from './utils/lockSweeper.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 AS connected');
    const isConnected = rows[0]?.connected === 1;
    res.json({
      status: 'ok',
      database: isConnected ? 'connected' : 'unknown',
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      database: 'disconnected',
      message: error.message,
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/screens', screenRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/shows', showRoutes);

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      full_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      role ENUM('user', 'admin') DEFAULT 'user',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS screens (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      format ENUM('2D', '3D', 'IMAX') NOT NULL DEFAULT '2D',
      total_rows INT NOT NULL,
      seats_per_row INT NOT NULL
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS movies (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      genre VARCHAR(100),
      language VARCHAR(50),
      duration_minutes INT NOT NULL,
      poster_url VARCHAR(500),
      release_date DATE,
      status ENUM('now_showing', 'coming_soon', 'archived') NOT NULL DEFAULT 'now_showing'
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS shows (
      id INT AUTO_INCREMENT PRIMARY KEY,
      movie_id INT NOT NULL,
      screen_id INT NOT NULL,
      show_date DATE NOT NULL,
      start_time TIME NOT NULL,
      end_time TIME NOT NULL,
      ticket_price DECIMAL(10, 2) NOT NULL,
      booking_deadline DATETIME NOT NULL,
      FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE,
      FOREIGN KEY (screen_id) REFERENCES screens(id) ON DELETE CASCADE
    )
  `);

  const [deadlineColumns] = await pool.query(
    "SHOW COLUMNS FROM shows LIKE 'booking_deadline'"
  );

  if (deadlineColumns.length === 0) {
    await pool.query(
      'ALTER TABLE shows ADD COLUMN booking_deadline DATETIME NULL AFTER ticket_price'
    );
  }

  await pool.query(`
    UPDATE shows
    SET booking_deadline = TIMESTAMP(show_date, start_time)
    WHERE booking_deadline IS NULL
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS show_seats (
      id INT AUTO_INCREMENT PRIMARY KEY,
      show_id INT NOT NULL,
      seat_label VARCHAR(10) NOT NULL,
      status ENUM('available', 'locked', 'booked') NOT NULL DEFAULT 'available',
      locked_by INT,
      locked_until DATETIME,
      UNIQUE KEY uq_show_seat (show_id, seat_label),
      FOREIGN KEY (show_id) REFERENCES shows(id) ON DELETE CASCADE,
      FOREIGN KEY (locked_by) REFERENCES users(id) ON DELETE SET NULL
    )
  `);
}

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Flicket server running on port ${PORT}`);
      startLockSweeper();
    });
  })
  .catch((error) => {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  });
