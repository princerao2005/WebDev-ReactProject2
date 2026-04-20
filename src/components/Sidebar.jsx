import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  MdDashboard, 
  MdWorkOutline, 
  MdAddCircleOutline, 
  MdBarChart 
} from 'react-icons/md';
import './Sidebar.css';

const Sidebar = () => {
  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: <MdDashboard /> },
    { name: 'Applications', path: '/applications', icon: <MdWorkOutline /> },
    { name: 'Analytics', path: '/analytics', icon: <MdBarChart /> },
    { name: 'Add Job', path: '/applications/new', icon: <MdAddCircleOutline /> },
  ];

  return (
    <aside className="sidebar glass">
      <div className="sidebar-logo">
        <div className="logo-icon">▲</div>
        <h2>JobTrackr</h2>
      </div>
      <nav className="sidebar-nav">
        {navLinks.map((link) => (
          <NavLink 
            to={link.path} 
            key={link.name}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">{link.icon}</span>
            <span className="nav-text">{link.name}</span>
          </NavLink>
        ))}
      </nav>
      
      <div className="sidebar-footer">
        <div className="user-profile">
          <div className="avatar">P</div>
          <div className="user-info">
            <p className="user-name">Prince Yadav</p>
            <p className="user-role">Frontend Engineer</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
