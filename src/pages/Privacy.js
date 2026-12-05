import React from 'react';

const Privacy = () => {
  return (
    <div className="page-container">
      <div className="page-content">
        <section className="privacy-hero">
          <h1>Privacy Policy</h1>
          <p className="subtitle">Last updated: October 29, 2025</p>
        </section>

        <section className="privacy-section">
          <h2>1. Information We Collect</h2>
          <div className="content-box">
            <h3>Personal Information</h3>
            <ul>
              <li>Name and email address</li>
              <li>Date of birth</li>
              <li>Government-issued ID for verification</li>
              <li>Cryptocurrency wallet addresses</li>
            </ul>
            
            <h3>Usage Information</h3>
            <ul>
              <li>Login history and device information</li>
              <li>Trading activity and history</li>
              <li>IP addresses and browser information</li>
            </ul>
          </div>
        </section>

        <section className="privacy-section">
          <h2>2. How We Use Your Information</h2>
          <div className="content-box">
            <ul>
              <li>To provide and maintain our services</li>
              <li>To process your transactions</li>
              <li>To comply with legal obligations</li>
              <li>To detect and prevent fraud</li>
              <li>To improve our services and user experience</li>
            </ul>
          </div>
        </section>

        <section className="privacy-section">
          <h2>3. Information Sharing</h2>
          <div className="content-box">
            <p>We do not sell your personal information. We may share your information with:</p>
            <ul>
              <li>Service providers and business partners</li>
              <li>Law enforcement when required by law</li>
              <li>Other parties with your consent</li>
            </ul>
          </div>
        </section>

        <section className="privacy-section">
          <h2>4. Security Measures</h2>
          <div className="content-box">
            <p>We implement strong security measures including:</p>
            <ul>
              <li>End-to-end encryption</li>
              <li>Regular security audits</li>
              <li>Two-factor authentication</li>
              <li>Secure data storage</li>
            </ul>
          </div>
        </section>

        <section className="privacy-section">
          <h2>5. Your Rights</h2>
          <div className="content-box">
            <p>You have the right to:</p>
            <ul>
              <li>Access your personal information</li>
              <li>Correct inaccurate data</li>
              <li>Request deletion of your data</li>
              <li>Opt-out of marketing communications</li>
            </ul>
          </div>
        </section>

        <section className="privacy-section">
          <h2>6. Contact Us</h2>
          <div className="content-box">
            <p>If you have questions about our Privacy Policy, please contact us at:</p>
            <div className="contact-info">
              <p>Email: privacy@coinviper.com</p>
              <p>Address: 123 Trading Street, Crypto City, CC 12345</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Privacy;