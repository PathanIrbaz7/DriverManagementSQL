# MongoDB to MySQL Migration Guide

## Changes Made

### 1. Dependencies Updated
- Replaced `mongodb` package with `mysql2` in package.json
- Version: `mysql2@^3.11.0`

### 2. Database Configuration
- Updated `atlas_url.js` with MySQL connection settings
- **ACTION REQUIRED**: Update the password in `atlas_url.js` with your MySQL password

### 3. Database Schema
- Created `schema.sql` with the database structure
- Two tables: `drivers` and `transaction_history`
- Added proper indexes for performance

### 4. Application Code
- Converted all MongoDB queries to MySQL queries
- Updated connection handling to use connection pool
- Modified all CRUD operations to use SQL syntax

## Setup Instructions

### Step 1: Install MySQL
If you don't have MySQL installed:
1. Download MySQL Community Server from https://dev.mysql.com/downloads/mysql/
2. Install and set up with a root password
3. Start the MySQL service

### Step 2: Update Database Configuration
Edit `backend/atlas_url.js` and update:
```javascript
password: 'your_mysql_password_here'
port: 3306  // Add this line if using custom port
```

### Step 3: Create Database and Tables

**If MySQL is not in PATH (most common):**
```powershell
# Find MySQL installation
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p[YOUR_PASSWORD] -e "CREATE DATABASE IF NOT EXISTS DriverDetails;"

# Create drivers table
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p[YOUR_PASSWORD] DriverDetails -e "CREATE TABLE IF NOT EXISTS drivers (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(255) NOT NULL, phone VARCHAR(15) NOT NULL UNIQUE, licenseNumber VARCHAR(50) NOT NULL, balance DECIMAL(10, 2) DEFAULT 0.00, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP);"

# Create transaction_history table
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p[YOUR_PASSWORD] DriverDetails -e "CREATE TABLE IF NOT EXISTS transaction_history (id INT AUTO_INCREMENT PRIMARY KEY, driver_id INT NOT NULL, transaction_type ENUM('payment', 'subscription') NOT NULL, amount DECIMAL(10, 2) NOT NULL, timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP, expire_at TIMESTAMP NULL, FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE CASCADE);"

# Create indexes
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p[YOUR_PASSWORD] DriverDetails -e "CREATE INDEX idx_driver_phone ON drivers(phone); CREATE INDEX idx_driver_name ON drivers(name); CREATE INDEX idx_transaction_driver_id ON transaction_history(driver_id);"
```

**Alternative: Using MySQL Workbench**
1. Open MySQL Workbench
2. Connect to your MySQL server (localhost:3306)
3. File → Open SQL Script → Select `backend/schema.sql`
4. Execute the script

### Step 4: Verify Database Creation
```powershell
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p[YOUR_PASSWORD] DriverDetails -e "SHOW TABLES;"
```
You should see: `drivers` and `transaction_history`

### Step 5: Install Dependencies
```powershell
cd backend
npm install
```

### Step 6: Start the Server
**IMPORTANT: Run from the backend directory**
```powershell
cd backend
npm start
```

Or from project root:
```powershell
cd "c:\Users\Pranshu Saraswat\projects\DriverManagementNew\backend"
npm start
```

You should see:
```
Connected to MySQL database: DriverDetails
Server running on port 3000
```

### Step 7: Open Your Application
**IMPORTANT: The backend automatically serves the frontend!**

Your Express server in `app.js` is configured to serve frontend files:
```javascript
app.use(express.static(path.join(__dirname, '../frontend')));
```

So you **only need to start the backend** - no separate frontend server required!

Open your browser and go to:
```
http://localhost:3000
```

You'll see your application's front page (`frontPage.html`) automatically.

### How Both Frontend & Backend Work Together

**Single Server Setup (Current):**
1. Start backend: `cd backend && npm start`
2. Backend serves at: `http://localhost:3000`
3. Frontend files automatically served from `/frontend` folder
4. All HTML pages accessible:
   - `http://localhost:3000/` → frontPage.html
   - `http://localhost:3000/AddDriver.html`
   - `http://localhost:3000/getDriver.html`
   - `http://localhost:3000/payment.html`
   - `http://localhost:3000/subscribe.html`
   - `http://localhost:3000/transHist.html`
   - `http://localhost:3000/location.html`

**What Happens:**
```
User Browser → http://localhost:3000
              ↓
    Backend (Express Server) on port 3000
              ↓
    ├─ Serves HTML/CSS from frontend/ folder
    └─ Handles API calls (/AddDriver, /Balance, etc.)
              ↓
         MySQL Database
```

**No need for separate frontend server!** ✅

### Verification Checklist
- ✅ MySQL is running on port 3306
- ✅ Password and port set correctly in `backend/atlas_url.js`
- ✅ Dependencies installed (`backend/node_modules` folder exists)
- ✅ Database `DriverDetails` created
- ✅ Tables `drivers` and `transaction_history` exist
- ✅ Server starts from `backend` directory
- ✅ Console shows "Connected to MySQL database: DriverDetails"
- ✅ Console shows "Server running on port 3000"
- ✅ Can access http://localhost:3000

### Common Issues

**1. "mysql is not recognized":**
```powershell
# Use full path to MySQL:
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p
```

**2. "Cannot find module" or "ENOENT package.json":**
```powershell
# Make sure you're in the backend directory:
cd backend
npm start
```

**3. "Port 3000 already in use":**
```powershell
# Kill the existing process:
Get-Process -Name node | Stop-Process -Force
# Then restart
cd backend
npm start
```

**4. MySQL connection fails:**
```powershell
# Check MySQL service is running:
Get-Service MySQL*

# If stopped, start it:
Start-Service MySQL80

# Verify port 3306 is listening:
netstat -ano | findstr :3306
```

**5. Server starts but no output:**
Wait 2-3 seconds. If you see:
- "Connected to MySQL database: DriverDetails"
- "Server running on port 3000"

Then it's working! Open http://localhost:3000 in your browser.

## Key Differences from MongoDB

### ID Fields
- MongoDB: `_id` (ObjectId)
- MySQL: `id` (AUTO_INCREMENT INT)

### Queries
- MongoDB: `collection.find({ phone: phone })`
- MySQL: `SELECT * FROM drivers WHERE phone = ?`

### Updates
- MongoDB: `collection.updateOne({ phone }, { $set: { balance } })`
- MySQL: `UPDATE drivers SET balance = ? WHERE phone = ?`

### Inserts
- MongoDB: `collection.insertOne(document)`
- MySQL: `INSERT INTO drivers (name, phone, ...) VALUES (?, ?, ...)`

## Testing

After migration, test all endpoints by using your frontend pages:

### Frontend Pages (All served by backend)
1. **Home Page**: http://localhost:3000/
2. **Add Driver**: http://localhost:3000/AddDriver.html
3. **Get Driver**: http://localhost:3000/getDriver.html
4. **Check Balance**: http://localhost:3000/payment.html
5. **Subscribe**: http://localhost:3000/subscribe.html
6. **Transaction History**: http://localhost:3000/transHist.html
7. **Location**: http://localhost:3000/location.html

### API Endpoints (Backend)
- POST `/AddDriver` - Add new driver
- GET `/DriverByName/:name` - Get driver by name
- POST `/MultipleByName` - Get multiple drivers
- GET `/Balance/:phone` - Get driver balance
- POST `/PayBalance/:phone` - Pay balance
- POST `/Subscribe` - Subscribe and add balance
- GET `/TransactionHistory/:phone` - Get transaction history

### Quick Test Flow:
1. Open http://localhost:3000
2. Navigate to "Add Driver" page
3. Fill in driver details (Name, Phone, License Number)
4. Submit and verify success message
5. Go to "Get Driver" page
6. Search for the driver you just added
7. Verify the driver details appear with balance = 0
8. Test other features (subscription, payment, etc.)

## Running Your Application

### To Start:
```powershell
cd backend
npm start
```

### To Stop:
Press `Ctrl+C` in the terminal

Or force stop all Node processes:
```powershell
Get-Process -Name node | Stop-Process -Force
```

### To Restart:
```powershell
# Stop first
Ctrl+C

# Start again
npm start
```

### Production Tip:
For production, consider using PM2:
```powershell
npm install -g pm2
pm2 start app.js --name driver-management
pm2 logs driver-management
pm2 stop driver-management
```

## Rollback (if needed)

If you need to rollback to MongoDB:
1. Restore the original files from git
2. Run `npm install` to restore MongoDB package
3. Restart the server

## Notes

- MySQL uses parameterized queries (?) to prevent SQL injection
- All queries use connection pooling for better performance
- Transaction history now uses foreign keys for data integrity
- Timestamps are automatically managed by MySQL
