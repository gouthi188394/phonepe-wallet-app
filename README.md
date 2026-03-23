# Payment Wallet App Backend

A simple Express.js backend for a payment wallet application with user authentication and money transfer functionality.

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Start the server
```bash
npm start
```

The server will run on `http://localhost:3000`

## API Endpoints

### 1. Login
**POST** `/login`

Request body:
```json
{
  "username": "user1",
  "password": "pass123"
}
```

Response:
```json
{
  "message": "Login successful",
  "userId": 1,
  "username": "user1",
  "balance": 5000
}
```

---

### 2. Get Balance
**GET** `/balance?userId=1`

Response:
```json
{
  "userId": 1,
  "username": "user1",
  "balance": 5000
}
```

---

### 3. Send Money
**POST** `/send`

Request body:
```json
{
  "senderId": 1,
  "recipientId": 2,
  "amount": 100
}
```

Response:
```json
{
  "message": "Money sent successfully",
  "transaction": {
    "id": 1,
    "senderId": 1,
    "recipientId": 2,
    "amount": 100,
    "timestamp": "2024-01-15T10:30:00.000Z",
    "status": "completed"
  },
  "senderNewBalance": 4900,
  "recipientNewBalance": 3100
}
```

---

### 4. Get Transactions
**GET** `/transactions?userId=1`

Response:
```json
{
  "userId": 1,
  "username": "user1",
  "transactionCount": 2,
  "transactions": [
    {
      "id": 1,
      "senderId": 1,
      "recipientId": 2,
      "amount": 100,
      "timestamp": "2024-01-15T10:30:00.000Z",
      "status": "completed"
    }
  ]
}
```

---

## Test Users

The app comes with 2 demo users:

| Username | Password | Initial Balance |
|----------|----------|-----------------|
| user1    | pass123  | 5000            |
| user2    | pass456  | 3000            |

## Data Storage

All data is stored in JSON files:
- `data/users.json` - User accounts and balances
- `data/transactions.json` - Transaction history

## Features

✅ User login with username and password  
✅ View wallet balance  
✅ Send money between users  
✅ View transaction history  
✅ Automatic balance updates  
✅ Transaction logging  
✅ Input validation  
✅ Error handling  

## Project Structure

```
.
├── server.js              # Main Express server
├── package.json           # Project dependencies
├── data/
│   ├── users.json         # User data
│   └── transactions.json  # Transaction history
└── README.md              # Documentation
```
