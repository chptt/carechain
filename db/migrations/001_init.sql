-- Schema for DDoS logging tables
CREATE TABLE IF NOT EXISTS ddos_reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ip_hash VARCHAR(66) NOT NULL,
  salt_id VARCHAR(64) NOT NULL,
  route VARCHAR(128) NOT NULL,
  first_seen DATETIME NOT NULL,
  last_seen DATETIME NOT NULL,
  count INT NOT NULL DEFAULT 0,
  onchain_tx_hash VARCHAR(100) NULL,
  UNIQUE KEY uniq_ip_route (ip_hash, route)
);

CREATE TABLE IF NOT EXISTS ddos_quarantine (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ip_hash VARCHAR(66) NOT NULL,
  date_bucket VARCHAR(16) NOT NULL,
  action ENUM('quarantine','whitelist') NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_hash_bucket (ip_hash, date_bucket)
);

-- Users and appointments for HMS
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255) NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user','admin','manager') NOT NULL DEFAULT 'user',
  age INT NULL,
  contact_number VARCHAR(20) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Ensure name column exists for older databases
ALTER TABLE users ADD COLUMN name VARCHAR(255) NULL;

CREATE TABLE IF NOT EXISTS appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  appt_date DATE NOT NULL,
  reason VARCHAR(255) NULL,
  status ENUM('pending','confirmed','completed','cancelled') NOT NULL DEFAULT 'pending',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS doctors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  specialty VARCHAR(255) NULL
);

CREATE TABLE IF NOT EXISTS doctor_schedules (
  id INT AUTO_INCREMENT PRIMARY KEY,
  doctor_id INT NOT NULL,
  day_of_week ENUM('Mon','Tue','Wed','Thu','Fri','Sat','Sun') NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
  UNIQUE KEY uniq_schedule (doctor_id, day_of_week, start_time, end_time)
);