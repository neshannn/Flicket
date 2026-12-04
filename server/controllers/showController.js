import pool from '../config/db.js';
import { calculateEndTime, hasShowConflict, CLEANING_BUFFER_MINUTES } from '../utils/intervalScheduler.js';

function normalizeTime(value) {
  const raw = String(value ?? '');
  return /^\d{2}:\d{2}$/.test(raw) ? `${raw}:00` : raw;
}

export const getShows = async (req, res) => {
  try {
    const { movie_id, date } = req.query;
    const params = [];
    const conditions = [];

    if (movie_id) {
      conditions.push('sh.movie_id = ?');
      params.push(movie_id);
    }

    if (date) {
      conditions.push('sh.show_date = ?');
      params.push(date);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT
         sh.id,
         sh.movie_id,
         sh.screen_id,
         DATE_FORMAT(sh.show_date, '%Y-%m-%d') AS show_date,
         TIME_FORMAT(sh.start_time, '%H:%i:%s') AS start_time,
         TIME_FORMAT(sh.end_time, '%H:%i:%s') AS end_time,
         sh.ticket_price,
         m.title AS movie_title,
         m.poster_url AS movie_poster,
         m.duration_minutes,
         sc.name AS screen_name,
         sc.format AS screen_format,
         (SELECT COUNT(*) FROM show_seats ss WHERE ss.show_id = sh.id AND ss.status = 'available') AS available_seats
       FROM shows sh
       JOIN movies m ON m.id = sh.movie_id
       JOIN screens sc ON sc.id = sh.screen_id
       ${where}
       ORDER BY sh.show_date ASC, sh.start_time ASC`,
      params
    );

    res.json(rows.map((row) => ({ ...row, available_seats: Number(row.available_seats) })));
  } catch (error) {
    console.error('Get shows error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const createShow = async (req, res) => {
  const { movie_id, screen_id, show_date, start_time, ticket_price } = req.body;

  if (!movie_id || !screen_id || !show_date || !start_time || !ticket_price) {
    return res.status(400).json({
      message: 'movie_id, screen_id, show_date, start_time, and ticket_price are required',
    });
  }

  const price = Number(ticket_price);
  if (!Number.isFinite(price) || price < 0) {
    return res.status(400).json({ message: 'ticket_price must be a non-negative number' });
  }

  const normalizedStart = normalizeTime(start_time);

  let conn;
  try {
    const [movieRows] = await pool.query('SELECT duration_minutes FROM movies WHERE id = ?', [movie_id]);
    if (movieRows.length === 0) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    const [screenRows] = await pool.query(
      'SELECT total_rows, seats_per_row FROM screens WHERE id = ?',
      [screen_id]
    );
    if (screenRows.length === 0) {
      return res.status(404).json({ message: 'Screen not found' });
    }

    const { duration_minutes } = movieRows[0];
    const { total_rows, seats_per_row } = screenRows[0];

    const endTime = calculateEndTime(normalizedStart, duration_minutes, CLEANING_BUFFER_MINUTES);

    const [existingShows] = await pool.query(
      `SELECT
         sh.id,
         TIME_FORMAT(sh.start_time, '%H:%i:%s') AS start_time,
         TIME_FORMAT(sh.end_time, '%H:%i:%s') AS end_time,
         m.title AS movie_title
       FROM shows sh
       JOIN movies m ON m.id = sh.movie_id
       WHERE sh.screen_id = ? AND sh.show_date = ?`,
      [screen_id, show_date]
    );

    const conflict = hasShowConflict(existingShows, normalizedStart, endTime);
    if (conflict) {
      return res.status(409).json({
        message: `Screen is already booked ${conflict.start_time}–${conflict.end_time} (${conflict.movie_title}).`,
        conflict,
      });
    }

    conn = await pool.getConnection();

    await conn.beginTransaction();

    const [result] = await conn.query(
      `INSERT INTO shows (movie_id, screen_id, show_date, start_time, end_time, ticket_price)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [movie_id, screen_id, show_date, normalizedStart, endTime, price]
    );

    const showId = result.insertId;

    const seats = [];
    for (let row = 0; row < Number(total_rows); row += 1) {
      const rowLabel = String.fromCharCode(65 + row);
      for (let seat = 1; seat <= Number(seats_per_row); seat += 1) {
        seats.push([showId, `${rowLabel}${seat}`, 'available']);
      }
    }

    if (seats.length > 0) {
      await conn.query('INSERT INTO show_seats (show_id, seat_label, status) VALUES ?', [seats]);
    }

    await conn.commit();

    res.status(201).json({
      id: showId,
      movie_id: Number(movie_id),
      screen_id: Number(screen_id),
      show_date,
      start_time: normalizedStart,
      end_time: endTime,
      ticket_price: price,
      seats_created: seats.length,
      available_seats: seats.length,
    });
  } catch (error) {
    if (conn) {
      try {
        await conn.rollback();
      } catch (rollbackError) {
        console.error('Show rollback error:', rollbackError);
      }
    }
    console.error('Create show error:', error);
    res.status(500).json({ message: 'Server error' });
  } finally {
    if (conn) conn.release();
  }
};

export const deleteShow = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM shows WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Show not found' });
    }

    res.json({ message: 'Show deleted', id: Number(req.params.id) });
  } catch (error) {
    console.error('Delete show error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
