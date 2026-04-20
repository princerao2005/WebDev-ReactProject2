import React, { useMemo } from 'react';
import { useApplications } from '../hooks/useApplications';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
    AreaChart, Area
} from 'recharts';
import { format, parseISO, startOfMonth, subMonths } from 'date-fns';
import './Analytics.css';

const Analytics = () => {
    const { applications } = useApplications();

    // Monthly Applications Data
    const monthlyData = useMemo(() => {
        const dataMap = {};

        // Initialize last 6 months
        for (let i = 5; i >= 0; i--) {
            const date = subMonths(new Date(), i);
            const monthStr = format(startOfMonth(date), 'MMM yyyy');
            dataMap[monthStr] = { month: monthStr, count: 0 };
        }

        applications.forEach(app => {
            if (app.appliedDate) {
                const monthStr = format(startOfMonth(parseISO(app.appliedDate)), 'MMM yyyy');
                if (dataMap[monthStr]) {
                    dataMap[monthStr].count++;
                }
            }
        });

        return Object.values(dataMap);
    }, [applications]);

    // Platform/Source Distribution
    const platformData = useMemo(() => {
        const dataMap = {};
        applications.forEach(app => {
            const platform = app.platform || 'Other';
            dataMap[platform] = (dataMap[platform] || 0) + 1;
        });

        return Object.keys(dataMap)
            .map(key => ({ name: key, value: dataMap[key] }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 5); // Top 5 platforms
    }, [applications]);


    // Salary Insights (simple distribution based on parsing minimum values)
    const salaryData = useMemo(() => {
        // A realistic implementation would parse the "$120k - $150k" string better.
        // For demo purposes we count occurrences of ranges or rough estimates.
        const ranges = {
            '< $80k': 0,
            '$80k - $120k': 0,
            '$120k - $160k': 0,
            '$160k+': 0
        };

        applications.forEach(app => {
            if (!app.salary) return;
            const s = app.salary.toLowerCase();
            let val = 0;

            const match = s.match(/(\d+)/); // Extract first number
            if (match) val = parseInt(match[1]);

            // Handle cases like '120000' vs '120k'
            if (val > 1000) val = val / 1000;

            if (val > 0) {
                if (val < 80) ranges['< $80k']++;
                else if (val < 120) ranges['$80k - $120k']++;
                else if (val < 160) ranges['$120k - $160k']++;
                else ranges['$160k+']++;
            }
        });

        return Object.keys(ranges).map(key => ({ range: key, count: ranges[key] }));
    }, [applications]);

    const successRate = applications.length ?
        Math.round((applications.filter(a => a.status === 'Offer Received').length / applications.length) * 100) : 0;

    const interviewRate = applications.length ?
        Math.round((applications.filter(a => ['Interview Scheduled', 'Offer Received'].includes(a.status)).length / applications.length) * 100) : 0;


    return (
        <div className="analytics-page">
            <div className="page-header">
                <h1>Analytics Insights</h1>
                <p>Deep dive into your application performance</p>
            </div>

            <div className="highlight-metrics">
                <div className="metric-box glass-card">
                    <div className="metric-label">Interview Rate</div>
                    <div className="metric-val text-blue">{interviewRate}%</div>
                    <div className="metric-desc">Apps leading to interviews</div>
                </div>
                <div className="metric-box glass-card">
                    <div className="metric-label">Offer Success Rate</div>
                    <div className="metric-val text-green">{successRate}%</div>
                    <div className="metric-desc">Overall chance of offer</div>
                </div>
                <div className="metric-box glass-card">
                    <div className="metric-label">Total Volume</div>
                    <div className="metric-val">{applications.length}</div>
                    <div className="metric-desc">Applications submitted</div>
                </div>
            </div>

            <div className="charts-grid-analytics">

                <div className="chart-wrapper glass-card span-2">
                    <h2>Application Velocity (Last 6 Months)</h2>
                    <div style={{ width: '100%', height: 350 }}>
                        <ResponsiveContainer>
                            <AreaChart data={monthlyData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="month" stroke="var(--text-muted)" />
                                <YAxis stroke="var(--text-muted)" allowDecimals={false} />
                                <CartesianGrid strokeDasharray="3 3" opacity={0.2} vertical={false} />
                                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card-solid)', borderColor: 'var(--border-color)' }} />
                                <Area type="monotone" dataKey="count" stroke="#2563eb" fillOpacity={1} fill="url(#colorCount)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="chart-wrapper glass-card">
                    <h2>Top Platforms Source</h2>
                    <div style={{ width: '100%', height: 250 }}>
                        <ResponsiveContainer>
                            <BarChart data={platformData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" opacity={0.2} horizontal={false} />
                                <XAxis type="number" stroke="var(--text-muted)" />
                                <YAxis dataKey="name" type="category" stroke="var(--text-muted)" width={80} />
                                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card-solid)', borderColor: 'var(--border-color)' }} />
                                <Bar dataKey="value" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="chart-wrapper glass-card">
                    <h2>Salary Range Spread</h2>
                    <div style={{ width: '100%', height: 250 }}>
                        <ResponsiveContainer>
                            <BarChart data={salaryData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" opacity={0.2} vertical={false} />
                                <XAxis dataKey="range" stroke="var(--text-muted)" />
                                <YAxis stroke="var(--text-muted)" allowDecimals={false} />
                                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-card-solid)', borderColor: 'var(--border-color)' }} />
                                <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Analytics;
