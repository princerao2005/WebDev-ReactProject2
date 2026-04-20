import React, { useMemo } from 'react';
import { useApplications } from '../hooks/useApplications';
import {
    PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer,
    LineChart, Line, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts';
import { format, subDays, parseISO, isAfter } from 'date-fns';
import { MdWork, MdSchedule, MdCheckCircle, MdCancel } from 'react-icons/md';
import './Dashboard.css';

const COLORS = ['#3b82f6', '#eab308', '#22c55e', '#ef4444'];

const Dashboard = () => {
    const { applications } = useApplications();

    // Metrics
    const total = applications.length;
    const interviewing = applications.filter(a => a.status === 'Interview Scheduled').length;
    const offers = applications.filter(a => a.status === 'Offer Received').length;
    const rejections = applications.filter(a => a.status === 'Rejected').length;

    // Pie Chart Data
    const statusData = [
        { name: 'Applied', value: applications.filter(a => a.status === 'Applied').length },
        { name: 'Interviewing', value: interviewing },
        { name: 'Offers', value: offers },
        { name: 'Rejected', value: rejections },
    ].filter(item => item.value > 0);

    // Line Chart Data (Last 14 days trend)
    const trendData = useMemo(() => {
        const data = [];
        for (let i = 13; i >= 0; i--) {
            const date = subDays(new Date(), i);
            const formattedDate = format(date, 'MMM dd');

            const count = applications.filter(app => {
                if (!app.appliedDate) return false;
                const appDate = parseISO(app.appliedDate);
                return format(appDate, 'MMM dd') === formattedDate;
            }).length;

            data.push({ date: formattedDate, applications: count });
        }
        return data;
    }, [applications]);


    const StatCard = ({ title, value, icon, colorClass }) => (
        <div className={`stat-card glass-card ${colorClass}`}>
            <div className="stat-icon">{icon}</div>
            <div className="stat-info">
                <h3>{value}</h3>
                <p>{title}</p>
            </div>
        </div>
    );

    return (
        <div className="dashboard-page">
            <div className="page-header">
                <h1>Overview</h1>
                <p>Track your job search progress</p>
            </div>

            <div className="stats-grid">
                <StatCard title="Total Applications" value={total} icon={<MdWork />} colorClass="stat-total" />
                <StatCard title="Interviewing" value={interviewing} icon={<MdSchedule />} colorClass="stat-interview" />
                <StatCard title="Offers" value={offers} icon={<MdCheckCircle />} colorClass="stat-offer" />
                <StatCard title="Rejections" value={rejections} icon={<MdCancel />} colorClass="stat-rejected" />
            </div>

            <div className="charts-grid">
                <div className="chart-card glass-card">
                    <h2>Application Pipeline</h2>
                    <div className="chart-container">
                        {total > 0 ? (
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={statusData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {statusData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="empty-state">No applications yet</div>
                        )}
                    </div>
                </div>

                <div className="chart-card glass-card">
                    <h2>Application Trend (Last 14 Days)</h2>
                    <div className="chart-container">
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={trendData}>
                                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                                <XAxis dataKey="date" stroke="var(--text-muted)" fontSize={12} />
                                <YAxis allowDecimals={false} stroke="var(--text-muted)" fontSize={12} />
                                <RechartsTooltip contentStyle={{ backgroundColor: 'var(--bg-card-solid)', borderColor: 'var(--border-color)' }} />
                                <Line type="monotone" dataKey="applications" stroke="var(--accent-primary)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
