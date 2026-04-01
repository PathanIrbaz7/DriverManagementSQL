# Driver Management System

A simple driver management application for managing drivers, payments, subscriptions, and transaction history.

## Features

- Add and manage drivers
- Process payments
- Manage subscriptions
- Track transactions
- View location
- Send email invoices

## Tech Stack

- **Backend**: Node.js, Express, MySQL
- **Frontend**: HTML, CSS, JavaScript
- **Email**: Nodemailer
- **PDF**: PDFKit

## Quick Start

### 1. Setup Database
```bash
mysql -u root -p
CREATE DATABASE driver_management;
```
Then import schema:
```bash
mysql -u root -p driver_management < backend/schema.sql
```

### 2. Configure Database
Edit `backend/atlas_url.js` and update your MySQL password.

### 3. Install & Run
```bash
cd backend
npm install
npm start
```

Server runs on `http://localhost:3000`

## Project Structure

```
backend/       - Node.js API
frontend/      - HTML pages and styles
schema.sql     - Database tables
```

## Features

- **Add Driver** - Register new drivers
- **Payment** - Process driver payments
- **Subscribe** - Manage subscriptions
- **Location** - Track drivers
- **History** - View all transactions

## Quick Tips

- Update database credentials in `atlas_url.js`
- Open `frontend/frontPage.html` to start
- All data is stored in MySQL database

## Support

Email: irbaz886@gmail.com

**Author**: Pathan Irbaz
