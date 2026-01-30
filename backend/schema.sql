-- Create database
CREATE DATABASE IF NOT EXISTS DriverDetails;
USE DriverDetails;

-- Create drivers table
CREATE TABLE IF NOT EXISTS drivers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(15) NOT NULL UNIQUE,
  licenseNumber VARCHAR(50) NOT NULL,
  balance DECIMAL(10, 2) DEFAULT 0.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create transaction_history table
CREATE TABLE IF NOT EXISTS transaction_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  driver_id INT NOT NULL,
  transaction_type ENUM('payment', 'subscription') NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expire_at TIMESTAMP NULL,
  FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX idx_driver_phone ON drivers(phone);
CREATE INDEX idx_driver_name ON drivers(name);
CREATE INDEX idx_transaction_driver_id ON transaction_history(driver_id);
