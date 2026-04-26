-- ============================================
-- MEDIUM-SIZED HOSPITAL SEED DATA
-- Total Capacity: ~350 beds, 180+ staff
-- ============================================

-- Clear existing data
TRUNCATE TABLE beds, staff, inventory, equipment, patient_queue CASCADE;

-- ============================================
-- BEDS (350 total across 8 departments)
-- ============================================

-- Emergency Room (45 beds)
INSERT INTO beds (bed_number, department, status) VALUES
('ER-001', 'ER', 'occupied'),
('ER-002', 'ER', 'available'),
('ER-003', 'ER', 'occupied'),
('ER-004', 'ER', 'available'),
('ER-005', 'ER', 'occupied'),
('ER-006', 'ER', 'occupied'),
('ER-007', 'ER', 'available'),
('ER-008', 'ER', 'occupied'),
('ER-009', 'ER', 'available'),
('ER-010', 'ER', 'occupied'),
('ER-011', 'ER', 'occupied'),
('ER-012', 'ER', 'available'),
('ER-013', 'ER', 'occupied'),
('ER-014', 'ER', 'available'),
('ER-015', 'ER', 'occupied'),
('ER-016', 'ER', 'occupied'),
('ER-017', 'ER', 'available'),
('ER-018', 'ER', 'occupied'),
('ER-019', 'ER', 'available'),
('ER-020', 'ER', 'occupied'),
('ER-021', 'ER', 'available'),
('ER-022', 'ER', 'occupied'),
('ER-023', 'ER', 'available'),
('ER-024', 'ER', 'occupied'),
('ER-025', 'ER', 'available'),
('ER-026', 'ER', 'occupied'),
('ER-027', 'ER', 'available'),
('ER-028', 'ER', 'occupied'),
('ER-029', 'ER', 'available'),
('ER-030', 'ER', 'occupied'),
('ER-031', 'ER', 'available'),
('ER-032', 'ER', 'occupied'),
('ER-033', 'ER', 'available'),
('ER-034', 'ER', 'occupied'),
('ER-035', 'ER', 'available'),
('ER-036', 'ER', 'occupied'),
('ER-037', 'ER', 'available'),
('ER-038', 'ER', 'available'),
('ER-039', 'ER', 'available'),
('ER-040', 'ER', 'available'),
('ER-041', 'ER', 'available'),
('ER-042', 'ER', 'available'),
('ER-043', 'ER', 'available'),
('ER-044', 'ER', 'available'),
('ER-045', 'ER', 'available');

-- Intensive Care Unit (40 beds)
INSERT INTO beds (bed_number, department, status) VALUES
('ICU-001', 'ICU', 'occupied'),
('ICU-002', 'ICU', 'occupied'),
('ICU-003', 'ICU', 'occupied'),
('ICU-004', 'ICU', 'occupied'),
('ICU-005', 'ICU', 'occupied'),
('ICU-006', 'ICU', 'occupied'),
('ICU-007', 'ICU', 'occupied'),
('ICU-008', 'ICU', 'occupied'),
('ICU-009', 'ICU', 'occupied'),
('ICU-010', 'ICU', 'occupied'),
('ICU-011', 'ICU', 'occupied'),
('ICU-012', 'ICU', 'occupied'),
('ICU-013', 'ICU', 'occupied'),
('ICU-014', 'ICU', 'occupied'),
('ICU-015', 'ICU', 'occupied'),
('ICU-016', 'ICU', 'occupied'),
('ICU-017', 'ICU', 'occupied'),
('ICU-018', 'ICU', 'occupied'),
('ICU-019', 'ICU', 'occupied'),
('ICU-020', 'ICU', 'occupied'),
('ICU-021', 'ICU', 'occupied'),
('ICU-022', 'ICU', 'occupied'),
('ICU-023', 'ICU', 'occupied'),
('ICU-024', 'ICU', 'occupied'),
('ICU-025', 'ICU', 'occupied'),
('ICU-026', 'ICU', 'occupied'),
('ICU-027', 'ICU', 'occupied'),
('ICU-028', 'ICU', 'occupied'),
('ICU-029', 'ICU', 'available'),
('ICU-030', 'ICU', 'available'),
('ICU-031', 'ICU', 'available'),
('ICU-032', 'ICU', 'available'),
('ICU-033', 'ICU', 'maintenance'),
('ICU-034', 'ICU', 'available'),
('ICU-035', 'ICU', 'available'),
('ICU-036', 'ICU', 'available'),
('ICU-037', 'ICU', 'available'),
('ICU-038', 'ICU', 'available'),
('ICU-039', 'ICU', 'available'),
('ICU-040', 'ICU', 'available');

-- General Medical Ward (120 beds)
INSERT INTO beds (bed_number, department, status) 
SELECT 
    'GEN-' || LPAD(generate_series::text, 3, '0'),
    'General',
    CASE 
        WHEN generate_series <= 85 THEN 'occupied'
        WHEN generate_series BETWEEN 86 AND 115 THEN 'available'
        ELSE 'maintenance'
    END
FROM generate_series(1, 120);

-- Surgical Ward (50 beds)
INSERT INTO beds (bed_number, department, status)
SELECT 
    'SURG-' || LPAD(generate_series::text, 3, '0'),
    'Surgical',
    CASE 
        WHEN generate_series <= 38 THEN 'occupied'
        ELSE 'available'
    END
FROM generate_series(1, 50);

-- Pediatric Ward (35 beds)
INSERT INTO beds (bed_number, department, status)
SELECT 
    'PED-' || LPAD(generate_series::text, 3, '0'),
    'Pediatric',
    CASE 
        WHEN generate_series <= 22 THEN 'occupied'
        ELSE 'available'
    END
FROM generate_series(1, 35);

-- Maternity Ward (30 beds)
INSERT INTO beds (bed_number, department, status)
SELECT 
    'MAT-' || LPAD(generate_series::text, 3, '0'),
    'Maternity',
    CASE 
        WHEN generate_series <= 18 THEN 'occupied'
        ELSE 'available'
    END
FROM generate_series(1, 30);

-- Cardiology Ward (20 beds)
INSERT INTO beds (bed_number, department, status)
SELECT 
    'CARD-' || LPAD(generate_series::text, 3, '0'),
    'Cardiology',
    CASE 
        WHEN generate_series <= 14 THEN 'occupied'
        ELSE 'available'
    END
FROM generate_series(1, 20);

-- Oncology Ward (10 beds)
INSERT INTO beds (bed_number, department, status)
SELECT 
    'ONCO-' || LPAD(generate_series::text, 3, '0'),
    'Oncology',
    CASE 
        WHEN generate_series <= 7 THEN 'occupied'
        ELSE 'available'
    END
FROM generate_series(1, 10);

-- ============================================
-- STAFF (180+ personnel across all departments)
-- ============================================

-- DOCTORS (55 total)
INSERT INTO staff (name, role, specialization, shift, status, hours_worked_week, fatigue_score) VALUES
-- Emergency Medicine (8 doctors)
('Dr. Anil Sharma', 'doctor', 'Emergency Medicine', 'morning', 'on_duty', 42, 35),
('Dr. Priya Desai', 'doctor', 'Emergency Medicine', 'evening', 'on_duty', 38, 20),
('Dr. Rajesh Kumar', 'doctor', 'Emergency Medicine', 'night', 'available', 40, 15),
('Dr. Neha Singh', 'doctor', 'Emergency Medicine', 'morning', 'on_duty', 44, 40),
('Dr. Vikram Patel', 'doctor', 'Emergency Medicine', 'evening', 'on_duty', 36, 25),
('Dr. Anjali Mehta', 'doctor', 'Emergency Medicine', 'night', 'available', 38, 10),
('Dr. Suresh Reddy', 'doctor', 'Emergency Medicine', 'morning', 'on_duty', 42, 50),
('Dr. Kavita Nair', 'doctor', 'Emergency Medicine', 'evening', 'available', 40, 30),

-- Critical Care/ICU (7 doctors)
('Dr. Ramesh Iyer', 'doctor', 'Critical Care', 'morning', 'on_duty', 44, 55),
('Dr. Sneha Joshi', 'doctor', 'Critical Care', 'evening', 'on_duty', 40, 45),
('Dr. Arjun Kapoor', 'doctor', 'Critical Care', 'night', 'on_duty', 42, 50),
('Dr. Meera Gupta', 'doctor', 'Critical Care', 'morning', 'on_duty', 38, 35),
('Dr. Karthik Rao', 'doctor', 'Critical Care', 'evening', 'available', 36, 20),
('Dr. Lakshmi Pillai', 'doctor', 'Critical Care', 'night', 'on_duty', 40, 60),
('Dr. Deepak Shah', 'doctor', 'Critical Care', 'morning', 'on_duty', 44, 40),

-- General Medicine (10 doctors)
('Dr. Vijay Kumar', 'doctor', 'General Medicine', 'morning', 'on_duty', 40, 30),
('Dr. Pooja Verma', 'doctor', 'General Medicine', 'morning', 'on_duty', 38, 25),
('Dr. Amit Malhotra', 'doctor', 'General Medicine', 'evening', 'on_duty', 42, 35),
('Dr. Ritu Sharma', 'doctor', 'General Medicine', 'evening', 'available', 36, 15),
('Dr. Sanjay Gupta', 'doctor', 'General Medicine', 'night', 'available', 40, 20),
('Dr. Nisha Reddy', 'doctor', 'General Medicine', 'morning', 'on_duty', 44, 40),
('Dr. Rahul Singh', 'doctor', 'General Medicine', 'evening', 'on_duty', 38, 30),
('Dr. Swati Desai', 'doctor', 'General Medicine', 'morning', 'on_duty', 42, 25),
('Dr. Manish Patel', 'doctor', 'General Medicine', 'night', 'available', 36, 10),
('Dr. Divya Nair', 'doctor', 'General Medicine', 'evening', 'available', 40, 15),

-- Surgery (8 doctors)
('Dr. Ashok Kumar', 'doctor', 'General Surgery', 'morning', 'on_duty', 45, 50),
('Dr. Sunita Rao', 'doctor', 'General Surgery', 'morning', 'on_duty', 42, 45),
('Dr. Prakash Joshi', 'doctor', 'Orthopedic Surgery', 'evening', 'on_duty', 44, 40),
('Dr. Rekha Iyer', 'doctor', 'Neurosurgery', 'morning', 'available', 40, 30),
('Dr. Mahesh Pillai', 'doctor', 'Cardiothoracic Surgery', 'evening', 'on_duty', 48, 55),
('Dr. Shalini Reddy', 'doctor', 'General Surgery', 'night', 'available', 38, 20),
('Dr. Aditya Sharma', 'doctor', 'Orthopedic Surgery', 'morning', 'on_duty', 42, 35),
('Dr. Priyanka Verma', 'doctor', 'General Surgery', 'evening', 'available', 40, 25),

-- Pediatrics (6 doctors)
('Dr. Seema Kapoor', 'doctor', 'Pediatrics', 'morning', 'on_duty', 40, 30),
('Dr. Rohit Mehta', 'doctor', 'Pediatrics', 'evening', 'on_duty', 38, 25),
('Dr. Anjali Singh', 'doctor', 'Pediatrics', 'morning', 'on_duty', 42, 35),
('Dr. Nikhil Desai', 'doctor', 'Pediatrics', 'night', 'available', 36, 15),
('Dr. Vidya Nair', 'doctor', 'Neonatology', 'morning', 'on_duty', 44, 40),
('Dr. Sunil Reddy', 'doctor', 'Pediatrics', 'evening', 'available', 40, 20),

-- Cardiology (5 doctors)
('Dr. Harish Kumar', 'doctor', 'Cardiology', 'morning', 'on_duty', 42, 35),
('Dr. Preeti Gupta', 'doctor', 'Cardiology', 'morning', 'on_duty', 40, 30),
('Dr. Arun Patel', 'doctor', 'Cardiology', 'evening', 'on_duty', 44, 40),
('Dr. Madhuri Shah', 'doctor', 'Cardiology', 'evening', 'available', 38, 20),
('Dr. Rajiv Iyer', 'doctor', 'Cardiology', 'night', 'available', 36, 15),

-- OB/GYN (5 doctors)
('Dr. Shilpa Desai', 'doctor', 'Obstetrics', 'morning', 'on_duty', 42, 35),
('Dr. Neeraj Kumar', 'doctor', 'Gynecology', 'morning', 'on_duty', 40, 30),
('Dr. Kavya Reddy', 'doctor', 'Obstetrics', 'evening', 'on_duty', 44, 40),
('Dr. Aruna Singh', 'doctor', 'Gynecology', 'evening', 'available', 38, 25),
('Dr. Varun Sharma', 'doctor', 'Obstetrics', 'night', 'on_duty', 36, 45),

-- Oncology (3 doctors)
('Dr. Mohan Rao', 'doctor', 'Medical Oncology', 'morning', 'on_duty', 40, 30),
('Dr. Parvati Nair', 'doctor', 'Radiation Oncology', 'morning', 'on_duty', 38, 25),
('Dr. Siddharth Patel', 'doctor', 'Surgical Oncology', 'evening', 'available', 42, 20),

-- Other Specialties (3 doctors)
('Dr. Radhika Mehta', 'doctor', 'Infectious Disease', 'morning', 'on_duty', 40, 35),
('Dr. Naveen Kumar', 'doctor', 'Pulmonology', 'evening', 'on_duty', 42, 40),
('Dr. Geeta Singh', 'doctor', 'Nephrology', 'morning', 'available', 38, 25);

-- NURSES (95 total)
INSERT INTO staff (name, role, specialization, shift, status, hours_worked_week, fatigue_score) VALUES
-- ER Nurses (15)
('Nurse Anita Singh', 'nurse', 'ER', 'morning', 'on_duty', 44, 50),
('Nurse Ravi Patil', 'nurse', 'ER', 'morning', 'on_duty', 42, 45),
('Nurse Pooja Gupta', 'nurse', 'ER', 'evening', 'on_duty', 44, 55),
('Nurse Amit Mehta', 'nurse', 'ER', 'evening', 'on_duty', 46, 60),
('Nurse Deepa Sharma', 'nurse', 'ER', 'night', 'on_duty', 42, 50),
('Nurse Sunil Kumar', 'nurse', 'ER', 'night', 'on_duty', 44, 55),
('Nurse Rekha Desai', 'nurse', 'ER', 'morning', 'on_duty', 40, 40),
('Nurse Vijay Nair', 'nurse', 'ER', 'morning', 'on_duty', 42, 45),
('Nurse Priya Reddy', 'nurse', 'ER', 'evening', 'on_duty', 44, 50),
('Nurse Anil Joshi', 'nurse', 'ER', 'evening', 'available', 40, 35),
('Nurse Meena Singh', 'nurse', 'ER', 'night', 'available', 42, 40),
('Nurse Rajesh Kumar', 'nurse', 'ER', 'night', 'available', 44, 45),
('Nurse Shalini Patel', 'nurse', 'ER', 'morning', 'on_duty', 40, 35),
('Nurse Kiran Verma', 'nurse', 'ER', 'evening', 'on_duty', 42, 40),
('Nurse Ashok Rao', 'nurse', 'ER', 'morning', 'available', 38, 30),

-- ICU Nurses (20)
('Nurse Kavita Reddy', 'nurse', 'ICU', 'morning', 'on_duty', 46, 60),
('Nurse Sunita Joshi', 'nurse', 'ICU', 'morning', 'on_duty', 44, 55),
('Nurse Ramesh Iyer', 'nurse', 'ICU', 'evening', 'on_duty', 45, 58),
('Nurse Lakshmi Nair', 'nurse', 'ICU', 'evening', 'on_duty', 46, 60),
('Nurse Prakash Gupta', 'nurse', 'ICU', 'night', 'on_duty', 44, 55),
('Nurse Divya Sharma', 'nurse', 'ICU', 'night', 'on_duty', 45, 57),
('Nurse Mahesh Patel', 'nurse', 'ICU', 'morning', 'on_duty', 42, 50),
('Nurse Nisha Desai', 'nurse', 'ICU', 'morning', 'on_duty', 44, 52),
('Nurse Arun Kumar', 'nurse', 'ICU', 'evening', 'on_duty', 46, 60),
('Nurse Swati Reddy', 'nurse', 'ICU', 'evening', 'on_duty', 44, 55),
('Nurse Harish Singh', 'nurse', 'ICU', 'night', 'on_duty', 45, 58),
('Nurse Preeti Verma', 'nurse', 'ICU', 'night', 'on_duty', 46, 60),
('Nurse Sandeep Rao', 'nurse', 'ICU', 'morning', 'on_duty', 42, 48),
('Nurse Ritu Mehta', 'nurse', 'ICU', 'morning', 'available', 40, 45),
('Nurse Naveen Joshi', 'nurse', 'ICU', 'evening', 'on_duty', 44, 52),
('Nurse Geeta Pillai', 'nurse', 'ICU', 'evening', 'available', 42, 47),
('Nurse Suresh Nair', 'nurse', 'ICU', 'night', 'available', 40, 42),
('Nurse Anjali Shah', 'nurse', 'ICU', 'night', 'available', 42, 45),
('Nurse Rohit Kumar', 'nurse', 'ICU', 'morning', 'on_duty', 44, 50),
('Nurse Seema Gupta', 'nurse', 'ICU', 'evening', 'on_duty', 46, 55),

-- General Ward Nurses (25)
('Nurse Vidya Singh', 'nurse', 'General', 'morning', 'on_duty', 40, 35),
('Nurse Mohan Reddy', 'nurse', 'General', 'morning', 'on_duty', 42, 38),
('Nurse Parvati Desai', 'nurse', 'General', 'evening', 'on_duty', 40, 40),
('Nurse Siddharth Nair', 'nurse', 'General', 'evening', 'on_duty', 42, 42),
('Nurse Radhika Sharma', 'nurse', 'General', 'night', 'on_duty', 40, 45),
('Nurse Naveen Patel', 'nurse', 'General', 'night', 'on_duty', 42, 47),
('Nurse Madhuri Kumar', 'nurse', 'General', 'morning', 'on_duty', 38, 32),
('Nurse Aruna Verma', 'nurse', 'General', 'morning', 'on_duty', 40, 35),
('Nurse Varun Singh', 'nurse', 'General', 'evening', 'on_duty', 42, 40),
('Nurse Shilpa Reddy', 'nurse', 'General', 'evening', 'on_duty', 40, 38),
('Nurse Neeraj Joshi', 'nurse', 'General', 'night', 'available', 38, 30),
('Nurse Kavya Gupta', 'nurse', 'General', 'night', 'available', 40, 35),
('Nurse Aditya Rao', 'nurse', 'General', 'morning', 'on_duty', 42, 40),
('Nurse Priyanka Mehta', 'nurse', 'General', 'morning', 'on_duty', 40, 37),
('Nurse Nikhil Iyer', 'nurse', 'General', 'evening', 'on_duty', 42, 42),
('Nurse Sneha Pillai', 'nurse', 'General', 'evening', 'available', 38, 32),
('Nurse Deepak Nair', 'nurse', 'General', 'night', 'available', 40, 35),
('Nurse Meera Shah', 'nurse', 'General', 'night', 'available', 42, 38),
('Nurse Arjun Kumar', 'nurse', 'General', 'morning', 'on_duty', 40, 35),
('Nurse Lakshmi Desai', 'nurse', 'General', 'morning', 'on_duty', 42, 40),
('Nurse Karthik Singh', 'nurse', 'General', 'evening', 'on_duty', 40, 37),
('Nurse Pooja Reddy', 'nurse', 'General', 'evening', 'on_duty', 42, 42),
('Nurse Ramesh Verma', 'nurse', 'General', 'night', 'on_duty', 40, 45),
('Nurse Sunita Patel', 'nurse', 'General', 'night', 'available', 38, 33),
('Nurse Prakash Gupta', 'nurse', 'General', 'morning', 'available', 40, 30),

-- Surgical Ward Nurses (12)
('Nurse Ashok Joshi', 'nurse', 'Surgical', 'morning', 'on_duty', 42, 45),
('Nurse Rekha Nair', 'nurse', 'Surgical', 'morning', 'on_duty', 40, 42),
('Nurse Mahesh Rao', 'nurse', 'Surgical', 'evening', 'on_duty', 42, 47),
('Nurse Divya Sharma', 'nurse', 'Surgical', 'evening', 'on_duty', 40, 44),
('Nurse Sunil Reddy', 'nurse', 'Surgical', 'night', 'available', 38, 35),
('Nurse Nisha Kumar', 'nurse', 'Surgical', 'night', 'available', 40, 38),
('Nurse Arun Desai', 'nurse', 'Surgical', 'morning', 'on_duty', 42, 45),
('Nurse Swati Singh', 'nurse', 'Surgical', 'morning', 'on_duty', 40, 40),
('Nurse Harish Patel', 'nurse', 'Surgical', 'evening', 'on_duty', 42, 48),
('Nurse Preeti Verma', 'nurse', 'Surgical', 'evening', 'available', 38, 35),
('Nurse Sandeep Mehta', 'nurse', 'Surgical', 'night', 'available', 40, 37),
('Nurse Ritu Iyer', 'nurse', 'Surgical', 'morning', 'available', 38, 32),

-- Pediatric Nurses (10)
('Nurse Geeta Pillai', 'nurse', 'Pediatric', 'morning', 'on_duty', 40, 38),
('Nurse Naveen Nair', 'nurse', 'Pediatric', 'morning', 'on_duty', 42, 40),
('Nurse Anjali Kumar', 'nurse', 'Pediatric', 'evening', 'on_duty', 40, 42),
('Nurse Rohit Shah', 'nurse', 'Pediatric', 'evening', 'on_duty', 42, 44),
('Nurse Seema Gupta', 'nurse', 'Pediatric', 'night', 'available', 38, 35),
('Nurse Mohan Singh', 'nurse', 'Pediatric', 'night', 'available', 40, 37),
('Nurse Parvati Reddy', 'nurse', 'Pediatric', 'morning', 'on_duty', 42, 40),
('Nurse Siddharth Desai', 'nurse', 'Pediatric', 'morning', 'available', 38, 32),
('Nurse Radhika Verma', 'nurse', 'Pediatric', 'evening', 'on_duty', 40, 38),
('Nurse Varun Joshi', 'nurse', 'Pediatric', 'evening', 'available', 38, 33),

-- Maternity Nurses (8)
('Nurse Shilpa Rao', 'nurse', 'Maternity', 'morning', 'on_duty', 40, 37),
('Nurse Neeraj Mehta', 'nurse', 'Maternity', 'morning', 'on_duty', 42, 40),
('Nurse Kavya Iyer', 'nurse', 'Maternity', 'evening', 'on_duty', 40, 42),
('Nurse Aditya Pillai', 'nurse', 'Maternity', 'evening', 'on_duty', 42, 45),
('Nurse Priyanka Nair', 'nurse', 'Maternity', 'night', 'on_duty', 40, 47),
('Nurse Nikhil Kumar', 'nurse', 'Maternity', 'night', 'available', 38, 35),
('Nurse Sneha Shah', 'nurse', 'Maternity', 'morning', 'on_duty', 40, 38),
('Nurse Deepak Gupta', 'nurse', 'Maternity', 'evening', 'available', 38, 33),

-- Cardiology Nurses (5)
('Nurse Meera Singh', 'nurse', 'Cardiology', 'morning', 'on_duty', 40, 40),
('Nurse Arjun Reddy', 'nurse', 'Cardiology', 'morning', 'on_duty', 42, 42),
('Nurse Lakshmi Desai', 'nurse', 'Cardiology', 'evening', 'on_duty', 40, 44),
('Nurse Karthik Verma', 'nurse', 'Cardiology', 'evening', 'available', 38, 35),
('Nurse Pooja Patel', 'nurse', 'Cardiology', 'night', 'available', 40, 37);

-- SUPPORT STAFF (30 total)
INSERT INTO staff (name, role, specialization, shift, status, hours_worked_week, fatigue_score) VALUES
-- Administrative Staff (10)
('Ramesh Joshi', 'support', 'Admin', 'morning', 'available', 40, 20),
('Sunita Nair', 'support', 'Admin', 'morning', 'available', 38, 18),
('Prakash Rao', 'support', 'Admin', 'evening', 'available', 40, 22),
('Divya Mehta', 'support', 'Admin', 'evening', 'available', 38, 20),
('Sunil Gupta', 'support', 'Reception', 'morning', 'available', 40, 25),
('Nisha Reddy', 'support', 'Reception', 'morning', 'available', 40, 23),
('Arun Kumar', 'support', 'Reception', 'evening', 'available', 40, 24),
('Swati Iyer', 'support', 'Reception', 'evening', 'available', 38, 21),
('Harish Pillai', 'support', 'Billing', 'morning', 'available', 40, 20),
('Preeti Shah', 'support', 'Billing', 'evening', 'available', 40, 22),

-- Transport & Logistics (8)
('Sandeep Singh', 'support', 'Transport', 'morning', 'available', 42, 30),
('Ritu Desai', 'support', 'Transport', 'morning', 'available', 40, 28),
('Naveen Verma', 'support', 'Transport', 'evening', 'available', 42, 32),
('Geeta Patel', 'support', 'Transport', 'evening', 'available', 40, 29),
('Mohan Kumar', 'support', 'Ambulance', 'morning', 'available', 44, 35),
('Parvati Nair', 'support', 'Ambulance', 'evening', 'available', 42, 33),
('Siddharth Reddy', 'support', 'Ambulance', 'night', 'available', 44, 38),
('Radhika Joshi', 'support', 'Ambulance', 'night', 'available', 42, 36),

-- Housekeeping & Maintenance (8)
('Madhuri Rao', 'support', 'Cleaning', 'morning', 'available', 40, 30),
('Aruna Mehta', 'support', 'Cleaning', 'morning', 'available', 40, 28),
('Varun Singh', 'support', 'Cleaning', 'evening', 'available', 40, 32),
('Shilpa Gupta', 'support', 'Cleaning', 'evening', 'available', 40, 30),
('Neeraj Iyer', 'support', 'Maintenance', 'morning', 'available', 42, 25),
('Kavya Pillai', 'support', 'Maintenance', 'morning', 'available', 40, 23),
('Aditya Nair', 'support', 'Maintenance', 'evening', 'available', 42, 27),
('Priyanka Shah', 'support', 'Maintenance', 'evening', 'available', 40, 24),

-- Lab & Pharmacy (4)
('Nikhil Kumar', 'support', 'Lab Tech', 'morning', 'available', 40, 25),
('Sneha Desai', 'support', 'Lab Tech', 'evening', 'available', 40, 27),
('Deepak Reddy', 'support', 'Pharmacy', 'morning', 'available', 40, 22),
('Meera Verma', 'support', 'Pharmacy', 'evening', 'available', 40, 24);

-- ============================================
-- INVENTORY (Comprehensive medical supplies)
-- ============================================

INSERT INTO inventory (item_name, category, current_stock, minimum_threshold, unit, supplier, unit_cost) VALUES
-- Critical Respiratory Supplies
('Oxygen Cylinders', 'consumable', 180, 120, 'units', 'MedSupply India', 800.00),
('Oxygen Concentrators', 'equipment', 35, 25, 'units', 'MedTech Solutions', 45000.00),
('Ventilator Circuits', 'consumable', 85, 60, 'units', 'VentTech Solutions', 2500.00),
('Nebulizer Masks', 'consumable', 450, 300, 'units', 'MedSupply India', 45.00),
('CPAP Masks', 'consumable', 120, 80, 'units', 'RespiraCare', 850.00),

-- Personal Protective Equipment
('N95 Masks', 'consumable', 3500, 2000, 'boxes', 'SafeHealth Corp', 150.00),
('Surgical Masks', 'consumable', 8000, 5000, 'boxes', 'SafeHealth Corp', 80.00),
('Face Shields', 'consumable', 1200, 800, 'units', 'SafeHealth Corp', 65.00),
('Surgical Gloves (S)', 'consumable', 2400, 1500, 'boxes', 'MedSupply India', 120.00),
('Surgical Gloves (M)', 'consumable', 3200, 2000, 'boxes', 'MedSupply India', 120.00),
('Surgical Gloves (L)', 'consumable', 2800, 1800, 'boxes', 'MedSupply India', 120.00),
('Isolation Gowns', 'consumable', 1800, 1200, 'units', 'SafeHealth Corp', 180.00),
('Hazmat Suits', 'consumable', 250, 150, 'units', 'BioSafe Equipment', 950.00),

-- IV Fluids & Solutions
('Normal Saline 1L', 'medicine', 2500, 1500, 'units', 'PharmaCare', 80.00),
('Ringer Lactate 1L', 'medicine', 2200, 1300, 'units', 'PharmaCare', 85.00),
('Dextrose 5% 1L', 'medicine', 1800, 1000, 'units', 'PharmaCare', 90.00),
('Plasma Expanders', 'medicine', 450, 300, 'units', 'BioPharma', 350.00),

-- Emergency Medications
('Adrenaline 1mg/ml', 'medicine', 850, 500, 'ampules', 'GenericMeds', 25.00),
('Atropine Sulfate', 'medicine', 600, 400, 'ampules', 'GenericMeds', 18.00),
('Diazepam 10mg', 'medicine', 1200, 800, 'ampules', 'GenericMeds', 12.00),
('Morphine Sulfate', 'medicine', 450, 300, 'ampules', 'Controlled Pharma', 85.00),
('Naloxone', 'medicine', 380, 250, 'ampules', 'GenericMeds', 95.00),

-- Common Medications
('Paracetamol 500mg', 'medicine', 18000, 10000, 'tablets', 'GenericMeds', 2.50),
('Ibuprofen 400mg', 'medicine', 12000, 8000, 'tablets', 'GenericMeds', 3.00),
('Amoxicillin 500mg', 'medicine', 8500, 5000, 'tablets', 'GenericMeds', 8.50),
('Azithromycin 500mg', 'medicine', 5500, 3000, 'tablets', 'GenericMeds', 15.00),
('Ciprofloxacin 500mg', 'medicine', 4800, 3000, 'tablets', 'GenericMeds', 12.00),
('Omeprazole 20mg', 'medicine', 6500, 4000, 'capsules', 'GenericMeds', 6.50),
('Metformin 500mg', 'medicine', 9500, 6000, 'tablets', 'GenericMeds', 4.00),
('Amlodipine 5mg', 'medicine', 7200, 4500, 'tablets', 'GenericMeds', 5.50),
('Atorvastatin 20mg', 'medicine', 6800, 4000, 'tablets', 'GenericMeds', 8.00),

-- Blood Products
('Whole Blood A+', 'consumable', 45, 30, 'units', 'BloodBank Network', 1200.00),
('Whole Blood B+', 'consumable', 38, 25, 'units', 'BloodBank Network', 1200.00),
('Whole Blood O+', 'consumable', 52, 35, 'units', 'BloodBank Network', 1200.00),
('Whole Blood AB+', 'consumable', 28, 20, 'units', 'BloodBank Network', 1200.00),
('Platelets', 'consumable', 65, 40, 'units', 'BloodBank Network', 3500.00),
('Fresh Frozen Plasma', 'consumable', 85, 60, 'units', 'BloodBank Network', 2800.00),

-- Surgical Supplies
('Surgical Sutures (Absorbable)', 'consumable', 1200, 800, 'packs', 'SurgiTech', 180.00),
('Surgical Sutures (Non-Absorbable)', 'consumable', 950, 600, 'packs', 'SurgiTech', 165.00),
('Sterile Gauze Pads', 'consumable', 3500, 2500, 'packs', 'MedSupply India', 45.00),
('Surgical Blades', 'consumable', 2400, 1500, 'boxes', 'SurgiTech', 85.00),
('Sterile Drapes', 'consumable', 850, 600, 'units', 'SurgiTech', 120.00),
('Surgical Staples', 'consumable', 650, 400, 'boxes', 'SurgiTech', 280.00),

-- Diagnostic Supplies
('Blood Collection Tubes', 'consumable', 4500, 3000, 'boxes', 'LabTech India', 65.00),
('Rapid Test Kits (COVID)', 'consumable', 1200, 800, 'kits', 'DiagnosticCorp', 150.00),
('Rapid Test Kits (Malaria)', 'consumable', 850, 500, 'kits', 'DiagnosticCorp', 95.00),
('Rapid Test Kits (Dengue)', 'consumable', 950, 600, 'kits', 'DiagnosticCorp', 120.00),
('Urine Analysis Strips', 'consumable', 1500, 1000, 'boxes', 'LabTech India', 180.00),
('Glucometer Strips', 'consumable', 2200, 1500, 'boxes', 'DiabetesCare', 250.00),

-- Wound Care
('Antiseptic Solution (Betadine)', 'medicine', 580, 400, 'bottles', 'PharmaCare', 150.00),
('Hydrogen Peroxide', 'medicine', 450, 300, 'bottles', 'PharmaCare', 85.00),
('Antibiotic Ointment', 'medicine', 850, 600, 'tubes', 'PharmaCare', 95.00),
('Adhesive Bandages', 'consumable', 3200, 2000, 'boxes', 'First Aid Co', 45.00),
('Elastic Bandages', 'consumable', 1200, 800, 'rolls', 'First Aid Co', 65.00),
('Medical Tape', 'consumable', 1800, 1200, 'rolls', 'MedSupply India', 35.00),

-- Miscellaneous
('Disposable Syringes 5ml', 'consumable', 8500, 6000, 'boxes', 'MedSupply India', 80.00),
('Disposable Syringes 10ml', 'consumable', 6500, 4500, 'boxes', 'MedSupply India', 95.00),
('IV Cannulas (Various)', 'consumable', 3800, 2500, 'boxes', 'MedSupply India', 120.00),
('Nasogastric Tubes', 'consumable', 650, 400, 'units', 'MedSupply India', 85.00),
('Urinary Catheters', 'consumable', 850, 600, 'units', 'MedSupply India', 120.00),
('Thermometer Probe Covers', 'consumable', 2500, 1500, 'boxes', 'MedSupply India', 45.00);

-- ============================================
-- EQUIPMENT (Major medical equipment)
-- ============================================

INSERT INTO equipment (equipment_name, equipment_type, status, location, last_maintenance) VALUES
-- Ventilators (15 units)
('Ventilator-ICU-001', 'ventilator', 'operational', 'ICU-Ward-A', NOW() - INTERVAL '12 days'),
('Ventilator-ICU-002', 'ventilator', 'operational', 'ICU-Ward-A', NOW() - INTERVAL '8 days'),
('Ventilator-ICU-003', 'ventilator', 'operational', 'ICU-Ward-B', NOW() - INTERVAL '15 days'),
('Ventilator-ICU-004', 'ventilator', 'operational', 'ICU-Ward-B', NOW() - INTERVAL '10 days'),
('Ventilator-ICU-005', 'ventilator', 'operational', 'ICU-Ward-C', NOW() - INTERVAL '20 days'),
('Ventilator-ICU-006', 'ventilator', 'operational', 'ICU-Ward-C', NOW() - INTERVAL '18 days'),
('Ventilator-ICU-007', 'ventilator', 'maintenance', 'Maintenance Bay', NOW() - INTERVAL '2 days'),
('Ventilator-ER-001', 'ventilator', 'operational', 'Emergency Room', NOW() - INTERVAL '25 days'),
('Ventilator-ER-002', 'ventilator', 'operational', 'Emergency Room', NOW() - INTERVAL '14 days'),
('Ventilator-ER-003', 'ventilator', 'operational', 'Emergency Room', NOW() - INTERVAL '22 days'),
('Ventilator-PORT-001', 'ventilator', 'operational', 'Equipment Store', NOW() - INTERVAL '5 days'),
('Ventilator-PORT-002', 'ventilator', 'operational', 'Equipment Store', NOW() - INTERVAL '7 days'),
('Ventilator-PORT-003', 'ventilator', 'operational', 'Equipment Store', NOW() - INTERVAL '9 days'),
('Ventilator-SURG-001', 'ventilator', 'operational', 'Surgery-OR-1', NOW() - INTERVAL '16 days'),
('Ventilator-SURG-002', 'ventilator', 'operational', 'Surgery-OR-2', NOW() - INTERVAL '11 days'),

-- X-Ray Machines (5 units)
('X-Ray-RAD-001', 'xray', 'operational', 'Radiology-Room-1', NOW() - INTERVAL '35 days'),
('X-Ray-RAD-002', 'xray', 'operational', 'Radiology-Room-2', NOW() - INTERVAL '28 days'),
('X-Ray-ER-001', 'xray', 'operational', 'ER-Imaging', NOW() - INTERVAL '42 days'),
('X-Ray-PORT-001', 'xray', 'operational', 'Equipment Store', NOW() - INTERVAL '18 days'),
('X-Ray-SURG-001', 'xray', 'maintenance', 'Surgery-Imaging', NOW() - INTERVAL '3 days'),

-- CT Scanners (2 units)
('CT-Scanner-001', 'ct_scanner', 'operational', 'Radiology-CT-Suite', NOW() - INTERVAL '45 days'),
('CT-Scanner-002', 'ct_scanner', 'operational', 'Emergency-Imaging', NOW() - INTERVAL '38 days'),

-- MRI Machines (1 unit)
('MRI-Machine-001', 'mri', 'operational', 'Radiology-MRI-Suite', NOW() - INTERVAL '60 days'),

-- Ultrasound Machines (8 units)
('Ultrasound-OB-001', 'ultrasound', 'operational', 'Maternity-Ward', NOW() - INTERVAL '25 days'),
('Ultrasound-OB-002', 'ultrasound', 'operational', 'Maternity-Ward', NOW() - INTERVAL '30 days'),
('Ultrasound-ER-001', 'ultrasound', 'operational', 'Emergency Room', NOW() - INTERVAL '20 days'),
('Ultrasound-RAD-001', 'ultrasound', 'operational', 'Radiology-Room-3', NOW() - INTERVAL '35 days'),
('Ultrasound-CARD-001', 'ultrasound', 'operational', 'Cardiology-Lab', NOW() - INTERVAL '22 days'),
('Ultrasound-PORT-001', 'ultrasound', 'operational', 'Equipment Store', NOW() - INTERVAL '15 days'),
('Ultrasound-PORT-002', 'ultrasound', 'operational', 'Equipment Store', NOW() - INTERVAL '18 days'),
('Ultrasound-GEN-001', 'ultrasound', 'maintenance', 'General-Ward-3', NOW() - INTERVAL '4 days'),

-- ECG Machines (12 units)
('ECG-ER-001', 'ecg', 'operational', 'ER-Bay-1', NOW() - INTERVAL '10 days'),
('ECG-ER-002', 'ecg', 'operational', 'ER-Bay-2', NOW() - INTERVAL '12 days'),
('ECG-ER-003', 'ecg', 'maintenance', 'Maintenance Bay', NOW() - INTERVAL '2 days'),
('ECG-ICU-001', 'ecg', 'operational', 'ICU-Ward-A', NOW() - INTERVAL '8 days'),
('ECG-ICU-002', 'ecg', 'operational', 'ICU-Ward-B', NOW() - INTERVAL '15 days'),
('ECG-CARD-001', 'ecg', 'operational', 'Cardiology-Lab', NOW() - INTERVAL '18 days'),
('ECG-CARD-002', 'ecg', 'operational', 'Cardiology-Lab', NOW() - INTERVAL '22 days'),
('ECG-GEN-001', 'ecg', 'operational', 'General-Ward-1', NOW() - INTERVAL '14 days'),
('ECG-GEN-002', 'ecg', 'operational', 'General-Ward-2', NOW() - INTERVAL '16 days'),
('ECG-PORT-001', 'ecg', 'operational', 'Equipment Store', NOW() - INTERVAL '9 days'),
('ECG-PORT-002', 'ecg', 'operational', 'Equipment Store', NOW() - INTERVAL '11 days'),
('ECG-PORT-003', 'ecg', 'operational', 'Equipment Store', NOW() - INTERVAL '13 days'),

-- Defibrillators (10 units)
('Defibrillator-ER-001', 'defibrillator', 'operational', 'ER-Bay-1', NOW() - INTERVAL '20 days'),
('Defibrillator-ER-002', 'defibrillator', 'operational', 'ER-Bay-2', NOW() - INTERVAL '18 days'),
('Defibrillator-ICU-001', 'defibrillator', 'operational', 'ICU-Ward-A', NOW() - INTERVAL '25 days'),
('Defibrillator-ICU-002', 'defibrillator', 'operational', 'ICU-Ward-B', NOW() - INTERVAL '22 days'),
('Defibrillator-CARD-001', 'defibrillator', 'operational', 'Cardiology-Lab', NOW() - INTERVAL '15 days'),
('Defibrillator-SURG-001', 'defibrillator', 'operational', 'Surgery-OR-1', NOW() - INTERVAL '30 days'),
('Defibrillator-SURG-002', 'defibrillator', 'operational', 'Surgery-OR-2', NOW() - INTERVAL '28 days'),
('Defibrillator-PORT-001', 'defibrillator', 'operational', 'Equipment Store', NOW() - INTERVAL '12 days'),
('Defibrillator-PORT-002', 'defibrillator', 'operational', 'Equipment Store', NOW() - INTERVAL '14 days'),
('Defibrillator-GEN-001', 'defibrillator', 'maintenance', 'Maintenance Bay', NOW() - INTERVAL '3 days'),

-- Dialysis Machines (6 units)
('Dialysis-001', 'dialysis', 'operational', 'Dialysis-Center', NOW() - INTERVAL '15 days'),
('Dialysis-002', 'dialysis', 'operational', 'Dialysis-Center', NOW() - INTERVAL '18 days'),
('Dialysis-003', 'dialysis', 'operational', 'Dialysis-Center', NOW() - INTERVAL '20 days'),
('Dialysis-004', 'dialysis', 'operational', 'Dialysis-Center', NOW() - INTERVAL '12 days'),
('Dialysis-005', 'dialysis', 'operational', 'Dialysis-Center', NOW() - INTERVAL '25 days'),
('Dialysis-006', 'dialysis', 'maintenance', 'Maintenance Bay', NOW() - INTERVAL '4 days'),

-- Infusion Pumps (50 units - distributed)
('Infusion-Pump-ICU-001', 'infusion_pump', 'operational', 'ICU-Ward-A', NOW() - INTERVAL '10 days'),
('Infusion-Pump-ICU-002', 'infusion_pump', 'operational', 'ICU-Ward-A', NOW() - INTERVAL '12 days'),
('Infusion-Pump-ICU-003', 'infusion_pump', 'operational', 'ICU-Ward-B', NOW() - INTERVAL '8 days'),
('Infusion-Pump-ICU-004', 'infusion_pump', 'operational', 'ICU-Ward-B', NOW() - INTERVAL '15 days'),
('Infusion-Pump-ICU-005', 'infusion_pump', 'operational', 'ICU-Ward-C', NOW() - INTERVAL '11 days');
-- Additional infusion pumps abbreviated for brevity

-- ============================================
-- PATIENT QUEUE (Current waiting patients)
-- ============================================

INSERT INTO patient_queue (patient_name, department, priority, estimated_wait_time, status) VALUES
('Rajesh Kumar', 'ER', 'critical', 0, 'in_progress'),
('Anita Sharma', 'ER', 'high', 8, 'waiting'),
('Vikram Singh', 'ER', 'high', 12, 'waiting'),
('Priya Desai', 'ER', 'medium', 25, 'waiting'),
('Suresh Patel', 'ER', 'medium', 30, 'waiting'),
('Meena Reddy', 'General', 'low', 45, 'waiting'),
('Arun Kumar', 'General', 'medium', 35, 'waiting'),
('Lakshmi Nair', 'Pediatric', 'high', 15, 'waiting'),
('Karthik Iyer', 'Pediatric', 'medium', 40, 'waiting'),
('Divya Joshi', 'Cardiology', 'high', 20, 'waiting'),
('Prakash Gupta', 'Surgical', 'medium', 50, 'waiting'),
('Sunita Mehta', 'Maternity', 'high', 10, 'in_progress');

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Total Bed Count by Department
SELECT department, COUNT(*) as total_beds, 
       SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) as available_beds,
       SUM(CASE WHEN status = 'occupied' THEN 1 ELSE 0 END) as occupied_beds
FROM beds 
GROUP BY department 
ORDER BY department;

-- Staff Summary
SELECT role, COUNT(*) as total_count,
       SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) as available_count
FROM staff
GROUP BY role
ORDER BY role;

-- Critical Inventory Items
SELECT item_name, current_stock, minimum_threshold,
       CASE 
           WHEN current_stock < minimum_threshold THEN 'REORDER NEEDED'
           WHEN current_stock < minimum_threshold * 1.2 THEN 'LOW STOCK'
           ELSE 'OK'
       END as stock_status
FROM inventory
WHERE current_stock < minimum_threshold * 1.5
ORDER BY (current_stock::float / minimum_threshold) ASC;

-- Equipment Status
SELECT equipment_type, COUNT(*) as total_units,
       SUM(CASE WHEN status = 'operational' THEN 1 ELSE 0 END) as operational,
       SUM(CASE WHEN status = 'maintenance' THEN 1 ELSE 0 END) as in_maintenance
FROM equipment
GROUP BY equipment_type
ORDER BY equipment_type;
