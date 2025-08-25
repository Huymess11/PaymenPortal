import React from 'react';
import './Header.css';
import logo from '../assets/logo-sample.png';

const Header = () => (
    <header className="header">
        <div className="header-content">
            <img src={logo} alt="Logo" className="logo" />
            <span className="title">Hello.Accademy</span>
        </div>
    </header>
);

export default Header; 