-- =============================================================================
-- Online Complaint Management System for Gram Panchayat
-- Seed Data Script (Panchayat Offices, Categories, Departments, Officials)
-- Note: Office admins, sample citizens, and sample complaints with BCrypt-hashed
-- passwords are also idempotently initialized by DataInitializer on startup.
-- =============================================================================

USE gram_panchayat_cms;

-- -----------------------------------------------------------------------------
-- Gram Panchayat Offices
-- -----------------------------------------------------------------------------
INSERT INTO panchayats (office_code, name, taluk, district, address, contact_phone, contact_email, active)
VALUES
    ('GP-OFF-101', 'Rampura Gram Panchayat', 'Hoskote', 'Bengaluru Rural', 'Gram Panchayat Bhavan, Main Road, Rampura', '080-23451011', 'rampura.gp@gov.in', 1),
    ('GP-OFF-102', 'Hosahalli Gram Panchayat', 'Nelamangala', 'Bengaluru Rural', 'Panchayat Office Complex, Temple Street, Hosahalli', '080-23451022', 'hosahalli.gp@gov.in', 1),
    ('GP-OFF-103', 'Belur Gram Panchayat', 'Belur', 'Hassan', 'Panchayat Kendra, Station Road, Belur', '08177-222103', 'belur.gp@gov.in', 1),
    ('GP-OFF-104', 'Kengeri Rural Gram Panchayat', 'Bengaluru South', 'Bengaluru Urban', 'Civic Seva Bhavan, Ward 1, Kengeri Rural', '080-23451044', 'kengerirural.gp@gov.in', 1),
    ('GP-OFF-105', 'Devanahalli Gram Panchayat', 'Devanahalli', 'Bengaluru Rural', 'Old Fort Road, Panchayat Bhavan, Devanahalli', '080-23451055', 'devanahalli.gp@gov.in', 1)
ON DUPLICATE KEY UPDATE name = VALUES(name), taluk = VALUES(taluk), district = VALUES(district);

-- -----------------------------------------------------------------------------
-- Complaint Categories (exact 7 categories)
-- -----------------------------------------------------------------------------
INSERT INTO complaint_categories (name, description, active)
VALUES
    ('Water Supply', 'Drinking water pipeline leaks, irregular supply, borewell and overhead tank issues', 1),
    ('Roads and Infrastructure', 'Damaged village roads, potholes, culverts, speed breakers, and public buildings', 1),
    ('Street Lights', 'Non-functional LED street lights, broken poles, and dark stretches', 1),
    ('Drainage', 'Blocked storm-water drains, open drain overflow, and culvert cleaning', 1),
    ('Sanitation', 'Solid waste collection, public toilet maintenance, and village cleanliness', 1),
    ('Electricity', 'Transformer faults, low voltage, loose wires, and Panchayat power lines', 1),
    ('Other', 'Other civic grievances falling under Gram Panchayat jurisdiction', 1)
ON DUPLICATE KEY UPDATE description = VALUES(description);

-- -----------------------------------------------------------------------------
-- Departments
-- -----------------------------------------------------------------------------
INSERT INTO departments (name, description, contact_email, contact_phone)
VALUES
    ('Rural Water Supply & Sanitation Dept', 'Handles drinking water pipelines, borewells, and village sanitation', 'water.sanitation@gpportal.gov.in', '080-23451001'),
    ('Public Works & Roads Dept', 'Maintains Gram Panchayat roads, drainage channels, and civic structures', 'pwd.roads@gpportal.gov.in', '080-23451002'),
    ('Rural Electrification & Street Lighting Dept', 'Manages street lights, Panchayat power connections, and electrical safety', 'electricity@gpportal.gov.in', '080-23451003'),
    ('General Civic Administration Dept', 'Handles general Panchayat grievances and cross-department coordination', 'admin.civic@gpportal.gov.in', '080-23451004')
ON DUPLICATE KEY UPDATE description = VALUES(description);

-- -----------------------------------------------------------------------------
-- Responsible Officials
-- -----------------------------------------------------------------------------
INSERT INTO officials (full_name, designation, mobile_number, email, department_id, active)
SELECT 'Ramesh Gowda', 'Waterman & Pipeline Supervisor', '9845011001', 'ramesh.gowda@gpportal.gov.in', d.id, 1
FROM departments d WHERE d.name = 'Rural Water Supply & Sanitation Dept'
AND NOT EXISTS (SELECT 1 FROM officials o WHERE o.mobile_number = '9845011001');

INSERT INTO officials (full_name, designation, mobile_number, email, department_id, active)
SELECT 'Lakshmi Devi', 'Sanitation Inspector', '9845011002', 'lakshmi.devi@gpportal.gov.in', d.id, 1
FROM departments d WHERE d.name = 'Rural Water Supply & Sanitation Dept'
AND NOT EXISTS (SELECT 1 FROM officials o WHERE o.mobile_number = '9845011002');

INSERT INTO officials (full_name, designation, mobile_number, email, department_id, active)
SELECT 'Suresh Kulkarni', 'Junior Engineer (Civil)', '9845011003', 'suresh.kulkarni@gpportal.gov.in', d.id, 1
FROM departments d WHERE d.name = 'Public Works & Roads Dept'
AND NOT EXISTS (SELECT 1 FROM officials o WHERE o.mobile_number = '9845011003');

INSERT INTO officials (full_name, designation, mobile_number, email, department_id, active)
SELECT 'Manjunath Naik', 'Electrical Lineman & Lighting Officer', '9845011004', 'manjunath.naik@gpportal.gov.in', d.id, 1
FROM departments d WHERE d.name = 'Rural Electrification & Street Lighting Dept'
AND NOT EXISTS (SELECT 1 FROM officials o WHERE o.mobile_number = '9845011004');

INSERT INTO officials (full_name, designation, mobile_number, email, department_id, active)
SELECT 'Kavitha Hegde', 'Panchayat Secretary Assistant', '9845011005', 'kavitha.hegde@gpportal.gov.in', d.id, 1
FROM departments d WHERE d.name = 'General Civic Administration Dept'
AND NOT EXISTS (SELECT 1 FROM officials o WHERE o.mobile_number = '9845011005');
