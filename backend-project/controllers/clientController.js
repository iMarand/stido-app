const { getPool } = require('../db/connection');

exports.getAll = async (req, res) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM clients ORDER BY clientID DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { clientName, clientType, telephone, email, district } = req.body;
    const pool = getPool();
    const [result] = await pool.query(
      'INSERT INTO clients (clientName, clientType, telephone, email, district) VALUES (?,?,?,?,?)',
      [clientName, clientType, telephone, email, district]
    );
    res.status(201).json({ message: 'Client added', clientID: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
