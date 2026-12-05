import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import '../styles/adminDashboard.css';

const AdminDashboard = () => {
  const { user, logout, approveTransaction: approveTxCtx, rejectTransaction: rejectTxCtx, deleteTransaction: deleteTxCtx, deleteUser: deleteUserCtx, addAppLog, getLogs, clearLogs, getSettings, updateSettings } = useAuth();
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [appSettings, setAppSettings] = useState(() => getSettings());
  const [appLogs, setAppLogs] = useState(() => getLogs());
  const [coins, setCoins] = useState([]);
  const [users, setUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [activeSessions, setActiveSessions] = useState([]);
  const [editing, setEditing] = useState(null);
  const [newAddress, setNewAddress] = useState('');
  const [newBep, setNewBep] = useState('');
  const [newTrc, setNewTrc] = useState('');
  const [logosLoading, setLogosLoading] = useState(false);

  useEffect(() => {
    const storedCoins = JSON.parse(localStorage.getItem('coins') || '[]');
    const initial = storedCoins.length ? storedCoins : DEFAULT_COINS;
    setCoins(initial);

    (async () => {
      try {
        setLogosLoading(true);
        const COINGECKO_IDS = {
          BTC: 'bitcoin',
          ETH: 'ethereum',
          LTC: 'litecoin',
          DOGE: 'dogecoin',
          ADA: 'cardano',
          XRP: 'ripple',
          DOT: 'polkadot',
          USDT: 'tether'
        };
        const ids = Array.from(new Set(initial.map(c => COINGECKO_IDS[c.symbol]).filter(Boolean))).join(',');
        if (!ids) { setLogosLoading(false); return; }
        const infoUrl = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${ids}&order=market_cap_desc&per_page=100&page=1&sparkline=false`;
        const infoRes = await fetch(infoUrl);
        if (!infoRes.ok) { setLogosLoading(false); return; }
        const infoData = await infoRes.json();
        const infoMap = infoData.reduce((acc, coin) => { acc[coin.id] = coin; return acc; }, {});
        const merged = initial.map(c => {
          const id = COINGECKO_IDS[c.symbol];
          if (id && infoMap[id] && infoMap[id].image) return { ...c, logo: infoMap[id].image };
          return c;
        });
        setCoins(merged);
        setLogosLoading(false);
      } catch (e) {
        setLogosLoading(false);
      }
    })();

    setUsers(JSON.parse(localStorage.getItem('users') || '[]'));
    setTransactions(JSON.parse(localStorage.getItem('transactions') || '[]'));
    setActiveSessions(JSON.parse(localStorage.getItem('activeSessions') || '[]'));
    setAppSettings(getSettings());
    setAppLogs(getLogs());

    const onLogsUpdate = () => setAppLogs(getLogs());
    const onSettingsUpdate = () => setAppSettings(getSettings());
    const onTransactionsUpdate = () => {
      setTransactions(JSON.parse(localStorage.getItem('transactions') || '[]'));
    };
    window.addEventListener('app-logs-updated', onLogsUpdate);
    window.addEventListener('app-settings-updated', onSettingsUpdate);
    window.addEventListener('transactions-updated', onTransactionsUpdate);
    return () => {
      window.removeEventListener('app-logs-updated', onLogsUpdate);
      window.removeEventListener('app-settings-updated', onSettingsUpdate);
      window.removeEventListener('transactions-updated', onTransactionsUpdate);
    };
  }, []);

  // close modals on ESC
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (showSettingsModal) setShowSettingsModal(false);
        if (showLogsModal) setShowLogsModal(false);
      }
    };
    if (showSettingsModal || showLogsModal) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showSettingsModal, showLogsModal]);

  if (!user || !user.isAdmin) return <Navigate to="/" />;

  const updateCoinAddress = (symbol) => {
    const updatedCoins = coins.map(coin => {
      if (coin.symbol === symbol) {
        if (symbol === 'USDT') {
          return { ...coin, addresses: { bep20: newBep, trc20: newTrc } };
        }
        return { ...coin, address: newAddress };
      }
      return coin;
    });
    localStorage.setItem('coins', JSON.stringify(updatedCoins));
    setCoins(updatedCoins);
    setEditing(null);
    setNewAddress('');
    setNewBep('');
    setNewTrc('');
    toast.success(`Updated ${symbol} address`);
    try { addAppLog({ action: 'coin_address_updated', username: user?.username, details: { symbol, newAddress: symbol === 'USDT' ? { bep20: newBep, trc20: newTrc } : newAddress } }); } catch (e) { /* ignore */ }
  };

  const refreshData = () => {
    setUsers(JSON.parse(localStorage.getItem('users') || '[]'));
    setTransactions(JSON.parse(localStorage.getItem('transactions') || '[]'));
    setActiveSessions(JSON.parse(localStorage.getItem('activeSessions') || '[]'));
    setAppLogs(getLogs());
    setAppSettings(getSettings());
  };

  const handleApprove = (txId) => {
    const ok = approveTxCtx(txId);
    if (ok) {
      toast.success('Transaction approved');
      refreshData();
    } else toast.error('Failed to approve transaction');
  };

  const handleDeleteTransaction = (txId) => {
    const ok = deleteTxCtx(txId);
    if (ok) {
      toast.success('Transaction deleted');
      refreshData();
    }
  };

  const handleRejectTransaction = (txId) => {
    const reason = window.prompt('Optional reason for rejection:') || 'Rejected by admin';
    const ok = rejectTxCtx(txId, reason);
    if (ok) {
      toast.success('Transaction rejected');
      refreshData();
    } else toast.error('Failed to reject transaction');
  };

  const handleDeleteUser = (usernameToDelete) => {
    if (!window.confirm(`Delete user ${usernameToDelete}? This action cannot be undone.`)) return;
    const ok = deleteUserCtx(usernameToDelete);
    if (ok) {
      toast.success('User deleted');
      refreshData();
    } else toast.error('Cannot delete that user');
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-container">
        <h1>Admin Dashboard</h1>

        <div className="admin-overview">
          <div className="overview-card">
            <h3>Total Users</h3>
            <div className="overview-value">{users.length}</div>
            <div className="overview-change positive">
              +{users.filter(u => new Date() - new Date(u.created) < 7 * 24 * 60 * 60 * 1000).length} this week
            </div>
          </div>
          <div className="overview-card">
            <h3>Active Sessions</h3>
            <div className="overview-value">{activeSessions.length}</div>
            <div className="overview-change">Online Now</div>
          </div>
          <div className="overview-card">
            <h3>Pending Transactions</h3>
            <div className="overview-value">{transactions.filter(t => t.status === 'pending').length}</div>
            <div className="overview-change">Awaiting Approval</div>
          </div>
          <div className="overview-card">
            <h3>Total Volume</h3>
            <div className="overview-value">
              ${transactions.filter(t => t.status === 'approved').reduce((sum, tx) => sum + Number(tx.amount), 0).toLocaleString()}
            </div>
            <div className="overview-change positive">All Time</div>
          </div>
        </div>

        <div className="admin-grid">
          <div className="admin-main">

            <section className="admin-section">
              <h2>
                Recent Transactions
                <span className="section-badge">{transactions.length} total</span>
              </h2>
              <div className="transactions-list table-responsive">
                {transactions.length ? (
                  <table className="transactions-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>User</th>
                        <th>Type</th>
                        <th>Coin</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map(tx => (
                        <tr key={tx.id}>
                          <td>{tx.id.slice(-8)}</td>
                          <td>{tx.username}</td>
                          <td style={{ textTransform: 'capitalize' }}>{tx.type || 'action'}</td>
                          <td>{tx.coin}</td>
                          <td>${tx.amount}</td>
                          <td><span className={`status-pill status-${tx.status}`}>{tx.status}</span></td>
                          <td>
                            {tx.status === 'pending' && (
                              <div className="transaction-actions">
                                <button className="btn save-btn" onClick={() => handleApprove(tx.id)}>Approve</button>
                                <button className="btn cancel-btn" onClick={() => handleRejectTransaction(tx.id)}>Reject</button>
                                <button className="btn" onClick={() => handleDeleteTransaction(tx.id)}>Delete</button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : <p>No transactions</p>}
              </div>
            </section>

            <section className="admin-section">
              <h2>User Management</h2>
              <div className="admin-warning">This section is restricted to administrative access only</div>
              <div className="users-table table-responsive">
                <table>
                  <thead>
                    <tr>
                      <th>Username</th>
                      <th>Email</th>
                      <th>Balance</th>
                      <th>Join Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.username}>
                        <td>{u.username}</td>
                        <td>{u.email}</td>
                        <td>${u.balance || 0}</td>
                        <td>{u.created ? new Date(u.created).toLocaleDateString() : '-'}</td>
                        <td>{activeSessions.includes(u.username) ? (
                          <span className="status-pill status-approved">Online</span>
                        ) : (
                          <span className="status-pill status-pending">Offline</span>
                        )}</td>
                        <td>
                          {u.username !== 'Admin' ? (
                            <button className="btn cancel-btn" onClick={() => handleDeleteUser(u.username)}>Delete</button>
                          ) : <span className="admin-badge">Admin</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

          </div>

          <div className="admin-sidebar">

            <section className="admin-section">
              <h2>Coin Management</h2>
              <div className="coins-management">
                {coins.map(coin => (
                  <div key={coin.symbol} className="coin-management-item">
                    <div className="coin-info">
                      <img src={coin.logo} alt={coin.name} className="coin-logo" />
                      <h3>{coin.name} ({coin.symbol})</h3>
                    </div>

                    {editing === coin.symbol ? (
                      <div className="address-edit">
                        {coin.symbol === 'USDT' ? (
                          <div className="usdt-edit">
                            <input type="text" value={newBep} onChange={e => setNewBep(e.target.value)} placeholder="Enter BEP20 address" />
                            <input type="text" value={newTrc} onChange={e => setNewTrc(e.target.value)} placeholder="Enter TRC20 address" />
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                              <button className="btn save-btn" onClick={() => updateCoinAddress(coin.symbol)}>Save</button>
                              <button className="btn cancel-btn" onClick={() => { setEditing(null); setNewBep(''); setNewTrc(''); }}>Cancel</button>
                            </div>
                          </div>
                        ) : (
                          <div className="address-edit-single">
                            <input type="text" value={newAddress} onChange={e => setNewAddress(e.target.value)} placeholder="Enter new address" />
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <button className="btn save-btn" onClick={() => updateCoinAddress(coin.symbol)}>Save</button>
                              <button className="btn cancel-btn" onClick={() => { setEditing(null); setNewAddress(''); }}>Cancel</button>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="address-display">
                        {coin.symbol === 'USDT' && coin.addresses ? (
                          <div className="usdt-admin-addresses">
                            <div><strong>BEP20:</strong> <code>{coin.addresses.bep20 || 'Not set'}</code></div>
                            <div><strong>TRC20:</strong> <code>{coin.addresses.trc20 || 'Not set'}</code></div>
                            <button className="btn edit-btn" onClick={() => { setEditing(coin.symbol); setNewBep(coin.addresses.bep20 || ''); setNewTrc(coin.addresses.trc20 || ''); }}>Edit</button>
                          </div>
                        ) : (
                          <>
                            <code>{coin.address || 'No address set'}</code>
                            <button className="btn edit-btn" onClick={() => { setEditing(coin.symbol); setNewAddress(coin.address || ''); }}>Edit</button>
                          </>
                        )}
                      </div>
                    )}

                  </div>
                ))}
              </div>
            </section>

            <section className="admin-section">
              <h2>Active Sessions</h2>
              <div className="active-sessions">
                {activeSessions.length ? activeSessions.map(s => <span key={s} className="session-pill">{s}</span>) : <p>No active sessions</p>}
              </div>
            </section>

            <section className="admin-section">
              <h2>Admin Actions</h2>
              <div className="admin-actions">
                <button className="admin-action-btn" onClick={() => window.location.href = '/'}><i className="fas fa-home"></i> View Site</button>
                <button className="admin-action-btn action-settings" onClick={() => setShowSettingsModal(true)}><i className="fas fa-cog"></i> Settings</button>
                <button className="admin-action-btn action-logs" onClick={() => { setAppLogs(getLogs()); setShowLogsModal(true); }}><i className="fas fa-list"></i> View Logs</button>
                <button className="admin-action-btn action-logout" onClick={logout}><i className="fas fa-sign-out-alt"></i> Logout</button>
              </div>
            </section>

            {showSettingsModal && (
              <div className="admin-modal-overlay" role="dialog" aria-modal="true" onClick={() => setShowSettingsModal(false)}>
                <div className="admin-modal-content" onClick={(e) => e.stopPropagation()}>
                  <h2>Site Settings</h2>
                  <button type="button" className="modal-close" onClick={() => setShowSettingsModal(false)}>✕</button>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <label style={{ display: 'flex', alignItems: 'center' }}><input type="checkbox" checked={!!appSettings.autoApprove} onChange={(e) => setAppSettings(prev => ({ ...prev, autoApprove: e.target.checked }))} /> <span>Auto-approve transactions</span></label>
                    <label>Site Title: <input type="text" value={appSettings.siteTitle || ''} onChange={(e) => setAppSettings(prev => ({ ...prev, siteTitle: e.target.value }))} /></label>
                    <label>Default Deposit Limit (USD): <input type="number" value={appSettings.defaultDepositLimit || 0} onChange={(e) => setAppSettings(prev => ({ ...prev, defaultDepositLimit: Number(e.target.value) }))} /></label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="button" className="btn save-btn" onClick={() => { updateSettings(appSettings); toast.success('Settings saved'); setShowSettingsModal(false); }}>Save</button>
                      <button type="button" className="btn cancel-btn" onClick={() => { setShowSettingsModal(false); setAppSettings(getSettings()); }}>Cancel</button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {showLogsModal && (
              <div className="admin-modal-overlay" role="dialog" aria-modal="true" onClick={() => setShowLogsModal(false)}>
                <div className="admin-modal-content modal-lg" onClick={(e) => e.stopPropagation()}>
                  <h2>Application Logs</h2>
                  <button type="button" className="modal-close" onClick={() => setShowLogsModal(false)}>✕</button>
                  <div style={{ maxHeight: 360, overflowY: 'auto', marginBottom: 12 }}>
                    {appLogs && appLogs.length ? appLogs.map(l => (
                      <div key={l.id} style={{ padding: 8, borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <div style={{ fontWeight: 700 }}>{l.action.replace(/_/g, ' ')} <span style={{ fontWeight: 400, fontSize: 12, color: '#94a3b8' }}>• {l.username}</span></div>
                        <div style={{ fontSize: 12, color: '#94a3b8' }}>{new Date(l.createdAt).toLocaleString()}</div>
                        <pre style={{ marginTop: 6, fontSize: 12, whiteSpace: 'pre-wrap' }}>{JSON.stringify(l.details, null, 2)}</pre>
                      </div>
                    )) : <p>No logs</p>}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" className="btn cancel-btn" onClick={() => { clearLogs(); setAppLogs([]); toast.success('Logs cleared'); }}>Clear Logs</button>
                    <button type="button" className="btn" onClick={() => { setShowLogsModal(false); }}>Close</button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

const DEFAULT_COINS = [
  { name: 'Bitcoin', symbol: 'BTC', logo: 'https://cryptologos.cc/logos/bitcoin-btc-logo.png', address: '' },
  { name: 'Ethereum', symbol: 'ETH', logo: 'https://cryptologos.cc/logos/ethereum-eth-logo.png', address: '' },
  { name: 'Tether', symbol: 'USDT', logo: 'https://cryptologos.cc/logos/tether-usdt-logo.png', addresses: { bep20: '', trc20: '' } }
];

export default AdminDashboard;
