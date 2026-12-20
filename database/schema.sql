-- =============================================================================
-- Online Complaint Management System for Gram Panchayat
-- MySQL 8.0+ Database Schema Script
-- =============================================================================

CREATE DATABASE IF NOT EXISTS gram_panchayat_cms
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE gram_panchayat_cms;

-- -----------------------------------------------------------------------------
-- 1. Gram Panchayat Offices Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS panchayats (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    office_code VARCHAR(30) NOT NULL,
    name VARCHAR(150) NOT NULL,
    taluk VARCHAR(100) NOT NULL,
    district VARCHAR(100) NOT NULL,
    address VARCHAR(300) NOT NULL,
    contact_phone VARCHAR(20) NULL,
    contact_email VARCHAR(150) NULL,
    active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_panchayats_code UNIQUE (office_code),
    CONSTRAINT uk_panchayats_name UNIQUE (name)
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 2. Citizens Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS citizens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    panchayat_id BIGINT NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    mobile_number VARCHAR(15) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    village_name VARCHAR(120) NOT NULL,
    address VARCHAR(300) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_citizens_mobile UNIQUE (mobile_number),
    CONSTRAINT uk_citizens_email UNIQUE (email),
    CONSTRAINT fk_citizens_panchayat FOREIGN KEY (panchayat_id)
        REFERENCES panchayats (id) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 3. Admins / Village Officials Table (1 login per Gram Panchayat office)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admins (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    panchayat_id BIGINT NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    username VARCHAR(80) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    designation VARCHAR(120) NOT NULL,
    mobile_number VARCHAR(15) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_admins_username UNIQUE (username),
    CONSTRAINT uk_admins_email UNIQUE (email),
    CONSTRAINT uk_admins_mobile UNIQUE (mobile_number),
    CONSTRAINT uk_admins_panchayat UNIQUE (panchayat_id),
    CONSTRAINT fk_admins_panchayat FOREIGN KEY (panchayat_id)
        REFERENCES panchayats (id) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 4. Complaint Categories Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS complaint_categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255) NULL,
    active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_complaint_categories_name UNIQUE (name)
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 5. Departments Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS departments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    description VARCHAR(255) NULL,
    contact_email VARCHAR(150) NULL,
    contact_phone VARCHAR(20) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_departments_name UNIQUE (name)
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 6. Responsible Officials Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS officials (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    designation VARCHAR(120) NOT NULL,
    mobile_number VARCHAR(15) NOT NULL,
    email VARCHAR(150) NULL,
    department_id BIGINT NOT NULL,
    active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_officials_mobile UNIQUE (mobile_number),
    CONSTRAINT fk_officials_department FOREIGN KEY (department_id)
        REFERENCES departments (id) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 7. Complaints Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS complaints (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_code VARCHAR(30) NOT NULL,
    panchayat_id BIGINT NOT NULL,
    citizen_id BIGINT NOT NULL,
    category_id BIGINT NOT NULL,
    title VARCHAR(180) NOT NULL,
    description TEXT NOT NULL,
    village_name VARCHAR(120) NOT NULL,
    location_details VARCHAR(255) NOT NULL,
    latitude DECIMAL(10, 7) NULL,
    longitude DECIMAL(10, 7) NULL,
    image_path VARCHAR(255) NULL,
    resolved_image_path VARCHAR(255) NULL,
    department_id BIGINT NULL,
    official_id BIGINT NULL,
    status ENUM('SUBMITTED', 'VERIFIED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED')
        NOT NULL DEFAULT 'SUBMITTED',
    admin_remarks TEXT NULL,
    resolution_remarks TEXT NULL,
    submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_complaints_code UNIQUE (complaint_code),
    CONSTRAINT fk_complaints_panchayat FOREIGN KEY (panchayat_id)
        REFERENCES panchayats (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_complaints_citizen FOREIGN KEY (citizen_id)
        REFERENCES citizens (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_complaints_category FOREIGN KEY (category_id)
        REFERENCES complaint_categories (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_complaints_department FOREIGN KEY (department_id)
        REFERENCES departments (id) ON UPDATE CASCADE ON DELETE SET NULL,
    CONSTRAINT fk_complaints_official FOREIGN KEY (official_id)
        REFERENCES officials (id) ON UPDATE CASCADE ON DELETE SET NULL,
    INDEX idx_complaints_panchayat (panchayat_id),
    INDEX idx_complaints_status (status),
    INDEX idx_complaints_village (village_name),
    INDEX idx_complaints_citizen (citizen_id),
    INDEX idx_complaints_category (category_id)
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 8. Complaint Status History Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS complaint_status_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_id BIGINT NOT NULL,
    status ENUM('SUBMITTED', 'VERIFIED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED') NOT NULL,
    remarks TEXT NULL,
    updated_by_role ENUM('CITIZEN', 'ADMIN') NOT NULL,
    updated_by_name VARCHAR(120) NOT NULL,
    changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_status_history_complaint FOREIGN KEY (complaint_id)
        REFERENCES complaints (id) ON UPDATE CASCADE ON DELETE CASCADE,
    INDEX idx_status_history_complaint (complaint_id, changed_at)
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 9. Feedback Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS feedback (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_id BIGINT NOT NULL,
    citizen_id BIGINT NOT NULL,
    rating TINYINT NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_feedback_complaint UNIQUE (complaint_id),
    CONSTRAINT chk_feedback_rating CHECK (rating BETWEEN 1 AND 5),
    CONSTRAINT fk_feedback_complaint FOREIGN KEY (complaint_id)
        REFERENCES complaints (id) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_feedback_citizen FOREIGN KEY (citizen_id)
        REFERENCES citizens (id) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- -----------------------------------------------------------------------------
-- 10. Citizen Notifications Table
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    citizen_id BIGINT NOT NULL,
    complaint_code VARCHAR(30) NOT NULL,
    title VARCHAR(180) NOT NULL,
    message TEXT NOT NULL,
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notifications_citizen FOREIGN KEY (citizen_id)
        REFERENCES citizens (id) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;
