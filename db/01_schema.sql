CREATE DATABASE IF NOT EXISTS smart_voip CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE smart_voip;

CREATE TABLE IF NOT EXISTS Users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(60) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('Administrator','Network Administrator','Support Agent','Customer') NOT NULL,
  customer_id INT NULL,
  last_login_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Customers (
  customer_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  type ENUM('Hotel','Restaurant','Company') NOT NULL,
  contact_info VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Branches (
  branch_id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  address VARCHAR(255),
  CONSTRAINT fk_branch_customer FOREIGN KEY (customer_id) REFERENCES Customers(customer_id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Employees (
  employee_id INT AUTO_INCREMENT PRIMARY KEY,
  branch_id INT NOT NULL,
  name VARCHAR(120) NOT NULL,
  job_title VARCHAR(100),
  CONSTRAINT fk_employee_branch FOREIGN KEY (branch_id) REFERENCES Branches(branch_id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Extensions (
  extension_id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  extension_number VARCHAR(10) NOT NULL UNIQUE,
  CONSTRAINT fk_extension_employee FOREIGN KEY (employee_id) REFERENCES Employees(employee_id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Devices (
  device_id INT AUTO_INCREMENT PRIMARY KEY,
  branch_id INT NOT NULL,
  extension_id INT NULL,
  name VARCHAR(150) NOT NULL,
  status ENUM('Online','Offline','Warning') NOT NULL DEFAULT 'Online',
  last_maintenance_date DATE NULL,
  next_maintenance_date DATE NULL,
  warranty_end_date DATE NULL,
  supplier VARCHAR(150) NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_device_branch FOREIGN KEY (branch_id) REFERENCES Branches(branch_id) ON DELETE RESTRICT,
  CONSTRAINT fk_device_extension FOREIGN KEY (extension_id) REFERENCES Extensions(extension_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Tickets (
  ticket_id INT AUTO_INCREMENT PRIMARY KEY,
  branch_id INT NOT NULL,
  device_id INT NULL,
  assigned_to INT NULL,
  description TEXT NOT NULL,
  priority ENUM('Low','Medium','High') NOT NULL DEFAULT 'Medium',
  status ENUM('Open','In Progress','Resolved','Closed') NOT NULL DEFAULT 'Open',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  first_response_due DATETIME NULL,
  resolution_due DATETIME NULL,
  first_response_at DATETIME NULL,
  resolved_at DATETIME NULL,
  escalation_level INT NOT NULL DEFAULT 0,
  escalated_to INT NULL,
  escalated_at DATETIME NULL,
  created_by INT NULL,
  CONSTRAINT fk_ticket_branch FOREIGN KEY (branch_id) REFERENCES Branches(branch_id) ON DELETE RESTRICT,
  CONSTRAINT fk_ticket_device FOREIGN KEY (device_id) REFERENCES Devices(device_id) ON DELETE SET NULL,
  CONSTRAINT fk_ticket_assignee FOREIGN KEY (assigned_to) REFERENCES Users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS TicketHistory (
  history_id INT AUTO_INCREMENT PRIMARY KEY,
  ticket_id INT NOT NULL,
  old_status VARCHAR(30) NULL,
  new_status VARCHAR(30) NOT NULL,
  changed_by INT NULL,
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_history_ticket FOREIGN KEY (ticket_id) REFERENCES Tickets(ticket_id) ON DELETE CASCADE,
  CONSTRAINT fk_history_user FOREIGN KEY (changed_by) REFERENCES Users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS AuditLog (
  log_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  username VARCHAR(60) NOT NULL,
  action VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ===== Upgrade: SLA, maintenance, knowledge base, notifications, comments, attachments =====
-- (server.js also applies these idempotently on startup for existing databases)
CREATE TABLE IF NOT EXISTS KnowledgeBase (
  kb_id INT AUTO_INCREMENT PRIMARY KEY,
  category VARCHAR(80) NOT NULL,
  title VARCHAR(180) NOT NULL,
  symptoms TEXT,
  solution TEXT NOT NULL,
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_kb_user FOREIGN KEY (created_by) REFERENCES Users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Notifications (
  notification_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  type VARCHAR(40) NOT NULL DEFAULT 'info',
  title VARCHAR(180) NOT NULL,
  message VARCHAR(500),
  ticket_id INT NULL,
  device_id INT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS TicketComments (
  comment_id INT AUTO_INCREMENT PRIMARY KEY,
  ticket_id INT NOT NULL,
  user_id INT NULL,
  comment TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_comment_ticket FOREIGN KEY (ticket_id) REFERENCES Tickets(ticket_id) ON DELETE CASCADE,
  CONSTRAINT fk_comment_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS TicketAttachments (
  attachment_id INT AUTO_INCREMENT PRIMARY KEY,
  ticket_id INT NOT NULL,
  uploaded_by INT NULL,
  original_name VARCHAR(255) NOT NULL,
  stored_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(120),
  file_size INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_attach_ticket FOREIGN KEY (ticket_id) REFERENCES Tickets(ticket_id) ON DELETE CASCADE,
  CONSTRAINT fk_attach_user FOREIGN KEY (uploaded_by) REFERENCES Users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS SlaPolicies (
  priority ENUM('Low','Medium','High') PRIMARY KEY,
  response_hours INT NOT NULL,
  resolution_hours INT NOT NULL
) ENGINE=InnoDB;

-- ===== Upgrade existing v1 tables: add new columns if missing =====
SET @s = (SELECT IF(COUNT(*)=0,
  'ALTER TABLE Devices ADD COLUMN last_maintenance_date DATE NULL',
  'DO 0') FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Devices'
    AND COLUMN_NAME='last_maintenance_date');
PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @s = (SELECT IF(COUNT(*)=0,
  'ALTER TABLE Devices ADD COLUMN next_maintenance_date DATE NULL',
  'DO 0') FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Devices'
    AND COLUMN_NAME='next_maintenance_date');
PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @s = (SELECT IF(COUNT(*)=0,
  'ALTER TABLE Tickets ADD COLUMN first_response_due DATETIME NULL',
  'DO 0') FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Tickets'
    AND COLUMN_NAME='first_response_due');
PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @s = (SELECT IF(COUNT(*)=0,
  'ALTER TABLE Tickets ADD COLUMN resolution_due DATETIME NULL',
  'DO 0') FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Tickets'
    AND COLUMN_NAME='resolution_due');
PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @s = (SELECT IF(COUNT(*)=0,
  'ALTER TABLE Tickets ADD COLUMN first_response_at DATETIME NULL',
  'DO 0') FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Tickets'
    AND COLUMN_NAME='first_response_at');
PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @s = (SELECT IF(COUNT(*)=0,
  'ALTER TABLE Tickets ADD COLUMN resolved_at DATETIME NULL',
  'DO 0') FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Tickets'
    AND COLUMN_NAME='resolved_at');
PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- ===== Upgrade v3: contracts, extension history, user activity =====
CREATE TABLE IF NOT EXISTS Contracts (
  contract_id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  service_type VARCHAR(120) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status ENUM('Active','Expired','Pending','Cancelled') NOT NULL DEFAULT 'Active',
  notes VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_contract_customer FOREIGN KEY (customer_id) REFERENCES Customers(customer_id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ExtensionHistory (
  history_id INT AUTO_INCREMENT PRIMARY KEY,
  extension_id INT NULL,
  extension_number VARCHAR(10) NOT NULL,
  action VARCHAR(80) NOT NULL,
  old_value VARCHAR(255) NULL,
  new_value VARCHAR(255) NULL,
  changed_by INT NULL,
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_exthist_user FOREIGN KEY (changed_by) REFERENCES Users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS UserSessions (
  session_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  login_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  logout_at TIMESTAMP NULL,
  CONSTRAINT fk_session_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ===== Upgrade existing tables (v3): guarded column additions =====
-- Role enum must include Customer before any Customer user is seeded.
ALTER TABLE Users MODIFY role ENUM('Administrator','Network Administrator','Support Agent','Customer') NOT NULL;

SET @s = (SELECT IF(COUNT(*)=0,
  'ALTER TABLE Users ADD COLUMN customer_id INT NULL',
  'DO 0') FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Users'
    AND COLUMN_NAME='customer_id');
PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @s = (SELECT IF(COUNT(*)=0,
  'ALTER TABLE Users ADD COLUMN last_login_at TIMESTAMP NULL',
  'DO 0') FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Users'
    AND COLUMN_NAME='last_login_at');
PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @s = (SELECT IF(COUNT(*)=0,
  'ALTER TABLE Devices ADD COLUMN warranty_end_date DATE NULL',
  'DO 0') FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Devices'
    AND COLUMN_NAME='warranty_end_date');
PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @s = (SELECT IF(COUNT(*)=0,
  'ALTER TABLE Devices ADD COLUMN supplier VARCHAR(150) NULL',
  'DO 0') FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Devices'
    AND COLUMN_NAME='supplier');
PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @s = (SELECT IF(COUNT(*)=0,
  'ALTER TABLE Tickets ADD COLUMN escalation_level INT NOT NULL DEFAULT 0',
  'DO 0') FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Tickets'
    AND COLUMN_NAME='escalation_level');
PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @s = (SELECT IF(COUNT(*)=0,
  'ALTER TABLE Tickets ADD COLUMN escalated_to INT NULL',
  'DO 0') FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Tickets'
    AND COLUMN_NAME='escalated_to');
PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @s = (SELECT IF(COUNT(*)=0,
  'ALTER TABLE Tickets ADD COLUMN escalated_at DATETIME NULL',
  'DO 0') FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Tickets'
    AND COLUMN_NAME='escalated_at');
PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @s = (SELECT IF(COUNT(*)=0,
  'ALTER TABLE Tickets ADD COLUMN created_by INT NULL',
  'DO 0') FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Tickets'
    AND COLUMN_NAME='created_by');
PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- ===== v4 use-case alignment + suggested ideas =====
-- New tables first; every column below is added before 02_seed.sql uses it.
CREATE TABLE IF NOT EXISTS Settings (
  setting_key VARCHAR(80) PRIMARY KEY,
  setting_value VARCHAR(500) NULL,
  description VARCHAR(255) NULL,
  updated_by INT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS RolePermissions (
  role ENUM('Administrator','Network Administrator','Support Agent','Customer') NOT NULL,
  module VARCHAR(50) NOT NULL,
  can_view TINYINT(1) NOT NULL DEFAULT 0,
  can_create TINYINT(1) NOT NULL DEFAULT 0,
  can_edit TINYINT(1) NOT NULL DEFAULT 0,
  can_delete TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY(role,module)
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS ChatMessages (
  message_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_chat_user FOREIGN KEY(user_id) REFERENCES Users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS EmailOutbox (
  email_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  recipient VARCHAR(180) NULL,
  subject VARCHAR(220) NOT NULL,
  body TEXT NULL,
  status ENUM('Queued','Sent','Failed') NOT NULL DEFAULT 'Queued',
  error_message VARCHAR(255) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  sent_at TIMESTAMP NULL,
  CONSTRAINT fk_email_user FOREIGN KEY(user_id) REFERENCES Users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS ScheduledReports (
  schedule_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  frequency ENUM('Weekly','Monthly') NOT NULL DEFAULT 'Weekly',
  day_of_week INT NOT NULL DEFAULT 1,
  run_time TIME NOT NULL DEFAULT '09:00:00',
  customer_id INT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  last_run_at TIMESTAMP NULL,
  next_run_at TIMESTAMP NULL,
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_sched_customer FOREIGN KEY(customer_id) REFERENCES Customers(customer_id) ON DELETE SET NULL,
  CONSTRAINT fk_sched_user FOREIGN KEY(created_by) REFERENCES Users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS ReportSnapshots (
  snapshot_id INT AUTO_INCREMENT PRIMARY KEY,
  schedule_id INT NULL,
  title VARCHAR(180) NOT NULL,
  period_from DATE NULL,
  period_to DATE NULL,
  content LONGTEXT NOT NULL,
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_snapshot_schedule FOREIGN KEY(schedule_id) REFERENCES ScheduledReports(schedule_id) ON DELETE SET NULL,
  CONSTRAINT fk_snapshot_user FOREIGN KEY(created_by) REFERENCES Users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;
CREATE TABLE IF NOT EXISTS CustomerMilestones (
  milestone_id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  title VARCHAR(180) NOT NULL,
  notes TEXT NULL,
  milestone_date DATE NOT NULL,
  created_by INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_milestone_customer FOREIGN KEY(customer_id) REFERENCES Customers(customer_id) ON DELETE CASCADE,
  CONSTRAINT fk_milestone_user FOREIGN KEY(created_by) REFERENCES Users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Priority/SLA: Critical + fractional response hours (30 minutes = 0.50).
ALTER TABLE Tickets MODIFY priority ENUM('Low','Medium','High','Critical') NOT NULL DEFAULT 'Medium';
ALTER TABLE SlaPolicies MODIFY priority ENUM('Low','Medium','High','Critical') NOT NULL;
ALTER TABLE SlaPolicies MODIFY response_hours DECIMAL(6,2) NOT NULL;
ALTER TABLE SlaPolicies MODIFY resolution_hours DECIMAL(6,2) NOT NULL;
INSERT IGNORE INTO SlaPolicies(priority,response_hours,resolution_hours) VALUES('Critical',0.50,2),('High',1,4),('Medium',4,24),('Low',24,72);

-- Guarded v4 columns (safe on the database already created on Omar's laptop).
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Users ADD COLUMN full_name VARCHAR(150) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Users' AND COLUMN_NAME='full_name'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Users ADD COLUMN email VARCHAR(180) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Users' AND COLUMN_NAME='email'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Users ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Users' AND COLUMN_NAME='is_active'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Users ADD COLUMN failed_login_attempts INT NOT NULL DEFAULT 0','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Users' AND COLUMN_NAME='failed_login_attempts'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Users ADD COLUMN locked_until DATETIME NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Users' AND COLUMN_NAME='locked_until'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Customers ADD COLUMN tax_code VARCHAR(60) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Customers' AND COLUMN_NAME='tax_code'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Customers ADD COLUMN registration_code VARCHAR(60) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Customers' AND COLUMN_NAME='registration_code'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Customers ADD COLUMN contract_status VARCHAR(40) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Customers' AND COLUMN_NAME='contract_status'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Customers ADD COLUMN notes TEXT NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Customers' AND COLUMN_NAME='notes'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Customers ADD COLUMN primary_contact_name VARCHAR(150) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Customers' AND COLUMN_NAME='primary_contact_name'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Customers ADD COLUMN primary_contact_phone VARCHAR(50) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Customers' AND COLUMN_NAME='primary_contact_phone'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Customers ADD COLUMN primary_contact_email VARCHAR(180) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Customers' AND COLUMN_NAME='primary_contact_email'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Customers ADD COLUMN technical_contact_name VARCHAR(150) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Customers' AND COLUMN_NAME='technical_contact_name'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Customers ADD COLUMN technical_contact_phone VARCHAR(50) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Customers' AND COLUMN_NAME='technical_contact_phone'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Customers ADD COLUMN technical_contact_email VARCHAR(180) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Customers' AND COLUMN_NAME='technical_contact_email'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Branches ADD COLUMN code VARCHAR(40) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Branches' AND COLUMN_NAME='code'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Branches ADD COLUMN city VARCHAR(100) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Branches' AND COLUMN_NAME='city'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Branches ADD COLUMN network_subnet VARCHAR(60) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Branches' AND COLUMN_NAME='network_subnet'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Branches ADD COLUMN network_notes TEXT NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Branches' AND COLUMN_NAME='network_notes'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Branches ADD COLUMN latitude DECIMAL(10,7) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Branches' AND COLUMN_NAME='latitude'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Branches ADD COLUMN longitude DECIMAL(10,7) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Branches' AND COLUMN_NAME='longitude'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Employees ADD COLUMN department VARCHAR(100) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Employees' AND COLUMN_NAME='department'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Employees ADD COLUMN email VARCHAR(180) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Employees' AND COLUMN_NAME='email'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Employees ADD COLUMN status ENUM(''Active'',''On Leave'',''Inactive'') NOT NULL DEFAULT ''Active''','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Employees' AND COLUMN_NAME='status'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Extensions ADD COLUMN branch_id INT NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Extensions' AND COLUMN_NAME='branch_id'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Extensions ADD COLUMN label VARCHAR(150) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Extensions' AND COLUMN_NAME='label'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Extensions ADD COLUMN sip_uri VARCHAR(180) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Extensions' AND COLUMN_NAME='sip_uri'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Extensions ADD COLUMN status ENUM(''Active'',''Inactive'',''Suspended'') NOT NULL DEFAULT ''Active''','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Extensions' AND COLUMN_NAME='status'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Devices ADD COLUMN model VARCHAR(120) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Devices' AND COLUMN_NAME='model'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Devices ADD COLUMN vendor VARCHAR(120) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Devices' AND COLUMN_NAME='vendor'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Devices ADD COLUMN mac_address VARCHAR(17) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Devices' AND COLUMN_NAME='mac_address'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Devices ADD COLUMN ip_address VARCHAR(45) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Devices' AND COLUMN_NAME='ip_address'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Devices ADD COLUMN firmware_version VARCHAR(60) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Devices' AND COLUMN_NAME='firmware_version'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Devices ADD COLUMN device_type VARCHAR(80) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Devices' AND COLUMN_NAME='device_type'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Devices ADD COLUMN serial_number VARCHAR(100) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Devices' AND COLUMN_NAME='serial_number'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Devices ADD COLUMN diagnostic_remarks TEXT NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Devices' AND COLUMN_NAME='diagnostic_remarks'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Tickets ADD COLUMN subject VARCHAR(220) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Tickets' AND COLUMN_NAME='subject'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Tickets ADD COLUMN category VARCHAR(80) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Tickets' AND COLUMN_NAME='category'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Tickets ADD COLUMN satisfaction_rating INT NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Tickets' AND COLUMN_NAME='satisfaction_rating'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Tickets ADD COLUMN satisfaction_comment TEXT NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Tickets' AND COLUMN_NAME='satisfaction_comment'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Tickets ADD COLUMN rated_by INT NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Tickets' AND COLUMN_NAME='rated_by'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Tickets ADD COLUMN rated_at DATETIME NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Tickets' AND COLUMN_NAME='rated_at'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Tickets ADD COLUMN reopened_count INT NOT NULL DEFAULT 0','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Tickets' AND COLUMN_NAME='reopened_count'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE AuditLog ADD COLUMN module VARCHAR(50) NULL','DO 0') FROM information_schema.COLUMNS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='AuditLog' AND COLUMN_NAME='module'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Backfill deterministic branch codes before adding the composite unique index.
UPDATE Branches SET code=CONCAT('BR-',LPAD(branch_id,4,'0')) WHERE code IS NULL OR code='';
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Branches ADD UNIQUE KEY uq_branch_customer_code(customer_id,code)','DO 0') FROM information_schema.STATISTICS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Branches' AND INDEX_NAME='uq_branch_customer_code'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Devices ADD UNIQUE KEY uq_device_mac(mac_address)','DO 0') FROM information_schema.STATISTICS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Devices' AND INDEX_NAME='uq_device_mac'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Devices ADD UNIQUE KEY uq_device_serial(serial_number)','DO 0') FROM information_schema.STATISTICS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Devices' AND INDEX_NAME='uq_device_serial'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
SET @s=(SELECT IF(COUNT(*)=0,'ALTER TABLE Users ADD UNIQUE KEY uq_user_email(email)','DO 0') FROM information_schema.STATISTICS WHERE TABLE_SCHEMA='smart_voip' AND TABLE_NAME='Users' AND INDEX_NAME='uq_user_email'); PREPARE stmt FROM @s; EXECUTE stmt; DEALLOCATE PREPARE stmt;
