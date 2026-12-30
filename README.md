# Smart VoIP Management System

![CI](https://github.com/OmarAhmed142/smart-voip-management-system/actions/workflows/ci.yml/badge.svg)
![Node.js](https://img.shields.io/badge/Node.js-Express-green)
![MySQL](https://img.shields.io/badge/Database-MySQL-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

Full-stack VoIP management system for a company that installs and supports Avaya VoIP systems at hotels, restaurants, and enterprises.

> All customer, device, and fault data is recorded manually by the team — there is no live connection to devices.

## Screenshots

Dashboard, tickets, and reports are shown in the project presentation. Run the system locally to explore the animated dashboard, ticket workflow, SLA tracking, and customer portal.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express |
| Database | MySQL (`smart_voip`) |
| CI | GitHub Actions |

## Features

- Role-based access: Administrator, Network Administrator, Support Agent, Customer Portal
- Customers, branches, employees, extensions, and devices (full CRUD + search)
- Support tickets: priority, SLA, comments, attachments, history, escalation
- Animated dashboard, charts, dark/light mode, notifications
- Knowledge base, maintenance, warranty, contracts, reports, Excel/PDF export
- Audit log, backup/restore, global search, public status page

## Quick Start

### Windows
1. Install Node.js and MySQL Server 8.
2. Double-click `START_SMART_VOIP.bat`.
3. Enter the MySQL root password if asked.
4. Open http://localhost:3001

### Manual
```bash
npm install
# create MySQL database smart_voip, then import db/01_schema.sql and db/02_seed.sql
npm start
```

Copy `.env.example` to `.env` and set your database credentials.

## Project Structure

```text
server.js                 Express API and server
public/                   Frontend pages, styles, client logic
db/01_schema.sql          Database schema
db/02_seed.sql            Sample data
docs/ARCHITECTURE.md      Architecture overview
.github/workflows/ci.yml  GitHub Actions CI
```

## Team

Software Engineering I project — Omar Ahmed, Mazen Ahmed, Marten Atef, Mohamed Sameh, Youssef Eissa.

## License

MIT
