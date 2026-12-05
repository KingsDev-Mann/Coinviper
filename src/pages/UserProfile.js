import React, { useState, useEffect } from 'react';
import viper from '../assets/venom.png';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import LiveChart from '../components/LiveChart';
import toast from 'react-hot-toast';

// ---------------------- Constants ----------------------
const AVAILABLE_COINS = [
  { name: 'Bitcoin', symbol: 'BTC', price: 0, change: 0, address: 'YOUR_BTC_ADDRESS' },
  { name: 'Ethereum', symbol: 'ETH', price: 0, change: 0, address: 'YOUR_ETH_ADDRESS' },
  { name: 'Solana', symbol: 'SOL', price: 0, change: 0, address: 'YOUR_SOL_ADDRESS' },
  { name: 'Litecoin', symbol: 'LTC', price: 0, change: 0, address: 'YOUR_LTC_ADDRESS' },
  { name: 'Dogecoin', symbol: 'DOGE', price: 0, change: 0, address: 'YOUR_DOGE_ADDRESS' },
  { name: 'Cardano', symbol: 'ADA', price: 0, change: 0, address: 'YOUR_ADA_ADDRESS' },
  { name: 'XRP', symbol: 'XRP', price: 0, change: 0, address: 'YOUR_XRP_ADDRESS' },
  { name: 'Polkadot', symbol: 'DOT', price: 0, change: 0, address: 'YOUR_DOT_ADDRESS' },
  { name: 'Tether', symbol: 'USDT', price: 0, change: 0, addresses: { bep20: 'YOUR_USDT_BEP20', trc20: 'YOUR_USDT_TRC20' } }
];

// ---------------------- Reusable Modal ----------------------
const Modal = ({ show, onClose, title, extraClass, children }) => {
  if (!show) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={`modal-content ${extraClass || ''}`} onClick={(e) => e.stopPropagation()}>
        {title && <h2 style={{ marginBottom: 12 }}>{title}</h2>}
        {children}
        <button type="button" className="modal-close-btn" onClick={onClose}>X</button>
      </div>
    </div>
  );
};

// ---------------------- UserProfile ----------------------
const UserProfile = () => {
  const { user, updateProfile, logout, addTransaction, refreshUserFromStorage } = useAuth();
  const [editing, setEditing] = useState(false);
  const [username, setUsername] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [coins, setCoins] = useState([]);
  const [selectedCoin, setSelectedCoin] = useState('BTC');
  const [marketCoin, setMarketCoin] = useState('BTC');
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [showMarketModal, setShowMarketModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [withdrawCoin, setWithdrawCoin] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [depositCoin, setDepositCoin] = useState('BTC');
  const [depositAmount, setDepositAmount] = useState('');
  const [copiedText, setCopiedText] = useState('');
  const [logosLoading, setLogosLoading] = useState(false);
  const [transactions, setTransactions] = useState([]);

  // ---------------------- Clipboard Copy ----------------------
  const showCopiedAlert = (text) => {
    setCopiedText(text);
    setTimeout(() => setCopiedText(''), 2000);
  };

  const copyToClipboard = (text) => {
    if (!text) return toast.error('Nothing to copy');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text)
          .then(() => showCopiedAlert(text))
          .catch(() => fallbackCopy(text));
      } else fallbackCopy(text);
    } catch {
      fallbackCopy(text);
    }
  };

  const fallbackCopy = (text) => {
    const el = document.createElement('textarea');
    el.value = text;
    document.body.appendChild(el);
    el.select();
    try { document.execCommand('copy'); showCopiedAlert(text); } 
    catch { toast.error('Failed to copy address'); }
    document.body.removeChild(el);
  };

  // ---------------------- Load Coins ----------------------
  // function to refresh transactions list from localStorage (defensive — handles null user)
  const refreshTransactions = () => {
    // if no user/session, clear transactions and bail out
    if (!user?.username) {
      setTransactions([]);
      return;
    }
    try {
      const allTx = JSON.parse(localStorage.getItem('transactions') || '[]');
      const txArray = Array.isArray(allTx) ? allTx : [];
      const myTx = txArray
        .filter(t => t && t.username === user.username)
        .sort((a,b) => new Date(b.createdAt || b.date || b.created) - new Date(a.createdAt || a.date || a.created));
      setTransactions(myTx);
    } catch (err) {
      console.error('refreshTransactions error:', err);
      setTransactions([]);
    }
  };

  useEffect(() => {
    // only initialize if we have a logged-in user
    if (!user?.username) {
      setTransactions([]);
      return;
    }

    refreshTransactions();
    // listen to localStorage changes (other tabs or windows)
    const onStorage = (e) => {
      if (!e) return;
      if (e.key === 'transactions' || e.key === 'users' || e.key === 'transactions-updated') {
        refreshTransactions();
        try { refreshUserFromStorage(); } catch (err) { /* ignore */ }
      }
    };
    const onCustomUpdate = (e) => {
      // custom event dispatched by AuthContext for same-tab updates
      refreshTransactions();
      try { refreshUserFromStorage(); } catch (err) { /* ignore */ }
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('transactions-updated', onCustomUpdate);
    // optional polling to capture admin changes in same tab
    const interval = setInterval(() => { refreshTransactions(); try { refreshUserFromStorage(); } catch (err) { /* ignore */ } }, 15000);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('transactions-updated', onCustomUpdate);
      clearInterval(interval);
    };
  }, [user?.username]);

  // set the document title for this page
  useEffect(() => {
    const prev = document.title;
    document.title = `Profile • ${user?.username || 'User'} | CoinViper`;
    return () => { document.title = prev; };
  }, [user?.username]);

  // Load coins and fetch logos/prices
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('coins') || 'null');
    const initial = (stored && stored.length) ? stored : AVAILABLE_COINS;
    setCoins(initial);

    (async () => {
      try {
        setLogosLoading(true);
        const COINGECKO_IDS = {
          BTC: 'bitcoin', ETH: 'ethereum', LTC: 'litecoin', DOGE: 'dogecoin',
          ADA: 'cardano', XRP: 'ripple', DOT: 'polkadot', USDT: 'tether', SOL: 'solana'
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
          if (id && infoMap[id]) return { ...c, logo: infoMap[id].image || c.logo, price: infoMap[id].current_price ?? c.price, change: infoMap[id].price_change_percentage_24h ?? c.change };
          return c;
        });
        setCoins(merged);
        setLogosLoading(false);
      } catch { setLogosLoading(false); }
    })();
  }, []);

  // ---------------------- Navigation Redirects ----------------------
  if (!user) return <Navigate to="/" />;
  if (user.isAdmin) return <Navigate to="/admin" />;

  // ---------------------- Profile Update ----------------------
  const handleSave = () => {
    const success = updateProfile({ username, email });
    if (success) { toast.success('Profile updated successfully!'); setEditing(false); }
    else toast.error('Failed to update profile');
  };

  // ---------------------- Transaction Handlers ----------------------
  const handleBuy = (coin) => {
    const userAmount = prompt(`Enter amount in USD to buy ${coin.symbol}`);
    if (!userAmount) return;
    const numAmount = Number(userAmount);
    if (isNaN(numAmount) || numAmount <= 0) { toast.error('Please enter a valid amount'); return; }
    const tx = addTransaction({ coin: coin.symbol, amount: numAmount, address: coin.address || '', plan: coin.name || undefined });
    if (tx) toast.success('Purchase request submitted — awaiting admin approval');
    else toast.error('Failed to create transaction');
    if (tx) setTransactions(prev => [tx, ...prev]);
  };

  const handleWithdrawSubmit = () => {
    if (!withdrawCoin) return toast.error('Please select a coin to withdraw');
    if (!withdrawAmount) return toast.error('Please enter an amount to withdraw');
    if (isNaN(withdrawAmount) || Number(withdrawAmount) <= 0) return toast.error('Please enter a valid withdrawal amount');
    // check user balance
    if ((user.balance || 0) < Number(withdrawAmount)) return toast.error('Insufficient balance for this withdrawal');
    const id = toast.loading('Submitting withdrawal...');
    const tx = addTransaction({ coin: withdrawCoin, amount: Number(withdrawAmount), type: 'withdraw' });
    toast.dismiss(id);
    if (tx) { toast.success('Withdrawal request submitted — awaiting admin approval'); setWithdrawCoin(''); setWithdrawAmount(''); setShowWithdrawModal(false); }
    else toast.error('Failed to submit withdrawal');
    if (tx) setTransactions(prev => [tx, ...prev]);
  };

  const handleDepositSubmit = () => {
    if (!depositCoin) return toast.error('Please select a coin to deposit');
    if (!depositAmount) return toast.error('Please enter an amount to deposit');
    if (isNaN(depositAmount) || Number(depositAmount) <= 0) return toast.error('Please enter a valid deposit amount');
    // check default deposit limit from settings
    try {
      const settings = JSON.parse(localStorage.getItem('appSettings') || 'null') || {};
      const limit = settings.defaultDepositLimit || 10000;
      if (Number(depositAmount) > Number(limit)) return toast.error(`Deposit exceeds limit of $${limit}`);
    } catch (e) { /* ignore */ }
    const id = toast.loading('Submitting deposit...');
    const tx = addTransaction({ coin: depositCoin, amount: Number(depositAmount), type: 'deposit' });
    toast.dismiss(id);
    if (tx) { toast.success('Deposit request submitted — awaiting admin approval'); setDepositCoin(''); setDepositAmount(''); setShowDepositModal(false); }
    else toast.error('Failed to submit deposit');
    if (tx) setTransactions(prev => [tx, ...prev]);
  };

  // ---------------------- Quick Actions ----------------------
  const handleDeposit = () => { setDepositCoin(coins[0]?.symbol || 'BTC'); setShowDepositModal(true); };
  const handleWithdraw = () => { setWithdrawCoin(coins[0]?.symbol || coins[0]?.symbol || 'BTC'); setShowWithdrawModal(true); };
  const handleMarket = () => { setMarketCoin(selectedCoin || coins[0]?.symbol || 'BTC'); setShowMarketModal(true); };
  const handleHistory = () => setShowHistoryModal(true);

  // ---------------------- JSX ----------------------
  return (
    <div className="user-dashboard-page">
      {copiedText && (
        <div className="copied-alert" role="status" aria-live="polite">
          <span className="copied-icon" aria-hidden="true">✔</span>
          <span className="copied-text">Copied: {copiedText}</span>
        </div>
      )}
      <div className="user-dashboard-container">
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h1>Welcome, {user.username}!</h1>
            <h2 className="page-title">Profile</h2>
          </div>
          <div className="user-stats">
            <div className="stat-box"><span className="stat-label">Balance</span><span className="stat-value">${user.balance || '0.00'}</span></div>
            <div className="stat-box"><span className="stat-label">Active Trades</span><span className="stat-value">0</span></div>
          </div>
        </div>

        {/* Grid */}
        <div className="dashboard-grid">
          {/* Left Column */}
          <div className="dashboard-main">
            <div className="market-button-wrapper"><button type="button" className="btn-market-open" onClick={handleMarket}>Open Market</button></div>
            <div className="trading-section">
              <h2>Available Coins</h2>
              <div className="coins-grid">
                {coins.map(coin => {
                  // determine if there's an ongoing transaction for this coin for the current user
                  // find the most recent tx for this coin for display (if any)
                  const txForCoin = transactions && transactions.filter(t => t && t.coin === coin.symbol).sort((a,b) => new Date(b.createdAt || b.date || b.created) - new Date(a.createdAt || a.date || a.created))[0];
                  let coinStatusLabel = '';
                  let coinStatusClass = '';
                  if (txForCoin) {
                    const s = String(txForCoin.status || 'pending').toLowerCase();
                    if (s.includes('pending')) { coinStatusLabel = 'Pending'; coinStatusClass = 'status-pending'; }
                    else if (s.includes('approved') || s.includes('completed')) { coinStatusLabel = 'Approved'; coinStatusClass = 'status-completed'; }
                    else if (s.includes('failed')) { coinStatusLabel = 'Failed'; coinStatusClass = 'status-failed'; }
                    else { coinStatusLabel = s.charAt(0).toUpperCase() + s.slice(1); coinStatusClass = 'status-pending'; }

                    // Hide 'Approved' or explicit 'Unapproved' labels in the Available Coins section
                    // (we still show other statuses like Pending/Failed here)
                    const lower = (coinStatusLabel || '').toString().toLowerCase();
                    if (lower === 'approved' || lower === 'unapproved' || lower === 'un approved') {
                      coinStatusLabel = '';
                      coinStatusClass = '';
                    }
                  }

                  return (
                    <div key={coin.symbol} className="coin-card">
                      <div className="coin-card-header">
                      {coin.logo ? <img src={coin.logo} alt={coin.name} className="coin-logo" /> : <div className="coin-logo-placeholder"><div className="spinner"/></div>}
                      <div className="coin-info">
                        <h3>{coin.name}</h3>
                        <span className="coin-symbol">{coin.symbol}</span>
                      </div>
                      <div className="coin-price-info">
                        <div className="current-price">${coin.price}</div>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'flex-end' }}>
                          <div className={`price-change ${coin.change >= 0 ? 'positive' : 'negative'}`}>{coin.change > 0 ? '↑' : '↓'} {Math.abs(coin.change)}%</div>
                          {coinStatusLabel && <div className={`coin-status-pill ${coinStatusClass}`}>{coinStatusLabel}</div>}
                        </div>
                      </div>
                    </div>
                    <div className="coin-card-body">
                      <div className="address-display">
                        <span>Deposit Address:</span>
                        <div className="address-row">
                          {coin.symbol === 'USDT' && coin.addresses ? (
                            <div className="usdt-addresses">
                              <div className="usdt-row"><strong>BEP20:</strong><code title={coin.addresses.bep20}>{coin.addresses.bep20}</code><button type="button" className="copy-btn" onClick={() => copyToClipboard(coin.addresses.bep20)}>Copy</button></div>
                              <div className="usdt-row"><strong>TRC20:</strong><code title={coin.addresses.trc20}>{coin.addresses.trc20}</code><button type="button" className="copy-btn" onClick={() => copyToClipboard(coin.addresses.trc20)}>Copy</button></div>
                            </div>
                          ) : (
                            <>
                              <code title={coin.address}>{coin.address}</code><button type="button" className="copy-btn" onClick={() => copyToClipboard(coin.address)}>Copy</button>
                            </>
                          )}
                        </div>
                      </div>
                      <button type="button" className="trade-btn buy" onClick={() => handleBuy(coin)}>Buy {coin.symbol}</button>
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="dashboard-sidebar">
            {/* Profile Card */}
            <div className="profile-card">
              <div className="profile-header">
                <h2>Profile Information</h2>
                {!editing && <button type="button" className="edit-toggle" onClick={() => setEditing(true)}>Edit</button>}
              </div>
              {editing ? (
                <div className="profile-edit-form">
                  <div className="form-group"><label>Username</label><input type="text" value={username} onChange={(e) => setUsername(e.target.value)} /></div>
                  <div className="form-group"><label>Email</label><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
                  <div className="button-group">
                    <button type="button" className="btn save-btn" onClick={handleSave}>Save Changes</button>
                    <button type="button" className="btn cancel-btn" onClick={() => { setEditing(false); setUsername(user.username); setEmail(user.email); }}>Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="profile-details">
                  <div className="detail-item"><span className="detail-label">Username</span><span className="detail-value">{user.username}</span></div>
                  <div className="detail-item"><span className="detail-label">Email</span><span className="detail-value">{user.email}</span></div>
                  <div className="detail-item"><span className="detail-label">Member Since</span><span className="detail-value">{new Date(user.created || Date.now()).toLocaleDateString()}</span></div>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="quick-actions">
              <h3>Quick Actions</h3>
              <button type="button" className="action-btn deposit" onClick={handleDeposit}>Deposit Funds</button>
              <button type="button" className="action-btn withdraw" onClick={handleWithdraw}>Withdraw</button>
              <button type="button" className="action-btn history" onClick={handleHistory}>Transactions</button>
              <button type="button" className="action-btn logout" onClick={logout}>Logout</button>
            </div>
            
            {/* Recent Transactions moved into Transaction History modal */}
          </div>
        </div>
      </div>

      {/* ---------------------- Deposit Modal ---------------------- */}
      <Modal show={showDepositModal} onClose={() => setShowDepositModal(false)} title="Deposit Funds">
        <div className="form-group">
          <label>Coin</label>
          <select value={depositCoin} onChange={(e) => setDepositCoin(e.target.value)}>
            {coins.map(c => <option key={c.symbol} value={c.symbol}>{c.symbol} • {c.name}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Amount (USD)</label>
          <input type="number" value={depositAmount} onChange={(e) => setDepositAmount(e.target.value)} />
        </div>
        <button type="button" className="trade-btn buy" onClick={handleDepositSubmit} disabled={!depositCoin || !depositAmount || isNaN(depositAmount) || Number(depositAmount) <= 0}>Submit Deposit</button>
      </Modal>

      {/* ---------------------- Withdraw Modal ---------------------- */}
      <Modal show={showWithdrawModal} onClose={() => setShowWithdrawModal(false)} title="Withdraw Funds">
        <div className="form-group">
          <label>Coin</label>
          <select value={withdrawCoin} onChange={(e) => setWithdrawCoin(e.target.value)}>
            {coins.map(c => <option key={c.symbol} value={c.symbol}>{c.symbol} • {c.name}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Amount (USD)</label>
          <input type="number" value={withdrawAmount} onChange={(e) => setWithdrawAmount(e.target.value)} />
        </div>
        <button type="button" className="trade-btn buy" onClick={handleWithdrawSubmit} disabled={!withdrawCoin || !withdrawAmount || isNaN(withdrawAmount) || Number(withdrawAmount) <= 0}>Submit Withdrawal</button>
      </Modal>

      {/* ---------------------- Market Modal ---------------------- */}
      <Modal show={showMarketModal} onClose={() => setShowMarketModal(false)} title="Market Chart" extraClass="modal-xl">
        <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <LiveChart symbol={marketCoin} initialPrice={coins.find(c => c.symbol === marketCoin)?.price} />
          </div>
          <aside style={{ width: '320px', background: '#fff', borderRadius: 12, padding: 12, boxShadow: '0 6px 18px rgba(0,0,0,0.08)', overflowY: 'auto', maxHeight: 420, flex: '1 1 300px' }}>
            <h3 style={{ margin: '0 0 12px 0' }}>Coins</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {coins.map(coin => {
                const active = coin.symbol === marketCoin;
                return (
                  <button key={coin.symbol} onClick={() => setMarketCoin(coin.symbol)} style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: '10px', borderRadius: 10,
                    border: active ? '2px solid #0ea5a4' : '1px solid #e6eef0',
                    background: active ? 'linear-gradient(90deg, rgba(14,165,164,0.06), rgba(6,182,212,0.02))' : '#ffffff',
                    cursor: 'pointer', textAlign: 'left'
                  }}>
                    <div style={{ width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {coin.logo ? <img src={coin.logo} alt={coin.name} style={{ width: 28, height: 28 }} /> : <div style={{ width: 28, height: 28, borderRadius: 6, background: '#f1f5f9' }} />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600 }}>{coin.symbol} • {coin.name}</div>
                      <div style={{ fontSize: 12, color: coin.change >= 0 ? '#16a34a' : '#dc2626' }}>{coin.change >= 0 ? '↑' : '↓'} {Math.abs(coin.change)}%</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </Modal>

      {/* ---------------------- Transaction History Modal ---------------------- */}
      <Modal show={showHistoryModal} onClose={() => setShowHistoryModal(false)} title="Transactions" extraClass="modal-xl">
        {/* Recent Transactions (show last 5) */}
        <div className="recent-transactions-modal">
              <h3>Recent Transactions</h3>
          {transactions && transactions.length ? (
            <div className="recent-list">
              {transactions.slice(0,5).map((tx) => {
                const dt = new Date(tx.createdAt || tx.date || Date.now());
                const dateStr = dt.toLocaleDateString();
                const rawStatus = tx.status ? tx.status.toString().toLowerCase() : 'pending';
                const statusClass = rawStatus.includes('pending') ? 'status-pending' : rawStatus.includes('approved') || rawStatus.includes('completed') ? 'status-completed' : rawStatus.includes('failed') ? 'status-failed' : 'status-pending';
                const statusLabel = rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1);
                const actionLabel = tx.type ? (tx.type === 'withdraw' ? 'Withdrawal' : tx.type === 'deposit' ? 'Deposit' : tx.type === 'buy' ? 'Buy' : tx.type) : 'Action';
                return (
                  <div key={tx.id || tx.createdAt} className="recent-item" style={{ borderBottom: '1px solid #e6eef0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div className="recent-left">{tx.coin} • ${tx.amount} <span className="tx-action" style={{ fontWeight: 500, fontSize: 12, color: '#6b7280' }}>• {actionLabel}</span></div>
                      <div className={`status-pill ${statusClass}`} style={{ textTransform: 'capitalize' }}>{statusLabel}</div>
                    </div>
                    <div className="tx-date">{dateStr}</div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ color: '#64748b' }}>No recent transactions</div>
          )}
        </div>

        {/* Two-column transactions layout */}
        <div className="transactions-modal-flex">
          <aside className="recent-section">
            <h3>Recent Transactions</h3>
            {transactions && transactions.length ? (
              <div className="recent-list">
                {transactions.slice(0,5).map((tx) => {
                  const dt = new Date(tx.createdAt || tx.date || Date.now());
                  const dateStr = dt.toLocaleDateString();
                  const rawStatus = tx.status ? tx.status.toString().toLowerCase() : 'pending';
                  const statusClass = rawStatus.includes('pending') ? 'status-pending' : rawStatus.includes('approved') || rawStatus.includes('completed') ? 'status-completed' : rawStatus.includes('failed') ? 'status-failed' : 'status-pending';
                  const statusLabel = rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1);
                  const actionLabel = tx.type ? (tx.type === 'withdraw' ? 'Withdrawal' : tx.type === 'deposit' ? 'Deposit' : tx.type === 'buy' ? 'Buy' : tx.type) : 'Action';
                  return (
                    <div key={tx.id || tx.createdAt} className="recent-item" style={{ borderBottom: '1px solid #e6eef0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div className="recent-left">{tx.coin} • ${tx.amount} <span className="tx-action" style={{ fontWeight: 500, fontSize: 12, color: '#6b7280' }}>• {actionLabel}</span></div>
                        <div className={`status-pill ${statusClass}`} style={{ textTransform: 'capitalize' }}>{statusLabel}</div>
                      </div>
                      <div className="tx-date">{dateStr}</div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ color: '#64748b' }}>No recent transactions</div>
            )}
          </aside>

          <section className="history-section">
            <h3>Transaction History (Last 30 days)</h3>
            {transactions && transactions.length ? (
              <div className="transactions-list" style={{ maxHeight: 420, overflowY: 'auto' }}>
            {transactions
              .filter(tx => {
                const txDate = new Date(tx.createdAt || tx.date || Date.now());
                const now = new Date();
                const diffDays = (now - txDate) / (1000 * 60 * 60 * 24);
                return diffDays <= 30; // show last 30 days in modal
              })
              .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date))
                .map((tx, idx) => {
                const txDate = new Date(tx.createdAt || tx.date || Date.now());
                const options = { day: 'numeric', month: 'long', year: 'numeric' };
                const dateStr = txDate.toLocaleDateString(undefined, options);
                const action = tx.type === 'withdraw' ? 'Withdrew' : tx.type === 'deposit' ? 'Deposited' : 'Bought';
                const statusLower = tx.status ? tx.status.toString().toLowerCase() : 'pending';
                const statusClass = statusLower.includes('pending') ? 'status-pending' : statusLower.includes('approved') || statusLower.includes('completed') ? 'status-completed' : statusLower.includes('failed') ? 'status-failed' : 'status-pending';
                const rawLabel = tx.status ? tx.status : 'pending';
                const statusLabel = rawLabel.toString().charAt(0).toUpperCase() + rawLabel.toString().slice(1);
                return (
                  <div key={tx.id || idx} className="transaction-item">
                    <div><strong>{action} {tx.coin}</strong></div>
                    <div className="tx-meta">Amount: ${tx.amount} • {dateStr}</div>
                    <div className="tx-status"><span className={`status-pill ${statusClass}`}>Status: {statusLabel}</span></div>
                    {tx.status === 'rejected' && tx.rejectedReason && <div style={{ fontSize: 12, color: '#6b7280' }}>Reason: {tx.rejectedReason}</div>}
                  </div>
                );
              })}
          </div>
        ) : (
          <p>No transactions in the last 30 days.</p>
        )}
          </section>
        </div>
      </Modal>
        {/* Footer */}
        <footer className="footer">
          <div className="footer-content">
            <div className="footer-brand">
              <img src={viper} alt="CoinViper" className="footer-logo" />
              <p>
                CoinViper is your trusted cryptocurrency trading platform, providing secure and efficient trading solutions for crypto enthusiasts worldwide.
              </p>
              <div className="footer-social">
                <a href="#" className="social-link"><i className="fab fa-twitter"></i></a>
                <a href="#" className="social-link"><i className="fab fa-telegram"></i></a>
                <a href="#" className="social-link"><i className="fab fa-discord"></i></a>
                <a href="#" className="social-link"><i className="fab fa-github"></i></a>
              </div>
            </div>

            <div className="footer-section">
              <h4>Quick Links</h4>
              <ul className="footer-links">
                <li><a href="/">Home</a></li>
                <li><a href="#market">Live Market</a></li>
                <li><a href="/about">About Us</a></li>
                <li><a href="/blog">Blog</a></li>
              </ul>
            </div>

            <div className="footer-section">
              <h4>Resources</h4>
              <ul className="footer-links">
                <li><a href="/help">Help Center</a></li>
                <li><a href="/api">API Documentation</a></li>
                <li><a href="/terms">Terms of Service</a></li>
                <li><a href="/privacy">Privacy Policy</a></li>
              </ul>
            </div>

            <div className="footer-section">
              <h4>Contact Us</h4>
              <div className="footer-contact">
                <div className="contact-item"><i className="fas fa-envelope"></i> support@coinviper.com</div>
                <div className="contact-item"><i className="fas fa-phone"></i> +1 (555) 123-4567</div>
                <div className="contact-item"><i className="fas fa-map-marker-alt"></i> 123 Trading Street<br />Crypto City, CC 12345</div>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <p>© {new Date().getFullYear()} CoinViper. All rights reserved.</p>
          </div>
        </footer>
    </div>
  );
};

export default UserProfile;
