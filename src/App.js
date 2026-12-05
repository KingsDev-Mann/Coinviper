import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import './App.css';
import './styles/auth.css';
import './styles/userDashboard.css';
import './styles/adminDashboard.css';
import './styles/pages.css';
import './styles/footer.css';
import './styles/theme.css';
import './styles/responsive.css';
import viper from './assets/venom.png';
import LiveChart from './components/LiveChart';
import AuthModal from './components/AuthModal';
import UserProfile from './pages/UserProfile';
import AdminDashboard from './pages/AdminDashboard';
import About from './pages/About';
import Blog from './pages/Blog';
import Help from './pages/Help';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ScrollSpy from './components/ScrollSpy';
import FaqModal from './components/FaqModal';
import EmailVerification from './pages/EmailVerification';


// Market coins shown on the landing page (logo, display price and 24h change)
const MARKET_COINS = [
  {
    name: 'Bitcoin',
    symbol: 'BTC',
    logo: 'https://cryptologos.cc/logos/bitcoin-btc-logo.png',
    price: '45,230.80',
    change: 2.4
  },
  {
    name: 'Gold',
    symbol: 'XAU',
    logo: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&auto=format&fit=crop&q=60',
    price: '1,940.25',
    change: 0.6
  },
  {
    name: 'Litecoin',
    symbol: 'LTC',
    logo: 'https://cryptologos.cc/logos/litecoin-ltc-logo.png',
    price: '180.45',
    change: 1.2
  },
  {
    name: 'Dogecoin',
    symbol: 'DOGE',
    logo: 'https://cryptologos.cc/logos/dogecoin-doge-logo.png',
    price: '0.14',
    change: -0.8
  },
  {
    name: 'Cardano',
    symbol: 'ADA',
    logo: 'https://cryptologos.cc/logos/cardano-ada-logo.png',
    price: '0.52',
    change: 4.1
  },
  {
    name: 'XRP',
    symbol: 'XRP',
    logo: 'https://cryptologos.cc/logos/xrp-xrp-logo.png',
    price: '0.62',
    change: 0.9
  },
  {
    name: 'Polkadot',
    symbol: 'DOT',
    logo: 'https://cryptologos.cc/logos/polkadot-new-dot-logo.png',
    price: '7.45',
    change: -2.1
  }
];

// map local symbols to CoinGecko ids
const COINGECKO_IDS = {
  BTC: 'bitcoin',
  ETH: 'ethereum',
  SOL: 'solana',
  ADA: 'cardano',
  DOGE: 'dogecoin',
  LTC: 'litecoin',
  XRP: 'ripple',
  DOT: 'polkadot',
  XAU: 'gold' // CoinGecko doesn't have 'gold' as crypto; this will be ignored by fetch
};

function AppContent() {
  const { user, logout } = useAuth();
  const [selectedCoin, setSelectedCoin] = useState('BTC');
  const [marketCoinsState, setMarketCoins] = useState(MARKET_COINS);
  const [authMode, setAuthMode] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const showAuthModal = (mode) => {
    setAuthMode(mode);
  };
  const [showFaq, setShowFaq] = useState(false);
  
  // Add ScrollSpy
  useEffect(() => {
    // fetch live prices and logos from CoinGecko and update marketCoinsState
    let mounted = true;
    const fetchPrices = async () => {
      try {
        const ids = Object.values(COINGECKO_IDS).filter(Boolean).join(',');
        // request prices, 24h change, and coin info
        const priceUrl = `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`;
        const infoUrl = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${ids}&order=market_cap_desc&per_page=100&page=1&sparkline=false`;
        
        const [priceRes, infoRes] = await Promise.all([
          fetch(priceUrl),
          fetch(infoUrl)
        ]);
        
        if (!priceRes.ok || !infoRes.ok) throw new Error('Failed to fetch data');
        const [priceData, infoData] = await Promise.all([
          priceRes.json(),
          infoRes.json()
        ]);

        if (!mounted) return;

        const infoMap = infoData.reduce((acc, coin) => {
          acc[coin.id] = coin;
          return acc;
        }, {});

        const updated = marketCoinsState.map(mc => {
          const id = COINGECKO_IDS[mc.symbol];
          if (id && priceData[id] && infoMap[id]) {
            const price = priceData[id].usd;
            const change = priceData[id].usd_24h_change;
            return {
              ...mc,
              price: typeof price === 'number' ? price.toLocaleString(undefined, { maximumFractionDigits: 6 }) : mc.price,
              change: Number(change && !isNaN(change) ? change.toFixed(2) : mc.change),
              logo: infoMap[id].image || mc.logo // Use CoinGecko logo if available, fallback to current
            };
          }
          return mc;
        });

        setMarketCoins(updated);
      } catch (e) {
        // silent fail; keep static prices
        // console.error(e);
      }
    };

    fetchPrices();
    const interval = setInterval(fetchPrices, 30000); // every 30s

    return () => { mounted = false; clearInterval(interval); };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const sections = document.querySelectorAll('section[id]');
      let scrollPosition = window.pageYOffset + (window.innerHeight / 3);

      sections.forEach((section) => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;

        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
          const currentSection = section.getAttribute('id');
          document.querySelectorAll('.nav-links a').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSection}`) {
              link.classList.add('active');
            }
          });
        }
      });
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="App">
      <nav className="nav">
        <a className="nav-brand" href="/">
          <img src={viper} className="nav-brand-img" alt="CoinViper" />
        </a>
        <ul className="nav-links">
          <li><a href="#market">Market</a></li>
          <li><a href="#portfolio">Portfolio</a></li>
          <li className="nav-spacer" aria-hidden="true" />
          {user ? (
            <>
              <li>
                <a 
                  className="btn profile" 
                  href={user.isAdmin ? "/admin" : "/profile"}
                >
                  {user.isAdmin ? 'Admin Dashboard' : 'Profile'}
                </a>
              </li>
              <li>
                <button className="btn logout" onClick={logout}>
                  Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <button className="btn login" onClick={() => setAuthMode('login')}>
                  Login
                </button>
              </li>
              <li>
                <button className="btn signup" onClick={() => setAuthMode('signup')}>
                  Sign Up
                </button>
              </li>
            </>
          )}
        </ul>
      </nav>

      <header className="hero">
        <div className="hero-inner">
          <h1>Invest smarter with CoinViper</h1>
          <p className="subtitle">Track markets, manage your portfolio, and grow your wealth with confidence.</p>
          <div className="hero-cta">
            <a className="btn primary" href="#investment-plans">Get Started</a>
            <a className="btn outline" href="#market">Explore Market</a>
          </div>
        </div>
      </header>

      <main>
        <section id="market" className="section market-section">
          <h2>Live Market Chart</h2>
          <div className="market-chart-layout">
            <div className="chart-side">
              <div className="chart-wrapper">
                <LiveChart symbol={selectedCoin} initialPrice={(() => {
                  const sc = marketCoinsState.find(c => c.symbol === selectedCoin) || MARKET_COINS[0];
                  return sc && sc.price ? Number(String(sc.price).replace(/,/g,'').replace(/\$/g,'')) : undefined;
                })()} />
              </div>
            </div>

            <aside className="mini-coin-list">
              <h4>Coins</h4>
              <div className="mini-list">
                {marketCoinsState.slice(0, 10).map(coin => (
                  <button
                    key={coin.symbol}
                    className={`mini-coin-item ${selectedCoin === coin.symbol ? 'active' : ''}`}
                    onClick={() => setSelectedCoin(coin.symbol)}
                    title={`${coin.name} (${coin.symbol})`}
                  >
                    <img src={coin.logo} alt={coin.symbol} />
                    <div className="mini-coin-info">
                      <span className="mini-name">{coin.symbol}</span>
                      <span className={`mini-change ${coin.change >= 0 ? 'positive' : 'negative'}`}>{coin.change > 0 ? '+' : ''}{coin.change}%</span>
                    </div>
                  </button>
                ))}
              </div>
            </aside>
          </div>
          <div className="market-stats">
            <div className="stat-card">
              <span className="stat-label">24h Volume</span>
              <span className="stat-value">$2.1B</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Market Cap</span>
              <span className="stat-value">$856.4B</span>
            </div>
          </div>
        </section>
        <section id="about-us" className="section about-section">
          <div className="page-content">
            <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ flex: '1 1 420px' }}>
                <h2>About Us</h2>
                <p>CoinViper is built to empower traders with reliable market data, secure deposits and withdrawals, and an intuitive platform for growing your portfolio. We're dedicated to transparency, security, and continued innovation in the crypto space.</p>
                <p><a href="/about" className="btn outline">Learn More</a></p>
              </div>
              <div style={{ flex: '1 1 320px' }}>
                <img src={viper} alt="CoinViper" style={{ maxWidth: 260, borderRadius: 12 }} />
              </div>
            </div>
          </div>
        </section>

        <section id="services" className="section services-section">
          <div className="page-content">
            <h2>Our Services</h2>
            <div className="services-grid">
              <div className="service-card">
                <h3>Spot Trading</h3>
                <p>Fast and secure spot trading with deep liquidity and low fees.</p>
              </div>
              <div className="service-card">
                <h3>Portfolio Management</h3>
                <p>Tools to track, analyse and rebalance your portfolio with ease.</p>
              </div>
              <div className="service-card">
                <h3>Security & Custody</h3>
                <p>Bank-grade security, cold storage and optional insurance for large balances.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="milestones" className="section milestones-section">
          <div className="page-content">
            <h2>Milestones</h2>
            <div className="milestones-grid">
              <div className="milestone-item">
                <div className="milestone-badge">2025</div>
                <h4>Platform Launched</h4>
                <p className="milestone-desc">We launched the CoinViper platform with core trading features and live market data.</p>
              </div>
              <div className="milestone-item">
                <div className="milestone-badge">10k+</div>
                <h4>Registered Users</h4>
                <p className="milestone-desc">A rapidly growing community of active traders and investors.</p>
              </div>
              <div className="milestone-item">
                <div className="milestone-badge">$1B+</div>
                <h4>Traded Volume</h4>
                <p className="milestone-desc">Over $1 billion in cumulative trading volume on the platform.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="testimonials" className="section testimonials-section">
          <div className="page-content">
            <h2>What Our Users Say</h2>
            <div className="testimonials-grid">
              <div className="testimonial-card">
                <p>"CoinViper made trading easy — great UI and fast executions."</p>
                <div className="testimonial-author">— Alex T.</div>
              </div>
              <div className="testimonial-card">
                <p>"Excellent customer support and very secure platform."</p>
                <div className="testimonial-author">— Maria L.</div>
              </div>
              <div className="testimonial-card">
                <p>"I love the analytics tools — helped me improve my strategy."</p>
                <div className="testimonial-author">— Jamal R.</div>
              </div>
            </div>
          </div>
        </section>















        

        <section id="portfolio" className="section portfolio-section">
          <div className="portfolio-content">
            <h2>Why Choose CoinViper?</h2>
            <div className="features-grid">
              <div className="feature-card">
                <h3>Smart Trading</h3>
                <p>Advanced algorithms and real-time market analysis to help you make informed trading decisions.</p>
              </div>
              <div className="feature-card">
                <h3>Secure Platform</h3>
                <p>Bank-grade security with 2FA, cold storage, and regular security audits to protect your assets.</p>
              </div>
              <div className="feature-card">
                <h3>24/7 Market Access</h3>
                <p>Trade anytime, anywhere with our reliable platform that never sleeps, just like the crypto market.</p>
              </div>
              <div className="feature-card">
                <h3>Portfolio Analytics</h3>
                <p>Comprehensive portfolio tracking with performance metrics, tax reporting, and insights.</p>
              </div>
            </div>
            <div className="cta-banner">
              <h3>Ready to start trading?</h3>
              <p>Join thousands of traders who trust CoinViper for their crypto journey</p>
              <button type="button" className="btn primary-orange" onClick={() => showAuthModal('signup')}>Create Free Account</button>
            </div>
          </div>
        </section>

        <section id="market-prices" className="section market-prices-section">
          <h2>Live Market Prices</h2>
          <div className="coin-grid">
            {marketCoinsState.map(coin => (
              <div key={coin.symbol} className="coin-card">
                <div className="coin-info">
                  <img src={coin.logo} alt={coin.name} className="coin-logo" />
                  <div>
                    <h3>{coin.name}</h3>
                    <span className="coin-symbol">{coin.symbol}</span>
                  </div>
                </div>
                <div className="coin-price">
                  <div className="price">${coin.price}</div>
                  <div className={`price-change ${coin.change >= 0 ? 'positive' : 'negative'}`}>
                    {coin.change > 0 ? '+' : ''}{coin.change}%
                  </div>
                </div>
                <button type="button" className="btn buy-btn" onClick={() => showAuthModal('signup')}>Buy {coin.symbol}</button>
              </div>
            ))}
          </div>
        </section>

        <section id="investment-plans" className="section plans-section">
          <h2>Investment Plans</h2>
          <div className="plans-grid">
            <div className="plan-card starter">
              <div className="plan-header">
                <h3>Starter</h3>
                <div className="plan-price">
                  <span className="amount">$100</span>
                  <span className="period">Minimum</span>
                </div>
              </div>
              <div className="plan-features">
                <ul>
                  <li>24/7 Trading Access</li>
                  <li>Basic Market Analysis</li>
                  <li>5% Weekly ROI</li>
                  <li>Email Support</li>
                </ul>
              </div>
              <button className="btn plan-btn" onClick={() => showAuthModal('signup')}>Start Trading</button>
            </div>

            <div className="plan-card premium">
              <div className="popular-tag">Most Popular</div>
              <div className="plan-header">
                <h3>Premium</h3>
                <div className="plan-price">
                  <span className="amount">$500</span>
                  <span className="period">Minimum</span>
                </div>
              </div>
              <div className="plan-features">
                <ul>
                  <li>Advanced Trading Tools</li>
                  <li>Priority Market Analysis</li>
                  <li>8% Weekly ROI</li>
                  <li>24/7 Priority Support</li>
                  <li>Personal Account Manager</li>
                </ul>
              </div>
              <button className="btn plan-btn" onClick={() => showAuthModal('signup')}>Start Trading</button>
            </div>

            <div className="plan-card pro">
              <div className="plan-header">
                <h3>Professional</h3>
                <div className="plan-price">
                  <span className="amount">$1000</span>
                  <span className="period">Minimum</span>
                </div>
              </div>
              <div className="plan-features">
                <ul>
                  <li>Full Trading Suite</li>
                  <li>Expert Market Analysis</li>
                  <li>12% Weekly ROI</li>
                  <li>VIP Support</li>
                  <li>Dedicated Account Manager</li>
                  <li>Custom Trading Strategy</li>
                </ul>
              </div>
              <button className="btn plan-btn" onClick={() => showAuthModal('signup')}>Start Trading</button>
            </div>
          </div>
        </section>
      </main>
      <br/>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <img src={viper} alt="CoinViper" className="footer-logo" />
            <p>
              CoinViper is your trusted cryptocurrency trading platform, providing secure and efficient trading solutions for crypto enthusiasts worldwide.
            </p>
            <div className="footer-social">
              <a href="https://twitter.com" className="social-link" target="_blank" rel="noreferrer">
                <i className="fab fa-twitter"></i>
              </a>
              <a href="https://telegram.org" className="social-link" target="_blank" rel="noreferrer">
                <i className="fab fa-telegram"></i>
              </a>
              <a href="https://discord.com" className="social-link" target="_blank" rel="noreferrer">
                <i className="fab fa-discord"></i>
              </a>
              <a href="https://github.com" className="social-link" target="_blank" rel="noreferrer">
                <i className="fab fa-github"></i>
              </a>
            </div>
          </div>

          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul className="footer-links">
              <li><a href="#market">Live Market</a></li>
              <li><a href="#portfolio">Portfolio</a></li>
              <li><a href="/about">About Us</a></li>
              <li><a href="/blog">Blog</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Resources</h4>
            <ul className="footer-links">
              <li><a href="/help">Help Center</a></li>
              <li><button className="footer-link-btn" onClick={() => setShowFaq(true)}>FAQ</button></li>
              <li><a href="/api">API Documentation</a></li>
              <li><a href="/security">Security</a></li>
              <li><a href="/terms">Terms of Service</a></li>
              <li><a href="/privacy">Privacy Policy</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Contact Us</h4>
            <div className="footer-contact">
              <div className="contact-item">
                <i className="fas fa-envelope"></i>
                support@coinviper.com
              </div>
              <div className="contact-item">
                <i className="fas fa-phone"></i>
                +1 (555) 123-4567
              </div>
              <div className="contact-item">
                <i className="fas fa-map-marker-alt"></i>
                123 Trading Street<br />
                Crypto City, CC 12345
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} CoinViper. All rights reserved.</p>
        </div>
      </footer>

      {/* Section Navigation Dots */}
      <div className="section-navigation">
        <div className="section-nav-dot active" data-tooltip="Home"></div>
        <div className="section-nav-dot" data-tooltip="Market"></div>
        <div className="section-nav-dot" data-tooltip="Portfolio"></div>
        <div className="section-nav-dot" data-tooltip="Plans"></div>
      </div>
      
      <AuthModal
        isOpen={!!authMode}
        onClose={() => setAuthMode(null)}
        mode={authMode}
      />
      
      <FaqModal isOpen={showFaq} onClose={() => setShowFaq(false)} />
      <Toaster position="top-right" />
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<AppContent />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/about" element={<About />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/help" element={<Help />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/verify-email" element={<EmailVerification />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
