import React from 'react';
import './FaqModal.css';

const FaqModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const faqs = [
    {
      question: "What is CoinViper?",
      answer: "CoinViper is a cryptocurrency trading platform that provides secure and efficient trading solutions for crypto enthusiasts worldwide."
    },
    {
      question: "How do I get started?",
      answer: "To get started, simply create an account by clicking the 'Sign Up' button. Once registered, you can deposit funds and start trading."
    },
    {
      question: "What cryptocurrencies can I trade?",
      answer: "We support major cryptocurrencies including Bitcoin (BTC), Litecoin (LTC), Dogecoin (DOGE), Cardano (ADA), XRP, and more. Our list is continuously expanding."
    },
    {
      question: "How secure is CoinViper?",
      answer: "We implement bank-grade security measures including 2FA, cold storage for funds, and regular security audits to ensure your assets are protected."
    },
    {
      question: "What are the trading fees?",
      answer: "Trading fees vary by plan level. Basic accounts start at 0.1% per trade. Please see our investment plans for detailed fee structures."
    },
    {
      question: "How do I contact support?",
      answer: "You can reach our support team 24/7 via email at support@coinviper.com or through the Help Center."
    }
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="faq-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Frequently Asked Questions</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-content">
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <div key={index} className="faq-item">
                <h3>{faq.question}</h3>
                <p>{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="modal-footer">
          <div className="modal-footer-nav">
            <button className="btn home" onClick={() => window.location.href = '/'}>
              Back to Main Site
            </button>
            <button className="btn secondary" onClick={onClose}>
              Close FAQ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FaqModal;