import React from 'react';
import { useNavigate } from 'react-router-dom';

const About = () => {
  const navigate = useNavigate();
  return (
    <div className="page-container">
      <div className="page-content">
        <section className="about-hero">
          <h1>About CoinViper</h1>
          <p className="subtitle">Your Trusted Partner in Cryptocurrency Trading</p>
          <div style={{ marginTop: 18 }}>
            <button className="btn about-back-btn" onClick={() => navigate('/')}>Back to Home</button>
          </div>
        </section>

        <section className="about-section">
          <div className="about-columns">
            <div>
              <h2>Our Mission</h2>
              <p>At CoinViper, we're dedicated to making cryptocurrency trading accessible, secure, and efficient for everyone. Our platform combines cutting-edge technology with user-friendly interfaces to provide the best trading experience possible.</p>

              <h2 style={{ marginTop: 18 }}>Our Story</h2>
              <p>Founded in 2025, CoinViper emerged from a vision to transform how people interact with digital assets. What started as a small team of crypto enthusiasts has grown into a comprehensive trading platform trusted by thousands of users worldwide.</p>
            </div>
            <div>
              <h2>What We Do</h2>
              <ul className="about-list">
                <li><strong>Reliable Market Data:</strong> Real-time prices, charts, and insights.</li>
                <li><strong>Secure Custody:</strong> Industry-standard security controls and audits.</li>
                <li><strong>Simple Trading:</strong> Intuitive spot trading with low fees.</li>
                <li><strong>User-first Support:</strong> Clear docs and responsive support.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="about-section">
          <div className="values-grid">
            <div className="value-card">
              <i className="fas fa-shield-alt"></i>
              <h3>Security First</h3>
              <p>Your security is our top priority. We implement bank-grade security measures and regular audits to protect your assets.</p>
            </div>
            <div className="value-card">
              <i className="fas fa-bolt"></i>
              <h3>Lightning Fast</h3>
              <p>Experience lightning-fast transactions and real-time market updates for optimal trading.</p>
            </div>
            <div className="value-card">
              <i className="fas fa-users"></i>
              <h3>Community Driven</h3>
              <p>We believe in the power of community and actively involve our users in shaping our platform's future.</p>
            </div>
          </div>
        </section>

        <section className="about-section team-section">
          <h2>Our Team</h2>
          <div className="team-grid">
            <div className="team-member">
              <div className="member-photo"></div>
              <h3>John Smith</h3>
              <p className="member-role">Chief Executive Officer</p>
            </div>
            <div className="team-member">
              <div className="member-photo"></div>
              <h3>Sarah Johnson</h3>
              <p className="member-role">Chief Technology Officer</p>
            </div>
            <div className="team-member">
              <div className="member-photo"></div>
              <h3>Michael Chen</h3>
              <p className="member-role">Head of Security</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;