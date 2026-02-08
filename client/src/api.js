// src/api.js
// Centralized API wrapper for WhaleWatch backend

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

/**
 * Generic fetch wrapper that automatically injects Authorization header
 */
async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  
  const headers = {
    ...options.headers,
  };

  // Add Authorization header if token exists (except for login/register)
  if (token && !endpoint.includes('/auth/')) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
    throw new Error(error.detail || `HTTP ${response.status}`);
  }

  return response.json();
}

/**
 * Auth API
 */
export const auth = {
  /**
   * Register new user
   * @param {string} email
   * @param {string} password
   * @param {string} role - MUST be "analyst" or "auditor"
   */
  register: async (email, password, role) => {
    return apiFetch('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, role }),
    });
  },

  /**
   * Login - CRITICAL: Uses application/x-www-form-urlencoded
   * @param {string} username - email
   * @param {string} password
   */
  login: async (username, password) => {
    // MUST use URLSearchParams for x-www-form-urlencoded
    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('password', password);

    const response = await fetch(`${API_BASE_URL}/auth/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Login failed' }));
      throw new Error(error.detail || 'Invalid credentials');
    }

    return response.json();
  },
};

/**
 * Transactions API
 */
export const transactions = {
  /**
   * Get all transactions (filtered by view mode)
   * @param {string} view - "public" (verified only), "personal" (user's own), or undefined (all - for auditors)
   */
  getAll: async (view) => {
    const endpoint = view ? `/transactions?view=${view}` : '/transactions';
    return apiFetch(endpoint);
  },

  /**
   * Create new transaction (analyst only)
   * @param {Object} data
   * @param {string} data.ticker
   * @param {number} data.amount
   * @param {string} data.transaction_type - "BUY" or "SELL"
   * @param {string} data.justification
   */
  create: async (data) => {
    return apiFetch('/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  /**
   * Verify transaction (auditor only)
   * @param {number} id
   */
  // verify: async (id) => {
  //   return apiFetch(`/transactions/${id}/verification?status=$"verified"`, {
  //     method: 'PATCH',
  //   });
  // },

  // /**
  //  * Deny transaction (auditor only)
  //  * @param {number} id
  //  */
  // deny: async (id) => {
  //   return apiFetch(`/transactions/${id}/verification?status=${"denied"}`, {
  //     method: 'PATCH',
  //   });
  // },

  /**
   * Update transaction status (auditor only)
   * @param {number} id
   * @param {string} action - "verify" or "deny"
   */
  updateStatus: async (id, action) => {
    if (action === 'verify') {
      // return transactions.verify(id);
      return apiFetch(`/transactions/verification/${id}/verified`, {
      method: 'PATCH',
    });
    } else if (action === 'deny') {
      // return transactions.deny(id);
      apiFetch(`/transactions/verification/${id}/denied`, {
      method: 'PATCH',
    });
    } else {
      throw new Error(`Invalid action: ${action}`);
    }
  },
};

/**
 * Decode JWT to extract payload (role, user info)
 * @param {string} token
 */
export function decodeJWT(token) {
  try {
    const payload = token.split('.')[1];
    const decoded = JSON.parse(atob(payload));
    return decoded;
  } catch (error) {
    console.error('Failed to decode JWT:', error);
    return null;
  }
}