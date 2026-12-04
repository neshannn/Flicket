import pool from '../config/db.js';

const FORMATS = ['2D', '3D', 'IMAX'];

export const getScreens = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, format, total_rows, seats_per_row FROM screens ORDER BY id ASC'
    );
    res.json(rows);
  } catch (error) {
    console.error('Get screens error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const createScreen = async (req, res) => {
  try {
    const { name, format, total_rows, seats_per_row } = req.body;
    const rows = Number(total_rows);
    const seatsPerRow = Number(seats_per_row);

    if (!name || !format || !total_rows || !seats_per_row) {
      return res.status(400).json({ message: 'name, format, total_rows, and seats_per_row are required' });
    }

    if (!FORMATS.includes(format)) {
      return res.status(400).json({ message: `format must be one of: ${FORMATS.join(', ')}` });
    }

    if (!Number.isInteger(rows) || rows < 1 || rows > 26) {
      return res.status(400).json({ message: 'total_rows must be an integer between 1 and 26' });
    }

    if (!Number.isInteger(seatsPerRow) || seatsPerRow < 1 || seatsPerRow > 50) {
      return res.status(400).json({ message: 'seats_per_row must be an integer between 1 and 50' });
    }

    const [result] = await pool.query(
      'INSERT INTO screens (name, format, total_rows, seats_per_row) VALUES (?, ?, ?, ?)',
      [name, format, rows, seatsPerRow]
    );

    res.status(201).json({
      id: result.insertId,
      name,
      format,
      total_rows: rows,
      seats_per_row: seatsPerRow,
    });
  } catch (error) {
    console.error('Create screen error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteScreen = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query('DELETE FROM screens WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Screen not found' });
    }

    res.json({ message: 'Screen deleted', id: Number(id) });
  } catch (error) {
    console.error('Delete screen error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
