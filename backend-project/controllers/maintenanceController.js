const { getPool } = require('../db/connection');

exports.getAll = async (req, res) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT m.*, v.plateNumber 
       FROM maintenance m 
       JOIN vehicles v ON m.vehicleID = v.vehicleID 
       ORDER BY m.maintenanceID DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { maintenanceDate, maintenanceType, cost, garage, description, vehicleID } = req.body;
    const pool = getPool();
    const [result] = await pool.query(
      'INSERT INTO maintenance (maintenanceDate, maintenanceType, cost, garage, description, vehicleID) VALUES (?,?,?,?,?,?)',
      [maintenanceDate, maintenanceType, cost, garage, description, vehicleID]
    );

    // Update vehicle status to Maintenance
    await pool.query("UPDATE vehicles SET status = 'Maintenance' WHERE vehicleID = ?", [vehicleID]);

    res.status(201).json({ message: 'Maintenance record added', maintenanceID: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
