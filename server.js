const express = require('express');
const mysql = require('mysql2/promise');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3001;
const SECRET = process.env.SESSION_SECRET || 'smart-voip-dev-secret-change-me';
const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'smart_voip',
  waitForConnections: true, connectionLimit: 10
});
app.use(express.json({ limit: '25mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// ---------- uploads ----------
const UPLOAD_DIR = path.join(__dirname, 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => cb(null, Date.now() + '-' + crypto.randomBytes(6).toString('hex') + path.extname(file.originalname).toLowerCase())
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok = /^(image\/(png|jpe?g|gif|webp)|application\/pdf)$/.test(file.mimetype);
    cb(ok ? null : new Error('Only images (PNG/JPG/GIF/WebP) and PDF files are allowed'), ok);
  }
});

// ---------- password + token ----------
function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const dk = crypto.scryptSync(pw, salt, 64, { N: 16384, r: 8, p: 1 });
  return salt.toString('hex') + ':' + dk.toString('hex');
}
function verifyPassword(pw, stored) {
  const [saltHex, hashHex] = String(stored).split(':');
  if (!saltHex || !hashHex) return false;
  const dk = crypto.scryptSync(pw, Buffer.from(saltHex, 'hex'), 64, { N: 16384, r: 8, p: 1 });
  return crypto.timingSafeEqual(dk, Buffer.from(hashHex, 'hex'));
}
function makeToken(user, timeoutHours=8) {
  const payload = Buffer.from(JSON.stringify({ id: user.user_id, username: user.username, role: user.role, customer_id: user.customer_id || null, exp: Date.now() + Math.max(1,Number(timeoutHours)||8) * 3600 * 1000 })).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  return payload + '.' + sig;
}
function readToken(req) {
  const cookie = (req.headers.cookie || '').split(';').map(s => s.trim()).find(s => s.startsWith('voip_token='));
  if (!cookie) return null;
  const [payload, sig] = cookie.slice('voip_token='.length).split('.');
  if (!payload || !sig) return null;
  const expected = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
  return data.exp > Date.now() ? data : null;
}
async function auth(req, res, next) {
  const token = readToken(req);
  if (!token) return res.status(401).json({ error: 'Please sign in first' });
  try {
    const [[user]] = await pool.query('SELECT user_id,username,full_name,email,role,customer_id,is_active,locked_until FROM Users WHERE user_id=?', [token.id]);
    if (!user) return res.status(401).json({ error: 'Please sign in first' });
    if (!user.is_active) return res.status(403).json({ error: 'Your account is deactivated. Please contact the Administrator.' });
    if (user.locked_until && new Date(user.locked_until) > new Date()) return res.status(423).json({ error: 'Your account is locked. Please contact the Administrator.' });
    req.user = { id:user.user_id, username:user.username, full_name:user.full_name, email:user.email, role:user.role, customer_id:user.customer_id || null };
    req.permissions = await loadPermissions(user.role);
    next();
  } catch(e) {
    // Before v4 migration / DB unavailable: preserve 401 semantics for bad sessions,
    // otherwise surface a clear database error instead of silently trusting a stale token.
    if (e.code === 'ER_BAD_FIELD_ERROR') { req.user=token; req.permissions=defaultPermissions(token.role); return next(); }
    console.error(e); return res.status(503).json({ error:'Database is not available' });
  }
}
const ADMIN = 'Administrator', NETWORK = 'Network Administrator', SUPPORT = 'Support Agent', CUSTOMER = 'Customer';
const STAFF = [ADMIN, NETWORK, SUPPORT];
function allow(...roles) {
  return (req, res, next) => roles.includes(req.user.role) ? next() : res.status(403).json({ error: 'Not allowed for your role' });
}
function auditModule(action='') {
  const a=action.toLowerCase();
  if(a.includes('ticket'))return'tickets'; if(a.includes('device'))return'devices';
  if(a.includes('customer'))return'customers'; if(a.includes('branch'))return'branches';
  if(a.includes('extension'))return'extensions'; if(a.includes('employee'))return'employees';
  if(a.includes('contract'))return'contracts'; if(a.includes('knowledge'))return'knowledge';
  if(a.includes('backup')||a.includes('restore'))return'backup';
  if(a.includes('setting'))return'settings'; if(a.includes('permission'))return'permissions';
  if(a.includes('chat'))return'chat'; if(a.includes('email'))return'email';
  if(a.includes('report'))return'reports';
  if(a.includes('user')||a.includes('password')||a.includes('signed')||a.includes('account'))return'users';
  return 'system';
}
async function audit(user, action, module) {
  try { await pool.query('INSERT INTO AuditLog (user_id, username, action, module) VALUES (?,?,?,?)', [user.id, user.username, action, module || auditModule(action)]); }
  catch (e) {
    try { await pool.query('INSERT INTO AuditLog (user_id, username, action) VALUES (?,?,?)', [user.id, user.username, action]); }
    catch(e2){ console.error('audit', e2.message); }
  }
}
const PERMISSION_MODULES=['dashboard','customers','branches','employees','extensions','devices','tickets','contracts','knowledge','reports','users','audit','settings','chat','map','backup','email','scheduled_reports','permissions'];
function defaultPermissions(role){
  const out={};
  for(const m of PERMISSION_MODULES){
    out[m]={view:role===ADMIN || (role===CUSTOMER?['dashboard','tickets','contracts','devices','branches','map'].includes(m):true),
      create:role===ADMIN || (role===NETWORK&&['customers','branches','employees','extensions','devices','contracts','knowledge','tickets','chat'].includes(m)) || (role===SUPPORT&&['tickets','chat'].includes(m)) || (role===CUSTOMER&&m==='tickets'),
      edit:role===ADMIN || (role===NETWORK&&['customers','branches','employees','extensions','devices','contracts','knowledge','tickets','chat'].includes(m)) || (role===SUPPORT&&['tickets','chat'].includes(m)),
      delete:role===ADMIN || (role===NETWORK&&['customers','branches','employees','extensions','devices','contracts','knowledge'].includes(m))};
  }
  return out;
}
async function loadPermissions(role){
  const out=defaultPermissions(role);
  try{
    const [rows]=await pool.query('SELECT * FROM RolePermissions WHERE role=?',[role]);
    for(const r of rows) out[r.module]={view:!!r.can_view,create:!!r.can_create,edit:!!r.can_edit,delete:!!r.can_delete};
  }catch(e){}
  if(role===ADMIN) for(const m of PERMISSION_MODULES) out[m]={view:true,create:true,edit:true,delete:true};
  return out;
}
function can(req,module,action='view'){ return req.user?.role===ADMIN || !!req.permissions?.[module]?.[action]; }
function requirePermission(module,action='view'){
  return (req,res,next)=>can(req,module,action)?next():res.status(403).json({error:`Permission denied: ${action} ${module}`});
}
async function getSetting(key,fallback=''){
  try{const [[r]]=await pool.query('SELECT setting_value FROM Settings WHERE setting_key=?',[key]);return r?r.setting_value:fallback;}catch(e){return fallback;}
}
async function queueEmail(userId,subject,body){
  try{
    if(String(await getSetting('email_enabled','0'))!=='1') return;
    const [[u]]=await pool.query('SELECT email FROM Users WHERE user_id=?',[userId]);
    if(u?.email) await pool.query('INSERT INTO EmailOutbox(user_id,recipient,subject,body,status) VALUES(?,?,?,?,?)',[userId,u.email,subject,body,'Queued']);
  }catch(e){console.error('email outbox',e.message);}
}
function validEmail(v){return !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v));}
function validPhone(v){return !v || /^[+()0-9][0-9\s()/-]{6,24}$/.test(String(v));}
function validIPv4(v){return !v || /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/.test(String(v));}
function validMac(v){return !v || /^([0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}$/.test(String(v));}
function passwordProblem(pw){
  if(!pw || String(pw).length<8)return'Password must be at least 8 characters';
  if(!/[a-z]/.test(pw)||!/[A-Z]/.test(pw)||!/\d/.test(pw)||!/[^A-Za-z0-9]/.test(pw))
    return'Password must include uppercase, lowercase, a number and a symbol';
  return null;
}
async function notify(userIds, type, title, message, ticketId = null, deviceId = null) {
  const ids = [...new Set((Array.isArray(userIds) ? userIds : [userIds]).filter(Boolean))];
  for (const id of ids) {
    try { await pool.query('INSERT INTO Notifications (user_id,type,title,message,ticket_id,device_id) VALUES (?,?,?,?,?,?)', [id, type, title, message, ticketId, deviceId]); }
    catch (e) { console.error('notify', e.message); }
    await queueEmail(id, title, message || title);
  }
}
async function usersByRole(...roles) {
  const [rows] = await pool.query(`SELECT user_id FROM Users WHERE role IN (${roles.map(() => '?').join(',')}) AND COALESCE(is_active,1)=1`, roles);
  return rows.map(r => r.user_id);
}
const wrap = fn => (req, res) => fn(req, res).catch(e => {
  console.error(e);
  const msg = e.code === 'ER_DUP_ENTRY' ? 'Duplicate value (username or extension number already exists)'
    : e.code === 'ER_ROW_IS_REFERENCED_2' ? 'Cannot delete: other records are linked to this one'
    : e.code === 'ER_NO_REFERENCED_ROW_2' ? 'Linked record does not exist'
    : 'Server / database error';
  res.status(400).json({ error: msg });
});

// ---------- SLA ----------
const SLA_DEFAULTS = { Critical: [0.5, 2], High: [1, 4], Medium: [4, 24], Low: [24, 72] };
async function slaFor(priority) {
  try {
    const [[r]] = await pool.query('SELECT response_hours, resolution_hours FROM SlaPolicies WHERE priority=?', [priority]);
    if (r) return [Number(r.response_hours), Number(r.resolution_hours)];
  } catch (e) { /* table may not exist yet */ }
  return SLA_DEFAULTS[priority] || SLA_DEFAULTS.Medium;
}
function slaStatus(t) {
  if (!t.resolution_due || ['Resolved', 'Closed'].includes(t.status)) {
    if (t.resolved_at && t.resolution_due) return new Date(t.resolved_at) <= new Date(t.resolution_due) ? 'Met' : 'Breached';
    return '—';
  }
  const now = Date.now(), due = new Date(t.resolution_due).getTime();
  if (now > due) return 'Breached';
  if (due - now < 0.25 * (due - new Date(t.created_at).getTime())) return 'Approaching';
  return 'On Track';
}
const withSla = rows => rows.map(t => ({ ...t, sla_status: slaStatus(t) }));

// ---------- idempotent migration for existing databases ----------
async function migrate() {
  const q = (sql, params) => pool.query(sql, params);
  await q(`CREATE TABLE IF NOT EXISTS KnowledgeBase (kb_id INT AUTO_INCREMENT PRIMARY KEY, category VARCHAR(80) NOT NULL, title VARCHAR(180) NOT NULL, symptoms TEXT, solution TEXT NOT NULL, created_by INT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP) ENGINE=InnoDB`);
  await q(`CREATE TABLE IF NOT EXISTS Notifications (notification_id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, type VARCHAR(40) NOT NULL DEFAULT 'info', title VARCHAR(180) NOT NULL, message VARCHAR(500), ticket_id INT NULL, device_id INT NULL, is_read TINYINT(1) NOT NULL DEFAULT 0, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB`);
  await q(`CREATE TABLE IF NOT EXISTS TicketComments (comment_id INT AUTO_INCREMENT PRIMARY KEY, ticket_id INT NOT NULL, user_id INT NULL, comment TEXT NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB`);
  await q(`CREATE TABLE IF NOT EXISTS TicketAttachments (attachment_id INT AUTO_INCREMENT PRIMARY KEY, ticket_id INT NOT NULL, uploaded_by INT NULL, original_name VARCHAR(255) NOT NULL, stored_name VARCHAR(255) NOT NULL, mime_type VARCHAR(120), file_size INT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB`);
  await q(`CREATE TABLE IF NOT EXISTS SlaPolicies (priority ENUM('Low','Medium','High') PRIMARY KEY, response_hours INT NOT NULL, resolution_hours INT NOT NULL) ENGINE=InnoDB`);
  await q(`INSERT IGNORE INTO SlaPolicies VALUES ('High',1,4),('Medium',4,24),('Low',24,72)`);
  const addCol = async (table, col, def) => {
    const [[r]] = await q(`SELECT COUNT(*) c FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=? AND COLUMN_NAME=?`, [table, col]);
    if (!r.c) await q(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`);
  };
  await addCol('Devices', 'last_maintenance_date', 'DATE NULL');
  await addCol('Devices', 'next_maintenance_date', 'DATE NULL');
  await addCol('Tickets', 'first_response_due', 'DATETIME NULL');
  await addCol('Tickets', 'resolution_due', 'DATETIME NULL');
  await addCol('Tickets', 'first_response_at', 'DATETIME NULL');
  await addCol('Tickets', 'resolved_at', 'DATETIME NULL');
  // backfill SLA due dates for tickets that don't have them
  await q(`UPDATE Tickets t JOIN SlaPolicies s ON s.priority=t.priority
           SET t.first_response_due=DATE_ADD(t.created_at, INTERVAL s.response_hours HOUR),
               t.resolution_due=DATE_ADD(t.created_at, INTERVAL s.resolution_hours HOUR)
           WHERE t.resolution_due IS NULL`);
  await q(`UPDATE Tickets SET resolved_at=updated_at WHERE status IN ('Resolved','Closed') AND resolved_at IS NULL`);
  // v3
  await q(`ALTER TABLE Users MODIFY role ENUM('Administrator','Network Administrator','Support Agent','Customer') NOT NULL`);
  await q(`CREATE TABLE IF NOT EXISTS Contracts (contract_id INT AUTO_INCREMENT PRIMARY KEY, customer_id INT NOT NULL, service_type VARCHAR(120) NOT NULL, start_date DATE NOT NULL, end_date DATE NOT NULL, status ENUM('Active','Expired','Pending','Cancelled') NOT NULL DEFAULT 'Active', notes VARCHAR(255) NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB`);
  await q(`CREATE TABLE IF NOT EXISTS ExtensionHistory (history_id INT AUTO_INCREMENT PRIMARY KEY, extension_id INT NULL, extension_number VARCHAR(10) NOT NULL, action VARCHAR(80) NOT NULL, old_value VARCHAR(255) NULL, new_value VARCHAR(255) NULL, changed_by INT NULL, changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB`);
  await q(`CREATE TABLE IF NOT EXISTS UserSessions (session_id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, login_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, logout_at TIMESTAMP NULL) ENGINE=InnoDB`);
  await addCol('Users', 'customer_id', 'INT NULL');
  await addCol('Users', 'last_login_at', 'TIMESTAMP NULL');
  await addCol('Devices', 'warranty_end_date', 'DATE NULL');
  await addCol('Devices', 'supplier', 'VARCHAR(150) NULL');
  await addCol('Tickets', 'escalation_level', 'INT NOT NULL DEFAULT 0');
  await addCol('Tickets', 'escalated_to', 'INT NULL');
  await addCol('Tickets', 'escalated_at', 'DATETIME NULL');
  await addCol('Tickets', 'created_by', 'INT NULL');
  // v4 use-case alignment + suggested ideas (mirror of db/01_schema.sql)
  await q(`CREATE TABLE IF NOT EXISTS Settings (setting_key VARCHAR(80) PRIMARY KEY, setting_value VARCHAR(500) NULL, description VARCHAR(255) NULL, updated_by INT NULL, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP) ENGINE=InnoDB`);
  await q(`CREATE TABLE IF NOT EXISTS RolePermissions (role ENUM('Administrator','Network Administrator','Support Agent','Customer') NOT NULL, module VARCHAR(50) NOT NULL, can_view TINYINT(1) NOT NULL DEFAULT 0, can_create TINYINT(1) NOT NULL DEFAULT 0, can_edit TINYINT(1) NOT NULL DEFAULT 0, can_delete TINYINT(1) NOT NULL DEFAULT 0, PRIMARY KEY(role,module)) ENGINE=InnoDB`);
  await q(`CREATE TABLE IF NOT EXISTS ChatMessages (message_id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, message TEXT NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB`);
  await q(`CREATE TABLE IF NOT EXISTS EmailOutbox (email_id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NULL, recipient VARCHAR(180) NULL, subject VARCHAR(220) NOT NULL, body TEXT NULL, status ENUM('Queued','Sent','Failed') NOT NULL DEFAULT 'Queued', error_message VARCHAR(255) NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, sent_at TIMESTAMP NULL) ENGINE=InnoDB`);
  await q(`CREATE TABLE IF NOT EXISTS ScheduledReports (schedule_id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(150) NOT NULL, frequency ENUM('Weekly','Monthly') NOT NULL DEFAULT 'Weekly', day_of_week INT NOT NULL DEFAULT 1, run_time TIME NOT NULL DEFAULT '09:00:00', customer_id INT NULL, is_active TINYINT(1) NOT NULL DEFAULT 1, last_run_at TIMESTAMP NULL, next_run_at TIMESTAMP NULL, created_by INT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB`);
  await q(`CREATE TABLE IF NOT EXISTS ReportSnapshots (snapshot_id INT AUTO_INCREMENT PRIMARY KEY, schedule_id INT NULL, title VARCHAR(180) NOT NULL, period_from DATE NULL, period_to DATE NULL, content LONGTEXT NOT NULL, created_by INT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB`);
  await q(`CREATE TABLE IF NOT EXISTS CustomerMilestones (milestone_id INT AUTO_INCREMENT PRIMARY KEY, customer_id INT NOT NULL, title VARCHAR(180) NOT NULL, notes TEXT NULL, milestone_date DATE NOT NULL, created_by INT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP) ENGINE=InnoDB`);
  await q(`ALTER TABLE Tickets MODIFY priority ENUM('Low','Medium','High','Critical') NOT NULL DEFAULT 'Medium'`);
  await q(`ALTER TABLE SlaPolicies MODIFY priority ENUM('Low','Medium','High','Critical') NOT NULL`);
  await q(`ALTER TABLE SlaPolicies MODIFY response_hours DECIMAL(6,2) NOT NULL`);
  await q(`ALTER TABLE SlaPolicies MODIFY resolution_hours DECIMAL(6,2) NOT NULL`);
  await q(`INSERT IGNORE INTO SlaPolicies VALUES ('Critical',0.50,2),('High',1,4),('Medium',4,24),('Low',24,72)`);
  const cols=[
    ['Users','full_name','VARCHAR(150) NULL'],['Users','email','VARCHAR(180) NULL'],
    ['Users','is_active','TINYINT(1) NOT NULL DEFAULT 1'],['Users','failed_login_attempts','INT NOT NULL DEFAULT 0'],
    ['Users','locked_until','DATETIME NULL'],
    ['Customers','tax_code','VARCHAR(60) NULL'],['Customers','registration_code','VARCHAR(60) NULL'],
    ['Customers','contract_status','VARCHAR(40) NULL'],['Customers','notes','TEXT NULL'],
    ['Customers','primary_contact_name','VARCHAR(150) NULL'],['Customers','primary_contact_phone','VARCHAR(50) NULL'],
    ['Customers','primary_contact_email','VARCHAR(180) NULL'],['Customers','technical_contact_name','VARCHAR(150) NULL'],
    ['Customers','technical_contact_phone','VARCHAR(50) NULL'],['Customers','technical_contact_email','VARCHAR(180) NULL'],
    ['Branches','code','VARCHAR(40) NULL'],['Branches','city','VARCHAR(100) NULL'],
    ['Branches','network_subnet','VARCHAR(60) NULL'],['Branches','network_notes','TEXT NULL'],
    ['Branches','latitude','DECIMAL(10,7) NULL'],['Branches','longitude','DECIMAL(10,7) NULL'],
    ['Employees','department','VARCHAR(100) NULL'],['Employees','email','VARCHAR(180) NULL'],
    ['Employees','status',"ENUM('Active','On Leave','Inactive') NOT NULL DEFAULT 'Active'"],
    ['Extensions','branch_id','INT NULL'],['Extensions','label','VARCHAR(150) NULL'],
    ['Extensions','sip_uri','VARCHAR(180) NULL'],['Extensions','status',"ENUM('Active','Inactive','Suspended') NOT NULL DEFAULT 'Active'"],
    ['Devices','model','VARCHAR(120) NULL'],['Devices','vendor','VARCHAR(120) NULL'],
    ['Devices','mac_address','VARCHAR(17) NULL'],['Devices','ip_address','VARCHAR(45) NULL'],
    ['Devices','firmware_version','VARCHAR(60) NULL'],['Devices','device_type','VARCHAR(80) NULL'],
    ['Devices','serial_number','VARCHAR(100) NULL'],['Devices','diagnostic_remarks','TEXT NULL'],
    ['Tickets','subject','VARCHAR(220) NULL'],['Tickets','category','VARCHAR(80) NULL'],
    ['Tickets','satisfaction_rating','INT NULL'],['Tickets','satisfaction_comment','TEXT NULL'],
    ['Tickets','rated_by','INT NULL'],['Tickets','rated_at','DATETIME NULL'],
    ['Tickets','reopened_count','INT NOT NULL DEFAULT 0'],['AuditLog','module','VARCHAR(50) NULL']
  ];
  for(const [t,c,d] of cols) await addCol(t,c,d);
  const addIndex=async(table,name,def)=>{
    const [[r]]=await q(`SELECT COUNT(*) c FROM information_schema.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=? AND INDEX_NAME=?`,[table,name]);
    if(!r.c) await q(`ALTER TABLE ${table} ADD UNIQUE KEY ${name}(${def})`).catch(e=>console.error('index',name,e.message));
  };
  await q(`UPDATE Branches SET code=CONCAT('BR-',LPAD(branch_id,4,'0')) WHERE code IS NULL OR code=''`).catch(()=>{});
  await addIndex('Branches','uq_branch_customer_code','customer_id,code');
  await addIndex('Devices','uq_device_mac','mac_address');
  await addIndex('Devices','uq_device_serial','serial_number');
  await addIndex('Users','uq_user_email','email');
  const settings=[
    ['extension_pattern','^[0-9]{3,6}$','Allowed extension number format (regular expression)'],
    ['extension_numbering_policy','3 to 6 digits; unique across the system','Extension numbering policy'],
    ['alert_recurring_device_threshold','3','Tickets per device in 30 days before recurring-fault alert'],
    ['alert_recurring_branch_threshold','5','Tickets per branch in 30 days before recurring-fault alert'],
    ['alert_sla_warning_hours','4','Hours before SLA breach to warn'],
    ['session_timeout_hours','8','Sign-in session timeout in hours'],
    ['email_enabled','0','1 = queue email notifications in Email Outbox'],
    ['smtp_host','','SMTP host'],['smtp_port','587','SMTP port'],['smtp_username','','SMTP username'],
    ['smtp_from','support@voipconnect.local','Email From address'],
    ['public_status_enabled','1','Show aggregated public status page']
  ];
  for(const [k,v,d] of settings) await q('INSERT IGNORE INTO Settings(setting_key,setting_value,description) VALUES(?,?,?)',[k,v,d]);
  for(const role of [ADMIN,NETWORK,SUPPORT,CUSTOMER]){
    const defaults=defaultPermissions(role);
    for(const m of PERMISSION_MODULES){
      const x=defaults[m];
      await q('INSERT IGNORE INTO RolePermissions(role,module,can_view,can_create,can_edit,can_delete) VALUES(?,?,?,?,?,?)',
        [role,m,x.view?1:0,x.create?1:0,x.edit?1:0,x.delete?1:0]);
    }
  }
}
migrate().then(() => console.log('Database migration OK')).catch(e => console.error('Migration skipped (DB not reachable yet):', e.message));

// SLA + maintenance alert sweep (deduped per user/title per day)
async function alertSweep() {
  try {
    const [tickets] = await pool.query(
      `SELECT t.*, u.username assigned_name FROM Tickets t LEFT JOIN Users u ON u.user_id=t.assigned_to
       WHERE t.status IN ('Open','In Progress') AND t.resolution_due IS NOT NULL
         AND t.resolution_due < DATE_ADD(NOW(), INTERVAL ? HOUR)`, [Math.max(1,Number(await getSetting('alert_sla_warning_hours','4'))||4)]);
    for (const t of tickets) {
      const breached = new Date(t.resolution_due) < new Date();
      const title = breached ? `SLA breached: Ticket #${t.ticket_id}` : `SLA approaching: Ticket #${t.ticket_id}`;
      const targets = [t.assigned_to, ...(await usersByRole(ADMIN))];
      for (const uid of [...new Set(targets.filter(Boolean))]) {
        const [[dup]] = await pool.query(
          `SELECT COUNT(*) c FROM Notifications WHERE user_id=? AND title=? AND DATE(created_at)=CURDATE()`, [uid, title]);
        if (!dup.c) await notify(uid, 'sla', title, `${t.priority} priority — resolution due ${new Date(t.resolution_due).toLocaleString()}`, t.ticket_id);
      }
    }
    const [devices] = await pool.query(
      `SELECT * FROM Devices WHERE next_maintenance_date IS NOT NULL AND next_maintenance_date <= DATE_ADD(CURDATE(), INTERVAL 7 DAY)`);
    const targets = await usersByRole(ADMIN, NETWORK);
    for (const d of devices) {
      const overdue = new Date(d.next_maintenance_date) < new Date(new Date().toDateString());
      const title = `${overdue ? 'Maintenance overdue' : 'Maintenance due soon'}: ${d.name}`;
      for (const uid of targets) {
        const [[dup]] = await pool.query(
          `SELECT COUNT(*) c FROM Notifications WHERE user_id=? AND title=? AND DATE(created_at)=CURDATE()`, [uid, title]);
        if (!dup.c) await notify(uid, 'maintenance', title, `Next maintenance: ${String(d.next_maintenance_date).slice(0, 10)}`, null, d.device_id);
      }
    }
    // warranty expiring in 30 / 7 days
    const [warr] = await pool.query(
      `SELECT * FROM Devices WHERE warranty_end_date IS NOT NULL
         AND warranty_end_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)`);
    const wTargets = await usersByRole(ADMIN, NETWORK);
    for (const d of warr) {
      const days = Math.ceil((new Date(d.warranty_end_date) - Date.now()) / 86400000);
      const title = `Warranty ${days <= 7 ? 'expires within 7 days' : 'expires within 30 days'}: ${d.name}`;
      for (const uid of wTargets) {
        const [[dup]] = await pool.query(`SELECT COUNT(*) c FROM Notifications WHERE user_id=? AND title=? AND DATE(created_at)=CURDATE()`, [uid, title]);
        if (!dup.c) await notify(uid, 'warranty', title, `Supplier: ${d.supplier || '—'} · warranty ends ${String(d.warranty_end_date).slice(0,10)}`, null, d.device_id);
      }
    }
    // contracts expiring in 30 days
    const [contracts] = await pool.query(
      `SELECT ct.*, c.name customer_name FROM Contracts ct JOIN Customers c ON c.customer_id=ct.customer_id
       WHERE ct.status='Active' AND ct.end_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)`);
    for (const ct of contracts) {
      const title = `Contract expiring soon: ${ct.customer_name}`;
      for (const uid of await usersByRole(ADMIN)) {
        const [[dup]] = await pool.query(`SELECT COUNT(*) c FROM Notifications WHERE user_id=? AND title=? AND DATE(created_at)=CURDATE()`, [uid, title]);
        if (!dup.c) await notify(uid, 'contract', title, `${ct.service_type} ends ${String(ct.end_date).slice(0,10)}`);
      }
    }
    // recurring faults: >=3 tickets same device or branch in 30 days
    const [recurring] = await pool.query(
      `SELECT d.device_id, d.name device_name, b.name branch_name, COUNT(*) c
       FROM Tickets t JOIN Devices d ON d.device_id=t.device_id JOIN Branches b ON b.branch_id=t.branch_id
       WHERE t.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
       GROUP BY d.device_id, d.name, b.name HAVING c >= ?`, [Math.max(2,Number(await getSetting('alert_recurring_device_threshold','3'))||3)]);
    for (const r of recurring) {
      const title = `Recurring fault detected: ${r.device_name}`;
      for (const uid of await usersByRole(ADMIN, NETWORK)) {
        const [[dup]] = await pool.query(`SELECT COUNT(*) c FROM Notifications WHERE user_id=? AND title=? AND DATE(created_at)=CURDATE()`, [uid, title]);
        if (!dup.c) await notify(uid, 'recurring', title, `${r.c} tickets in 30 days at ${r.branch_name} — management review recommended`, null, r.device_id);
      }
    }
    // auto-escalation: SLA breached & not yet escalated
    const [breached] = await pool.query(
      `SELECT * FROM Tickets WHERE status IN ('Open','In Progress') AND resolution_due < NOW()
         AND COALESCE(escalation_level,0) = 0`);
    for (const t of breached) await escalateTicket(t, null, 'Auto-escalated: SLA breached');
  } catch (e) { /* DB not ready */ }
}
async function escalateTicket(t, byUser, reason) {
  const level = (t.escalation_level || 0) + 1;
  const targets = level >= 2 ? await usersByRole(ADMIN) : await usersByRole(NETWORK, ADMIN);
  const escalatedTo = targets[0] || null;
  await pool.query('UPDATE Tickets SET escalation_level=?, escalated_to=?, escalated_at=NOW() WHERE ticket_id=?',
    [level, escalatedTo, t.ticket_id]);
  await pool.query('INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by) VALUES (?,?,?,?)',
    [t.ticket_id, t.status, t.status + ` (Escalated L${level})`, byUser ? byUser.id : null]);
  await notify(targets.filter(id => !byUser || id !== byUser.id), 'escalation',
    `Ticket #${t.ticket_id} escalated (Level ${level})`, `${reason} — ${t.description}`, t.ticket_id);
  if (byUser) await audit(byUser, `Escalated ticket #${t.ticket_id} to level ${level}`);
  return level;
}
setInterval(alertSweep, 15 * 60 * 1000);

// ---------- auth ----------
app.post('/api/login', wrap(async (req, res) => {
  const { username, password } = req.body || {};
  const [[user]] = await pool.query('SELECT * FROM Users WHERE username = ?', [username]);
  if (user && user.locked_until && new Date(user.locked_until) > new Date())
    return res.status(423).json({ error: 'Your account is locked after repeated failed attempts. Please contact the Administrator.' });
  if (!user || !verifyPassword(password || '', user.password_hash)) {
    if (user) {
      const attempts = Number(user.failed_login_attempts || 0) + 1;
      const lock = attempts >= 5;
      await pool.query('UPDATE Users SET failed_login_attempts=?, locked_until=? WHERE user_id=?',
        [attempts, lock ? new Date(Date.now()+15*60000) : null, user.user_id]).catch(()=>{});
      await audit({id:user.user_id,username:user.username}, lock ? 'Account locked after failed sign-in attempts' : 'Failed sign-in attempt','users');
      if (lock) return res.status(423).json({ error: 'Your account is locked after repeated failed attempts. Please contact the Administrator.' });
    }
    return res.status(401).json({ error: 'Wrong username or password' });
  }
  if (!user.is_active)
    return res.status(403).json({ error: 'Your account is deactivated. Please contact the Administrator.' });
  const timeout = Number(await getSetting('session_timeout_hours','8')) || 8;
  res.setHeader('Set-Cookie', `voip_token=${makeToken(user,timeout)}; HttpOnly; Path=/; Max-Age=${Math.max(1,timeout)*3600}; SameSite=Lax`);
  await pool.query('UPDATE Users SET last_login_at=NOW(), failed_login_attempts=0, locked_until=NULL WHERE user_id=?', [user.user_id]).catch(()=>{});
  await pool.query('INSERT INTO UserSessions (user_id) VALUES (?)', [user.user_id]).catch(()=>{});
  await audit({ id: user.user_id, username: user.username }, 'Signed in','users');
  res.json({ id:user.user_id, username: user.username, full_name:user.full_name, email:user.email, role: user.role,
    customer_id: user.customer_id || null, permissions: await loadPermissions(user.role) });
}));
app.post('/api/logout', auth, wrap(async (req, res) => {
  await pool.query(`UPDATE UserSessions SET logout_at=NOW() WHERE user_id=? AND logout_at IS NULL
                    ORDER BY session_id DESC LIMIT 1`, [req.user.id]).catch(()=>{});
  await audit(req.user, 'Signed out','users');
  res.setHeader('Set-Cookie', 'voip_token=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax');
  res.json({ ok: true });
}));
app.get('/api/me', auth, (req, res) => res.json({ id:req.user.id, username: req.user.username, full_name:req.user.full_name,
  email:req.user.email, role: req.user.role, customer_id: req.user.customer_id || null, permissions:req.permissions }));

// UC-03 change own password; UC-04/05/06 account administration.
app.post('/api/me/change-password', auth, wrap(async(req,res)=>{
  const {current_password,new_password}=req.body||{};
  const [[user]]=await pool.query('SELECT * FROM Users WHERE user_id=?',[req.user.id]);
  if(!user || !verifyPassword(current_password||'',user.password_hash))
    return res.status(400).json({error:'Current password is incorrect'});
  const problem=passwordProblem(new_password);
  if(problem)return res.status(400).json({error:problem});
  if(verifyPassword(new_password,user.password_hash))return res.status(400).json({error:'New password must be different from the current password'});
  await pool.query('UPDATE Users SET password_hash=? WHERE user_id=?',[hashPassword(new_password),req.user.id]);
  await audit(req.user,'Changed own password','users');
  res.json({ok:true});
}));
async function leastLoadedAgent(excludeId=null){
  const [[agent]]=await pool.query(
    `SELECT u.user_id,u.username,COUNT(t.ticket_id) open_c FROM Users u
     LEFT JOIN Tickets t ON t.assigned_to=u.user_id AND t.status IN ('Open','In Progress')
     WHERE u.role='Support Agent' AND COALESCE(u.is_active,1)=1 AND (? IS NULL OR u.user_id<>?)
     GROUP BY u.user_id ORDER BY open_c ASC,u.user_id ASC LIMIT 1`,[excludeId,excludeId]);
  return agent||null;
}
app.post('/api/users/:id/activate', auth, allow(ADMIN), wrap(async(req,res)=>{
  const [[u]]=await pool.query('SELECT * FROM Users WHERE user_id=?',[req.params.id]);
  if(!u)return res.status(404).json({error:'User not found'});
  await pool.query('UPDATE Users SET is_active=1,failed_login_attempts=0,locked_until=NULL WHERE user_id=?',[u.user_id]);
  await audit(req.user,`Activated user account ${u.username}`,'users');
  res.json({ok:true});
}));
app.post('/api/users/:id/deactivate', auth, allow(ADMIN), wrap(async(req,res)=>{
  const [[u]]=await pool.query('SELECT * FROM Users WHERE user_id=?',[req.params.id]);
  if(!u)return res.status(404).json({error:'User not found'});
  if(Number(u.user_id)===Number(req.user.id))return res.status(400).json({error:'You cannot deactivate your own account'});
  if(u.role===ADMIN){
    const [[c]]=await pool.query("SELECT COUNT(*) c FROM Users WHERE role='Administrator' AND COALESCE(is_active,1)=1 AND user_id<>?",[u.user_id]);
    if(!c.c)return res.status(400).json({error:'Cannot deactivate the last active Administrator'});
  }
  let target=null;
  if(req.body?.reassign_to){
    const [[a]]=await pool.query("SELECT user_id,username FROM Users WHERE user_id=? AND role='Support Agent' AND COALESCE(is_active,1)=1",[req.body.reassign_to]);
    if(!a)return res.status(400).json({error:'Reassignment target must be an active Support Agent'});
    target=a;
  } else target=await leastLoadedAgent(u.user_id);
  const [open]=await pool.query("SELECT ticket_id FROM Tickets WHERE assigned_to=? AND status IN ('Open','In Progress')",[u.user_id]);
  if(open.length && !target)return res.status(400).json({error:'No active Support Agent is available to receive open tickets'});
  await pool.query('UPDATE Users SET is_active=0 WHERE user_id=?',[u.user_id]);
  if(open.length){
    await pool.query("UPDATE Tickets SET assigned_to=? WHERE assigned_to=? AND status IN ('Open','In Progress')",[target.user_id,u.user_id]);
    for(const t of open){
      await pool.query('INSERT INTO TicketHistory(ticket_id,old_status,new_status,changed_by) VALUES(?,?,?,?)',
        [t.ticket_id,'Assigned','Reassigned after account deactivation',req.user.id]).catch(()=>{});
      await notify(target.user_id,'ticket',`Ticket #${t.ticket_id} reassigned to you`,
        `Reassigned because ${u.username} was deactivated.`,t.ticket_id);
    }
  }
  await audit(req.user,`Deactivated user account ${u.username}${open.length?` and reassigned ${open.length} open ticket(s) to ${target.username}`:''}`,'users');
  res.json({ok:true,reassigned:open.length,reassigned_to:target?.username||null});
}));
app.post('/api/users/:id/reset-password', auth, allow(ADMIN), wrap(async(req,res)=>{
  const [[u]]=await pool.query('SELECT * FROM Users WHERE user_id=?',[req.params.id]);
  if(!u)return res.status(404).json({error:'User not found'});
  let temp=String(req.body?.password||'').trim();
  if(!temp) temp='Temp@'+crypto.randomBytes(4).toString('hex');
  const problem=passwordProblem(temp);
  if(problem)return res.status(400).json({error:problem});
  await pool.query('UPDATE Users SET password_hash=?,failed_login_attempts=0,locked_until=NULL WHERE user_id=?',[hashPassword(temp),u.user_id]);
  await audit(req.user,`Reset password for user ${u.username}`,'users');
  res.json({ok:true,temporary_password:temp});
}));

// ---------- CSV export helper ----------
function sendCsv(res, name, rows) {
  const keys = rows.length ? Object.keys(rows[0]) : [];
  const esc = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${name}.csv"`);
  res.send('\ufeff' + keys.join(',') + '\n' + rows.map(r => keys.map(k => esc(r[k])).join(',')).join('\n'));
}

// ---------- generic CRUD ----------
const RES = {
  customers: { table: 'Customers', id: 'customer_id', label: 'customer',
    fields: ['name','type','contact_info','tax_code','registration_code','contract_status','primary_contact_name','primary_contact_phone','primary_contact_email','technical_contact_name','technical_contact_phone','technical_contact_email','notes'],
    select: 'SELECT * FROM Customers ORDER BY customer_id', write: [ADMIN, NETWORK], read: [ADMIN, NETWORK, SUPPORT] },
  branches: { table: 'Branches', id: 'branch_id', label: 'branch',
    fields: ['customer_id','code','name','city','address','network_subnet','network_notes','latitude','longitude'],
    select: 'SELECT b.*, c.name AS customer_name FROM Branches b JOIN Customers c ON c.customer_id=b.customer_id ORDER BY b.branch_id',
    write: [ADMIN, NETWORK], read: [ADMIN, NETWORK, SUPPORT] },
  employees: { table: 'Employees', id: 'employee_id', label: 'employee',
    fields: ['branch_id','name','job_title','department','email','status'],
    select: 'SELECT e.*, b.name AS branch_name, c.name AS customer_name FROM Employees e JOIN Branches b ON b.branch_id=e.branch_id JOIN Customers c ON c.customer_id=b.customer_id ORDER BY e.employee_id',
    write: [ADMIN, NETWORK], read: [ADMIN, NETWORK, SUPPORT] },
  extensions: { table: 'Extensions', id: 'extension_id', label: 'extension',
    fields: ['employee_id','branch_id','extension_number','label','sip_uri','status'],
    select: 'SELECT x.*, e.name AS employee_name, b.name AS branch_name, c.name AS customer_name, d.name AS device_name FROM Extensions x JOIN Employees e ON e.employee_id=x.employee_id LEFT JOIN Branches b ON b.branch_id=COALESCE(x.branch_id,e.branch_id) LEFT JOIN Customers c ON c.customer_id=b.customer_id LEFT JOIN Devices d ON d.extension_id=x.extension_id ORDER BY x.extension_number',
    write: [ADMIN, NETWORK], read: [ADMIN, NETWORK, SUPPORT] },
  devices: { table: 'Devices', id: 'device_id', label: 'device',
    fields: ['branch_id','extension_id','name','device_type','model','vendor','serial_number','mac_address','ip_address','firmware_version','status','diagnostic_remarks','last_maintenance_date','next_maintenance_date','warranty_end_date','supplier'],
    select: `SELECT d.*, b.name AS branch_name, b.customer_id, c.name AS customer_name, x.extension_number,
      CASE WHEN d.warranty_end_date IS NULL THEN 'Unknown' WHEN d.warranty_end_date < CURDATE() THEN 'Expired'
           WHEN d.warranty_end_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) THEN 'Expiring Soon' ELSE 'In Warranty' END AS warranty_status
      FROM Devices d JOIN Branches b ON b.branch_id=d.branch_id JOIN Customers c ON c.customer_id=b.customer_id LEFT JOIN Extensions x ON x.extension_id=d.extension_id ORDER BY d.device_id`,
    write: [ADMIN, NETWORK], read: [ADMIN, NETWORK, SUPPORT] },
  users: { table: 'Users', id: 'user_id', label: 'user',
    fields: ['full_name','username','email','role','customer_id','is_active'],
    select: 'SELECT u.user_id,u.full_name,u.username,u.email,u.role,u.customer_id,u.is_active,u.failed_login_attempts,u.locked_until,c.name AS customer_name,u.last_login_at,u.created_at FROM Users u LEFT JOIN Customers c ON c.customer_id=u.customer_id ORDER BY u.user_id',
    write: [ADMIN], read: [ADMIN] },
  contracts: { table: 'Contracts', id: 'contract_id', label: 'contract',
    fields: ['customer_id','service_type','start_date','end_date','status','notes'],
    select: `SELECT ct.*, c.name AS customer_name,
      CASE WHEN ct.end_date < CURDATE() THEN 'Expired' WHEN ct.end_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) THEN 'Expiring Soon' ELSE 'Active' END AS contract_alert
      FROM Contracts ct JOIN Customers c ON c.customer_id=ct.customer_id ORDER BY ct.end_date`,
    write: [ADMIN, NETWORK], read: [ADMIN, NETWORK, SUPPORT] },
  knowledge: { table: 'KnowledgeBase', id: 'kb_id', label: 'knowledge article',
    fields: ['category','title','symptoms','solution'],
    select: 'SELECT k.*, u.username AS created_by_name FROM KnowledgeBase k LEFT JOIN Users u ON u.user_id=k.created_by ORDER BY k.category, k.title',
    write: [ADMIN, NETWORK], read: [ADMIN, NETWORK, SUPPORT] }
};
async function validateResource(name, body, id=null){
  const b={...body};
  for(const f of ['primary_contact_email','technical_contact_email','email']) if(b[f] && !validEmail(b[f])) return `Invalid email address: ${f}`;
  for(const f of ['primary_contact_phone','technical_contact_phone']) if(b[f] && !validPhone(b[f])) return `Invalid phone number: ${f}`;
  if(name==='users'){
    if(!b.username || !/^[A-Za-z0-9._-]{3,60}$/.test(b.username)) return 'Username must be 3-60 letters, numbers, dot, underscore or hyphen';
    const [[dup]]=await pool.query('SELECT user_id FROM Users WHERE (username=? OR (email IS NOT NULL AND email<>"" AND email=?)) AND (? IS NULL OR user_id<>?)',[b.username,b.email||'',id,id]);
    if(dup)return 'Duplicate username or email';
    if(b.role===CUSTOMER && !b.customer_id)return 'Customer role must be linked to a customer';
    if(!id && !b.password)return 'A strong password is required for a new user';
    if(b.password){const problem=passwordProblem(b.password);if(problem)return problem;}
    if(id && Number(id)===Number(body.__actorId) && (String(b.is_active)==='0' || b.role!==ADMIN))
      return 'You cannot deactivate or demote your own Administrator account';
    if(id){
      const [[old]]=await pool.query('SELECT * FROM Users WHERE user_id=?',[id]);
      if(old?.role===ADMIN && (b.role!==ADMIN || String(b.is_active)==='0')){
        const [[c]]=await pool.query("SELECT COUNT(*) c FROM Users WHERE role='Administrator' AND COALESCE(is_active,1)=1 AND user_id<>?",[id]);
        if(!c.c)return 'Cannot remove or demote the last active Administrator';
      }
    }
  }
  if(name==='branches'){
    if(b.code){
      const [[dup]]=await pool.query('SELECT branch_id FROM Branches WHERE customer_id=? AND code=? AND (? IS NULL OR branch_id<>?)',[b.customer_id,b.code,id,id]);
      if(dup)return 'Duplicate branch code under the same customer';
    }
    if(b.network_subnet && !/^(\d{1,3}\.){3}\d{1,3}\/(8|16|24|25|26|27|28|29|30)$/.test(b.network_subnet))return 'Network subnet must look like 10.20.0.0/24';
    if(b.latitude!=='' && b.latitude!=null && (Number(b.latitude)<-90||Number(b.latitude)>90))return 'Latitude must be between -90 and 90';
    if(b.longitude!=='' && b.longitude!=null && (Number(b.longitude)<-180||Number(b.longitude)>180))return 'Longitude must be between -180 and 180';
  }
  if(name==='extensions'){
    const pattern=await getSetting('extension_pattern','^[0-9]{3,6}$');
    let re; try{re=new RegExp(pattern);}catch(e){re=/^[0-9]{3,6}$/;}
    if(!re.test(String(b.extension_number||'')))return `Extension number does not match policy: ${await getSetting('extension_numbering_policy','3 to 6 digits')}`;
    const [[dup]]=await pool.query('SELECT extension_id FROM Extensions WHERE extension_number=? AND (? IS NULL OR extension_id<>?)',[b.extension_number,id,id]);
    if(dup)return 'Duplicate extension number';
    if(b.sip_uri && !/^sip:[^@\s]+@[^@\s]+$/.test(b.sip_uri))return 'SIP URI must look like sip:101@voipconnect.local';
    if(b.branch_id){
      const [[e]]=await pool.query('SELECT branch_id FROM Employees WHERE employee_id=?',[b.employee_id]);
      if(e && Number(e.branch_id)!==Number(b.branch_id))return 'Extension branch must match the employee branch';
    }
    if(id){
      const [[old]]=await pool.query('SELECT * FROM Extensions WHERE extension_id=?',[id]);
      if(old && Number(old.employee_id)!==Number(b.employee_id) && String(b.confirm_reassign)!=='1')
        return 'REASSIGN_CONFIRMATION_REQUIRED: confirm extension reassignment to another employee';
    }
  }
  if(name==='devices'){
    if(!validIPv4(b.ip_address))return 'Invalid IPv4 address';
    if(!validMac(b.mac_address))return 'Invalid MAC address (example 00:1B:44:11:22:33)';
    if(b.mac_address){
      const [[dup]]=await pool.query('SELECT device_id FROM Devices WHERE UPPER(mac_address)=UPPER(?) AND (? IS NULL OR device_id<>?)',[b.mac_address,id,id]);
      if(dup)return 'Duplicate MAC address';
    }
    if(b.extension_id){
      const [[x]]=await pool.query('SELECT branch_id,employee_id FROM Extensions WHERE extension_id=?',[b.extension_id]);
      if(x){
        let extBranch=x.branch_id;
        if(!extBranch){const [[e]]=await pool.query('SELECT branch_id FROM Employees WHERE employee_id=?',[x.employee_id]);extBranch=e?.branch_id;}
        if(extBranch && Number(extBranch)!==Number(b.branch_id))return 'Device branch must match the extension branch';
      }
    }
    if(b.serial_number){
      const [[dup]]=await pool.query('SELECT device_id FROM Devices WHERE serial_number=? AND (? IS NULL OR device_id<>?)',[b.serial_number,id,id]);
      if(dup)return 'Duplicate device serial number';
    }
  }
  if(name==='contracts' && b.start_date && b.end_date && new Date(b.end_date)<new Date(b.start_date))
    return 'Contract end date cannot be before start date';
  return null;
}
async function deleteBlocker(name,id){
  const count=async(sql)=>{const [[r]]=await pool.query(sql,[id]);return Number(r.c);};
  if(name==='branches'){
    const e=await count('SELECT COUNT(*) c FROM Employees WHERE branch_id=?');
    const d=await count('SELECT COUNT(*) c FROM Devices WHERE branch_id=?');
    if(e||d)return `Cannot delete branch while ${e} employee(s) and ${d} device(s) are assigned`;
  }
  if(name==='employees'){
    const x=await count("SELECT COUNT(*) c FROM Extensions WHERE employee_id=? AND COALESCE(status,'Active')='Active'");
    if(x)return 'Cannot delete employee while linked to an active extension; reassign or deactivate the extension first';
  }
  if(name==='customers'){
    const b=await count('SELECT COUNT(*) c FROM Branches WHERE customer_id=?');
    if(b)return `Cannot delete customer while ${b} branch(es) are linked`;
  }
  if(name==='users'){
    const [[u]]=await pool.query('SELECT * FROM Users WHERE user_id=?',[id]);
    if(u?.role===ADMIN){
      const [[c]]=await pool.query("SELECT COUNT(*) c FROM Users WHERE role='Administrator' AND COALESCE(is_active,1)=1 AND user_id<>?",[id]);
      if(!c.c)return 'Cannot delete the last active Administrator';
    }
  }
  return null;
}
for (const [name, cfg] of Object.entries(RES)) {
  app.get(`/api/${name}`, auth, requirePermission(name,'view'), wrap(async (req, res) => {
    const [rows] = await pool.query(cfg.select); res.json(rows);
  }));
  app.post(`/api/${name}`, auth, requirePermission(name,'create'), wrap(async (req, res) => {
    const problem=await validateResource(name,{...req.body,__actorId:req.user.id});
    if(problem)return res.status(400).json({error:problem});
    if(name==='extensions' && !req.body.branch_id){
      const [[e]]=await pool.query('SELECT branch_id FROM Employees WHERE employee_id=?',[req.body.employee_id]);
      if(e)req.body.branch_id=e.branch_id;
    }
    const vals = cfg.fields.map(f => req.body[f] === '' || req.body[f] === undefined ? null : req.body[f]);
    let cols = cfg.fields, allVals = vals;
    if (name === 'users') { cols = [...cfg.fields, 'password_hash']; allVals = [...vals, hashPassword(req.body.password || 'ChangeMe@123')]; }
    if (name === 'knowledge') { cols = [...cfg.fields, 'created_by']; allVals = [...vals, req.user.id]; }
    const [r] = await pool.query(`INSERT INTO ${cfg.table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`, allVals);
    if (name === 'extensions') await pool.query(
      'INSERT INTO ExtensionHistory (extension_id, extension_number, action, new_value, changed_by) VALUES (?,?,?,?,?)',
      [r.insertId, req.body.extension_number, 'Created', `Assigned to employee #${req.body.employee_id}`, req.user.id]).catch(()=>{});
    await audit(req.user, `Added ${cfg.label} #${r.insertId} ${req.body.name || req.body.username || req.body.title || req.body.extension_number || ''}`.trim());
    res.json({ id: r.insertId });
  }));
  app.put(`/api/${name}/:id`, auth, requirePermission(name,'edit'), wrap(async (req, res) => {
    const problem=await validateResource(name,{...req.body,__actorId:req.user.id},req.params.id);
    if(problem)return res.status(400).json({error:problem});
    if(name==='extensions' && !req.body.branch_id){
      const [[e]]=await pool.query('SELECT branch_id FROM Employees WHERE employee_id=?',[req.body.employee_id]);
      if(e)req.body.branch_id=e.branch_id;
    }
    let old = null;
    if (name === 'devices') { const [[d]] = await pool.query('SELECT * FROM Devices WHERE device_id=?', [req.params.id]); old = d; }
    if (name === 'extensions') { const [[x]] = await pool.query('SELECT * FROM Extensions WHERE extension_id=?', [req.params.id]); old = x; }
    const vals = cfg.fields.map(f => req.body[f] === '' || req.body[f] === undefined ? null : req.body[f]);
    let set = cfg.fields.map(f => `${f}=?`).join(','), allVals = vals;
    if (name === 'users' && req.body.password) { set += ',password_hash=?'; allVals = [...vals, hashPassword(req.body.password)]; }
    await pool.query(`UPDATE ${cfg.table} SET ${set} WHERE ${cfg.id}=?`, [...allVals, req.params.id]);
    await audit(req.user, `Updated ${cfg.label} #${req.params.id}`);
    if (name === 'extensions' && old) await pool.query(
      'INSERT INTO ExtensionHistory (extension_id, extension_number, action, old_value, new_value, changed_by) VALUES (?,?,?,?,?,?)',
      [req.params.id, req.body.extension_number || old.extension_number, 'Updated',
       `Ext ${old.extension_number} / employee #${old.employee_id}`,
       `Ext ${req.body.extension_number || old.extension_number} / employee #${req.body.employee_id || old.employee_id}`, req.user.id]).catch(()=>{});
    if (name === 'devices' && old && req.body.status && req.body.status !== old.status) {
      const targets = await usersByRole(ADMIN, NETWORK, SUPPORT);
      await notify(targets.filter(id => id !== req.user.id), 'device',
        `Device status changed: ${old.name}`, `Status changed from ${old.status} to ${req.body.status} by ${req.user.username}${req.body.diagnostic_remarks?'. Diagnostic: '+req.body.diagnostic_remarks:''}`, null, Number(req.params.id));
    }
    res.json({ ok: true });
  }));
  app.delete(`/api/${name}/:id`, auth, requirePermission(name,'delete'), wrap(async (req, res) => {
    if(name==='users' && Number(req.params.id)===Number(req.user.id))
      return res.status(400).json({error:'You cannot delete your own account; deactivate other users instead'});
    const blocker=await deleteBlocker(name,req.params.id);
    if(blocker)return res.status(400).json({error:blocker});
    let oldExt = null;
    if (name === 'extensions') { const [[x]] = await pool.query('SELECT * FROM Extensions WHERE extension_id=?', [req.params.id]); oldExt = x; }
    await pool.query(`DELETE FROM ${cfg.table} WHERE ${cfg.id}=?`, [req.params.id]);
    if (oldExt) await pool.query(
      'INSERT INTO ExtensionHistory (extension_id, extension_number, action, old_value, changed_by) VALUES (?,?,?,?,?)',
      [null, oldExt.extension_number, 'Deleted', `Was employee #${oldExt.employee_id}`, req.user.id]).catch(()=>{});
    await audit(req.user, `Deleted ${cfg.label} #${req.params.id}`);
    res.json({ ok: true });
  }));
  app.get(`/api/export/${name}.csv`, auth, requirePermission(name,'view'), wrap(async (req, res) => {
    const [rows] = await pool.query(cfg.select);
    sendCsv(res, name, rows);
  }));
}

// ---------- tickets ----------
const TICKET_SELECT = `SELECT t.*, b.name AS branch_name, c.name AS customer_name, d.name AS device_name, u.username AS assigned_name, eu.username AS escalated_name
  FROM Tickets t JOIN Branches b ON b.branch_id=t.branch_id
  JOIN Customers c ON c.customer_id=b.customer_id
  LEFT JOIN Devices d ON d.device_id=t.device_id
  LEFT JOIN Users u ON u.user_id=t.assigned_to LEFT JOIN Users eu ON eu.user_id=t.escalated_to ORDER BY t.ticket_id DESC`;
const FLOW = ['Open', 'In Progress', 'Resolved', 'Closed'];
app.get('/api/tickets', auth, allow(ADMIN, NETWORK, SUPPORT, CUSTOMER), wrap(async (req, res) => {
  if (req.user.role === CUSTOMER) {
    const [rows] = await pool.query(
      TICKET_SELECT.replace('ORDER BY t.ticket_id DESC', 'WHERE b.customer_id=? ORDER BY t.ticket_id DESC'), [req.user.customer_id]);
    return res.json(withSla(rows));
  }
  const [rows] = await pool.query(TICKET_SELECT); res.json(withSla(rows));
}));
async function ticketOwnedByCustomer(req, ticketId) {
  if (req.user.role !== CUSTOMER) return true;
  const [[r]] = await pool.query(
    'SELECT COUNT(*) c FROM Tickets t JOIN Branches b ON b.branch_id=t.branch_id WHERE t.ticket_id=? AND b.customer_id=?',
    [ticketId, req.user.customer_id]);
  return !!r.c;
}
app.post('/api/tickets', auth, allow(ADMIN, SUPPORT, NETWORK, CUSTOMER), wrap(async (req, res) => {
  let { branch_id, device_id, assigned_to, description, priority, subject, category } = req.body;
  if (req.user.role === CUSTOMER) {
    const [[b]] = await pool.query('SELECT customer_id FROM Branches WHERE branch_id=?', [branch_id]);
    if (!b || b.customer_id !== req.user.customer_id) return res.status(403).json({ error: 'Branch does not belong to your account' });
    if (device_id) {
      const [[d]] = await pool.query('SELECT b.customer_id FROM Devices d JOIN Branches b ON b.branch_id=d.branch_id WHERE d.device_id=?', [device_id]);
      if (!d || d.customer_id !== req.user.customer_id) return res.status(403).json({ error: 'Device does not belong to your account' });
    }
    assigned_to = null; // customers cannot choose the agent
  }
  if (assigned_to) {
    const [[agent]]=await pool.query("SELECT user_id FROM Users WHERE user_id=? AND role='Support Agent' AND COALESCE(is_active,1)=1",[assigned_to]);
    if(!agent)return res.status(400).json({error:'Assigned agent must be an active Support Agent'});
    if(req.user.role===SUPPORT && Number(assigned_to)!==Number(req.user.id))
      return res.status(403).json({error:'Support Agents can assign tickets only to themselves; an Administrator controls reassignment'});
  } else {
    const agent=await leastLoadedAgent();
    if (agent) assigned_to = agent.user_id;
  }
  if(!description || !String(description).trim())return res.status(400).json({error:'Ticket description is required'});
  subject=String(subject||description).trim().slice(0,220);
  category=String(category||'General Support').trim().slice(0,80);
  const pr = priority || 'Medium';
  const [respH, resH] = await slaFor(pr);
  const now=Date.now();
  const [r] = await pool.query(
    `INSERT INTO Tickets (branch_id, device_id, assigned_to, subject, category, description, priority, status, first_response_due, resolution_due, created_by)
     VALUES (?,?,?,?,?,?,?,'Open',?,?,?)`,
    [branch_id, device_id || null, assigned_to || null, subject, category, description, pr,
     new Date(now+respH*3600000), new Date(now+resH*3600000), req.user.id]);
  await pool.query('INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by) VALUES (?,NULL,?,?)', [r.insertId, 'Open', req.user.id]);
  await audit(req.user, `Created ticket #${r.insertId}`);
  if (assigned_to && Number(assigned_to) !== req.user.id)
    await notify(assigned_to, 'ticket', `Ticket #${r.insertId} assigned to you`, description, r.insertId);
  if (req.user.role === CUSTOMER)
    await notify(await usersByRole(ADMIN, SUPPORT), 'ticket', `New customer ticket #${r.insertId}`, description, r.insertId);
  res.json({ id: r.insertId });
}));
app.put('/api/tickets/:id', auth, allow(ADMIN, SUPPORT, NETWORK), wrap(async (req, res) => {
  const [[t]] = await pool.query('SELECT * FROM Tickets WHERE ticket_id=?', [req.params.id]);
  if (!t) return res.status(404).json({ error: 'Ticket not found' });
  const { branch_id, device_id, assigned_to, description, priority, status, subject, category } = req.body;
  if(t.status==='Closed')return res.status(423).json({error:'Closed tickets are locked. Reopen the ticket before editing it.'});
  if(assigned_to){
    const [[agent]]=await pool.query("SELECT user_id FROM Users WHERE user_id=? AND role='Support Agent' AND COALESCE(is_active,1)=1",[assigned_to]);
    if(!agent)return res.status(400).json({error:'Assigned agent must be an active Support Agent'});
    if(req.user.role===SUPPORT && Number(assigned_to)!==Number(t.assigned_to) && Number(assigned_to)!==Number(req.user.id))
      return res.status(403).json({error:'Support Agents can take tickets themselves; an Administrator controls reassignment to another agent'});
  }
  const newStatus = status || t.status;
  if (FLOW.indexOf(newStatus) < FLOW.indexOf(t.status))
    return res.status(400).json({ error: `Status can only move forward: ${FLOW.join(' -> ')}` });
  const newPriority = priority ?? t.priority;
  let extra = '', extraVals = [];
  if (newPriority !== t.priority) {
    const [respH, resH] = await slaFor(newPriority);
    const created=new Date(t.created_at).getTime();
    extra += ', first_response_due=?, resolution_due=?';
    extraVals.push(new Date(created+respH*3600000), new Date(created+resH*3600000));
  }
  if (newStatus !== 'Open' && !t.first_response_at) extra += ', first_response_at=NOW()';
  if (['Resolved', 'Closed'].includes(newStatus) && !t.resolved_at) extra += ', resolved_at=NOW()';
  await pool.query(`UPDATE Tickets SET branch_id=?, device_id=?, assigned_to=?, subject=?, category=?, description=?, priority=?, status=?${extra} WHERE ticket_id=?`,
    [branch_id ?? t.branch_id, device_id || null, assigned_to || null, subject ?? t.subject ?? t.description,
     category ?? t.category ?? 'General Support', description ?? t.description, newPriority, newStatus, ...extraVals, req.params.id]);
  if (newStatus !== t.status) {
    await pool.query('INSERT INTO TicketHistory (ticket_id, old_status, new_status, changed_by) VALUES (?,?,?,?)',
      [req.params.id, t.status, newStatus, req.user.id]);
    await audit(req.user, `Updated ticket #${req.params.id} status to ${newStatus}`);
    const targets = [t.assigned_to, ...(await usersByRole(ADMIN))].filter(id => id && id !== req.user.id);
    await notify(targets, 'ticket', `Ticket #${req.params.id} is now ${newStatus}`, t.description, Number(req.params.id));
  } else await audit(req.user, `Updated ticket #${req.params.id}`);
  if (assigned_to && Number(assigned_to) !== t.assigned_to && Number(assigned_to) !== req.user.id)
    await notify(assigned_to, 'ticket', `Ticket #${req.params.id} assigned to you`, description ?? t.description, Number(req.params.id));
  res.json({ ok: true });
}));
app.delete('/api/tickets/:id', auth, allow(ADMIN), wrap(async (req, res) => {
  await pool.query('DELETE FROM Tickets WHERE ticket_id=?', [req.params.id]);
  await audit(req.user, `Deleted ticket #${req.params.id}`);
  res.json({ ok: true });
}));
app.get('/api/tickets/:id/history', auth, allow(ADMIN, NETWORK, SUPPORT), wrap(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT h.*, u.username AS changed_by_name FROM TicketHistory h
     LEFT JOIN Users u ON u.user_id=h.changed_by WHERE h.ticket_id=? ORDER BY h.changed_at, h.history_id`, [req.params.id]);
  res.json(rows);
}));
app.get('/api/export/tickets.csv', auth, allow(ADMIN, NETWORK, SUPPORT), wrap(async (req, res) => {
  const [rows] = await pool.query(TICKET_SELECT);
  sendCsv(res, 'tickets', withSla(rows));
}));

// ticket detail: comments + attachments + history
app.get('/api/tickets/:id/detail', auth, allow(ADMIN, NETWORK, SUPPORT, CUSTOMER), wrap(async (req, res) => {
  if (!(await ticketOwnedByCustomer(req, req.params.id))) return res.status(403).json({ error: 'Ticket does not belong to your account' });
  const [[ticket]] = await pool.query(TICKET_SELECT.replace('ORDER BY t.ticket_id DESC', 'WHERE t.ticket_id=?'), [req.params.id]);
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
  const [comments] = await pool.query(
    `SELECT c.*, u.username FROM TicketComments c LEFT JOIN Users u ON u.user_id=c.user_id
     WHERE c.ticket_id=? ORDER BY c.created_at`, [req.params.id]);
  const [attachments] = await pool.query(
    `SELECT a.*, u.username AS uploaded_by_name FROM TicketAttachments a LEFT JOIN Users u ON u.user_id=a.uploaded_by
     WHERE a.ticket_id=? ORDER BY a.created_at`, [req.params.id]);
  const [history] = await pool.query(
    `SELECT h.*, u.username AS changed_by_name FROM TicketHistory h LEFT JOIN Users u ON u.user_id=h.changed_by
     WHERE h.ticket_id=? ORDER BY h.changed_at, h.history_id`, [req.params.id]);
  res.json({ ticket: { ...ticket, sla_status: slaStatus(ticket) }, comments, attachments, history });
}));
app.post('/api/tickets/:id/comments', auth, allow(ADMIN, NETWORK, SUPPORT, CUSTOMER), wrap(async (req, res) => {
  if (!(await ticketOwnedByCustomer(req, req.params.id))) return res.status(403).json({ error: 'Ticket does not belong to your account' });
  const [[ticketState]]=await pool.query('SELECT status FROM Tickets WHERE ticket_id=?',[req.params.id]);
  if(ticketState?.status==='Closed')return res.status(423).json({error:'Closed tickets are locked. Reopen the ticket before adding follow-up comments.'});
  const comment = (req.body.comment || '').trim();
  if (!comment) return res.status(400).json({ error: 'Comment is empty' });
  const [r] = await pool.query('INSERT INTO TicketComments (ticket_id, user_id, comment) VALUES (?,?,?)', [req.params.id, req.user.id, comment]);
  await pool.query('UPDATE Tickets SET first_response_at=COALESCE(first_response_at, NOW()) WHERE ticket_id=?', [req.params.id]);
  await audit(req.user, `Commented on ticket #${req.params.id}`);
  const [[t]] = await pool.query('SELECT assigned_to, description FROM Tickets WHERE ticket_id=?', [req.params.id]);
  if (t && t.assigned_to && t.assigned_to !== req.user.id)
    await notify(t.assigned_to, 'comment', `New comment on Ticket #${req.params.id}`, comment.slice(0, 200), Number(req.params.id));
  res.json({ id: r.insertId });
}));
app.post('/api/tickets/:id/attachments', auth, allow(ADMIN, NETWORK, SUPPORT, CUSTOMER), (req, res) => {
  upload.single('file')(req, res, async err => {
    if (err) return res.status(400).json({ error: err.message });
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    try {
      const [[ticketState]]=await pool.query('SELECT status FROM Tickets WHERE ticket_id=?',[req.params.id]);
      if(ticketState?.status==='Closed'){fs.unlink(req.file.path,()=>{});return res.status(423).json({error:'Closed tickets are locked. Reopen before adding attachments.'});}
      const [r] = await pool.query(
        'INSERT INTO TicketAttachments (ticket_id, uploaded_by, original_name, stored_name, mime_type, file_size) VALUES (?,?,?,?,?,?)',
        [req.params.id, req.user.id, req.file.originalname, req.file.filename, req.file.mimetype, req.file.size]);
      await audit(req.user, `Uploaded attachment ${req.file.originalname} to ticket #${req.params.id}`);
      res.json({ id: r.insertId });
    } catch (e) { console.error(e); res.status(400).json({ error: 'Upload failed' }); }
  });
});
app.get('/api/attachments/:id/download', auth, allow(ADMIN, NETWORK, SUPPORT, CUSTOMER), wrap(async (req, res) => {
  const [[a]] = await pool.query('SELECT * FROM TicketAttachments WHERE attachment_id=?', [req.params.id]);
  if (!a) return res.status(404).json({ error: 'Attachment not found' });
  if (!(await ticketOwnedByCustomer(req, a.ticket_id))) return res.status(403).json({ error: 'Not your attachment' });
  res.download(path.join(UPLOAD_DIR, a.stored_name), a.original_name);
}));
app.delete('/api/attachments/:id', auth, allow(ADMIN, NETWORK, SUPPORT), wrap(async (req, res) => {
  const [[a]] = await pool.query('SELECT * FROM TicketAttachments WHERE attachment_id=?', [req.params.id]);
  if (!a) return res.status(404).json({ error: 'Attachment not found' });
  if (req.user.role !== ADMIN && a.uploaded_by !== req.user.id) return res.status(403).json({ error: 'Only the uploader or an administrator can delete this attachment' });
  await pool.query('DELETE FROM TicketAttachments WHERE attachment_id=?', [req.params.id]);
  fs.unlink(path.join(UPLOAD_DIR, a.stored_name), () => {});
  await audit(req.user, `Deleted attachment ${a.original_name} from ticket #${a.ticket_id}`);
  res.json({ ok: true });
}));

// ---------- notifications ----------
app.get('/api/notifications', auth, wrap(async (req, res) => {
  alertSweep();
  const [rows] = await pool.query('SELECT * FROM Notifications WHERE user_id=? ORDER BY created_at DESC LIMIT 100', [req.user.id]);
  const [[u]] = await pool.query('SELECT COUNT(*) c FROM Notifications WHERE user_id=? AND is_read=0', [req.user.id]);
  res.json({ notifications: rows, unread: u.c });
}));
app.post('/api/notifications/:id/read', auth, wrap(async (req, res) => {
  await pool.query('UPDATE Notifications SET is_read=1 WHERE notification_id=? AND user_id=?', [req.params.id, req.user.id]);
  res.json({ ok: true });
}));
app.post('/api/notifications/read-all', auth, wrap(async (req, res) => {
  await pool.query('UPDATE Notifications SET is_read=1 WHERE user_id=?', [req.user.id]);
  res.json({ ok: true });
}));

// ---------- SLA policies ----------
app.get('/api/sla', auth, wrap(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM SlaPolicies ORDER BY FIELD(priority,\'High\',\'Medium\',\'Low\')');
  res.json(rows);
}));
app.put('/api/sla/:priority', auth, allow(ADMIN), wrap(async (req, res) => {
  const { response_hours, resolution_hours } = req.body;
  await pool.query('INSERT INTO SlaPolicies (priority,response_hours,resolution_hours) VALUES (?,?,?) ON DUPLICATE KEY UPDATE response_hours=VALUES(response_hours), resolution_hours=VALUES(resolution_hours)',
    [req.params.priority, response_hours, resolution_hours]);
  await audit(req.user, `Updated SLA policy for ${req.params.priority}: response ${response_hours}h, resolution ${resolution_hours}h`);
  res.json({ ok: true });
}));

// ---------- maintenance ----------
app.get('/api/maintenance', auth, allow(ADMIN, NETWORK, SUPPORT), wrap(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT d.*, b.name AS branch_name, x.extension_number,
       CASE WHEN d.next_maintenance_date IS NULL THEN 'Not scheduled'
            WHEN d.next_maintenance_date < CURDATE() THEN 'Overdue'
            WHEN d.next_maintenance_date <= DATE_ADD(CURDATE(), INTERVAL 7 DAY) THEN 'Due Soon'
            ELSE 'Scheduled' END AS maintenance_status
     FROM Devices d JOIN Branches b ON b.branch_id=d.branch_id
     LEFT JOIN Extensions x ON x.extension_id=d.extension_id
     ORDER BY d.next_maintenance_date IS NULL, d.next_maintenance_date`);
  res.json(rows);
}));
app.put('/api/devices/:id/maintenance', auth, allow(ADMIN, NETWORK), wrap(async (req, res) => {
  const { last_maintenance_date, next_maintenance_date } = req.body;
  await pool.query('UPDATE Devices SET last_maintenance_date=?, next_maintenance_date=? WHERE device_id=?',
    [last_maintenance_date || null, next_maintenance_date || null, req.params.id]);
  await audit(req.user, `Updated maintenance schedule for device #${req.params.id}`);
  res.json({ ok: true });
}));

// ---------- global search ----------
app.get('/api/search', auth, wrap(async (req, res) => {
  const q = '%' + (req.query.q || '').trim() + '%';
  if (q === '%%') return res.json({});
  if (req.user.role === CUSTOMER) {
    const cid = req.user.customer_id;
    const runC = async (sql, params) => (await pool.query(sql, params))[0];
    return res.json({
      branches: await runC('SELECT branch_id id, name label, address sub FROM Branches WHERE customer_id=? AND (name LIKE ? OR address LIKE ?) LIMIT 8', [cid, q, q]),
      devices: await runC('SELECT d.device_id id, d.name label, d.status sub FROM Devices d JOIN Branches b ON b.branch_id=d.branch_id WHERE b.customer_id=? AND (d.name LIKE ? OR d.status LIKE ?) LIMIT 8', [cid, q, q]),
      tickets: await runC('SELECT t.ticket_id id, t.description label, t.status sub FROM Tickets t JOIN Branches b ON b.branch_id=t.branch_id WHERE b.customer_id=? AND t.description LIKE ? LIMIT 8', [cid, q])
    });
  }
  const run = async sql => (await pool.query(sql, [q,q,q,q,q,q].slice(0, (sql.match(/\?/g) || []).length)))[0];
  res.json({
    customers: await run('SELECT customer_id id, name label, type sub FROM Customers WHERE name LIKE ? OR contact_info LIKE ? OR tax_code LIKE ? OR primary_contact_name LIKE ? LIMIT 8'),
    branches: await run('SELECT b.branch_id id, b.name label, c.name sub FROM Branches b JOIN Customers c ON c.customer_id=b.customer_id WHERE b.name LIKE ? OR b.address LIKE ? OR b.code LIKE ? OR b.city LIKE ? OR b.network_subnet LIKE ? LIMIT 8'),
    employees: await run('SELECT e.employee_id id, e.name label, b.name sub FROM Employees e JOIN Branches b ON b.branch_id=e.branch_id WHERE e.name LIKE ? OR e.job_title LIKE ? OR e.department LIKE ? OR e.email LIKE ? LIMIT 8'),
    extensions: await run('SELECT x.extension_id id, x.extension_number label, e.name sub FROM Extensions x JOIN Employees e ON e.employee_id=x.employee_id WHERE x.extension_number LIKE ? OR e.name LIKE ? OR x.label LIKE ? OR x.sip_uri LIKE ? LIMIT 8'),
    devices: await run('SELECT d.device_id id, d.name label, d.status sub FROM Devices d WHERE d.name LIKE ? OR d.status LIKE ? OR d.mac_address LIKE ? OR d.ip_address LIKE ? OR d.serial_number LIKE ? OR d.model LIKE ? LIMIT 8'),
    tickets: await run('SELECT t.ticket_id id, COALESCE(t.subject,t.description) label, t.status sub FROM Tickets t WHERE t.description LIKE ? OR t.subject LIKE ? OR t.category LIKE ? OR CAST(t.ticket_id AS CHAR) LIKE ? LIMIT 8'),
    knowledge: await run('SELECT kb_id id, title label, category sub FROM KnowledgeBase WHERE title LIKE ? OR symptoms LIKE ? OR solution LIKE ? LIMIT 8')
  });
}));

// ---------- reports ----------
app.get('/api/reports', auth, requirePermission('reports','view'), wrap(async (req, res) => {
  const {from,to,customer_id}=req.query;
  const dateOk=v=>!v||/^\d{4}-\d{2}-\d{2}$/.test(v);
  if(!dateOk(from)||!dateOk(to))return res.status(400).json({error:'Report dates must use YYYY-MM-DD'});
  if(from&&to&&new Date(from)>new Date(to))return res.status(400).json({error:'Report start date cannot be after end date'});
  if(customer_id && !/^\d+$/.test(String(customer_id)))return res.status(400).json({error:'Invalid customer filter'});
  const cond=[],params=[];
  if(from){cond.push('t.created_at>=?');params.push(from+' 00:00:00');}
  if(to){cond.push('t.created_at<=?');params.push(to+' 23:59:59');}
  if(customer_id){cond.push('b.customer_id=?');params.push(customer_id);}
  const where=cond.length?' WHERE '+cond.join(' AND '):'';
  const q = async sql => (await pool.query(sql,params))[0];
  const [byCustomer, byBranch, problemDevices, supportPerf, slaSummary, satisfaction] = await Promise.all([
    q(`SELECT c.name customer, c.type, COUNT(t.ticket_id) tickets,
         SUM(t.status IN ('Open','In Progress')) open_tickets,
         SUM(t.status IN ('Resolved','Closed')) resolved_tickets,
         ROUND(AVG(t.satisfaction_rating),2) avg_satisfaction,
         ROUND(AVG(CASE WHEN t.resolved_at IS NOT NULL THEN TIMESTAMPDIFF(HOUR,t.created_at,t.resolved_at) END),1) avg_resolution_hours
       FROM Customers c LEFT JOIN Branches b ON b.customer_id=c.customer_id
       LEFT JOIN Tickets t ON t.branch_id=b.branch_id ${where}
       GROUP BY c.customer_id ORDER BY tickets DESC`),
    q(`SELECT b.name branch, c.name customer, COUNT(t.ticket_id) tickets,
         SUM(t.status IN ('Open','In Progress')) open_tickets,
         ROUND(AVG(CASE WHEN t.resolved_at IS NOT NULL THEN TIMESTAMPDIFF(HOUR,t.created_at,t.resolved_at) END),1) avg_resolution_hours
       FROM Branches b JOIN Customers c ON c.customer_id=b.customer_id
       LEFT JOIN Tickets t ON t.branch_id=b.branch_id ${where}
       GROUP BY b.branch_id, b.name, c.name ORDER BY tickets DESC LIMIT 20`),
    q(`SELECT d.name device, b.name branch, d.status, COUNT(t.ticket_id) tickets
       FROM Devices d JOIN Branches b ON b.branch_id=d.branch_id
       LEFT JOIN Tickets t ON t.device_id=d.device_id ${where}
       GROUP BY d.device_id, d.name, b.name, d.status ORDER BY tickets DESC LIMIT 10`),
    q(`SELECT u.username agent, COUNT(t.ticket_id) assigned,
         SUM(t.status IN ('Resolved','Closed')) resolved,
         SUM(t.status IN ('Open','In Progress')) open_tickets,
         ROUND(AVG(t.satisfaction_rating),2) avg_satisfaction,
         ROUND(AVG(CASE WHEN t.resolved_at IS NOT NULL THEN TIMESTAMPDIFF(HOUR,t.created_at,t.resolved_at) END),1) avg_resolution_hours
       FROM Users u LEFT JOIN Tickets t ON t.assigned_to=u.user_id
       LEFT JOIN Branches b ON b.branch_id=t.branch_id
       WHERE u.role='Support Agent' ${cond.length?' AND '+cond.join(' AND '):''}
       GROUP BY u.user_id ORDER BY resolved DESC`),
    q(`SELECT t.priority, COUNT(*) tickets,
         SUM(t.resolved_at IS NOT NULL AND t.resolved_at<=t.resolution_due) met,
         SUM(t.resolved_at IS NOT NULL AND t.resolved_at>t.resolution_due) breached,
         SUM(t.status IN ('Open','In Progress') AND t.resolution_due<NOW()) currently_breached
       FROM Tickets t JOIN Branches b ON b.branch_id=t.branch_id ${where} GROUP BY t.priority`),
    q(`SELECT COUNT(t.satisfaction_rating) ratings, ROUND(AVG(t.satisfaction_rating),2) average_rating
       FROM Tickets t JOIN Branches b ON b.branch_id=t.branch_id ${where}`)
  ]);
  res.json({ byCustomer, byBranch, problemDevices, supportPerf, slaSummary, satisfaction:satisfaction[0], filters:{from:from||null,to:to||null,customer_id:customer_id||null} });
}));
app.get('/api/export/reports.csv', auth, allow(ADMIN, NETWORK, SUPPORT), wrap(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT c.name customer, c.type, COUNT(t.ticket_id) tickets,
       SUM(t.status IN ('Open','In Progress')) open_tickets,
       SUM(t.status IN ('Resolved','Closed')) resolved_tickets,
       ROUND(AVG(CASE WHEN t.resolved_at IS NOT NULL THEN TIMESTAMPDIFF(HOUR,t.created_at,t.resolved_at) END),1) avg_resolution_hours
     FROM Customers c LEFT JOIN Branches b ON b.customer_id=c.customer_id
     LEFT JOIN Tickets t ON t.branch_id=b.branch_id GROUP BY c.customer_id ORDER BY tickets DESC`);
  sendCsv(res, 'customer-service-report', rows);
}));

// ---------- dashboard, lookups, audit ----------
app.get('/api/dashboard', auth, wrap(async (req, res) => {
  if (req.user.role === CUSTOMER) {
    const cid = req.user.customer_id;
    const oneC = async sql => { const n=(sql.match(/\?/g)||[]).length; const [[r]] = await pool.query(sql, Array(n).fill(cid)); return r; };
    const qC = async sql => (await pool.query(sql, [cid]))[0];
    const [counts, devStatus, tickStatus, tickPriority, branches, devices, contract] = await Promise.all([
      oneC(`SELECT 1 customers,
        (SELECT COUNT(*) FROM Branches WHERE customer_id=?) branches,
        (SELECT COUNT(*) FROM Devices d JOIN Branches b ON b.branch_id=d.branch_id WHERE b.customer_id=?) devices,
        (SELECT COUNT(*) FROM Tickets t JOIN Branches b ON b.branch_id=t.branch_id WHERE b.customer_id=?) tickets,
        0 employees, 0 extensions, 0 knowledge`),
      qC(`SELECT d.status, COUNT(*) c FROM Devices d JOIN Branches b ON b.branch_id=d.branch_id WHERE b.customer_id=? GROUP BY d.status`),
      qC(`SELECT t.status, COUNT(*) c FROM Tickets t JOIN Branches b ON b.branch_id=t.branch_id WHERE b.customer_id=? GROUP BY t.status`),
      qC(`SELECT t.priority, COUNT(*) c FROM Tickets t JOIN Branches b ON b.branch_id=t.branch_id WHERE b.customer_id=? GROUP BY t.priority`),
      qC(`SELECT * FROM Branches WHERE customer_id=? ORDER BY branch_id`),
      qC(`SELECT d.*, b.name branch_name, x.extension_number FROM Devices d JOIN Branches b ON b.branch_id=d.branch_id LEFT JOIN Extensions x ON x.extension_id=d.extension_id WHERE b.customer_id=? ORDER BY d.device_id`),
      qC(`SELECT * FROM Contracts WHERE customer_id=? ORDER BY end_date DESC LIMIT 1`)
    ]);
    // fix subquery param count: counts query has 3 placeholders
    return res.json({ portal: true, counts, devStatus, tickStatus, tickPriority, branches, devices, contract: contract[0] || null,
      trend: [], custType: [], recent: [], slaCounts: { breached: 0, approaching: 0 }, maint: { overdue: 0, due_soon: 0 } });
  }
  const one = async sql => { const [[r]] = await pool.query(sql); return r; };
  const q = async sql => (await pool.query(sql))[0];
  const [counts, devStatus, tickStatus, tickPriority, trend, custType, recent, slaCounts, maint] = await Promise.all([
    one(`SELECT (SELECT COUNT(*) FROM Customers) customers, (SELECT COUNT(*) FROM Branches) branches,
         (SELECT COUNT(*) FROM Employees) employees, (SELECT COUNT(*) FROM Devices) devices,
         (SELECT COUNT(*) FROM Extensions) extensions, (SELECT COUNT(*) FROM Tickets) tickets,
         (SELECT COUNT(*) FROM KnowledgeBase) knowledge`),
    q('SELECT status, COUNT(*) c FROM Devices GROUP BY status'),
    q('SELECT status, COUNT(*) c FROM Tickets GROUP BY status'),
    q('SELECT priority, COUNT(*) c FROM Tickets GROUP BY priority'),
    q(`SELECT DATE(created_at) day, COUNT(*) c FROM Tickets
       WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 13 DAY) GROUP BY DATE(created_at) ORDER BY day`),
    q('SELECT type, COUNT(*) c FROM Customers GROUP BY type'),
    q(`SELECT t.ticket_id, t.description, t.priority, t.status, t.created_at, b.name branch_name, u.username assigned_name
       FROM Tickets t JOIN Branches b ON b.branch_id=t.branch_id LEFT JOIN Users u ON u.user_id=t.assigned_to
       ORDER BY t.created_at DESC LIMIT 6`),
    one(`SELECT SUM(status IN ('Open','In Progress') AND resolution_due<NOW()) breached,
         SUM(status IN ('Open','In Progress') AND resolution_due>=NOW() AND resolution_due<DATE_ADD(NOW(),INTERVAL 4 HOUR)) approaching,
         SUM(status IN ('Open','In Progress')) open_total FROM Tickets`),
    one(`SELECT SUM(next_maintenance_date<CURDATE()) overdue,
         SUM(next_maintenance_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(),INTERVAL 7 DAY)) due_soon FROM Devices`)
  ]);
  res.json({ counts, devStatus, tickStatus, tickPriority, trend, custType, recent, slaCounts, maint });
}));
app.get('/api/lookups', auth, wrap(async (req, res) => {
  const q = async sql => (await pool.query(sql))[0];
  if (req.user.role === CUSTOMER) {
    const cid = req.user.customer_id;
    const qc = async sql => (await pool.query(sql, [cid]))[0];
    return res.json({
      customers: await qc('SELECT customer_id id, name FROM Customers WHERE customer_id=?'),
      branches: await qc('SELECT branch_id id, name FROM Branches WHERE customer_id=? ORDER BY name'),
      employees: [], extensions: [],
      devices: await qc('SELECT d.device_id id, d.name FROM Devices d JOIN Branches b ON b.branch_id=d.branch_id WHERE b.customer_id=? ORDER BY d.name'),
      supportAgents: []
    });
  }
  res.json({
    customers: await q('SELECT customer_id id, name FROM Customers ORDER BY name'),
    branches: await q('SELECT branch_id id, name, customer_id FROM Branches ORDER BY name'),
    employees: await q('SELECT employee_id id, name FROM Employees ORDER BY name'),
    extensions: await q('SELECT extension_id id, extension_number name FROM Extensions ORDER BY extension_number'),
    devices: await q('SELECT device_id id, name FROM Devices ORDER BY name'),
    supportAgents: await q("SELECT user_id id, username name FROM Users WHERE role='Support Agent' AND COALESCE(is_active,1)=1 ORDER BY username")
  });
}));
app.get('/api/audit', auth, requirePermission('audit','view'), wrap(async (req, res) => {
  const {user,module,action,from,to}=req.query;
  if((from&&!/^\d{4}-\d{2}-\d{2}$/.test(from))||(to&&!/^\d{4}-\d{2}-\d{2}$/.test(to)))
    return res.status(400).json({error:'Audit dates must use YYYY-MM-DD'});
  if(from&&to&&new Date(from)>new Date(to))return res.status(400).json({error:'Audit start date cannot be after end date'});
  const cond=[],params=[];
  if(user){cond.push('(username LIKE ? OR CAST(user_id AS CHAR)=?)');params.push('%'+user+'%',user);}
  if(module){cond.push('module=?');params.push(module);}
  if(action){cond.push('action LIKE ?');params.push('%'+action+'%');}
  if(from){cond.push('created_at>=?');params.push(from+' 00:00:00');}
  if(to){cond.push('created_at<=?');params.push(to+' 23:59:59');}
  const [rows] = await pool.query(`SELECT * FROM AuditLog ${cond.length?'WHERE '+cond.join(' AND '):''} ORDER BY log_id DESC LIMIT 500`,params);
  res.json(rows);
}));
app.get('/api/export/audit.csv', auth, requirePermission('audit','view'), wrap(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM AuditLog ORDER BY log_id DESC LIMIT 1000');
  sendCsv(res, 'audit-log', rows);
}));
app.get('/api/health', wrap(async (req, res) => { await pool.query('SELECT 1'); res.json({ ok: true, db: 'connected' }); }));

// ---------- v3: workload, warranty, recurring, branch comparison ----------
app.get('/api/workload', auth, allow(ADMIN, NETWORK, SUPPORT), wrap(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT u.user_id, u.username,
       COUNT(t.ticket_id) assigned,
       SUM(t.status IN ('Open','In Progress')) open_tickets,
       SUM(t.status IN ('Resolved','Closed')) resolved,
       SUM(t.status IN ('Open','In Progress') AND t.resolution_due < NOW()) breached,
       ROUND(AVG(CASE WHEN t.resolved_at IS NOT NULL THEN TIMESTAMPDIFF(HOUR,t.created_at,t.resolved_at) END),1) avg_resolution_hours
     FROM Users u LEFT JOIN Tickets t ON t.assigned_to=u.user_id
     WHERE u.role='Support Agent' AND COALESCE(u.is_active,1)=1 GROUP BY u.user_id ORDER BY open_tickets ASC, assigned ASC`);
  res.json({ agents: rows, suggested: rows[0] || null });
}));
app.get('/api/warranty', auth, allow(ADMIN, NETWORK, SUPPORT), wrap(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT d.*, b.name AS branch_name,
       CASE WHEN d.warranty_end_date IS NULL THEN 'Unknown'
            WHEN d.warranty_end_date < CURDATE() THEN 'Expired'
            WHEN d.warranty_end_date <= DATE_ADD(CURDATE(), INTERVAL 30 DAY) THEN 'Expiring Soon'
            ELSE 'In Warranty' END AS warranty_status,
       DATEDIFF(d.warranty_end_date, CURDATE()) AS days_left
     FROM Devices d JOIN Branches b ON b.branch_id=d.branch_id
     ORDER BY d.warranty_end_date IS NULL, d.warranty_end_date`);
  res.json(rows);
}));
app.get('/api/export/warranty.csv', auth, allow(ADMIN, NETWORK, SUPPORT), wrap(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT d.device_id, d.name device, b.name branch, d.status, d.supplier, d.warranty_end_date,
       DATEDIFF(d.warranty_end_date, CURDATE()) days_left
     FROM Devices d JOIN Branches b ON b.branch_id=d.branch_id ORDER BY d.warranty_end_date`);
  sendCsv(res, 'device-warranty', rows);
}));
app.get('/api/recurring', auth, allow(ADMIN, NETWORK, SUPPORT), wrap(async (req, res) => {
  const [byDevice] = await pool.query(
    `SELECT d.device_id, d.name device_name, b.name branch_name, c.name customer_name, COUNT(*) tickets_30d,
       MAX(t.created_at) last_ticket
     FROM Tickets t JOIN Devices d ON d.device_id=t.device_id
     JOIN Branches b ON b.branch_id=t.branch_id JOIN Customers c ON c.customer_id=b.customer_id
     WHERE t.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
     GROUP BY d.device_id, d.name, b.name, c.name HAVING tickets_30d >= 3 ORDER BY tickets_30d DESC`);
  const [byBranch] = await pool.query(
    `SELECT b.branch_id, b.name branch_name, c.name customer_name, COUNT(*) tickets_30d, MAX(t.created_at) last_ticket
     FROM Tickets t JOIN Branches b ON b.branch_id=t.branch_id JOIN Customers c ON c.customer_id=b.customer_id
     WHERE t.created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
     GROUP BY b.branch_id, b.name, c.name HAVING tickets_30d >= 5 ORDER BY tickets_30d DESC`);
  const [similar] = await pool.query(
    `SELECT description, COUNT(*) c FROM Tickets
     WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
     GROUP BY description HAVING c >= 3 ORDER BY c DESC LIMIT 10`);
  res.json({ byDevice, byBranch, similar });
}));
const BRANCH_COMPARE_SQL = `SELECT b.branch_id, b.name branch, c.name customer,
    (SELECT COUNT(*) FROM Devices d WHERE d.branch_id=b.branch_id) devices,
    (SELECT COUNT(*) FROM Devices d WHERE d.branch_id=b.branch_id AND d.status='Offline') devices_offline,
    COUNT(t.ticket_id) tickets,
    SUM(t.status IN ('Open','In Progress')) open_tickets,
    SUM(t.status IN ('Resolved','Closed')) resolved_tickets,
    ROUND(AVG(CASE WHEN t.resolved_at IS NOT NULL THEN TIMESTAMPDIFF(HOUR,t.created_at,t.resolved_at) END),1) avg_resolution_hours
  FROM Branches b JOIN Customers c ON c.customer_id=b.customer_id
  LEFT JOIN Tickets t ON t.branch_id=b.branch_id
  GROUP BY b.branch_id, b.name, c.name ORDER BY tickets DESC`;
app.get('/api/branch-compare', auth, allow(ADMIN, NETWORK, SUPPORT), wrap(async (req, res) => {
  const [rows] = await pool.query(BRANCH_COMPARE_SQL); res.json(rows);
}));
app.get('/api/export/branch-compare.csv', auth, allow(ADMIN, NETWORK, SUPPORT), wrap(async (req, res) => {
  const [rows] = await pool.query(BRANCH_COMPARE_SQL); sendCsv(res, 'branch-performance', rows);
}));

// ---------- v3: extension history ----------
app.get('/api/extensions/:id/history', auth, allow(ADMIN, NETWORK, SUPPORT), wrap(async (req, res) => {
  const [[x]] = await pool.query('SELECT extension_number FROM Extensions WHERE extension_id=?', [req.params.id]);
  const [rows] = await pool.query(
    `SELECT h.*, u.username AS changed_by_name FROM ExtensionHistory h
     LEFT JOIN Users u ON u.user_id=h.changed_by
     WHERE h.extension_id=? OR h.extension_number=? ORDER BY h.changed_at DESC`,
    [req.params.id, x ? x.extension_number : '']);
  res.json(rows);
}));

// ---------- v3: escalation ----------
app.post('/api/tickets/:id/escalate', auth, allow(ADMIN, NETWORK, SUPPORT), wrap(async (req, res) => {
  const [[t]] = await pool.query('SELECT * FROM Tickets WHERE ticket_id=?', [req.params.id]);
  if (!t) return res.status(404).json({ error: 'Ticket not found' });
  if (['Resolved', 'Closed'].includes(t.status)) return res.status(400).json({ error: 'Resolved/closed tickets cannot be escalated' });
  const level = await escalateTicket(t, req.user, req.body.reason || 'Manually escalated');
  res.json({ ok: true, escalation_level: level });
}));

// ---------- v3: user activity monitoring ----------
app.get('/api/activity', auth, allow(ADMIN), wrap(async (req, res) => {
  const [users] = await pool.query(
    `SELECT u.user_id, u.username, u.role, u.last_login_at,
       (SELECT COUNT(*) FROM UserSessions s WHERE s.user_id=u.user_id) sessions,
       (SELECT MAX(s.login_at) FROM UserSessions s WHERE s.user_id=u.user_id) last_session_start,
       (SELECT ROUND(AVG(TIMESTAMPDIFF(MINUTE,s.login_at,COALESCE(s.logout_at,NOW()))),0)
          FROM UserSessions s WHERE s.user_id=u.user_id) avg_session_minutes,
       (SELECT COUNT(*) FROM AuditLog a WHERE a.user_id=u.user_id) actions,
       (SELECT MAX(a.created_at) FROM AuditLog a WHERE a.user_id=u.user_id) last_action_at
     FROM Users u ORDER BY u.user_id`);
  const [recentSessions] = await pool.query(
    `SELECT s.*, u.username, u.role,
       TIMESTAMPDIFF(MINUTE, s.login_at, COALESCE(s.logout_at, NOW())) duration_minutes
     FROM UserSessions s JOIN Users u ON u.user_id=s.user_id
     ORDER BY s.login_at DESC LIMIT 50`);
  res.json({ users, recentSessions });
}));

// ---------- v3: backup & restore (admin only) ----------
const BACKUP_TABLES = ['Users','Customers','Branches','Employees','Extensions','Devices','Tickets',
  'TicketHistory','TicketComments','TicketAttachments','AuditLog','KnowledgeBase','Notifications',
  'SlaPolicies','Contracts','ExtensionHistory','UserSessions','Settings','RolePermissions','ChatMessages','EmailOutbox','ScheduledReports','ReportSnapshots','CustomerMilestones'];
app.get('/api/backup', auth, allow(ADMIN), wrap(async (req, res) => {
  const data = { app: 'VOIP CONNECT', version: 4, created_at: new Date().toISOString(), tables: {} };
  for (const t of BACKUP_TABLES) {
    try { const [rows] = await pool.query(`SELECT * FROM ${t}`); data.tables[t] = rows; }
    catch (e) { data.tables[t] = []; }
  }
  await audit(req.user, 'Created system backup');
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', `attachment; filename="voip-connect-backup-${new Date().toISOString().slice(0,10)}.json"`);
  res.send(JSON.stringify(data, null, 2));
}));
app.post('/api/restore', auth, allow(ADMIN), wrap(async (req, res) => {
  const data = req.body || {};
  if (!data.tables || typeof data.tables !== 'object') return res.status(400).json({ error: 'Invalid backup file' });
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('SET FOREIGN_KEY_CHECKS=0');
    let restored = 0;
    for (const t of BACKUP_TABLES) {
      const rows = data.tables[t];
      if (!Array.isArray(rows)) continue;
      await conn.query(`DELETE FROM ${t}`);
      for (const row of rows) {
        const cols = Object.keys(row).filter(c => /^[a-z0-9_]+$/i.test(c));
        if (!cols.length) continue;
        const vals = cols.map(c => {
          const v = row[c];
          return (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(v)) ? v.slice(0, 19).replace('T', ' ') : v;
        });
        await conn.query(`INSERT INTO ${t} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`, vals);
        restored++;
      }
    }
    await conn.query('SET FOREIGN_KEY_CHECKS=1');
    await conn.commit();
    await audit(req.user, `Restored system backup (${restored} rows)`);
    res.json({ ok: true, restored });
  } catch (e) {
    await conn.rollback().catch(()=>{});
    await conn.query('SET FOREIGN_KEY_CHECKS=1').catch(()=>{});
    console.error(e);
    res.status(400).json({ error: 'Restore failed: ' + e.message });
  } finally { conn.release(); }
}));

// ---------- v3: customer portal ----------
app.get('/api/portal/overview', auth, allow(CUSTOMER), wrap(async (req, res) => {
  const cid = req.user.customer_id;
  const [[customer]] = await pool.query('SELECT customer_id, name, type, contact_info FROM Customers WHERE customer_id=?', [cid]);
  const [branches] = await pool.query('SELECT * FROM Branches WHERE customer_id=? ORDER BY branch_id', [cid]);
  const [devices] = await pool.query(
    `SELECT d.*, b.name branch_name, x.extension_number FROM Devices d
     JOIN Branches b ON b.branch_id=d.branch_id LEFT JOIN Extensions x ON x.extension_id=d.extension_id
     WHERE b.customer_id=? ORDER BY d.device_id`, [cid]);
  const [contracts] = await pool.query('SELECT * FROM Contracts WHERE customer_id=? ORDER BY end_date DESC', [cid]);
  const [tickets] = await pool.query(
    TICKET_SELECT.replace('ORDER BY t.ticket_id DESC', 'WHERE b.customer_id=? ORDER BY t.ticket_id DESC'), [cid]);
  res.json({ customer, branches, devices, contracts, tickets: withSla(tickets) });
}));

// ---------- v4: settings, permissions, chat, email, schedules, map, history ----------
app.get('/api/settings', auth, requirePermission('settings','view'), wrap(async(req,res)=>{
  const [rows]=await pool.query('SELECT * FROM Settings ORDER BY setting_key');
  res.json(rows);
}));
app.put('/api/settings', auth, requirePermission('settings','edit'), wrap(async(req,res)=>{
  const allowed=['extension_pattern','extension_numbering_policy','alert_recurring_device_threshold','alert_recurring_branch_threshold','alert_sla_warning_hours','session_timeout_hours','email_enabled','smtp_host','smtp_port','smtp_username','smtp_from','public_status_enabled'];
  for(const [k,v] of Object.entries(req.body||{})){
    if(!allowed.includes(k))continue;
    if(k==='extension_pattern'){try{new RegExp(v);}catch(e){return res.status(400).json({error:'Invalid extension pattern regular expression'});}}
    if(['session_timeout_hours','alert_sla_warning_hours'].includes(k)&&!(Number(v)>0))return res.status(400).json({error:`${k} must be positive`});
    await pool.query('INSERT INTO Settings(setting_key,setting_value,updated_by) VALUES(?,?,?) ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value),updated_by=VALUES(updated_by)',[k,String(v??''),req.user.id]);
  }
  await audit(req.user,'Updated system settings','settings');
  const [rows]=await pool.query('SELECT * FROM Settings ORDER BY setting_key');
  res.json(rows);
}));
app.get('/api/permissions', auth, requirePermission('permissions','view'), wrap(async(req,res)=>{
  const [rows]=await pool.query('SELECT * FROM RolePermissions ORDER BY FIELD(role,?,?,?,?),module',[ADMIN,NETWORK,SUPPORT,CUSTOMER]);
  res.json({modules:PERMISSION_MODULES,roles:[ADMIN,NETWORK,SUPPORT,CUSTOMER],permissions:rows});
}));
app.put('/api/permissions', auth, requirePermission('permissions','edit'), wrap(async(req,res)=>{
  const rows=Array.isArray(req.body?.permissions)?req.body.permissions:[];
  for(const r of rows){
    if(![ADMIN,NETWORK,SUPPORT,CUSTOMER].includes(r.role)||!PERMISSION_MODULES.includes(r.module))continue;
    await pool.query(`INSERT INTO RolePermissions(role,module,can_view,can_create,can_edit,can_delete) VALUES(?,?,?,?,?,?)
      ON DUPLICATE KEY UPDATE can_view=VALUES(can_view),can_create=VALUES(can_create),can_edit=VALUES(can_edit),can_delete=VALUES(can_delete)`,
      [r.role,r.module,r.can_view?1:0,r.can_create?1:0,r.can_edit?1:0,r.can_delete?1:0]);
  }
  await audit(req.user,'Updated role permission matrix','permissions');
  res.json({ok:true,note:'Administrator retains full access to prevent accidental lockout'});
}));
app.get('/api/chat', auth, requirePermission('chat','view'), wrap(async(req,res)=>{
  if(req.user.role===CUSTOMER)return res.status(403).json({error:'Team chat is for staff only'});
  const after=Number(req.query.after||0);
  const [rows]=await pool.query(`SELECT m.*,u.username,u.full_name,u.role FROM ChatMessages m JOIN Users u ON u.user_id=m.user_id
    WHERE m.message_id>? ORDER BY m.message_id ASC LIMIT 200`,[after]);
  res.json(rows);
}));
app.post('/api/chat', auth, requirePermission('chat','create'), wrap(async(req,res)=>{
  if(req.user.role===CUSTOMER)return res.status(403).json({error:'Team chat is for staff only'});
  const message=String(req.body?.message||'').trim();
  if(!message)return res.status(400).json({error:'Message is empty'});
  if(message.length>2000)return res.status(400).json({error:'Message is too long'});
  const [r]=await pool.query('INSERT INTO ChatMessages(user_id,message) VALUES(?,?)',[req.user.id,message]);
  await audit(req.user,'Sent a team chat message','chat');
  const [[row]]=await pool.query(`SELECT m.*,u.username,u.full_name,u.role FROM ChatMessages m JOIN Users u ON u.user_id=m.user_id WHERE m.message_id=?`,[r.insertId]);
  res.json(row);
}));
app.get('/api/email-outbox', auth, requirePermission('email','view'), wrap(async(req,res)=>{
  const [rows]=await pool.query(`SELECT e.*,u.username FROM EmailOutbox e LEFT JOIN Users u ON u.user_id=e.user_id ORDER BY e.email_id DESC LIMIT 300`);
  const settings={};
  for(const k of ['email_enabled','smtp_host','smtp_port','smtp_username','smtp_from'])settings[k]=await getSetting(k,'');
  res.json({emails:rows,settings,note:'Messages stay Queued until an SMTP transport is configured; the system never claims a queued message was sent.'});
}));
app.post('/api/email-outbox/test', auth, requirePermission('email','create'), wrap(async(req,res)=>{
  const recipient=String(req.body?.recipient||req.user.email||'').trim();
  if(!validEmail(recipient)||!recipient)return res.status(400).json({error:'Enter a valid recipient email'});
  const [r]=await pool.query('INSERT INTO EmailOutbox(user_id,recipient,subject,body,status) VALUES(?,?,?,?,?)',
    [req.user.id,recipient,'VOIP CONNECT test email','This is a queued test message from VOIP CONNECT. Configure SMTP transport to deliver queued mail.','Queued']);
  await audit(req.user,`Queued test email to ${recipient}`,'email');
  res.json({id:r.insertId,status:'Queued'});
}));
app.post('/api/email-outbox/:id/mark-sent', auth, requirePermission('email','edit'), wrap(async(req,res)=>{
  await pool.query("UPDATE EmailOutbox SET status='Sent',sent_at=NOW(),error_message=NULL WHERE email_id=?",[req.params.id]);
  await audit(req.user,`Manually marked email #${req.params.id} as sent`,'email');
  res.json({ok:true});
}));
app.delete('/api/email-outbox/:id', auth, requirePermission('email','delete'), wrap(async(req,res)=>{
  await pool.query('DELETE FROM EmailOutbox WHERE email_id=?',[req.params.id]);
  await audit(req.user,`Deleted queued email #${req.params.id}`,'email');
  res.json({ok:true});
}));
async function buildReportSnapshot(schedule=null,user=null){
  const customerId=schedule?.customer_id||null;
  const params=[];let where='';
  if(customerId){where='WHERE b.customer_id=?';params.push(customerId);}
  const q=async sql=>(await pool.query(sql,params))[0];
  const [summary,customers,branches,devices,tickets,satisfaction]=await Promise.all([
    q(`SELECT COUNT(DISTINCT b.customer_id) customers,COUNT(DISTINCT b.branch_id) branches,
       (SELECT COUNT(*) FROM Devices) devices,COUNT(t.ticket_id) tickets,
       SUM(t.status IN ('Open','In Progress')) open_tickets,
       SUM(t.status IN ('Resolved','Closed')) resolved_tickets,
       ROUND(AVG(CASE WHEN t.resolved_at IS NOT NULL THEN TIMESTAMPDIFF(HOUR,t.created_at,t.resolved_at) END),1) avg_resolution_hours
       FROM Branches b LEFT JOIN Tickets t ON t.branch_id=b.branch_id ${where}`),
    q(`SELECT c.name customer,COUNT(t.ticket_id) tickets,SUM(t.status IN ('Open','In Progress')) open_tickets,
       ROUND(AVG(t.satisfaction_rating),2) avg_satisfaction
       FROM Customers c LEFT JOIN Branches b ON b.customer_id=c.customer_id LEFT JOIN Tickets t ON t.branch_id=b.branch_id
       ${customerId?'WHERE c.customer_id=?':''} GROUP BY c.customer_id ORDER BY tickets DESC`),
    q(`SELECT b.name branch,c.name customer,COUNT(t.ticket_id) tickets,
       SUM(t.status IN ('Open','In Progress')) open_tickets
       FROM Branches b JOIN Customers c ON c.customer_id=b.customer_id LEFT JOIN Tickets t ON t.branch_id=b.branch_id ${where}
       GROUP BY b.branch_id, b.name, c.name ORDER BY tickets DESC LIMIT 30`),
    q(`SELECT d.status,COUNT(*) c FROM Devices d JOIN Branches b ON b.branch_id=d.branch_id ${where} GROUP BY d.status`),
    q(`SELECT t.priority,t.status,COUNT(*) c FROM Tickets t JOIN Branches b ON b.branch_id=t.branch_id ${where} GROUP BY t.priority,t.status`),
    q(`SELECT COUNT(t.satisfaction_rating) ratings,ROUND(AVG(t.satisfaction_rating),2) average_rating
       FROM Tickets t JOIN Branches b ON b.branch_id=t.branch_id ${where}`)
  ]);
  const title=schedule?.name||'VOIP CONNECT service report';
  const content={title,generated_at:new Date().toISOString(),customer_id:customerId,summary:summary[0],customers,branches,devices,tickets,satisfaction:satisfaction[0]};
  const [r]=await pool.query(`INSERT INTO ReportSnapshots(schedule_id,title,period_from,period_to,content,created_by)
    VALUES(?,?,DATE_SUB(CURDATE(),INTERVAL 7 DAY),CURDATE(),?,?)`,
    [schedule?.schedule_id||null,title,JSON.stringify(content,null,2),user?.id||schedule?.created_by||null]);
  return {id:r.insertId,content};
}
app.get('/api/scheduled-reports', auth, requirePermission('scheduled_reports','view'), wrap(async(req,res)=>{
  const [schedules]=await pool.query(`SELECT s.*,c.name customer_name FROM ScheduledReports s LEFT JOIN Customers c ON c.customer_id=s.customer_id ORDER BY s.schedule_id DESC`);
  const [snapshots]=await pool.query('SELECT snapshot_id,schedule_id,title,period_from,period_to,created_at FROM ReportSnapshots ORDER BY snapshot_id DESC LIMIT 100');
  res.json({schedules,snapshots});
}));
app.post('/api/scheduled-reports', auth, requirePermission('scheduled_reports','create'), wrap(async(req,res)=>{
  const {name,frequency,day_of_week,run_time,customer_id,is_active}=req.body||{};
  if(!name)return res.status(400).json({error:'Schedule name is required'});
  const days=frequency==='Monthly'?30:7;
  const [r]=await pool.query(`INSERT INTO ScheduledReports(name,frequency,day_of_week,run_time,customer_id,is_active,next_run_at,created_by)
    VALUES(?,?,?,?,?,?,DATE_ADD(NOW(),INTERVAL ? DAY),?)`,
    [name,frequency==='Monthly'?'Monthly':'Weekly',Math.min(7,Math.max(1,Number(day_of_week)||1)),run_time||'09:00:00',customer_id||null,is_active===0||is_active==='0'?0:1,days,req.user.id]);
  await audit(req.user,`Created scheduled report ${name}`,'reports');
  res.json({id:r.insertId});
}));
app.put('/api/scheduled-reports/:id', auth, requirePermission('scheduled_reports','edit'), wrap(async(req,res)=>{
  const {name,frequency,day_of_week,run_time,customer_id,is_active}=req.body||{};
  await pool.query(`UPDATE ScheduledReports SET name=?,frequency=?,day_of_week=?,run_time=?,customer_id=?,is_active=? WHERE schedule_id=?`,
    [name,frequency==='Monthly'?'Monthly':'Weekly',Math.min(7,Math.max(1,Number(day_of_week)||1)),run_time||'09:00:00',customer_id||null,is_active===0||is_active==='0'?0:1,req.params.id]);
  await audit(req.user,`Updated scheduled report #${req.params.id}`,'reports');
  res.json({ok:true});
}));
app.delete('/api/scheduled-reports/:id', auth, requirePermission('scheduled_reports','delete'), wrap(async(req,res)=>{
  await pool.query('DELETE FROM ScheduledReports WHERE schedule_id=?',[req.params.id]);
  await audit(req.user,`Deleted scheduled report #${req.params.id}`,'reports');
  res.json({ok:true});
}));
app.post('/api/scheduled-reports/:id/generate', auth, requirePermission('scheduled_reports','create'), wrap(async(req,res)=>{
  const [[schedule]]=await pool.query('SELECT * FROM ScheduledReports WHERE schedule_id=?',[req.params.id]);
  if(!schedule)return res.status(404).json({error:'Schedule not found'});
  const snap=await buildReportSnapshot(schedule,req.user);
  const days=schedule.frequency==='Monthly'?30:7;
  await pool.query('UPDATE ScheduledReports SET last_run_at=NOW(),next_run_at=DATE_ADD(NOW(),INTERVAL ? DAY) WHERE schedule_id=?',[days,schedule.schedule_id]);
  await audit(req.user,`Generated scheduled report ${schedule.name}`,'reports');
  res.json({ok:true,snapshot_id:snap.id});
}));
app.get('/api/report-snapshots/:id/download', auth, requirePermission('scheduled_reports','view'), wrap(async(req,res)=>{
  const [[snap]]=await pool.query('SELECT * FROM ReportSnapshots WHERE snapshot_id=?',[req.params.id]);
  if(!snap)return res.status(404).json({error:'Report snapshot not found'});
  if(req.query.format==='html'){
    let data={};try{data=JSON.parse(snap.content);}catch(e){}
    const escHtml=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    const table=(title,rows)=>`<h2>${escHtml(title)}</h2><table><thead><tr>${rows?.length?Object.keys(rows[0]).map(k=>`<th>${escHtml(k)}</th>`).join(''):''}</tr></thead><tbody>${(rows||[]).map(r=>`<tr>${Object.values(r).map(v=>`<td>${escHtml(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    res.setHeader('Content-Type','text/html; charset=utf-8');
    return res.send(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${escHtml(snap.title)}</title>
      <style>body{font-family:Arial,sans-serif;color:#241b3a;margin:36px}h1{color:#4c1d95}table{width:100%;border-collapse:collapse;margin:14px 0 28px}th,td{border:1px solid #ddd;padding:8px;text-align:left}th{background:#ede9fe}@media print{button{display:none}}</style></head>
      <body><button onclick="window.print()">Print / Save PDF</button><h1>${escHtml(snap.title)}</h1>
      <p>Generated ${escHtml(data.generated_at||snap.created_at)} · Period ${escHtml(snap.period_from||'')} to ${escHtml(snap.period_to||'')}</p>
      ${table('Summary',data.summary?[data.summary]:[])}${table('Customers',data.customers)}${table('Branches',data.branches)}
      ${table('Devices by status',data.devices)}${table('Tickets',data.tickets)}${table('Satisfaction',data.satisfaction?[data.satisfaction]:[])}
      </body></html>`);
  }
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Content-Disposition',`attachment; filename="voip-report-${snap.snapshot_id}.json"`);
  res.send(snap.content);
}));
async function scheduledReportSweep(){
  try{
    const [due]=await pool.query('SELECT * FROM ScheduledReports WHERE is_active=1 AND next_run_at IS NOT NULL AND next_run_at<=NOW() LIMIT 10');
    for(const schedule of due){
      await buildReportSnapshot(schedule,null);
      const days=schedule.frequency==='Monthly'?30:7;
      await pool.query('UPDATE ScheduledReports SET last_run_at=NOW(),next_run_at=DATE_ADD(NOW(),INTERVAL ? DAY) WHERE schedule_id=?',[days,schedule.schedule_id]);
      await notify(await usersByRole(ADMIN),'report',`Scheduled report generated: ${schedule.name}`,'A new report snapshot is ready to download.');
    }
  }catch(e){/* DB not ready */}
}
setInterval(scheduledReportSweep,60*60*1000);
app.get('/api/map/branches', auth, requirePermission('map','view'), wrap(async(req,res)=>{
  const customerFilter=req.user.role===CUSTOMER?'WHERE b.customer_id=?':'';
  const params=req.user.role===CUSTOMER?[req.user.customer_id]:[];
  const [rows]=await pool.query(`SELECT b.*,c.name customer_name,
    COUNT(d.device_id) devices,SUM(d.status='Online') online,SUM(d.status='Warning') warning,SUM(d.status='Offline') offline,
    (SELECT COUNT(*) FROM Tickets t WHERE t.branch_id=b.branch_id AND t.status IN ('Open','In Progress')) open_tickets
    FROM Branches b JOIN Customers c ON c.customer_id=b.customer_id LEFT JOIN Devices d ON d.branch_id=b.branch_id
    ${customerFilter} GROUP BY b.branch_id, c.name ORDER BY c.name,b.name`,params);
  res.json(rows);
}));
app.get('/api/devices/:id/detail', auth, wrap(async(req,res)=>{
  const [[device]]=await pool.query(`SELECT d.*,b.name branch_name,b.customer_id,c.name customer_name,x.extension_number,x.label extension_label
    FROM Devices d JOIN Branches b ON b.branch_id=d.branch_id JOIN Customers c ON c.customer_id=b.customer_id
    LEFT JOIN Extensions x ON x.extension_id=d.extension_id WHERE d.device_id=?`,[req.params.id]);
  if(!device)return res.status(404).json({error:'Device not found'});
  if(req.user.role===CUSTOMER && Number(device.customer_id)!==Number(req.user.customer_id))
    return res.status(403).json({error:'Device does not belong to your account'});
  if(req.user.role!==CUSTOMER && !can(req,'devices','view'))return res.status(403).json({error:'Permission denied: view devices'});
  const [tickets]=await pool.query(`SELECT ticket_id,subject,description,priority,status,created_at,resolved_at
    FROM Tickets WHERE device_id=? ORDER BY created_at DESC LIMIT 30`,[req.params.id]);
  res.json({device,tickets});
}));
app.get('/api/customers/:id/history', auth, wrap(async(req,res)=>{
  const cid=Number(req.params.id);
  if(req.user.role===CUSTOMER && Number(req.user.customer_id)!==cid)
    return res.status(403).json({error:'Customer history does not belong to your account'});
  if(req.user.role!==CUSTOMER && !can(req,'customers','view'))return res.status(403).json({error:'Permission denied: view customers'});
  const type=req.query.type||'all';
  const [[customer]]=await pool.query('SELECT * FROM Customers WHERE customer_id=?',[cid]);
  if(!customer)return res.status(404).json({error:'Customer not found'});
  const [tickets]=type==='milestones'?[]:(await pool.query(`SELECT t.ticket_id,t.subject,t.description,t.category,t.priority,t.status,t.created_at,t.resolved_at,t.satisfaction_rating,b.name branch_name,d.name device_name
    FROM Tickets t JOIN Branches b ON b.branch_id=t.branch_id LEFT JOIN Devices d ON d.device_id=t.device_id
    WHERE b.customer_id=? ORDER BY t.created_at DESC LIMIT 100`,[cid]))[0];
  const [incidents]=type==='tickets'||type==='milestones'?[]:(await pool.query(`SELECT d.device_id,d.name device_name,d.status,d.diagnostic_remarks,d.updated_at,b.name branch_name,
    COUNT(t.ticket_id) ticket_count FROM Devices d JOIN Branches b ON b.branch_id=d.branch_id LEFT JOIN Tickets t ON t.device_id=d.device_id
    WHERE b.customer_id=? GROUP BY d.device_id, b.name ORDER BY ticket_count DESC,d.updated_at DESC LIMIT 100`,[cid]))[0];
  const [milestones]=type==='tickets'||type==='incidents'?[]:(await pool.query(`SELECT m.*,u.username created_by_name FROM CustomerMilestones m
    LEFT JOIN Users u ON u.user_id=m.created_by WHERE m.customer_id=? ORDER BY m.milestone_date DESC`,[cid]))[0];
  const [contracts]=await pool.query('SELECT * FROM Contracts WHERE customer_id=? ORDER BY end_date DESC',[cid]);
  res.json({customer,tickets,incidents,milestones,contracts});
}));
app.post('/api/customers/:id/milestones', auth, requirePermission('customers','edit'), wrap(async(req,res)=>{
  const {title,notes,milestone_date}=req.body||{};
  if(!title||!milestone_date)return res.status(400).json({error:'Milestone title and date are required'});
  const [r]=await pool.query('INSERT INTO CustomerMilestones(customer_id,title,notes,milestone_date,created_by) VALUES(?,?,?,?,?)',
    [req.params.id,title,notes||null,milestone_date,req.user.id]);
  await audit(req.user,`Added customer milestone for customer #${req.params.id}: ${title}`,'customers');
  res.json({id:r.insertId});
}));
app.post('/api/tickets/:id/reopen', auth, allow(ADMIN,NETWORK,SUPPORT), wrap(async(req,res)=>{
  const [[t]]=await pool.query('SELECT * FROM Tickets WHERE ticket_id=?',[req.params.id]);
  if(!t)return res.status(404).json({error:'Ticket not found'});
  if(t.status!=='Closed')return res.status(400).json({error:'Only closed tickets can be reopened'});
  const [respH,resH]=await slaFor(t.priority);const now=Date.now();
  await pool.query(`UPDATE Tickets SET status='Open',resolved_at=NULL,first_response_at=NULL,
    first_response_due=?,resolution_due=?,reopened_count=COALESCE(reopened_count,0)+1 WHERE ticket_id=?`,
    [new Date(now+respH*3600000),new Date(now+resH*3600000),t.ticket_id]);
  await pool.query('INSERT INTO TicketHistory(ticket_id,old_status,new_status,changed_by) VALUES(?,?,?,?)',[t.ticket_id,'Closed','Open (Reopened)',req.user.id]);
  await audit(req.user,`Reopened ticket #${t.ticket_id}`,'tickets');
  if(t.assigned_to&&t.assigned_to!==req.user.id)await notify(t.assigned_to,'ticket',`Ticket #${t.ticket_id} reopened`,req.body?.reason||t.description,t.ticket_id);
  res.json({ok:true});
}));
app.post('/api/tickets/:id/rating', auth, allow(CUSTOMER,ADMIN), wrap(async(req,res)=>{
  if(!(await ticketOwnedByCustomer(req,req.params.id)))return res.status(403).json({error:'Ticket does not belong to your account'});
  const rating=Number(req.body?.rating);
  if(!Number.isInteger(rating)||rating<1||rating>5)return res.status(400).json({error:'Rating must be from 1 to 5 stars'});
  const [[t]]=await pool.query('SELECT * FROM Tickets WHERE ticket_id=?',[req.params.id]);
  if(!t)return res.status(404).json({error:'Ticket not found'});
  if(t.status!=='Closed')return res.status(400).json({error:'Satisfaction rating is available after the ticket is closed'});
  await pool.query('UPDATE Tickets SET satisfaction_rating=?,satisfaction_comment=?,rated_by=?,rated_at=NOW() WHERE ticket_id=?',
    [rating,String(req.body?.comment||'').slice(0,1000),req.user.id,t.ticket_id]);
  await audit(req.user,`Rated ticket #${t.ticket_id} ${rating}/5`,'tickets');
  if(t.assigned_to)await notify(t.assigned_to,'rating',`Customer rated Ticket #${t.ticket_id} ${rating}/5`,req.body?.comment||'',t.ticket_id);
  res.json({ok:true});
}));
app.get('/api/public/status', wrap(async(req,res)=>{
  if(String(await getSetting('public_status_enabled','1'))!=='1')return res.status(404).json({error:'Public status page is disabled'});
  const [customers]=await pool.query(`SELECT c.customer_id,c.name,c.type,
    COUNT(DISTINCT b.branch_id) branches,COUNT(DISTINCT d.device_id) devices,
    SUM(d.status='Online') devices_online,SUM(d.status='Warning') devices_warning,SUM(d.status='Offline') devices_offline,
    (SELECT COUNT(*) FROM Tickets t JOIN Branches bb ON bb.branch_id=t.branch_id
      WHERE bb.customer_id=c.customer_id AND t.status IN ('Open','In Progress')) open_tickets
    FROM Customers c LEFT JOIN Branches b ON b.customer_id=c.customer_id LEFT JOIN Devices d ON d.branch_id=b.branch_id
    GROUP BY c.customer_id ORDER BY c.name`);
  const [[summary]]=await pool.query(`SELECT (SELECT COUNT(*) FROM Customers) customers,(SELECT COUNT(*) FROM Branches) branches,
    (SELECT COUNT(*) FROM Devices) devices,(SELECT COUNT(*) FROM Devices WHERE status='Online') devices_online,
    (SELECT COUNT(*) FROM Tickets WHERE status IN ('Open','In Progress')) open_tickets`);
  res.json({generated_at:new Date().toISOString(),summary,customers:customers.map(c=>({
    ...c,status:Number(c.devices_offline)>0?'Attention':Number(c.devices_warning)>0||Number(c.open_tickets)>0?'Monitoring':'Operational'}))});
}));

app.listen(PORT, () => console.log(`VOIP CONNECT running at http://localhost:${PORT}`));
