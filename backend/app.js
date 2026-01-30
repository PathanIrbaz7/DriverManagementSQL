const express = require('express');
const cors = require('cors'); // Import the cors package
const mysql = require('mysql2/promise');
const dbConfig = require('./atlas_url');
const generateInvoice = require('./Proformainvoice');
const path = require('path');//html

const app = express();
app.use(cors()); // Use the cors middleware
app.use(express.json()); // to use the request body as JSON

// Serve static files from the current directory
app.use(express.static(path.join(__dirname, '../frontend')));

// Update CORS for React dev server:
/*app.use(cors({
  origin: 'http://localhost:3001' // React dev server
}));*/


let pool;
let isConnected = false;

// Create MySQL connection pool
pool = mysql.createPool(dbConfig);

// Test MySQL connection
pool.getConnection()
  .then(connection => {
    console.log('Connected to MySQL database:', dbConfig.database);
    isConnected = true;
    connection.release();
  })
  .then(() => {
    // Start the server
    app.listen(3000, () => {
      console.log('Server running on port 3000');
    }).on('error', (err) => {
      console.error('Error starting server:', err);
      if (err.code === 'EADDRINUSE') {
        console.log('Port 3000 is already in use. Try using a different port.');
      }
    });
  })
  .catch(err => {
    console.error('Error connecting to MySQL:', err);
  });

  // Serve the HTML file
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/frontPage.html'));
});

// Define routes
app.post("/AddDriver", async (request, response) => {
  if (!isConnected) {
    response.status(500).json({ error: 'Database connection not established' });
    return;
  }

  const driver = {
    name: request.body.name,
    phone: request.body.phone,
    licenseNumber: request.body.licenseNumber,
    balance: 0
  };

  try {
    // Check if driver already exists
    const [existingDriver] = await pool.query(
      'SELECT * FROM drivers WHERE phone = ?',
      [driver.phone]
    );
    
    if (existingDriver.length > 0) {
      response.json({ message: 'Driver details already exist', driver: existingDriver[0] });
    } else {
      const Reg=/^[789]\d{9}$/;
      const checknum= Reg.test(driver.phone);//india
      try{
        if(!checknum) {
          throw new Error();
        }//change here
      }
      catch(err){
        //console.log("Invalid Phone Number Entered");
        response.status(400).json({ error: "Invalid Phone Number"});
        return; //prevent the server from shutting down
      }
  
      await pool.query(
        'INSERT INTO drivers (name, phone, licenseNumber, balance) VALUES (?, ?, ?, ?)',
        [driver.name, driver.phone, driver.licenseNumber, driver.balance]
      );
      response.json({ message: 'Driver details added successfully' });
    }
  } catch (err) {
    console.log('Error adding driver:', err);
    response.status(500).json({ error: 'Error adding driver' });
    return; //prevent the server from shutting down
  }
});
//get driver by name
app.get("/DriverByName/:name", async (request, response) => {
  if (!isConnected) {
    response.status(500).json({ error: 'Database connection not established' });
    return;
  }

  const name = request.params.name;

  if (!name || name.length === 0) {
    response.status(400).json({ error: 'Invalid name' });
    return;
  }

  try {
    const [drivers] = await pool.query(
      'SELECT * FROM drivers WHERE name = ?',
      [name]
    );
    
    if (drivers.length > 0) {
      response.json({ message: 'Driver details found', drivers: drivers });
    } else {
      response.json({ message: 'Driver details not found' });
    }
  } catch (err) {
    console.log('Error getting driver:', err);
    response.status(500).json({ error: 'Error getting driver' });
  }
});
//multiple drivers using get name
app.post("/MultipleByName", async (request, response) => {
  if (!isConnected) {
    response.status(500).json({ error: 'Database connection not established' });
    return;
  }

  const names = request.body.names;
  function isAlphabetAndSpaces(arr) {
    return arr.every(str => /^[A-Za-z\s]+$/.test(str));
  }

  if (!names || names.length === 0 || !isAlphabetAndSpaces(names)) {
    response.status(400).json({ error: 'Invalid name' });
    return;
  }

  try {
    const placeholders = names.map(() => '?').join(',');
    const [drivers] = await pool.query(
      `SELECT * FROM drivers WHERE name IN (${placeholders})`,
      names
    );
    
    if (drivers.length > 0) {
      response.json({ message: 'Driver details found', drivers: drivers });
    } else {
      response.json({ message: 'Driver details not found' });
    }
  } catch (err) {
    console.log('Error getting drivers:', err);
    response.status(500).json({ error: 'Error getting drivers' });
  }
});
// Get driver balance by phone number
app.get("/Balance/:phone", async (request, response) => {
  if (!isConnected) {
    response.status(500).json({ error: 'Database connection not established' });
    return;
  }

  const phone = request.params.phone;

  if (!phone || phone.length === 0) {
    response.status(400).json({ error: 'Invalid phone number' });
    return;
  }

  try {
    const [drivers] = await pool.query(
      'SELECT * FROM drivers WHERE phone = ?',
      [phone]
    );
    
    if (drivers.length > 0) {
      const driver = drivers[0];
      if (driver.balance > 3000){
        response.json({ message: 'Pay immediately! Your balance is ' + driver.balance });
      }
      else{
        response.json({ message: 'Driver balance Under Limit', balance: driver.balance });
      }
    } else {
      response.json({ message: 'Driver balance not found' });
    }
  } catch (err) {
    console.log('Error getting driver balance:', err);
    response.status(500).json({ error: 'Error getting driver balance' });
  }
});
// Pay driver balance fully or partially
app.post("/PayBalance/:phone", async (request, response) => {
  if (!isConnected) {
    response.status(500).json({ error: 'Database connection not established' });
    return;
  }

  const phone = request.params.phone;
  const paymentAmount = request.body.paymentAmount;
  const paymentType = request.body.paymentType; // 'full' or 'partial'

  if (!phone || phone.length === 0) {
    response.status(400).json({ error: 'Invalid phone number' });
    return;
  }

  if (!paymentAmount || paymentAmount <= 0) {
    response.status(400).json({ error: 'Invalid payment amount' });
    return;
  }

  if (!paymentType || (paymentType !== 'full' && paymentType !== 'partial')) {
    response.status(400).json({ error: 'Invalid payment type' });
    return;
  }

  try {
    const [drivers] = await pool.query(
      'SELECT * FROM drivers WHERE phone = ?',
      [phone]
    );
    
    if (drivers.length > 0) {
      const driver = drivers[0];
      if (paymentType === 'full') {
        // Pay full balance
        const newBalance = 0;
        await pool.query(
          'UPDATE drivers SET balance = ? WHERE phone = ?',
          [newBalance, phone]
        );
        await saveTransactionHistory(phone, "payment", parseFloat(driver.balance));
        response.json({ message: 'Balance paid in full' });
      } else if (paymentType === 'partial') {
        // Pay partial balance
        const newBalance = parseFloat(driver.balance) - parseFloat(paymentAmount);
        if (newBalance < 0) {
          response.status(400).json({ error: 'Payment amount exceeds balance' });
          return;
        }
        await pool.query(
          'UPDATE drivers SET balance = ? WHERE phone = ?',
          [newBalance, phone]
        );
        await saveTransactionHistory(phone, "payment", parseFloat(paymentAmount));
        //
        generateInvoice(driver, "Balance Payed", parseFloat(paymentAmount), new Date(Date.now() + 30 * 24 * 60 * 60 * 1000));
        response.json({ message: 'Partial payment successful',newBalance: newBalance });
      }
    } else {
      response.json({ message: 'Driver balance not found' });
    }
  } catch (err) {
    console.log('Error paying driver balance:', err);
    response.status(500).json({ error: 'Error paying driver balance' });
  }
});
//save transaction history
async function saveTransactionHistory(phoneNumber, transactionType, amount) {
  try {
    const [drivers] = await pool.query(
      'SELECT * FROM drivers WHERE phone = ?',
      [phoneNumber]
    );
    
    if (drivers.length > 0) {
      const driver = drivers[0];
      const expireAt = transactionType === 'subscription' 
        ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) 
        : null;
      
      await pool.query(
        'INSERT INTO transaction_history (driver_id, transaction_type, amount, expire_at) VALUES (?, ?, ?, ?)',
        [driver.id, transactionType, amount, expireAt]
      );
    } else {
      console.log('Error: Driver not found');
    }
  } catch (err) {
    console.log('Error saving transaction history:', err);
  }
}
// Subscribe and add balance
app.post("/Subscribe", async (request, response) => {
  const { phone, subscriptionAmount } = request.body;

  if (!phone || !subscriptionAmount) {
    return response.status(400).json({ error: 'Phone and subscription amount are required' });
  }

  if (subscriptionAmount !== 500 && subscriptionAmount !== 1000) {
    return response.status(400).json({ error: 'Invalid subscription amount. Must be 500 or 1000' });
  }

  try {
    const [drivers] = await pool.query(
      'SELECT * FROM drivers WHERE phone = ?',
      [phone]
    );

    if (drivers.length === 0) {
      return response.status(404).json({ error: 'Driver not found' });
    }

    const driver = drivers[0];

    // Check if the existing balance exceeds the limit
    if (driver.balance >= 3000) {
      return response.status(400).json({ error: 'Cant Subscribe, Balance already exceeds 3000' });
    }

    const newBalance = parseFloat(driver.balance) + parseFloat(subscriptionAmount);
    await pool.query(
      'UPDATE drivers SET balance = ? WHERE phone = ?',
      [newBalance, phone]
    );

    // Save transaction history
    await saveTransactionHistory(phone, "subscription", subscriptionAmount);

    // Generate an invoice after a successful subscription
    generateInvoice(driver, "subscription", subscriptionAmount, new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)); // expire in 30 days

    response.json({ message: `Subscription successful. Balance updated to ${newBalance}` });
  } catch (err) {
    console.log('Error subscribing and adding balance:', err);
    response.status(500).json({ error: 'Error subscribing and adding balance' });
  }
});

// Show transaction history
app.get("/TransactionHistory/:phone", async (request, response) => {
  if (!isConnected) {
    response.status(500).json({ error: 'Database connection not established' });
    return;
  }

  const phone = request.params.phone;

  if (!phone || phone.length === 0) {
    response.status(400).json({ error: 'Invalid phone number' });
    return;
  }

  try {
    console.log(`Searching for driver with phone: ${phone}`);
    const [drivers] = await pool.query(
      'SELECT * FROM drivers WHERE phone = ?',
      [phone]
    );

    if (drivers.length === 0) {
      console.log(`Driver not found for phone: ${phone}`);
      response.status(404).json({ error: 'Driver not found' });
      return;
    }

    const driver = drivers[0];
    const driverId = driver.id;
    console.log(`Driver found with ID: ${driverId}`);
    
    const [transactions] = await pool.query(
      'SELECT * FROM transaction_history WHERE driver_id = ?',
      [driverId]
    );

    if (transactions.length > 0) {
      response.json({ message: 'Transaction history found', transactions: transactions });
    } else {
      response.json({ message: 'Transaction history not found' });
    }
  } catch (err) {
    console.log('Error getting transaction history:', err);
    response.status(500).json({ error: 'Error getting transaction history' });
  }
});



// Export the app instance
module.exports = app;
