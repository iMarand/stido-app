const { getPool } = require('../db/connection');

exports.getAll = async (req, res) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query('SELECT * FROM vehicles ORDER BY vehicleID DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { plateNumber, make, model, yearOfManufacture, vehicleType, seatingCapacity, status } = req.body;
    const pool = getPool();
    const [result] = await pool.query(
      'INSERT INTO vehicles (plateNumber, make, model, yearOfManufacture, vehicleType, seatingCapacity, status) VALUES (?,?,?,?,?,?,?)',
      [plateNumber, make, model, yearOfManufacture, vehicleType, seatingCapacity, status || 'Available']
    );
    res.status(201).json({ message: 'Vehicle added', vehicleID: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAvailable = async (req, res) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query("SELECT * FROM vehicles WHERE status = 'Available'");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getVehicleTypes = async (req, res) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query('SELECT DISTINCT vehicleType FROM vehicles');
    res.json(rows.map(r => r.vehicleType));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
