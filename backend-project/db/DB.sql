-- Volcano Co Ltd Fleet Management System (VCFMS) Database Schema

CREATE DATABASE IF NOT EXISTS vcfms;
USE vcfms;

-- Users table for login
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  fullName VARCHAR(100) NOT NULL,
  role ENUM('admin','staff') DEFAULT 'staff',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Vehicle table
CREATE TABLE IF NOT EXISTS vehicles (
  vehicleID INT AUTO_INCREMENT PRIMARY KEY,
  plateNumber VARCHAR(20) UNIQUE NOT NULL,
  make VARCHAR(50) NOT NULL,
  model VARCHAR(50) NOT NULL,
  yearOfManufacture INT NOT NULL,
  vehicleType ENUM('Sedan','Minibus','Cargo Truck','SUV') NOT NULL,
  seatingCapacity INT NOT NULL,
  status ENUM('Available','Booked','Maintenance','Out of Service') DEFAULT 'Available',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Driver table
CREATE TABLE IF NOT EXISTS drivers (
  driverID INT AUTO_INCREMENT PRIMARY KEY,
  firstName VARCHAR(50) NOT NULL,
  lastName VARCHAR(50) NOT NULL,
  licenseNumber VARCHAR(30) UNIQUE NOT NULL,
  licenseClass VARCHAR(10) NOT NULL,
  telephone VARCHAR(15) NOT NULL,
  district VARCHAR(50) NOT NULL,
  vehicleID INT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicleID) REFERENCES vehicles(vehicleID) ON DELETE SET NULL
);

-- Client table
CREATE TABLE IF NOT EXISTS clients (
  clientID INT AUTO_INCREMENT PRIMARY KEY,
  clientName VARCHAR(100) NOT NULL,
  clientType ENUM('Individual','Tour Operator','NGO','Government','Corporate') NOT NULL,
  telephone VARCHAR(15) NOT NULL,
  email VARCHAR(100),
  district VARCHAR(50) NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Booking table
CREATE TABLE IF NOT EXISTS bookings (
  bookingID INT AUTO_INCREMENT PRIMARY KEY,
  bookingDate DATE NOT NULL,
  startDate DATE NOT NULL,
  endDate DATE NOT NULL,
  destination VARCHAR(255) NOT NULL,
  totalFare DECIMAL(12,2) NOT NULL,
  paymentStatus ENUM('Pending','Paid','Cancelled') DEFAULT 'Pending',
  clientID INT NOT NULL,
  vehicleID INT NOT NULL,
  driverID INT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (clientID) REFERENCES clients(clientID) ON DELETE CASCADE,
  FOREIGN KEY (vehicleID) REFERENCES vehicles(vehicleID) ON DELETE CASCADE,
  FOREIGN KEY (driverID) REFERENCES drivers(driverID) ON DELETE CASCADE
);

-- Maintenance table
CREATE TABLE IF NOT EXISTS maintenance (
  maintenanceID INT AUTO_INCREMENT PRIMARY KEY,
  maintenanceDate DATE NOT NULL,
  maintenanceType VARCHAR(100) NOT NULL,
  cost DECIMAL(10,2) NOT NULL,
  garage VARCHAR(100) NOT NULL,
  description TEXT,
  vehicleID INT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicleID) REFERENCES vehicles(vehicleID) ON DELETE CASCADE
);

-- Insert default admin user (password: admin123)
INSERT INTO users (username, password, fullName, role) 
VALUES ('admin', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'System Admin', 'admin')
ON DUPLICATE KEY UPDATE username=username;

-- Insert sample data

-- Vehicles
INSERT INTO vehicles (plateNumber, make, model, yearOfManufacture, vehicleType, seatingCapacity, status) VALUES
('RAA001A', 'Toyota', 'Corolla', 2020, 'Sedan', 5, 'Available'),
('RAA002B', 'Toyota', 'Hiace', 2019, 'Minibus', 15, 'Available'),
('RAA003C', 'Isuzu', 'FRR', 2021, 'Cargo Truck', 3, 'Available'),
('RAA004D', 'Toyota', 'RAV4', 2022, 'SUV', 7, 'Available'),
('RAA005E', 'Honda', 'Fit', 2020, 'Sedan', 5, 'Booked')
ON DUPLICATE KEY UPDATE plateNumber=plateNumber;

-- Drivers
INSERT INTO drivers (firstName, lastName, licenseNumber, licenseClass, telephone, district, vehicleID) VALUES
('Jean', 'Pierre', 'LIC001', 'B', '0788000001', 'Gasabo', 1),
('Marie', 'Claire', 'LIC002', 'C', '0788000002', 'Nyarugenge', 2),
('Peter', 'Kamau', 'LIC003', 'D', '0788000003', 'Kicukiro', 3),
('Alice', 'Mukamana', 'LIC004', 'B', '0788000004', 'Gasabo', 4),
('David', 'Nziza', 'LIC005', 'B', '0788000005', 'Nyarugenge', NULL)
ON DUPLICATE KEY UPDATE licenseNumber=licenseNumber;

-- Clients
INSERT INTO clients (clientName, clientType, telephone, email, district) VALUES
('Rwanda Tours Ltd', 'Tour Operator', '0789000001', 'info@rwandatours.rw', 'Gasabo'),
('Ministry of Health', 'Government', '0789000002', 'info@moh.gov.rw', 'Nyarugenge'),
('Habitat Construction', 'Corporate', '0789000003', 'info@habitat.rw', 'Kicukiro'),
('Save the Children', 'NGO', '0789000004', 'info@savethechildren.org', 'Gasabo'),
('John Mugabo', 'Individual', '0789000005', 'john@email.com', 'Musanze')
ON DUPLICATE KEY UPDATE clientName=clientName;
