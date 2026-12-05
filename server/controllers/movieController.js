import pool from '../config/db.js';

const STATUSES = ['now_showing', 'coming_soon', 'archived'];

const MOVIE_COLUMNS = `
  id, title, description, genre, language, duration_minutes, poster_url,
  DATE_FORMAT(release_date, '%Y-%m-%d') AS release_date, status
`;

async function findMovie(id) {
  const [rows] = await pool.query(`SELECT ${MOVIE_COLUMNS} FROM movies WHERE id = ?`, [id]);
  return rows[0] ?? null;
}

export const getMovies = async (req, res) => {
  try {
    const { status } = req.query;
    const params = [];
    let sql = `SELECT ${MOVIE_COLUMNS} FROM movies`;

    if (status) {
      if (!STATUSES.includes(status)) {
        return res.status(400).json({ message: `status must be one of: ${STATUSES.join(', ')}` });
      }
      sql += ' WHERE status = ?';
      params.push(status);
    }

    sql += ' ORDER BY id DESC';

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (error) {
    console.error('Get movies error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getMovieById = async (req, res) => {
  try {
    const movie = await findMovie(req.params.id);
    if (!movie) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    const [shows] = await pool.query(
      `SELECT
         s.id,
         DATE_FORMAT(s.show_date, '%Y-%m-%d') AS show_date,
         TIME_FORMAT(s.start_time, '%H:%i:%s') AS start_time,
         TIME_FORMAT(s.end_time, '%H:%i:%s') AS end_time,
         DATE_FORMAT(
           COALESCE(s.booking_deadline, TIMESTAMP(s.show_date, s.start_time)),
           '%Y-%m-%d %H:%i:%s'
         ) AS booking_deadline,
         s.ticket_price,
         sc.id AS screen_id,
         sc.name AS screen_name,
         sc.format AS screen_format
       FROM shows s
       JOIN screens sc ON sc.id = s.screen_id
       WHERE s.movie_id = ?
         AND COALESCE(s.booking_deadline, TIMESTAMP(s.show_date, s.start_time)) > NOW()
       ORDER BY s.show_date ASC, s.start_time ASC`,
      [req.params.id]
    );

    res.json({ ...movie, shows });
  } catch (error) {
    console.error('Get movie error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const createMovie = async (req, res) => {
  try {
    const {
      title,
      description = null,
      genre = null,
      language = null,
      duration_minutes,
      poster_url = null,
      release_date = null,
      status = 'now_showing',
    } = req.body;

    if (!title || !duration_minutes) {
      return res.status(400).json({ message: 'title and duration_minutes are required' });
    }

    const duration = Number(duration_minutes);
    if (!Number.isInteger(duration) || duration < 1) {
      return res.status(400).json({ message: 'duration_minutes must be a positive integer' });
    }

    if (!STATUSES.includes(status)) {
      return res.status(400).json({ message: `status must be one of: ${STATUSES.join(', ')}` });
    }

    const [result] = await pool.query(
      `INSERT INTO movies
         (title, description, genre, language, duration_minutes, poster_url, release_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description, genre, language, duration, poster_url, release_date || null, status]
    );

    const movie = await findMovie(result.insertId);
    res.status(201).json(movie);
  } catch (error) {
    console.error('Create movie error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateMovie = async (req, res) => {
  try {
    const existing = await findMovie(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    const {
      title = existing.title,
      description = existing.description,
      genre = existing.genre,
      language = existing.language,
      duration_minutes = existing.duration_minutes,
      poster_url = existing.poster_url,
      release_date = existing.release_date,
      status = existing.status,
    } = req.body;

    if (!title || !duration_minutes) {
      return res.status(400).json({ message: 'title and duration_minutes are required' });
    }

    const duration = Number(duration_minutes);
    if (!Number.isInteger(duration) || duration < 1) {
      return res.status(400).json({ message: 'duration_minutes must be a positive integer' });
    }

    if (!STATUSES.includes(status)) {
      return res.status(400).json({ message: `status must be one of: ${STATUSES.join(', ')}` });
    }

    await pool.query(
      `UPDATE movies
       SET title = ?, description = ?, genre = ?, language = ?,
           duration_minutes = ?, poster_url = ?, release_date = ?, status = ?
       WHERE id = ?`,
      [title, description, genre, language, duration, poster_url, release_date || null, status, req.params.id]
    );

    const movie = await findMovie(req.params.id);
    res.json(movie);
  } catch (error) {
    console.error('Update movie error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteMovie = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM movies WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Movie not found' });
    }

    res.json({ message: 'Movie deleted', id: Number(req.params.id) });
  } catch (error) {
    console.error('Delete movie error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
