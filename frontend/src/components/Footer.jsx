import React from 'react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <p>&copy; {new Date().getFullYear()} Aura Store. Built with React, Vite, Node, and MongoDB.</p>
        <p style={{ marginTop: '0.5rem', opacity: 0.6, fontSize: '0.75rem' }}>
          All product images generated dynamically using generative models.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
