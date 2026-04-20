import React, { createContext, useContext, useEffect, useState } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';
import { fetchJobs } from '../services/api';

const ApplicationContext = createContext();

export const ApplicationProvider = ({ children }) => {
    const [applications, setApplications] = useLocalStorage('job_applications', []);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const loadJobs = async () => {
            if (applications.length === 0) {
                setIsLoading(true);
                try {
                    const products = await fetchJobs();

                    const statuses = ['Applied', 'Interview Scheduled', 'Rejected', 'Offer Received'];

                    const formattedJobs = products.map((product) => {
                        const status = statuses[Math.floor(Math.random() * statuses.length)];
                        const appliedDate = new Date(Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000).toISOString();
                        const interviewDate = status === 'Interview Scheduled'
                            ? new Date(Date.now() + Math.floor(Math.random() * 14) * 24 * 60 * 60 * 1000).toISOString()
                            : null;

                        return {
                            id: String(product.id),
                            companyName: product.brand || product.title,
                            role: product.title,
                            location: 'Remote',
                            salary: `$${Math.round(product.price * 1000).toLocaleString()}`,
                            platform: 'LinkedIn',
                            status: status,
                            appliedDate: appliedDate,
                            interviewDate: interviewDate,
                            notes: product.description,
                            bookmarked: false
                        };
                    });

                    setApplications(formattedJobs);
                } catch (error) {
                    console.error("Error formatting API jobs:", error);
                } finally {
                    setIsLoading(false);
                }
            }
        };

        loadJobs();
    }, [applications.length, setApplications]);

    const addApplication = (application) => {
        setApplications((prev) => [application, ...prev]);
    };

    const updateApplication = (id, updatedData) => {
        setApplications((prev) =>
            prev.map((app) => (app.id === id ? { ...app, ...updatedData } : app))
        );
    };

    const deleteApplication = (id) => {
        setApplications((prev) => prev.filter((app) => app.id !== id));
    };

    const toggleBookmark = (id) => {
        setApplications((prev) =>
            prev.map((app) =>
                app.id === id ? { ...app, bookmarked: !app.bookmarked } : app
            )
        );
    };

    return (
        <ApplicationContext.Provider
            value={{
                applications,
                addApplication,
                updateApplication,
                deleteApplication,
                toggleBookmark,
            }}
        >
            {children}
        </ApplicationContext.Provider>
    );
};

export const useApplicationContext = () => {
    const context = useContext(ApplicationContext);
    if (!context) {
        throw new Error('useApplicationContext must be used within an ApplicationProvider');
    }
    return context;
};
