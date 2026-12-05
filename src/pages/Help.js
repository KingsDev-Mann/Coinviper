import React from 'react';

const Help = () => {
  return (
    <div className="page-container">
      <div className="page-content">
        <section className="help-hero">
          <h1>Help Center</h1>
          <p className="subtitle">Get the support you need</p>
          
          <div className="search-box">
            <input type="text" placeholder="Search for help..." />
            <button><i className="fas fa-search"></i></button>
          </div>
        </section>

        <section className="help-categories">
          <div className="category-grid">
            <div className="help-category">
              <i className="fas fa-wallet"></i>
              <h3>Account & Wallet</h3>
              <ul>
                <li><a href="#account">Creating an Account</a></li>
                <li><a href="#wallet">Managing Your Wallet</a></li>
                <li><a href="#security">Security Settings</a></li>
              </ul>
            </div>

            <div className="help-category">
              <i className="fas fa-exchange-alt"></i>
              <h3>Trading</h3>
              <ul>
                <li><a href="#trading">How to Trade</a></li>
                <li><a href="#orders">Order Types</a></li>
                <li><a href="#fees">Trading Fees</a></li>
              </ul>
            </div>

            <div className="help-category">
              <i className="fas fa-shield-alt"></i>
              <h3>Security</h3>
              <ul>
                <li><a href="#2fa">Two-Factor Authentication</a></li>
                <li><a href="#password">Password Reset</a></li>
                <li><a href="#device">Device Management</a></li>
              </ul>
            </div>

            <div className="help-category">
              <i className="fas fa-coins"></i>
              <h3>Deposits & Withdrawals</h3>
              <ul>
                <li><a href="#deposit">Making a Deposit</a></li>
                <li><a href="#withdraw">Withdrawal Process</a></li>
                <li><a href="#limits">Account Limits</a></li>
              </ul>
            </div>
          </div>
        </section>

        <section className="faq-section">
          <h2>Frequently Asked Questions</h2>
          <div className="faq-list">
            <div className="faq-item">
              <h3>How do I create an account?</h3>
              <p>Click the "Sign Up" button, fill in your details, and verify your email address to get started.</p>
            </div>
            <div className="faq-item">
              <h3>What are the trading fees?</h3>
              <p>Our trading fees start at 0.1% and decrease based on your trading volume.</p>
            </div>
            <div className="faq-item">
              <h3>How long do withdrawals take?</h3>
              <p>Withdrawals are typically processed within 24 hours after approval.</p>
            </div>
          </div>
        </section>

        <section className="contact-support">
          <h2>Still Need Help?</h2>
          <div className="support-options">
            <button className="support-btn">
              <i className="fas fa-comments"></i>
              Live Chat
            </button>
            <button className="support-btn">
              <i className="fas fa-envelope"></i>
              Email Support
            </button>
            <button className="support-btn">
              <i className="fas fa-ticket-alt"></i>
              Submit Ticket
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Help;