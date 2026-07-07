import React from 'react';
import { Briefcase } from 'lucide-react';

const Footer = () => (
  <footer className="footer">
    <div className="footer-inner">
      <div className="footer-brand">
        <Briefcase size={20} />
        <span>InternHub</span>
      </div>
      <p>Smart Internship Portal with AI-powered ATS resume scoring.</p>
      <p className="footer-note">Built with the MERN stack (MongoDB · Express · React · Node.js) — College Project.</p>
    </div>
  </footer>
);

export default Footer;
