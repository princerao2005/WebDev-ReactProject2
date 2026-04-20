import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useNavigate, useParams } from 'react-router-dom';
import { useApplications } from '../hooks/useApplications';
import { v4 as uuidv4 } from 'uuid';
import { MdArrowBack } from 'react-icons/md';
import './AddApplication.css';

const schema = yup.object().shape({
    companyName: yup.string().required('Company name is required'),
    role: yup.string().required('Role is required'),
    location: yup.string(),
    salary: yup.string(),
    platform: yup.string(),
    status: yup.string().required('Status is required'),
    appliedDate: yup.date().required('Applied date is required'),
    interviewDate: yup.date().nullable().transform((curr, orig) => orig === '' ? null : curr),
    notes: yup.string()
});

const AddApplication = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { applications, addApplication, updateApplication } = useApplications();
    const isEditing = !!id;

    const { register, handleSubmit, formState: { errors }, reset } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            companyName: '',
            role: '',
            location: '',
            salary: '',
            platform: '',
            status: 'Applied',
            appliedDate: new Date().toISOString().split('T')[0],
            interviewDate: '',
            notes: ''
        }
    });

    useEffect(() => {
        if (isEditing) {
            const app = applications.find(a => a.id === id);
            if (app) {
                reset({
                    ...app,
                    appliedDate: app.appliedDate ? app.appliedDate.split('T')[0] : '',
                    interviewDate: app.interviewDate ? app.interviewDate.split('T')[0] : ''
                });
            } else {
                navigate('/applications');
            }
        }
    }, [id, applications, reset, navigate, isEditing]);

    const onSubmit = (data) => {
        // Format dates back to ISO strings before saving
        const formattedData = {
            ...data,
            appliedDate: data.appliedDate ? new Date(data.appliedDate).toISOString() : null,
            interviewDate: data.interviewDate ? new Date(data.interviewDate).toISOString() : null,
        };

        if (isEditing) {
            updateApplication(id, formattedData);
        } else {
            addApplication({
                id: uuidv4(),
                bookmarked: false,
                ...formattedData
            });
        }

        // Optional: Add a toast notification here
        navigate('/applications');
    };

    return (
        <div className="add-app-page">
            <div className="page-header flex gap-md align-center">
                <button className="icon-btn back-btn" onClick={() => navigate('/applications')}>
                    <MdArrowBack />
                </button>
                <div>
                    <h1>{isEditing ? 'Edit Application' : 'Add New Application'}</h1>
                    <p>{isEditing ? 'Update the details of your job application' : 'Track a new opportunity in your pipeline'}</p>
                </div>
            </div>

            <div className="form-container glass-card">
                <form onSubmit={handleSubmit(onSubmit)} className="app-form">

                    <div className="form-grid">
                        <div className="form-group">
                            <label>Company Name *</label>
                            <input
                                type="text"
                                {...register('companyName')}
                                className={errors.companyName ? 'input-error' : ''}
                                placeholder="e.g. Google"
                            />
                            {errors.companyName && <span className="error-text">{errors.companyName.message}</span>}
                        </div>

                        <div className="form-group">
                            <label>Role *</label>
                            <input
                                type="text"
                                {...register('role')}
                                className={errors.role ? 'input-error' : ''}
                                placeholder="e.g. Senior Frontend Engineer"
                            />
                            {errors.role && <span className="error-text">{errors.role.message}</span>}
                        </div>

                        <div className="form-group">
                            <label>Status *</label>
                            <select {...register('status')}>
                                <option value="Applied">Applied</option>
                                <option value="Interview Scheduled">Interview Scheduled</option>
                                <option value="Offer Received">Offer Received</option>
                                <option value="Rejected">Rejected</option>
                            </select>
                            {errors.status && <span className="error-text">{errors.status.message}</span>}
                        </div>

                        <div className="form-group">
                            <label>Applied Date *</label>
                            <input
                                type="date"
                                {...register('appliedDate')}
                                className={errors.appliedDate ? 'input-error' : ''}
                            />
                            {errors.appliedDate && <span className="error-text">{errors.appliedDate.message}</span>}
                        </div>

                        <div className="form-group">
                            <label>Location</label>
                            <input type="text" {...register('location')} placeholder="e.g. Remote, San Francisco" />
                        </div>

                        <div className="form-group">
                            <label>Salary Expectation</label>
                            <input type="text" {...register('salary')} placeholder="e.g. $140k - $160k" />
                        </div>

                        <div className="form-group">
                            <label>Platform/Source</label>
                            <input type="text" {...register('platform')} placeholder="e.g. LinkedIn, Referral" />
                        </div>

                        <div className="form-group">
                            <label>Interview Date</label>
                            <input type="date" {...register('interviewDate')} />
                        </div>
                    </div>

                    <div className="form-group full-width mt-4">
                        <label>Notes</label>
                        <textarea
                            {...register('notes')}
                            rows="4"
                            placeholder="Add any relevant notes, links, or contacts here..."
                        ></textarea>
                    </div>

                    <div className="form-actions mt-6">
                        <button type="button" className="btn-secondary" onClick={() => navigate('/applications')}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary">
                            {isEditing ? 'Save Changes' : 'Add Application'}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default AddApplication;
