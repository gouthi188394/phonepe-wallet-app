// ==========================================
// Payment Wallet App - API Helper Functions
// ==========================================

const API_BASE_URL = 'http://localhost:3000';

function getApiErrorMessage(error, fallback = 'Request failed') {
  if (error && error.name === 'TypeError') {
    return `Cannot connect to backend at ${API_BASE_URL}. Make sure the server is running on port 3000.`;
  }

  if (error && error.message) {
    return error.message;
  }

  return fallback;
}

async function parseJsonResponse(response) {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error('Server returned an invalid JSON response');
  }
}

// ==========================================
// 1. LOGIN API
// ==========================================
async function loginUser(username, password) {
  try {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: username,
        password: password
      })
    });

    const data = await parseJsonResponse(response);

    if (response.ok) {
      // Store user data in localStorage
      localStorage.setItem('userId', data.userId);
      localStorage.setItem('username', data.username);
      localStorage.setItem('balance', data.balance);
      return { success: true, data: data };
    } else {
      return { success: false, error: data.error };
    }
  } catch (error) {
    console.error('Login error:', error);
    return { success: false, error: getApiErrorMessage(error, 'Login request failed') };
  }
}

// ==========================================
// 2. GET BALANCE API
// ==========================================
async function getBalance(userId) {
  try {
    const response = await fetch(`${API_BASE_URL}/balance?userId=${userId}`);
    const data = await parseJsonResponse(response);

    if (response.ok) {
      return { success: true, data: data };
    } else {
      return { success: false, error: data.error };
    }
  } catch (error) {
    console.error('Get balance error:', error);
    return { success: false, error: getApiErrorMessage(error, 'Balance request failed') };
  }
}

// ==========================================
// 3. SEND MONEY API
// ==========================================
async function sendMoney(senderId, recipientId, amount) {
  // Validate inputs
  if (!senderId || !recipientId || !amount) {
    return { success: false, error: 'Missing required fields' };
  }

  if (parseFloat(amount) <= 0) {
    return { success: false, error: 'Amount must be greater than 0' };
  }

  if (parseInt(senderId) === parseInt(recipientId)) {
    return { success: false, error: 'Cannot send money to yourself' };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        senderId: parseInt(senderId),
        recipientId: parseInt(recipientId),
        amount: parseFloat(amount)
      })
    });

    const data = await parseJsonResponse(response);

    if (response.ok) {
      // Update balance in localStorage
      localStorage.setItem('balance', data.senderNewBalance);
      return { success: true, data: data };
    } else {
      return { success: false, error: data.error };
    }
  } catch (error) {
    console.error('Send money error:', error);
    return { success: false, error: getApiErrorMessage(error, 'Send money request failed') };
  }
}

// ==========================================
// 4. GET TRANSACTIONS API
// ==========================================
async function getTransactions(userId) {
  try {
    const response = await fetch(`${API_BASE_URL}/transactions?userId=${userId}`);
    const data = await parseJsonResponse(response);

    if (response.ok) {
      return { success: true, data: data };
    } else {
      return { success: false, error: data.error };
    }
  } catch (error) {
    console.error('Get transactions error:', error);
    return { success: false, error: getApiErrorMessage(error, 'Transaction history request failed') };
  }
}

// ==========================================
// 5. UI UPDATE FUNCTIONS
// ==========================================

/**
 * Update balance display on UI
 * @param {number} balance - New balance amount
 * @param {string} elementId - ID of element to update (default: 'balanceAmount')
 */
function updateBalanceUI(balance, elementId = 'balanceAmount') {
  const element = document.getElementById(elementId);
  if (element) {
    element.textContent = `₹${parseFloat(balance).toFixed(2)}`;
  }
}

/**
 * Display transactions on UI
 * @param {array} transactions - Array of transaction objects
 * @param {string} userId - Current user ID
 * @param {string} elementId - ID of container element (default: 'transactionsList')
 */
function displayTransactionsUI(transactions, userId, elementId = 'transactionsList') {
  const container = document.getElementById(elementId);
  
  if (!container) return;

  // If no transactions, show empty state
  if (!transactions || transactions.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📭</div>
        <p>No transactions yet</p>
      </div>
    `;
    return;
  }

  // Clear container
  container.innerHTML = '';

  // Sort transactions by newest first
  const sortedTransactions = transactions.sort((a, b) => 
    new Date(b.timestamp) - new Date(a.timestamp)
  );

  // Display each transaction
  sortedTransactions.forEach(transaction => {
    const isSent = transaction.senderId === parseInt(userId);
    const otherUserId = isSent ? transaction.recipientId : transaction.senderId;
    const amount = transaction.amount;
    const date = new Date(transaction.timestamp);

    const transactionDiv = document.createElement('div');
    transactionDiv.className = 'transaction-item';
    transactionDiv.innerHTML = `
      <div class="transaction-info">
        <div class="transaction-type">
          ${isSent ? '✈️ Sent to User' : '📥 Received from User'} #${otherUserId}
        </div>
        <div class="transaction-date">
          ${date.toLocaleDateString()} at ${date.toLocaleTimeString()}
        </div>
      </div>
      <div class="transaction-amount">
        <div class="${isSent ? 'amount-sent' : 'amount-received'}">
          ${isSent ? '-' : '+'}₹${amount.toFixed(2)}
        </div>
      </div>
    `;
    container.appendChild(transactionDiv);
  });
}

/**
 * Show error message on UI
 * @param {string} message - Error message text
 * @param {string} elementId - ID of error message element
 */
function showErrorUI(message, elementId = 'errorMessage') {
  const element = document.getElementById(elementId);
  if (element) {
    element.textContent = message;
    element.style.display = 'block';
  }
}

/**
 * Show success message on UI
 * @param {string} message - Success message text
 * @param {string} elementId - ID of success message element
 */
function showSuccessUI(message, elementId = 'successMessage') {
  const element = document.getElementById(elementId);
  if (element) {
    element.textContent = message;
    element.style.display = 'block';
  }
}

/**
 * Clear message from UI
 * @param {string} elementId - ID of message element
 */
function clearMessageUI(elementId = 'errorMessage') {
  const element = document.getElementById(elementId);
  if (element) {
    element.style.display = 'none';
    element.textContent = '';
  }
}

// ==========================================
// 6. AUTHENTICATION HELPERS
// ==========================================

/**
 * Check if user is logged in
 * @returns {boolean} True if user is logged in
 */
function isUserLoggedIn() {
  return localStorage.getItem('userId') && localStorage.getItem('username');
}

/**
 * Get current user data from localStorage
 * @returns {object} User data object with userId, username, balance
 */
function getCurrentUser() {
  return {
    userId: localStorage.getItem('userId'),
    username: localStorage.getItem('username'),
    balance: parseFloat(localStorage.getItem('balance')) || 0
  };
}

/**
 * Clear user session
 */
function clearSession() {
  localStorage.removeItem('userId');
  localStorage.removeItem('username');
  localStorage.removeItem('balance');
}

/**
 * Logout and redirect to login page
 */
function logout() {
  clearSession();
  window.location.href = 'login.html';
}

// ==========================================
// 7. UTILITY FUNCTIONS
// ==========================================

/**
 * Format currency display
 * @param {number} amount - Amount to format
 * @param {string} currency - Currency symbol (default: '₹')
 * @returns {string} Formatted currency string
 */
function formatCurrency(amount, currency = '₹') {
  return `${currency}${parseFloat(amount).toFixed(2)}`;
}

/**
 * Format date and time
 * @param {string} dateString - ISO date string
 * @returns {string} Formatted date and time
 */
function formatDateTime(dateString) {
  const date = new Date(dateString);
  return `${date.toLocaleDateString()} at ${date.toLocaleTimeString()}`;
}

/**
 * Toggle loader visibility
 * @param {boolean} show - True to show loader, false to hide
 * @param {string} elementId - ID of loader element
 */
function toggleLoader(show, elementId = 'loader') {
  const element = document.getElementById(elementId);
  if (element) {
    element.style.display = show ? 'block' : 'none';
  }
}

/**
 * Enable/disable form button
 * @param {string} buttonId - ID of button element
 * @param {boolean} disabled - True to disable, false to enable
 */
function setButtonState(buttonId, disabled) {
  const button = document.getElementById(buttonId);
  if (button) {
    button.disabled = disabled;
  }
}

/**
 * Check if amount is valid
 * @param {number} amount - Amount to validate
 * @param {number} maxAmount - Maximum allowed amount (balance)
 * @returns {object} Validation result { valid: boolean, error: string }
 */
function validateAmount(amount, maxAmount = Infinity) {
  const numAmount = parseFloat(amount);

  if (isNaN(numAmount)) {
    return { valid: false, error: 'Amount must be a number' };
  }

  if (numAmount <= 0) {
    return { valid: false, error: 'Amount must be greater than 0' };
  }

  if (numAmount > maxAmount) {
    return { valid: false, error: 'Insufficient balance' };
  }

  return { valid: true, error: null };
}

/**
 * Validate user ID
 * @param {number} userId - User ID to validate
 * @param {number} currentUserId - Current user's ID (to prevent self-transfer)
 * @returns {object} Validation result { valid: boolean, error: string }
 */
function validateUserId(userId, currentUserId = null) {
  const numId = parseInt(userId);

  if (isNaN(numId) || numId <= 0) {
    return { valid: false, error: 'Invalid user ID' };
  }

  if (currentUserId && numId === parseInt(currentUserId)) {
    return { valid: false, error: 'Cannot send money to yourself' };
  }

  return { valid: true, error: null };
}
