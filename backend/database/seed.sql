-- ============================================================================
-- MediResource — Fictional Demo Seed Data (Phase 02)
-- All records are fictional and internally consistent.
-- Note: User creation is intentionally left to Phase 03 (no plain-text passwords).
-- ============================================================================

USE hospital_resource_db;

-- 8 Fictional Patients
INSERT INTO patients (patient_code, full_name, age, gender, phone, department, status) VALUES
  ('PT-1001', 'Aarav Mehta', 34, 'Male', '555-0101', 'Emergency', 'admitted'),
  ('PT-1002', 'Sophia Patel', 29, 'Female', '555-0102', 'General Medicine', 'registered'),
  ('PT-1003', 'Liam Carter', 52, 'Male', '555-0103', 'Cardiology', 'admitted'),
  ('PT-1004', 'Nadia Hassan', 41, 'Female', '555-0104', 'Orthopedics', 'admitted'),
  ('PT-1005', 'Daniel Kim', 63, 'Male', '555-0105', 'Neurology', 'registered'),
  ('PT-1006', 'Maya Nair', 27, 'Female', '555-0106', 'Pediatrics', 'registered'),
  ('PT-1007', 'Owen Brooks', 48, 'Male', '555-0107', 'Surgery', 'admitted'),
  ('PT-1008', 'Priya Sharma', 36, 'Female', '555-0108', 'Emergency', 'under_observation')
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);

-- 5 Fictional Doctors
INSERT INTO doctors (doctor_code, full_name, specialization, department, availability) VALUES
  ('DR-201', 'Dr. Kavita Rao', 'Emergency Medicine', 'Emergency', 'on_duty'),
  ('DR-202', 'Dr. Marcus Bennett', 'Cardiothoracic Surgery', 'Cardiology', 'in_surgery'),
  ('DR-203', 'Dr. Elena Torres', 'Orthopedic Surgery', 'Orthopedics', 'available'),
  ('DR-204', 'Dr. Sanjay Iyer', 'Neurology', 'Neurology', 'available'),
  ('DR-205', 'Dr. Grace Lin', 'General Surgery', 'General Surgery', 'on_duty')
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);

-- 12 Fictional Beds
INSERT INTO beds (bed_number, department, bed_type, status) VALUES
  ('ED-01', 'Emergency', 'Acute Bay', 'occupied'),
  ('ED-02', 'Emergency', 'Acute Bay', 'available'),
  ('ED-03', 'Emergency', 'Acute Bay', 'reserved'),
  ('ICU-01', 'ICU', 'ICU', 'occupied'),
  ('ICU-02', 'ICU', 'ICU', 'available'),
  ('ICU-03', 'ICU', 'ICU', 'maintenance'),
  ('GW-101', 'General Ward', 'Standard', 'available'),
  ('GW-102', 'General Ward', 'Standard', 'occupied'),
  ('GW-103', 'General Ward', 'Standard', 'available'),
  ('SR-01', 'Surgical', 'Recovery', 'available'),
  ('SR-02', 'Surgical', 'Recovery', 'occupied'),
  ('PD-01', 'Pediatrics', 'Standard', 'available')
ON DUPLICATE KEY UPDATE status = VALUES(status);

-- 6 Fictional Operation Theatres
INSERT INTO operation_theatres (theatre_code, theatre_name, theatre_type, status) VALUES
  ('OT-01', 'Theatre 1 — General', 'General', 'available'),
  ('OT-02', 'Theatre 2 — Cardiac', 'Cardiac', 'in_surgery'),
  ('OT-03', 'Theatre 3 — Orthopedic', 'Orthopedic', 'booked'),
  ('OT-04', 'Theatre 4 — Trauma', 'Trauma', 'cleaning'),
  ('OT-05', 'Theatre 5 — Neurology', 'Neurology', 'available'),
  ('OT-06', 'Theatre 6 — Vascular', 'Vascular', 'maintenance')
ON DUPLICATE KEY UPDATE status = VALUES(status);

-- 6 Fictional Equipment Records
INSERT INTO equipment (equipment_code, equipment_name, category, total_quantity, available_quantity, maintenance_quantity, status) VALUES
  ('EQ-301', 'Anesthesia Workstation', 'Anaesthesia', 4, 2, 0, 'active'),
  ('EQ-302', 'Ventilator', 'Monitoring', 3, 1, 1, 'active'),
  ('EQ-303', 'C-Arm Imaging', 'Imaging', 1, 0, 0, 'active'),
  ('EQ-304', 'Laparoscopy Tower', 'Surgical instruments', 2, 1, 0, 'active'),
  ('EQ-305', 'Defibrillator', 'Monitoring', 3, 3, 0, 'active'),
  ('EQ-306', 'Surgical Microscope', 'Imaging', 1, 1, 0, 'active')
ON DUPLICATE KEY UPDATE total_quantity = VALUES(total_quantity);

-- 4 Fictional Emergency Visits (Priority: 1 critical, 2 urgent, 3 normal)
INSERT INTO emergency_visits (patient_id, priority, complaint, arrival_time, treatment_start_time, doctor_id, status)
SELECT p.patient_id, 1, 'Acute chest discomfort (demo)', '2026-12-26 08:52:00', '2026-12-26 09:05:00', d.doctor_id, 'in_treatment'
FROM patients p, doctors d
WHERE p.patient_code = 'PT-1001' AND d.doctor_code = 'DR-201';

INSERT INTO emergency_visits (patient_id, priority, complaint, arrival_time, treatment_start_time, doctor_id, status)
SELECT p.patient_id, 1, 'High-priority trauma review (demo)', '2026-12-26 09:04:00', NULL, NULL, 'waiting'
FROM patients p
WHERE p.patient_code = 'PT-1008';

INSERT INTO emergency_visits (patient_id, priority, complaint, arrival_time, treatment_start_time, doctor_id, status)
SELECT p.patient_id, 2, 'Orthopedic injury assessment (demo)', '2026-12-26 09:15:00', NULL, d.doctor_id, 'waiting'
FROM patients p, doctors d
WHERE p.patient_code = 'PT-1004' AND d.doctor_code = 'DR-203';

INSERT INTO emergency_visits (patient_id, priority, complaint, arrival_time, treatment_start_time, doctor_id, status)
SELECT p.patient_id, 3, 'General fever check (demo)', '2026-12-26 09:28:00', NULL, d.doctor_id, 'waiting'
FROM patients p, doctors d
WHERE p.patient_code = 'PT-1002' AND d.doctor_code = 'DR-205';

-- 3 Fictional Surgery Records
INSERT INTO surgeries (surgery_code, patient_id, doctor_id, theatre_id, surgery_type, start_time, end_time, status)
SELECT 'SRG-2104', p.patient_id, d.doctor_id, t.theatre_id, 'Cardiac Bypass (Demo)', '2026-12-26 09:00:00', '2026-12-26 11:30:00', 'in_progress'
FROM patients p, doctors d, operation_theatres t
WHERE p.patient_code = 'PT-1003' AND d.doctor_code = 'DR-202' AND t.theatre_code = 'OT-02'
ON DUPLICATE KEY UPDATE status = VALUES(status);

INSERT INTO surgeries (surgery_code, patient_id, doctor_id, theatre_id, surgery_type, start_time, end_time, status)
SELECT 'SRG-2107', p.patient_id, d.doctor_id, t.theatre_id, 'Laparoscopic Procedure (Demo)', '2026-12-26 11:00:00', '2026-12-26 12:30:00', 'scheduled'
FROM patients p, doctors d, operation_theatres t
WHERE p.patient_code = 'PT-1007' AND d.doctor_code = 'DR-205' AND t.theatre_code = 'OT-01'
ON DUPLICATE KEY UPDATE status = VALUES(status);

INSERT INTO surgeries (surgery_code, patient_id, doctor_id, theatre_id, surgery_type, start_time, end_time, status)
SELECT 'SRG-2109', p.patient_id, d.doctor_id, t.theatre_id, 'Orthopedic Fixation (Demo)', '2026-12-26 12:30:00', '2026-12-26 14:30:00', 'scheduled'
FROM patients p, doctors d, operation_theatres t
WHERE p.patient_code = 'PT-1004' AND d.doctor_code = 'DR-203' AND t.theatre_code = 'OT-03'
ON DUPLICATE KEY UPDATE status = VALUES(status);
