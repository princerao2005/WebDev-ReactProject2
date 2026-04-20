import React, { useState, useEffect } from 'react';
import { MdSearch as SearchIcon, MdNotificationsNone as BellIcon, MdDarkMode as DarkIcon, MdLightMode as LightIcon } from 'react-icons/md';
import './Navbar.css';

const Navbar = () => {
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
    };

    return (
        <header className="navbar glass">
            <div className="search-bar">
                <SearchIcon className="search-icon" />
                <input type="text" placeholder="Search functional areas, jobs, etc..." />
            </div>

            <div className="navbar-actions">
                <button className="icon-btn">
                    <BellIcon />
                </button>
                <button className="icon-btn theme-toggle" onClick={toggleTheme}>
                    {theme === 'light' ? <DarkIcon /> : <LightIcon />}
                </button>
            </div>
        </header>
    );
};

export default Navbar;
