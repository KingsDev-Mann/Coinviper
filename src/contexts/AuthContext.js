import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

// Demo-only admin access. CRA embeds these values into the client bundle, so
// production deployments must use the backend auth flow instead.
const DEMO_ADMIN_USERNAME = process.env.REACT_APP_DEMO_ADMIN_USERNAME || '';
const DEMO_ADMIN_PASSWORD = process.env.REACT_APP_DEMO_ADMIN_PASSWORD || '';
const DEMO_ADMIN_EMAIL = process.env.REACT_APP_DEMO_ADMIN_EMAIL || '';

export const useAuth = () => useContext(AuthContext);

// helper to ensure admin user and default coins exist
const seedInitialData = () => {
  const coins = JSON.parse(localStorage.getItem('coins') || '[]');
  if (!coins.length) {
    const DEFAULT_COINS = [
      {
        name: 'Bitcoin',
        symbol: 'BTC',
        logo: 'https://cryptologos.cc/logos/bitcoin-btc-logo.png',
        address: ''
      },
      {
        name: 'Ethereum',
        symbol: 'ETH',
        logo: 'https://cryptologos.cc/logos/ethereum-eth-logo.png',
        address: ''
      },
      {
        name: 'Solana',
        symbol: 'SOL',
        logo: 'https://cryptologos.cc/logos/solana-sol-logo.png',
        address: ''
      }
    ];
    localStorage.setItem('coins', JSON.stringify(DEFAULT_COINS));
  }

  // ensure transactions and activeSessions exist
  if (!localStorage.getItem('transactions')) localStorage.setItem('transactions', JSON.stringify([]));
  if (!localStorage.getItem('activeSessions')) localStorage.setItem('activeSessions', JSON.stringify([]));
  if (!localStorage.getItem('appLogs')) localStorage.setItem('appLogs', JSON.stringify([]));
  if (!localStorage.getItem('appSettings')) localStorage.setItem('appSettings', JSON.stringify({ autoApprove: false, siteTitle: 'CoinViper', defaultDepositLimit: 10000 }));
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    seedInitialData();

    // Check local storage for existing session
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const _addActiveSession = (username) => {
    const active = JSON.parse(localStorage.getItem('activeSessions') || '[]');
    if (!active.includes(username)) {
      active.push(username);
      localStorage.setItem('activeSessions', JSON.stringify(active));
    }
  };

  const _removeActiveSession = (username) => {
    const active = JSON.parse(localStorage.getItem('activeSessions') || '[]');
    const filtered = active.filter(u => u !== username);
    localStorage.setItem('activeSessions', JSON.stringify(filtered));
  };

  const login = (username, password) => {
    // Admin login
    if (DEMO_ADMIN_USERNAME && DEMO_ADMIN_PASSWORD && username === DEMO_ADMIN_USERNAME && password === DEMO_ADMIN_PASSWORD) {
      const adminUser = { username, isAdmin: true, email: DEMO_ADMIN_EMAIL };
      localStorage.setItem('user', JSON.stringify(adminUser));
      setUser(adminUser);
      _addActiveSession(username);
      return true;
    }

    // Regular user login
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const foundUser = users.find(u => u.username === username && u.password === password);
    if (foundUser && foundUser.emailVerified !== false) {
      const userInfo = { ...foundUser, isAdmin: false };
      delete userInfo.password;
      localStorage.setItem('user', JSON.stringify(userInfo));
      setUser(userInfo);
      _addActiveSession(username);
      return true;
    }
    if (foundUser && foundUser.emailVerified === false) return { ok: false, reason: 'email_unverified' };
    return { ok: false, reason: 'invalid_credentials' };
  };

  const signup = (username, password, email) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.some(u => u.username === username)) {
      return { ok: false, reason: 'username_exists' };
    }

    const newUser = {
      username,
      password,
      email,
      emailVerified: false,
      created: new Date().toISOString(),
      balance: 0,
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    const token = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const verifications = JSON.parse(localStorage.getItem('emailVerifications') || '[]');
    verifications.push({ token, username, expiresAt: Date.now() + (24 * 60 * 60 * 1000) });
    localStorage.setItem('emailVerifications', JSON.stringify(verifications));
    return { ok: true, requiresVerification: true, verificationUrl: `/verify-email?token=${encodeURIComponent(token)}` };
  };

  const verifyEmail = (token) => {
    const verifications = JSON.parse(localStorage.getItem('emailVerifications') || '[]');
    const match = verifications.find(item => item.token === token && item.expiresAt > Date.now());
    if (!match) return false;
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const index = users.findIndex(item => item.username === match.username);
    if (index === -1) return false;
    users[index].emailVerified = true;
    localStorage.setItem('users', JSON.stringify(users));
    localStorage.setItem('emailVerifications', JSON.stringify(verifications.filter(item => item.token !== token)));
    return true;
  };

  const logout = () => {
    if (user && user.username) {
      _removeActiveSession(user.username);
    }
    localStorage.removeItem('user');
    setUser(null);
  };

  const updateProfile = (updates) => {
    if (!user) return false;

    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.username === user.username);
    if (userIndex >= 0) {
      users[userIndex] = { ...users[userIndex], ...updates };
      localStorage.setItem('users', JSON.stringify(users));

      const updatedUser = { ...user, ...updates };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      return true;
    }
    return false;
  };

  // Transactions and admin actions
  const addTransaction = ({ coin, amount, address, type }) => {
    if (!user) return null;
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    const tx = {
      id: Date.now().toString(),
      username: user.username,
      coin,
      amount: Number(amount),
      type: type || 'buy',
      address,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    transactions.push(tx);
    localStorage.setItem('transactions', JSON.stringify(transactions));
    try { addAppLog({ action: tx.type === 'withdraw' ? 'withdrawal_requested' : tx.type === 'deposit' ? 'deposit_requested' : 'transaction_requested', username: user.username, details: { txId: tx.id, coin: tx.coin, amount: tx.amount } }); } catch (e) { /* ignore */ }
    // If app settings require auto-approve, approve and credit balance immediately
    try {
      const settings = getSettings();
      if (settings && settings.autoApprove) {
        const txs = JSON.parse(localStorage.getItem('transactions') || '[]');
        const idx = txs.findIndex(t => t.id === tx.id);
        if (idx !== -1) {
          const autoTx = txs[idx];
          // handle auto-approve differently based on type
          if (autoTx.type === 'withdraw') {
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const uIdx = users.findIndex(u => u.username === autoTx.username);
            if (uIdx >= 0 && (users[uIdx].balance || 0) >= Number(autoTx.amount)) {
              users[uIdx].balance = (users[uIdx].balance || 0) - Number(autoTx.amount);
              txs[idx].status = 'approved';
              localStorage.setItem('users', JSON.stringify(users));
            } else {
              txs[idx].status = 'failed';
            }
          } else {
            txs[idx].status = 'approved';
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const uIdx = users.findIndex(u => u.username === autoTx.username);
            if (uIdx >= 0) { users[uIdx].balance = (users[uIdx].balance || 0) + Number(autoTx.amount); localStorage.setItem('users', JSON.stringify(users)); }
          }
          localStorage.setItem('transactions', JSON.stringify(txs));
          try { localStorage.setItem('transactions-updated', new Date().toISOString()); } catch (e) {}
          try { window.dispatchEvent(new CustomEvent('transactions-updated', { detail: { txId: tx.id, username: tx.username } })); } catch (e) {}
          try { addAppLog({ action: 'transaction_auto_approved', username: tx.username, details: { txId: tx.id, coin: tx.coin, amount: tx.amount } }); } catch (e) {}
        }
      }
    } catch (e) { /* ignore */ }
    // notify other tabs and listeners that transactions changed
    try { localStorage.setItem('transactions-updated', new Date().toISOString()); } catch (e) { /* ignore */ }
    try { window.dispatchEvent(new CustomEvent('transactions-updated', { detail: { txId: tx.id, username: user.username } })); } catch (e) { /* ignore */ }
    return tx;
  };

  const rejectTransaction = (txId, reason) => {
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    const txIndex = transactions.findIndex(t => t.id === txId);
    if (txIndex === -1) return false;
    transactions[txIndex].status = 'rejected';
    transactions[txIndex].rejectedReason = reason || 'Rejected by admin';
    localStorage.setItem('transactions', JSON.stringify(transactions));
    try { addAppLog({ action: 'transaction_rejected', username: user?.username || 'Admin', details: { txId, reason } }); } catch (e) { /* ignore */ }
    try { localStorage.setItem('transactions-updated', new Date().toISOString()); } catch (e) { /* ignore */ }
    try { window.dispatchEvent(new CustomEvent('transactions-updated', { detail: { txId } })); } catch (e) { /* ignore */ }
    return true;
  };

  const approveTransaction = (txId) => {
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    const txIndex = transactions.findIndex(t => t.id === txId);
    if (txIndex === -1) return false;
    const tx = transactions[txIndex];
    // handle withdrawals differently (deduct), deposits and buys add to balance
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.username === tx.username);
    if (tx.type === 'withdraw') {
      if (userIndex === -1) return false;
      const balance = Number(users[userIndex].balance || 0);
      if (balance < Number(tx.amount)) {
        transactions[txIndex].status = 'failed';
        localStorage.setItem('transactions', JSON.stringify(transactions));
        try { addAppLog({ action: 'withdrawal_failed_insufficient_funds', username: tx.username, details: { txId: tx.id, amount: tx.amount } }); } catch (e) { /* ignore */ }
        try { localStorage.setItem('transactions-updated', new Date().toISOString()); } catch (e) { /* ignore */ }
        try { window.dispatchEvent(new CustomEvent('transactions-updated', { detail: { txId: tx.id } })); } catch (e) { /* ignore */ }
        return false;
      }
      users[userIndex].balance = (users[userIndex].balance || 0) - Number(tx.amount);
      transactions[txIndex].status = 'approved';
      localStorage.setItem('users', JSON.stringify(users));
    } else {
      transactions[txIndex].status = 'approved';
      if (userIndex >= 0) {
        users[userIndex].balance = (users[userIndex].balance || 0) + Number(tx.amount);
        localStorage.setItem('users', JSON.stringify(users));
      }
    }
    localStorage.setItem('transactions', JSON.stringify(transactions));
    // notify any logged-in session of the updated user data by updating the 'users' item (storage event)
    try { localStorage.setItem('users', JSON.stringify(users)); } catch (e) { /* ignore */ }
    // signal updates to other listeners/tabs
    try { localStorage.setItem('transactions-updated', new Date().toISOString()); } catch (e) { /* ignore */ }
    try { window.dispatchEvent(new CustomEvent('transactions-updated', { detail: { txId: transactions[txIndex].id, username: transactions[txIndex].username } })); } catch (e) { /* ignore */ }
    try { addAppLog({ action: 'transaction_approved', username: transactions[txIndex].username, details: { txId: transactions[txIndex].id, amount: transactions[txIndex].amount, coin: transactions[txIndex].coin } }); } catch (e) { /* ignore */ }
    return true;
  };

  // Refresh the current `user` state from the stored users list (useful when an admin action changes user data)
  const refreshUserFromStorage = () => {
    if (!user?.username) return;
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const found = users.find(u => u.username === user.username);
    if (found) {
      const updatedUser = { ...found, isAdmin: found.isAdmin || false };
      delete updatedUser.password;
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setUser(updatedUser);
    }
  };

  const deleteTransaction = (txId) => {
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    const updated = transactions.filter(t => t.id !== txId);
    localStorage.setItem('transactions', JSON.stringify(updated));
    try { localStorage.setItem('transactions-updated', new Date().toISOString()); } catch (e) { /* ignore */ }
    try { window.dispatchEvent(new CustomEvent('transactions-updated', { detail: { txId } })); } catch (e) { /* ignore */ }
    try { addAppLog({ action: 'transaction_deleted', username: user?.username || 'system', details: { txId } }); } catch (e) { /* ignore */ }
    return true;
  };

  const deleteUser = (usernameToDelete) => {
    if (usernameToDelete === 'Admin') return false; // don't delete admin
    let users = JSON.parse(localStorage.getItem('users') || '[]');
    users = users.filter(u => u.username !== usernameToDelete);
    localStorage.setItem('users', JSON.stringify(users));

    // remove from active sessions
    _removeActiveSession(usernameToDelete);

    // remove user transactions
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    const remaining = transactions.filter(t => t.username !== usernameToDelete);
    localStorage.setItem('transactions', JSON.stringify(remaining));
    try { addAppLog({ action: 'user_deleted', username: user?.username || 'system', details: { deleted: usernameToDelete } }); } catch (e) { /* ignore */ }
    return true;
  };

  // ---------------------- App Logs & Settings ----------------------
  const DEFAULT_SETTINGS = { autoApprove: false, siteTitle: 'CoinViper', defaultDepositLimit: 10000 };

  const addAppLog = ({ action, username, details }) => {
    const logs = JSON.parse(localStorage.getItem('appLogs') || '[]');
    const entry = { id: Date.now().toString(), action, username: username || (user && user.username) || 'system', details: details || {}, createdAt: new Date().toISOString() };
    logs.unshift(entry);
    localStorage.setItem('appLogs', JSON.stringify(logs));
    try { localStorage.setItem('app-logs-updated', new Date().toISOString()); } catch (e) { }
    try { window.dispatchEvent(new CustomEvent('app-logs-updated', { detail: { entry } })); } catch (e) { }
    return entry;
  };

  const getLogs = () => JSON.parse(localStorage.getItem('appLogs') || '[]');

  const clearLogs = () => {
    localStorage.setItem('appLogs', JSON.stringify([]));
    try { localStorage.setItem('app-logs-updated', new Date().toISOString()); } catch (e) { }
    try { window.dispatchEvent(new CustomEvent('app-logs-updated', { detail: { cleared: true } })); } catch (e) { }
    return true;
  };

  const getSettings = () => {
    try {
      const s = JSON.parse(localStorage.getItem('appSettings') || 'null');
      return s ? { ...DEFAULT_SETTINGS, ...s } : { ...DEFAULT_SETTINGS };
    } catch (e) { return { ...DEFAULT_SETTINGS }; }
  };

  const updateSettings = (updates) => {
    const current = getSettings();
    const merged = { ...current, ...updates };
    localStorage.setItem('appSettings', JSON.stringify(merged));
    try { localStorage.setItem('app-settings-updated', new Date().toISOString()); } catch (e) { }
    try { window.dispatchEvent(new CustomEvent('app-settings-updated', { detail: { settings: merged } })); } catch (e) { }
    try { addAppLog({ action: 'settings_updated', username: user?.username || 'system', details: { updates } }); } catch (e) { }
    return merged;
  };

  const value = {
    user,
    loading,
    login,
    signup,
    verifyEmail,
    logout,
    updateProfile,
    addTransaction,
    refreshUserFromStorage,
    approveTransaction,
    rejectTransaction,
    deleteTransaction,
    deleteUser,
    addAppLog,
    getLogs,
    clearLogs,
    getSettings,
    updateSettings,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
