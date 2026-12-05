-- Flicket Movie Ticket Booking System
-- MySQL Database Schema

CREATE DATABASE IF NOT EXISTS flicket_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE flicket_db;

-- ---------------------------------------------------------
-- users
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ---------------------------------------------------------
-- screens
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS screens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  format ENUM('2D', '3D', 'IMAX') NOT NULL DEFAULT '2D',
  total_rows INT NOT NULL,
  seats_per_row INT NOT NULL
) ENGINE=InnoDB;

-- ---------------------------------------------------------
-- movies
-- ---------------------------------------------------------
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
) ENGINE=InnoDB;

-- ---------------------------------------------------------
-- shows
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS shows (
  id INT AUTO_INCREMENT PRIMARY KEY,
  movie_id INT NOT NULL,
  screen_id INT NOT NULL,
  show_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  ticket_price DECIMAL(10, 2) NOT NULL,
  booking_deadline DATETIME NOT NULL,
  CONSTRAINT fk_shows_movie FOREIGN KEY (movie_id)
    REFERENCES movies (id) ON DELETE CASCADE,
  CONSTRAINT fk_shows_screen FOREIGN KEY (screen_id)
    REFERENCES screens (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------
-- show_seats
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS show_seats (
  id INT AUTO_INCREMENT PRIMARY KEY,
  show_id INT NOT NULL,
  seat_label VARCHAR(10) NOT NULL,
  status ENUM('available', 'locked', 'booked') NOT NULL DEFAULT 'available',
  locked_by INT NULL,
  locked_until DATETIME NULL,
  UNIQUE KEY uq_show_seat (show_id, seat_label),
  CONSTRAINT fk_show_seats_show FOREIGN KEY (show_id)
    REFERENCES shows (id) ON DELETE CASCADE,
  CONSTRAINT fk_show_seats_user FOREIGN KEY (locked_by)
    REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------------------------------------------------------
-- bookings
-- ---------------------------------------------------------
CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  booking_code VARCHAR(50) NOT NULL UNIQUE,
  user_id INT NOT NULL,
  show_id INT NOT NULL,
  seats_json JSON NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  payment_gateway ENUM('esewa', 'khalti') NOT NULL,
  transaction_ref VARCHAR(255),
  payment_status ENUM('pending', 'completed', 'failed') NOT NULL DEFAULT 'pending',
  qr_code_data TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_bookings_user FOREIGN KEY (user_id)
    REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_bookings_show FOREIGN KEY (show_id)
    REFERENCES shows (id) ON DELETE CASCADE
) ENGINE=InnoDB;
