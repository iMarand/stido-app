const { getPool } = require('../db/connection');

exports.getAll = async (req, res) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT d.*, v.plateNumber 
       FROM drivers d 
       LEFT JOIN vehicles v ON d.vehicleID = v.vehicleID 
       ORDER BY d.driverID DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { firstName, lastName, licenseNumber, licenseClass, telephone, district, vehicleID } = req.body;
    const pool = getPool();
    const [result] = await pool.query(
      'INSERT INTO drivers (firstName, lastName, licenseNumber, licenseClass, telephone, district, vehicleID) VALUES (?,?,?,?,?,?,?)',
      [firstName, lastName, licenseNumber, licenseClass, telephone, district, vehicleID || null]
    );
    res.status(201).json({ message: 'Driver added', driverID: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAvailable = async (req, res) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT * FROM drivers WHERE driverID NOT IN 
       (SELECT driverID FROM bookings WHERE paymentStatus != 'Cancelled' AND CURDATE() BETWEEN startDate AND endDate)
       OR driverID NOT IN (SELECT driverID FROM bookings)`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
