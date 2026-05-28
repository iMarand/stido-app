const { getPool } = require('../db/connection');

// Fare calculation helper
function calculateFare(vehicleType, startDate, endDate, extraKm) {
  const rates = {
    'Sedan': { base: 25000, extraKm: 50, insurance: 2000 },
    'Minibus': { base: 60000, extraKm: 80, insurance: 5000 },
    'Cargo Truck': { base: 80000, extraKm: 1200, insurance: 8000 },
    'SUV': { base: 45000, extraKm: 70, insurance: 3500 }
  };

  const rate = rates[vehicleType];
  if (!rate) return 0;

  const start = new Date(startDate);
  const end = new Date(endDate);
  const days = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1);

  const fare = (rate.base * days) + (rate.extraKm * (extraKm || 0)) + rate.insurance;
  return fare;
}

exports.getAll = async (req, res) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT b.*, c.clientName, v.plateNumber, v.vehicleType, 
              CONCAT(d.firstName, ' ', d.lastName) AS driverName
       FROM bookings b
       JOIN clients c ON b.clientID = c.clientID
       JOIN vehicles v ON b.vehicleID = v.vehicleID
       JOIN drivers d ON b.driverID = d.driverID
       ORDER BY b.bookingID DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { bookingDate, startDate, endDate, destination, clientID, vehicleID, driverID } = req.body;
    const pool = getPool();

    // Get vehicle type for fare calculation
    const [vehicles] = await pool.query('SELECT vehicleType FROM vehicles WHERE vehicleID = ?', [vehicleID]);
    if (vehicles.length === 0) {
      return res.status(400).json({ error: 'Vehicle not found' });
    }

    const totalFare = calculateFare(vehicles[0].vehicleType, startDate, endDate, 0);

    const [result] = await pool.query(
      'INSERT INTO bookings (bookingDate, startDate, endDate, destination, totalFare, paymentStatus, clientID, vehicleID, driverID) VALUES (?,?,?,?,?,?,?,?,?)',
      [bookingDate, startDate, endDate, destination, totalFare, 'Pending', clientID, vehicleID, driverID]
    );

    // Update vehicle status to Booked
    await pool.query("UPDATE vehicles SET status = 'Booked' WHERE vehicleID = ?", [vehicleID]);

    res.status(201).json({ message: 'Booking created', bookingID: result.insertId, totalFare });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { bookingDate, startDate, endDate, destination, paymentStatus, clientID, vehicleID, driverID } = req.body;
    const pool = getPool();

    const [vehicles] = await pool.query('SELECT vehicleType FROM vehicles WHERE vehicleID = ?', [vehicleID]);
    const totalFare = calculateFare(vehicles[0].vehicleType, startDate, endDate, 0);

    await pool.query(
      'UPDATE bookings SET bookingDate=?, startDate=?, endDate=?, destination=?, totalFare=?, paymentStatus=?, clientID=?, vehicleID=?, driverID=? WHERE bookingID=?',
      [bookingDate, startDate, endDate, destination, totalFare, paymentStatus, clientID, vehicleID, driverID, id]
    );

    res.json({ message: 'Booking updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    const pool = getPool();

    // Get vehicleID before deleting
    const [bookings] = await pool.query('SELECT vehicleID FROM bookings WHERE bookingID = ?', [id]);
    if (bookings.length > 0) {
      // Free up the vehicle
      await pool.query("UPDATE vehicles SET status = 'Available' WHERE vehicleID = ?", [bookings[0].vehicleID]);
    }

    await pool.query('DELETE FROM bookings WHERE bookingID = ?', [id]);
    res.json({ message: 'Booking deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.calculateFare = async (req, res) => {
  try {
    const { vehicleType, startDate, endDate, extraKm } = req.body;
    const fare = calculateFare(vehicleType, startDate, endDate, extraKm || 0);
    res.json({ totalFare: fare });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMonthlyReport = async (req, res) => {
  try {
    const { month, year } = req.query;
    const m = month || new Date().getMonth() + 1;
    const y = year || new Date().getFullYear();

    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT c.clientName, v.plateNumber, CONCAT(d.firstName, ' ', d.lastName) AS driverName,
              b.destination, b.startDate, b.endDate, b.totalFare, b.paymentStatus
       FROM bookings b
       JOIN clients c ON b.clientID = c.clientID
       JOIN vehicles v ON b.vehicleID = v.vehicleID
       JOIN drivers d ON b.driverID = d.driverID
       WHERE MONTH(b.startDate) = ? AND YEAR(b.startDate) = ?
       ORDER BY b.startDate`,
      [m, y]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
