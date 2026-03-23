const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;
const fixedUsers = {
  users: [
    { id: 1, username: 'Gouthami', password: 'Honey123', balance: 50000 },
    { id: 2, username: 'SBI', password: 'bank', balance: 0 },
    { id: 3, username: 'IOB', password: 'bank', balance: 0 }
  ]
};

// Middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});
app.use(bodyParser.json());
app.use(express.static(__dirname));

// Data file paths
const usersFile = path.join(__dirname, 'data', 'users.json');
const transactionsFile = path.join(__dirname, 'data', 'transactions.json');

// Ensure data directory exists
if (!fs.existsSync(path.join(__dirname, 'data'))) {
  fs.mkdirSync(path.join(__dirname, 'data'));
}

// Initialize data files if they don't exist
fs.writeFileSync(usersFile, JSON.stringify(fixedUsers, null, 2));

if (!fs.existsSync(transactionsFile)) {
  fs.writeFileSync(transactionsFile, JSON.stringify({ transactions: [] }, null, 2));
}

// Helper function to read users data
function readUsers() {
  const data = fs.readFileSync(usersFile, 'utf8');
  return JSON.parse(data);
}

// Helper function to write users data
function writeUsers(data) {
  fs.writeFileSync(usersFile, JSON.stringify(data, null, 2));
}

// Helper function to read transactions
function readTransactions() {
  const data = fs.readFileSync(transactionsFile, 'utf8');
  return JSON.parse(data);
}

// Helper function to write transactions
function writeTransactions(data) {
  fs.writeFileSync(transactionsFile, JSON.stringify(data, null, 2));
}

// ==========================================
// API ENDPOINTS
// ==========================================

// 1. POST /login - User login endpoint
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  // Validate input
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  // Find user
  const usersData = readUsers();
  const user = usersData.users.find(u => u.username === username && u.password === password);

  if (!user) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }

  res.json({
    message: 'Login successful',
    userId: user.id,
    username: user.username,
    balance: user.balance
  });
});

// 2. GET /balance - Get wallet balance
app.get('/balance', (req, res) => {
  const userId = req.query.userId;

  // Validate input
  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  // Find user
  const usersData = readUsers();
  const user = usersData.users.find(u => u.id === parseInt(userId));

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({
    userId: user.id,
    username: user.username,
    balance: user.balance
  });
});

// 3. POST /send - Send money to another user
app.post('/send', (req, res) => {
  const { senderId, recipientId, amount } = req.body;

  // Validate input
  if (!senderId || !recipientId || !amount) {
    return res.status(400).json({ error: 'senderId, recipientId, and amount are required' });
  }

  if (amount <= 0) {
    return res.status(400).json({ error: 'Amount must be greater than 0' });
  }

  if (senderId === recipientId) {
    return res.status(400).json({ error: 'Cannot send money to yourself' });
  }

  // Read users data
  const usersData = readUsers();
  const sender = usersData.users.find(u => u.id === parseInt(senderId));
  const recipient = usersData.users.find(u => u.id === parseInt(recipientId));

  // Validate users exist
  if (!sender) {
    return res.status(404).json({ error: 'Sender not found' });
  }

  if (!recipient) {
    return res.status(404).json({ error: 'Recipient not found' });
  }

  // Check balance
  if (sender.balance < amount) {
    return res.status(400).json({ error: 'Insufficient balance' });
  }

  // Update balances
  sender.balance -= amount;
  recipient.balance += amount;
  writeUsers(usersData);

  // Record transaction
  const transactionsData = readTransactions();
  const transaction = {
    id: transactionsData.transactions.length + 1,
    senderId: parseInt(senderId),
    recipientId: parseInt(recipientId),
    amount: amount,
    timestamp: new Date().toISOString(),
    status: 'completed'
  };
  transactionsData.transactions.push(transaction);
  writeTransactions(transactionsData);

  res.json({
    message: 'Money sent successfully',
    transaction: transaction,
    senderNewBalance: sender.balance,
    recipientNewBalance: recipient.balance
  });
});

// 4. GET /transactions - Get transaction history
app.get('/transactions', (req, res) => {
  const userId = req.query.userId;

  // Validate input
  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  // Verify user exists
  const usersData = readUsers();
  const user = usersData.users.find(u => u.id === parseInt(userId));

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  // Get transactions for this user
  const transactionsData = readTransactions();
  const userTransactions = transactionsData.transactions.filter(
    t => t.senderId === parseInt(userId) || t.recipientId === parseInt(userId)
  );

  res.json({
    userId: parseInt(userId),
    username: user.username,
    transactionCount: userTransactions.length,
    transactions: userTransactions
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'login.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`Wallet app backend running on http://localhost:${PORT}`);
  console.log('Available endpoints:');
  console.log('  POST /login - Login with username and password');
  console.log('  GET /balance - Get wallet balance (requires userId)');
  console.log('  POST /send - Send money to another user');
  console.log('  GET /transactions - Get transaction history (requires userId)');
  console.log('  GET /health - Health check');
});
