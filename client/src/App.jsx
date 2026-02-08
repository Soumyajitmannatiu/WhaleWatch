// src/App.jsx
// Main application with routing, login, and role-specific dashboards

import { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { transactions } from './api';

function App() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <LoginScreen />;
  }

  return <Dashboard />;
}

/**
 * Login/Register Screen
 */
function LoginScreen() {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('analyst');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = isLogin
      ? await login(email, password)
      : await register(email, password, role);

    if (!result.success) {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-green-400 mb-2">🐋 WhaleWatch</h1>
          <p className="text-gray-400">Insider Trading Monitoring System</p>
        </div>

        {/* Form */}
        <div className="bg-gray-800 p-8 rounded-lg border border-gray-700">
          <div className="flex mb-6 bg-gray-700 rounded-lg p-1">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 rounded-md transition ${
                isLogin ? 'bg-green-600 text-white' : 'text-gray-400'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 rounded-md transition ${
                !isLogin ? 'bg-green-600 text-white' : 'text-gray-400'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-300 text-sm mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded border border-gray-600 focus:border-green-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-gray-300 text-sm mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded border border-gray-600 focus:border-green-500 focus:outline-none"
                required
              />
            </div>

            {!isLogin && (
              <div>
                <label className="block text-gray-300 text-sm mb-2">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-gray-700 text-white px-4 py-2 rounded border border-gray-600 focus:border-green-500 focus:outline-none"
                >
                  <option value="analyst">Analyst</option>
                  <option value="auditor">Auditor</option>
                </select>
                <p className="text-gray-500 text-xs mt-1">
                  Analyst: Submit transactions | Auditor: Review & verify
                </p>
              </div>
            )}

            {error && (
              <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-2 rounded text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded transition disabled:opacity-50"
            >
              {loading ? 'Processing...' : isLogin ? 'Login' : 'Register'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

/**
 * Dashboard - Role-based view
 */
function Dashboard() {
  const { user, role, logout, isAnalyst, isAuditor } = useAuth();
  const [transactionsList, setTransactionsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('public'); // 'public' or 'personal'

  // Load transactions based on view mode
  const loadTransactions = async (mode = viewMode) => {
    try {
      setLoading(true);
      // Auditors see all transactions without view mode filtering
      const data = isAuditor ? await transactions.getAll() : await transactions.getAll(mode);
      setTransactionsList(data);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, [viewMode]);

  const handleViewChange = (mode) => {
    setViewMode(mode);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-green-400">🐋 WhaleWatch</h1>
            <span className="text-gray-400">|</span>
            <span className="text-gray-300">{user}</span>
            <span className={`px-3 py-1 rounded text-sm ${
              isAnalyst ? 'bg-blue-900 text-blue-300' : 'bg-purple-900 text-purple-300'
            }`}>
              {role}
            </span>
          </div>
          <button
            onClick={logout}
            className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded transition text-sm"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {error && (
          <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {isAnalyst && (
          <AnalystView 
            transactions={transactionsList} 
            onRefresh={loadTransactions} 
            loading={loading}
            viewMode={viewMode}
            onViewChange={handleViewChange}
          />
        )}
        {isAuditor && (
          <AuditorView 
            transactions={transactionsList} 
            onRefresh={loadTransactions} 
            loading={loading} 
          />
        )}
      </main>
    </div>
  );
}

/**
 * Analyst View - Dual mode: Public Feed or My Submissions
 */
function AnalystView({ transactions: transactionsList, onRefresh, loading, viewMode, onViewChange }) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    ticker: '',
    amount: '',
    transaction_type: 'BUY',
    justification: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError('');

    try {
      await transactions.create({
        ...formData,
        amount: parseFloat(formData.amount),
      });
      setFormData({ ticker: '', amount: '', transaction_type: 'BUY', justification: '' });
      setShowForm(false);
      // Refresh current view
      onRefresh(viewMode);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Dynamic heading based on view mode
  const viewTitle = viewMode === 'public' ? '🌍 Global Market Feed' : '📊 My Activity';
  const viewDescription = viewMode === 'public' 
    ? 'Verified transactions from the community' 
    : 'Your submission history';

  return (
    <div className="space-y-6">
      {/* Navigation Bar */}
      <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex gap-2">
            <button
              onClick={() => onViewChange('public')}
              className={`px-4 py-2 rounded-lg transition font-medium ${
                viewMode === 'public'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              🌍 Global Feed
            </button>
            <button
              onClick={() => onViewChange('personal')}
              className={`px-4 py-2 rounded-lg transition font-medium ${
                viewMode === 'personal'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              📊 My Submissions
            </button>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg transition font-medium"
          >
            {showForm ? '✕ Cancel' : '+ New Transaction'}
          </button>
        </div>
      </div>

      {/* Transaction Form Modal */}
      {showForm && (
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h3 className="text-lg font-bold text-green-400 mb-4">Submit New Transaction</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-300 text-sm mb-2">Ticker</label>
                <input
                  type="text"
                  value={formData.ticker}
                  onChange={(e) => setFormData({ ...formData, ticker: e.target.value.toUpperCase() })}
                  className="w-full bg-gray-700 text-white px-4 py-2 rounded border border-gray-600 focus:border-green-500 focus:outline-none"
                  placeholder="AAPL"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-300 text-sm mb-2">Amount ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  className="w-full bg-gray-700 text-white px-4 py-2 rounded border border-gray-600 focus:border-green-500 focus:outline-none"
                  placeholder="10000.00"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-300 text-sm mb-2">Type</label>
              <select
                value={formData.transaction_type}
                onChange={(e) => setFormData({ ...formData, transaction_type: e.target.value })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded border border-gray-600 focus:border-green-500 focus:outline-none"
              >
                <option value="BUY">BUY</option>
                <option value="SELL">SELL</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-300 text-sm mb-2">Justification</label>
              <textarea
                value={formData.justification}
                onChange={(e) => setFormData({ ...formData, justification: e.target.value })}
                className="w-full bg-gray-700 text-white px-4 py-2 rounded border border-gray-600 focus:border-green-500 focus:outline-none"
                rows="3"
                placeholder="Explain your trading rationale..."
                required
              />
            </div>

            {formError && (
              <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-2 rounded text-sm">
                {formError}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded transition disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Transaction'}
            </button>
          </form>
        </div>
      )}

      {/* Transactions List */}
      <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
        <div className="mb-4">
          <h2 className="text-xl font-bold text-green-400">{viewTitle}</h2>
          <p className="text-gray-400 text-sm mt-1">{viewDescription}</p>
        </div>
        <TransactionTable 
          transactions={transactionsList} 
          loading={loading} 
          showVerifyButton={false}
          showOwner={viewMode === 'public'}
        />
      </div>
    </div>
  );
}

/**
 * Auditor View - Review all transactions
 */
function AuditorView({ transactions: transactionsList, onRefresh, loading }) {
  const [processingId, setProcessingId] = useState(null);
  const [processingAction, setProcessingAction] = useState(null);

  const handleAction = async (id, action) => {
    setProcessingId(id);
    setProcessingAction(action);
    
    try {
      await transactions.updateStatus(id, action);
      onRefresh();
    } catch (err) {
      alert(`${action === 'verify' ? 'Verification' : 'Denial'} failed: ${err.message}`);
    } finally {
      setProcessingId(null);
      setProcessingAction(null);
    }
  };

  const pendingCount = transactionsList.filter(t => t.status === 'pending').length;

  return (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-green-400">All Transactions</h2>
          <div className="text-gray-400">
            <span className="text-yellow-400 font-bold">{pendingCount}</span> pending review
          </div>
        </div>
        <TransactionTable 
          transactions={transactionsList} 
          loading={loading}
          showVerifyButton={true}
          showDenyButton={true}
          showOwner={true}
          onVerify={(id) => handleAction(id, 'verify')}
          onDeny={(id) => handleAction(id, 'deny')}
          processingId={processingId}
          processingAction={processingAction}
        />
      </div>
    </div>
  );
}

/**
 * Reusable Transaction Table
 */
function TransactionTable({ 
  transactions: transactionsList, 
  loading, 
  showVerifyButton, 
  showDenyButton = false,
  onVerify, 
  onDeny,
  processingId,
  processingAction,
  showOwner = false 
}) {
  const [expandedRow, setExpandedRow] = useState(null);

  if (loading) {
    return <div className="text-gray-400 text-center py-8">Loading transactions...</div>;
  }

  if (transactionsList.length === 0) {
    return <div className="text-gray-400 text-center py-8">No transactions found</div>;
  }

  const totalColumns = 6 + (showOwner ? 1 : 0) + (showVerifyButton ? 1 : 0);

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-700">
            <th className="w-8 py-3 px-4"></th>
            <th className="text-left py-3 px-4 text-gray-400 font-semibold">Ticker</th>
            <th className="text-left py-3 px-4 text-gray-400 font-semibold">Type</th>
            <th className="text-right py-3 px-4 text-gray-400 font-semibold">Amount</th>
            <th className="text-left py-3 px-4 text-gray-400 font-semibold">Risk</th>
            <th className="text-left py-3 px-4 text-gray-400 font-semibold">Status</th>
            {showOwner && <th className="text-left py-3 px-4 text-gray-400 font-semibold">Spotted By</th>}
            <th className="text-left py-3 px-4 text-gray-400 font-semibold">Date</th>
            {showVerifyButton && <th className="text-left py-3 px-4 text-gray-400 font-semibold">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {transactionsList.map((txn) => (
            <>
              <tr 
                key={txn.id} 
                className="border-b border-gray-700/50 hover:bg-gray-700/30 cursor-pointer"
                onClick={() => setExpandedRow(expandedRow === txn.id ? null : txn.id)}
              >
                <td className="py-3 px-4 text-gray-400">
                  <span className="text-xs">
                    {expandedRow === txn.id ? '▼' : '▶'}
                  </span>
                </td>
                <td className="py-3 px-4 font-mono text-white">{txn.ticker}</td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-1 rounded text-xs ${
                    txn.transaction_type === 'BUY' ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'
                  }`}>
                    {txn.transaction_type}
                  </span>
                </td>
                <td className="py-3 px-4 text-right font-mono text-white">
                  ${txn.amount?.toLocaleString() || '0'}
                </td>
                <td className="py-3 px-4">
                  <RiskBadge risk={txn.risk_score} />
                </td>
                <td className="py-3 px-4">
                  <StatusBadge status={txn.status} />
                </td>
                {showOwner && (
                  <td className="py-3 px-4 text-gray-300 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-green-400">👤</span>
                      {txn.owner_email || 'Anonymous'}
                    </div>
                  </td>
                )}
                <td className="py-3 px-4 text-gray-400 text-sm">
                  {txn.created_at ? new Date(txn.created_at).toLocaleString() : 'N/A'}
                </td>
                {showVerifyButton && (
                  <td className="py-3 px-4" onClick={(e) => e.stopPropagation()}>
                    {txn.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => onVerify(txn.id)}
                          disabled={processingId === txn.id}
                          className="bg-green-600 hover:bg-green-700 px-3 py-1 rounded text-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {processingId === txn.id && processingAction === 'verify' ? '...' : '✓ Verify'}
                        </button>
                        {showDenyButton && (
                          <button
                            onClick={() => onDeny(txn.id)}
                            disabled={processingId === txn.id}
                            className="bg-red-600 hover:bg-red-700 px-3 py-1 rounded text-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {processingId === txn.id && processingAction === 'deny' ? '...' : '✕ Deny'}
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                )}
              </tr>
              {expandedRow === txn.id && (
                <tr key={`${txn.id}-details`} className="bg-gray-800/50">
                  <td colSpan={totalColumns} className="py-4 px-4">
                    <div className="pl-8">
                      <div className="text-gray-400 text-sm font-semibold mb-2">Justification:</div>
                      <div className="text-gray-300 text-sm bg-gray-900/50 p-3 rounded border border-gray-700">
                        {txn.justification || 'No justification provided'}
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Risk Badge Component
 */
function RiskBadge({ risk }) {
  const colors = {
    HIGH: 'bg-red-900 text-red-300 border-red-700',
    MEDIUM: 'bg-yellow-900 text-yellow-300 border-yellow-700',
    LOW: 'bg-green-900 text-green-300 border-green-700',
  };

  return (
    <span className={`px-2 py-1 rounded text-xs border ${colors[risk] || 'bg-gray-700 text-gray-300'}`}>
      {risk || 'N/A'}
    </span>
  );
}

/**
 * Status Badge Component
 */
function StatusBadge({ status }) {
  const colors = {
    pending: 'bg-yellow-900 text-yellow-300',
    verified: 'bg-green-900 text-green-300',
    denied: 'bg-red-900 text-red-300',
    flagged: 'bg-red-900 text-red-300',
  };

  const labels = {
    pending: 'Pending',
    verified: 'Verified',
    denied: 'Denied',
    flagged: 'Flagged',
  };

  return (
    <span className={`px-2 py-1 rounded text-xs ${colors[status] || 'bg-gray-700 text-gray-300'}`}>
      {labels[status] || status}
    </span>
  );
}

export default App;