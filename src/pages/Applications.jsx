import React, { useState, useMemo } from 'react';
import { useApplications } from '../hooks/useApplications';
import useDebounce from '../hooks/useDebounce';
import { useNavigate } from 'react-router-dom';
import {
    MdSearch, MdFilterList, MdViewModule, MdViewList,
    MdEdit, MdDelete, MdBookmarkBorder, MdBookmark
} from 'react-icons/md';
import { format, parseISO } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import './Applications.css';

const TABS = ['All', 'Applied', 'Interview Scheduled', 'Offer Received', 'Rejected'];

const Applications = () => {
    const { applications, deleteApplication, toggleBookmark } = useApplications();
    const navigate = useNavigate();

    const [viewMode, setViewMode] = useState('table'); // 'table' or 'card'
    const [activeTab, setActiveTab] = useState('All');

    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearch = useDebounce(searchTerm, 500);

    const [sortBy, setSortBy] = useState('appliedDate');

    const filteredData = useMemo(() => {
        let data = [...applications];

        if (activeTab !== 'All') {
            data = data.filter(app => app.status === activeTab);
        }

        if (debouncedSearch) {
            const lowerQuery = debouncedSearch.toLowerCase();
            data = data.filter(app =>
                app.companyName.toLowerCase().includes(lowerQuery) ||
                app.role.toLowerCase().includes(lowerQuery)
            );
        }

        data.sort((a, b) => {
            if (sortBy === 'appliedDate') {
                return new Date(b.appliedDate) - new Date(a.appliedDate);
            }
            if (sortBy === 'companyName') {
                return a.companyName.localeCompare(b.companyName);
            }
            return 0;
        });

        return data;
    }, [applications, activeTab, debouncedSearch, sortBy]);


    const getStatusBadgeClass = (status) => {
        switch (status) {
            case 'Applied': return 'badge-applied';
            case 'Interview Scheduled': return 'badge-interview';
            case 'Offer Received': return 'badge-offer';
            case 'Rejected': return 'badge-rejected';
            default: return '';
        }
    };

    const getCompanyLogo = (companyName) => {
        // Simple Clearbit logo URL generator
        const domain = companyName.toLowerCase().replace(/\s+/g, '') + '.com';
        return `https://logo.clearbit.com/${domain}`;
    };

    return (
        <div className="applications-page">
            <div className="page-header flex-between">
                <div>
                    <h1>Applications</h1>
                    <p>Manage your job search pipeline</p>
                </div>
                <button className="btn-primary" onClick={() => navigate('/applications/new')}>
                    + Add Job
                </button>
            </div>

            <div className="controls-bar glass-card">
                <div className="tabs">
                    {TABS.map(tab => (
                        <button
                            key={tab}
                            className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                <div className="filters-actions">
                    <div className="search-input">
                        <MdSearch className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search companies, roles..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="select-input">
                        <option value="appliedDate">Sort by Date</option>
                        <option value="companyName">Sort by Company</option>
                    </select>

                    <div className="view-toggle">
                        <button
                            className={`icon-btn ${viewMode === 'table' ? 'active' : ''}`}
                            onClick={() => setViewMode('table')}
                            title="Table View"
                        >
                            <MdViewList />
                        </button>
                        <button
                            className={`icon-btn ${viewMode === 'card' ? 'active' : ''}`}
                            onClick={() => setViewMode('card')}
                            title="Card View"
                        >
                            <MdViewModule />
                        </button>
                    </div>
                </div>
            </div>

            {filteredData.length === 0 ? (
                <div className="empty-state glass-card">
                    <h3>No applications found</h3>
                    <p>Try adjusting your search or filters.</p>
                </div>
            ) : viewMode === 'table' ? (
                <div className="table-container glass-card">
                    <table className="apps-table">
                        <thead>
                            <tr>
                                <th>Company</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Applied</th>
                                <th>Salary</th>
                                <th className="text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <AnimatePresence>
                                {filteredData.map(app => (
                                    <motion.tr
                                        key={app.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                    >
                                        <td>
                                            <div className="company-info">
                                                <img
                                                    src={getCompanyLogo(app.companyName)}
                                                    alt={app.companyName}
                                                    onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                                                    className="company-logo"
                                                />
                                                <div className="fallback-logo" style={{ display: 'none' }}>
                                                    {app.companyName.charAt(0)}
                                                </div>
                                                <span className="font-medium">{app.companyName}</span>
                                            </div>
                                        </td>
                                        <td>{app.role}</td>
                                        <td>
                                            <span className={`status-badge ${getStatusBadgeClass(app.status)}`}>
                                                {app.status}
                                            </span>
                                        </td>
                                        <td>{app.appliedDate ? format(parseISO(app.appliedDate), 'MMM dd, yyyy') : '-'}</td>
                                        <td>{app.salary || '-'}</td>
                                        <td className="actions-cell">
                                            <button className="action-btn" onClick={() => toggleBookmark(app.id)}>
                                                {app.bookmarked ? <MdBookmark className="text-primary" /> : <MdBookmarkBorder />}
                                            </button>
                                            <button className="action-btn" onClick={() => navigate(`/applications/${app.id}`)}>
                                                <MdEdit />
                                            </button>
                                            <button className="action-btn text-danger" onClick={() => deleteApplication(app.id)}>
                                                <MdDelete />
                                            </button>
                                        </td>
                                    </motion.tr>
                                ))}
                            </AnimatePresence>
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="cards-grid">
                    <AnimatePresence>
                        {filteredData.map(app => (
                            <motion.div
                                key={app.id}
                                className="app-card glass-card"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                            >
                                <div className="card-header flex-between align-center">
                                    <div className="company-info flex align-center gap-sm">
                                        <img
                                            src={getCompanyLogo(app.companyName)}
                                            alt=""
                                            onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                                            className="company-logo"
                                        />
                                        <div className="fallback-logo" style={{ display: 'none' }}>
                                            {app.companyName.charAt(0)}
                                        </div>
                                        <h3 className="font-bold">{app.companyName}</h3>
                                    </div>
                                    <button className="action-btn" onClick={() => toggleBookmark(app.id)}>
                                        {app.bookmarked ? <MdBookmark className="text-primary" /> : <MdBookmarkBorder />}
                                    </button>
                                </div>

                                <h4 className="role-title">{app.role}</h4>
                                <div className="card-details">
                                    <span className={`status-badge ${getStatusBadgeClass(app.status)}`}>
                                        {app.status}
                                    </span>
                                    <span className="detail-item">{app.location || '-'}</span>
                                </div>

                                <div className="card-footer flex-between">
                                    <span className="date-text">
                                        {app.appliedDate ? format(parseISO(app.appliedDate), 'MMM dd, yyyy') : '-'}
                                    </span>
                                    <div className="card-actions flex gap-sm">
                                        <button className="action-btn" onClick={() => navigate(`/applications/${app.id}`)}>
                                            <MdEdit />
                                        </button>
                                        <button className="action-btn text-danger" onClick={() => deleteApplication(app.id)}>
                                            <MdDelete />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
};

export default Applications;
