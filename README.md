# Smart VoIP Management System

Full-stack VoIP management system for a company that installs and supports Avaya VoIP systems at hotels, restaurants, and enterprises. All customer, device, and fault data is recorded manually by the team — there is no live connection to devices.

## Tech Stack
- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express
- **Database:** MySQL (`smart_voip`)

## Features
- Role-based access: Administrator, Network Administrator, Support Agent, Customer Portal
- Customers, branches, employees, extensions, and devices management (full CRUD + search)
- Support tickets with priority, SLA tracking, comments, attachments, history, and escalation
- Animated dashboard with charts, dark/light mode, and notifications
- Knowledge base, maintenance and warranty tracking, contracts, reports, Excel/PDF export
- Audit log, backup/restore, global search, public status page

## How to Run (Windows)
1. Install Node.js and MySQL Server 8.
2. Double-click `START_SMART_VOIP.bat`.
3. Enter the MySQL root password if asked.
4. Open http://localhost:3001

## Project Structure
- `server.js` — Express API and server
- `public/` — frontend pages, styles, and client logic
- `db/01_schema.sql` — database schema
- `db/02_seed.sql` — sample data

## Team
Software Engineering I project — Omar Ahmed, Mazen Ahmed, Marten Atef, Mohamed Sameh, Youssef Eissa.
