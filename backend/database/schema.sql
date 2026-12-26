-- ============================================================================
-- MediResource — Smart Hospital Resource Management System
-- Phase 02: MySQL Relational Database Schema
-- Engine: InnoDB | Charset: utf8mb4 | Collation: utf8mb4_unicode_ci
-- Note: CHECK constraints require MySQL 8.0.16+. Earlier versions parse and
--       ignore them; application-level validation should also be enforced.
-- Note: Concurrency protection (e.g. overlapping surgeries or bed allocation)
--       is enforced via transactions and row locking in later API phases.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS hospital_resource_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE hospital_resource_db;

-- 1. users
CREATE TABLE IF NOT EXISTS users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'doctor', 'nurse', 'ot_coordinator') NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. patients
CREATE TABLE IF NOT EXISTS patients (
  patient_id INT AUTO_INCREMENT PRIMARY KEY,
  patient_code VARCHAR(30) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  age INT NULL,
  gender VARCHAR(20) NULL,
  phone VARCHAR(20) NULL,
  department VARCHAR(80) NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'registered',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_patients_age CHECK (age IS NULL OR (age >= 0 AND age <= 150))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. doctors
CREATE TABLE IF NOT EXISTS doctors (
  doctor_id INT AUTO_INCREMENT PRIMARY KEY,
  doctor_code VARCHAR(30) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  specialization VARCHAR(100) NULL,
  department VARCHAR(80) NULL,
  availability ENUM('available', 'on_duty', 'in_surgery', 'off_duty') NOT NULL DEFAULT 'available',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. doctor_shifts
CREATE TABLE IF NOT EXISTS doctor_shifts (
  shift_id INT AUTO_INCREMENT PRIMARY KEY,
  doctor_id INT NOT NULL,
  start_time DATETIME NOT NULL,
  end_time DATETIME NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'scheduled',
  CONSTRAINT fk_doctor_shifts_doctor
    FOREIGN KEY (doctor_id) REFERENCES doctors (doctor_id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT chk_doctor_shifts_time CHECK (end_time > start_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. beds
CREATE TABLE IF NOT EXISTS beds (
  bed_id INT AUTO_INCREMENT PRIMARY KEY,
  bed_number VARCHAR(30) NOT NULL UNIQUE,
  department VARCHAR(80) NULL,
  bed_type VARCHAR(50) NULL,
  status ENUM('available', 'occupied', 'reserved', 'maintenance') NOT NULL DEFAULT 'available'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. emergency_visits
-- Priority: 1 = critical, 2 = urgent, 3 = normal
CREATE TABLE IF NOT EXISTS emergency_visits (
  visit_id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  priority TINYINT NOT NULL,
  complaint VARCHAR(255) NULL,
  arrival_time DATETIME NOT NULL,
  treatment_start_time DATETIME NULL,
  doctor_id INT NULL,
  status ENUM('waiting', 'in_treatment', 'admitted', 'discharged', 'transferred') NOT NULL DEFAULT 'waiting',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_emergency_queue (priority, arrival_time, status),
  CONSTRAINT fk_emergency_visits_patient
    FOREIGN KEY (patient_id) REFERENCES patients (patient_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_emergency_visits_doctor
    FOREIGN KEY (doctor_id) REFERENCES doctors (doctor_id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_emergency_priority CHECK (priority BETWEEN 1 AND 3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. bed_allocations
CREATE TABLE IF NOT EXISTS bed_allocations (
  allocation_id INT AUTO_INCREMENT PRIMARY KEY,
  bed_id INT NOT NULL,
  patient_id INT NOT NULL,
  visit_id INT NULL,
  allocated_at DATETIME NOT NULL,
  released_at DATETIME NULL,
  status ENUM('active', 'released') NOT NULL DEFAULT 'active',
  INDEX idx_bed_allocations_active (bed_id, status),
  INDEX idx_bed_allocations_patient_status (patient_id, status),
  CONSTRAINT fk_bed_allocations_bed
    FOREIGN KEY (bed_id) REFERENCES beds (bed_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_bed_allocations_patient
    FOREIGN KEY (patient_id) REFERENCES patients (patient_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_bed_allocations_visit
    FOREIGN KEY (visit_id) REFERENCES emergency_visits (visit_id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. operation_theatres
CREATE TABLE IF NOT EXISTS operation_theatres (
  theatre_id INT AUTO_INCREMENT PRIMARY KEY,
  theatre_code VARCHAR(30) NOT NULL UNIQUE,
  theatre_name VARCHAR(100) NOT NULL,
  theatre_type VARCHAR(60) NULL,
  status ENUM('available', 'booked', 'in_surgery', 'cleaning', 'maintenance') NOT NULL DEFAULT 'available'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. surgeries
CREATE TABLE IF NOT EXISTS surgeries (
  surgery_id INT AUTO_INCREMENT PRIMARY KEY,
  surgery_code VARCHAR(30) NOT NULL UNIQUE,
  patient_id INT NOT NULL,
  doctor_id INT NOT NULL,
  theatre_id INT NOT NULL,
  surgery_type VARCHAR(100) NOT NULL,
  start_time DATETIME NOT NULL,
  end_time DATETIME NOT NULL,
  status ENUM('scheduled', 'in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'scheduled',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_surgeries_theatre_time (theatre_id, start_time, end_time, status),
  INDEX idx_surgeries_doctor_time (doctor_id, start_time, end_time, status),
  CONSTRAINT fk_surgeries_patient
    FOREIGN KEY (patient_id) REFERENCES patients (patient_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_surgeries_doctor
    FOREIGN KEY (doctor_id) REFERENCES doctors (doctor_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_surgeries_theatre
    FOREIGN KEY (theatre_id) REFERENCES operation_theatres (theatre_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_surgeries_time CHECK (end_time > start_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. equipment
CREATE TABLE IF NOT EXISTS equipment (
  equipment_id INT AUTO_INCREMENT PRIMARY KEY,
  equipment_code VARCHAR(30) NOT NULL UNIQUE,
  equipment_name VARCHAR(120) NOT NULL,
  category VARCHAR(80) NULL,
  total_quantity INT NOT NULL DEFAULT 0,
  available_quantity INT NOT NULL DEFAULT 0,
  maintenance_quantity INT NOT NULL DEFAULT 0,
  status VARCHAR(30) NOT NULL DEFAULT 'active',
  CONSTRAINT chk_equipment_quantities_nonneg CHECK (
    total_quantity >= 0 AND available_quantity >= 0 AND maintenance_quantity >= 0
  ),
  CONSTRAINT chk_equipment_quantities_sum CHECK (
    available_quantity + maintenance_quantity <= total_quantity
  )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. equipment_reservations
CREATE TABLE IF NOT EXISTS equipment_reservations (
  reservation_id INT AUTO_INCREMENT PRIMARY KEY,
  surgery_id INT NOT NULL,
  equipment_id INT NOT NULL,
  quantity INT NOT NULL,
  status ENUM('active', 'released', 'cancelled') NOT NULL DEFAULT 'active',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_surgery_equipment (surgery_id, equipment_id),
  CONSTRAINT fk_equipment_reservations_surgery
    FOREIGN KEY (surgery_id) REFERENCES surgeries (surgery_id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_equipment_reservations_equipment
    FOREIGN KEY (equipment_id) REFERENCES equipment (equipment_id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_equipment_reservations_qty CHECK (quantity > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
