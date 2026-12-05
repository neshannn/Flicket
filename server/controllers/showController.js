import pool from '../config/db.js';
import { calculateEndTime, hasShowConflict, CLEANING_BUFFER_MINUTES } from '../utils/intervalScheduler.js';

function normalizeTime(value) {
  const raw = String(value ?? '');
  return /^\d{2}:\d{2}$/.test(raw) ? `${raw}:00` : raw;
}

function normalizeDateTime(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';

  const match = raw.match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (!match) return null;

  return `${match[1]} ${match[2]}:${match[3]}:${match[4] ?? '00'}`;
}

export const getShows = async (req, res) => {
  try {
    const { movie_id, date } = req.query;
    const params = [];
    const conditions = [
      'COALESCE(sh.booking_deadline, TIMESTAMP(sh.show_date, sh.start_time)) > NOW()',
    ];

    if (movie_id) {
      conditions.push('sh.movie_id = ?');
      params.push(movie_id);
    }

    if (date) {
      conditions.push('sh.show_date = ?');
      params.push(date);
    }

    const where = `WHERE ${conditions.join(' AND ')}`;

    const [rows] = await pool.query(
      `SELECT
         sh.id,
         sh.movie_id,
         sh.screen_id,
         DATE_FORMAT(sh.show_date, '%Y-%m-%d') AS show_date,
         TIME_FORMAT(sh.start_time, '%H:%i:%s') AS start_time,
         TIME_FORMAT(sh.end_time, '%H:%i:%s') AS end_time,
         DATE_FORMAT(
           COALESCE(sh.booking_deadline, TIMESTAMP(sh.show_date, sh.start_time)),
           '%Y-%m-%d %H:%i:%s'
         ) AS booking_deadline,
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
  const {
    movie_id,
    screen_id,
    show_date,
    start_time,
    ticket_price,
    booking_deadline,
  } = req.body;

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
  const showStart = `${show_date} ${normalizedStart}`;
  const normalizedDeadline = normalizeDateTime(booking_deadline);

  if (normalizedDeadline === null) {
    return res.status(400).json({
      message: 'booking_deadline must be a valid date and time',
    });
  }

  const finalDeadline = normalizedDeadline || showStart;

  if (finalDeadline > showStart) {
    return res.status(400).json({
      message: 'booking_deadline must be on or before the show start time',
    });
  }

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
      `INSERT INTO shows (movie_id, screen_id, show_date, start_time, end_time, ticket_price, booking_deadline)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [movie_id, screen_id, show_date, normalizedStart, endTime, price, finalDeadline]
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
      booking_deadline: finalDeadline,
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

export const getShowSeats = async (req, res) => {
  const showId = req.params.id;

  try {
    await pool.query(
      `UPDATE show_seats
       SET status = 'available', locked_by = NULL, locked_until = NULL
       WHERE show_id = ? AND status = 'locked' AND locked_until < NOW()`,
      [showId]
    );

    const [showRows] = await pool.query(
      `SELECT
         sh.id,
         sh.movie_id,
         sh.screen_id,
         DATE_FORMAT(sh.show_date, '%Y-%m-%d') AS show_date,
         TIME_FORMAT(sh.start_time, '%H:%i:%s') AS start_time,
         TIME_FORMAT(sh.end_time, '%H:%i:%s') AS end_time,
         DATE_FORMAT(
           COALESCE(sh.booking_deadline, TIMESTAMP(sh.show_date, sh.start_time)),
           '%Y-%m-%d %H:%i:%s'
         ) AS booking_deadline,
         (COALESCE(sh.booking_deadline, TIMESTAMP(sh.show_date, sh.start_time)) > NOW()) AS booking_open,
         sh.ticket_price,
         m.title,
         m.poster_url,
         m.duration_minutes,
         m.genre,
         m.language,
         sc.name AS screen_name,
         sc.format,
         sc.total_rows,
         sc.seats_per_row
       FROM shows sh
       JOIN movies m ON m.id = sh.movie_id
       JOIN screens sc ON sc.id = sh.screen_id
       WHERE sh.id = ?`,
      [showId]
    );

    if (showRows.length === 0) {
      return res.status(404).json({ message: 'Show not found' });
    }

    if (!showRows[0].booking_open) {
      return res.status(410).json({ message: 'Booking for this showtime has closed.' });
    }

    const [seats] = await pool.query(
      `SELECT id, seat_label, status, locked_by, locked_until
       FROM show_seats
       WHERE show_id = ?
       ORDER BY LEFT(seat_label, 1) ASC, CAST(SUBSTRING(seat_label, 2) AS UNSIGNED) ASC`,
      [showId]
    );

    res.json({ show: showRows[0], seats });
  } catch (error) {
    console.error('Get show seats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const lockSeats = async (req, res) => {
  const showId = req.params.id;
  const userId = req.user.id;
  const { seat_labels } = req.body;

  const isValidLabels =
    Array.isArray(seat_labels) &&
    seat_labels.length > 0 &&
    seat_labels.length <= 10 &&
    seat_labels.every((label) => typeof label === 'string' && label.trim() !== '');

  if (!isValidLabels) {
    return res.status(400).json({
      message: 'seat_labels must be a non-empty array of up to 10 seat labels',
    });
  }

  const seatLabels = [...new Set(seat_labels.map((label) => label.trim()))];

  let conn;
  try {
    conn = await pool.getConnection();
    await conn.beginTransaction();

    const [showRows] = await conn.query(
      `SELECT COALESCE(booking_deadline, TIMESTAMP(show_date, start_time)) > NOW() AS booking_open
       FROM shows
       WHERE id = ?`,
      [showId]
    );

    if (showRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'Show not found' });
    }

    if (!showRows[0].booking_open) {
      await conn.rollback();
      return res.status(410).json({ message: 'Booking for this showtime has closed.' });
    }

    await conn.query(
      `UPDATE show_seats
       SET status = 'available', locked_by = NULL, locked_until = NULL
       WHERE show_id = ? AND seat_label IN (?) AND status = 'locked' AND locked_until < NOW()`,
      [showId, seatLabels]
    );

    const [seats] = await conn.query(
      `SELECT id, seat_label, status, locked_by, locked_until
       FROM show_seats
       WHERE show_id = ? AND seat_label IN (?)
       FOR UPDATE`,
      [showId, seatLabels]
    );

    const seatByLabel = new Map(seats.map((seat) => [seat.seat_label, seat]));

    const unavailableSeats = seatLabels.filter((label) => {
      const seat = seatByLabel.get(label);
      if (!seat) return true;
      if (seat.status === 'available') return false;
      if (seat.status === 'locked' && Number(seat.locked_by) === Number(userId)) return false;
      return true;
    });

    if (unavailableSeats.length > 0) {
      await conn.rollback();
      return res.status(409).json({
        message: 'One or more selected seats are no longer available.',
        unavailableSeats,
      });
    }

    await conn.query(
      `UPDATE show_seats
       SET status = 'locked', locked_by = ?, locked_until = DATE_ADD(NOW(), INTERVAL 5 MINUTE)
       WHERE show_id = ? AND seat_label IN (?)`,
      [userId, showId, seatLabels]
    );

    await conn.commit();

    const [[showRow]] = await conn.query('SELECT ticket_price FROM shows WHERE id = ?', [showId]);
    const [[lockRow]] = await conn.query(
      `SELECT MAX(locked_until) AS locked_until
       FROM show_seats
       WHERE show_id = ? AND seat_label IN (?)`,
      [showId, seatLabels]
    );

    const ticketPrice = Number(showRow?.ticket_price ?? 0);
    const totalAmount = Number((ticketPrice * seatLabels.length).toFixed(2));

    res.json({
      message: 'Seats locked for 5 minutes.',
      locked_seats: seatLabels,
      locked_until: lockRow?.locked_until ?? null,
      total_amount: totalAmount,
    });
  } catch (error) {
    if (conn) {
      try {
        await conn.rollback();
      } catch (rollbackError) {
        console.error('Lock seats rollback error:', rollbackError);
      }
    }
    console.error('Lock seats error:', error);
    res.status(500).json({ message: 'Server error' });
  } finally {
    if (conn) conn.release();
  }
};

export const releaseSeats = async (req, res) => {
  const showId = req.params.id;
  const userId = req.user.id;

  try {
    await pool.query(
      `UPDATE show_seats
       SET status = 'available', locked_by = NULL, locked_until = NULL
       WHERE show_id = ? AND locked_by = ? AND status = 'locked'`,
      [showId, userId]
    );

    res.json({ message: 'Seats released.' });
  } catch (error) {
    console.error('Release seats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
