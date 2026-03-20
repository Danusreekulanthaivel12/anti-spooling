import React, { useState } from 'react';
import { submitLocation } from '../services/api';

const SubmitLocation = () => {
    const [formData, setFormData] = useState({
        user_id: '1',
        latitude: '11.01',
        longitude: '77.01',
    });
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const data = await submitLocation({
                user_id: parseInt(formData.user_id),
                latitude: parseFloat(formData.latitude),
                longitude: parseFloat(formData.longitude),
                ip_address: "192.168.1.10"
            });
            setResult(data);
        } catch (error) {
            console.error("Error submitting location", error);
            setResult({ error: "Failed to submit location" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="glass-card">
            <h2 className="card-title">📍 Submit Location</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>User ID</label>
                    <input type="number" name="user_id" value={formData.user_id} onChange={handleChange} required />
                </div>
                <div className="form-group" style={{ display: 'flex', flexDirection: 'row', gap: '1rem' }}>
                    <div style={{ flex: 1 }}>
                        <label>Latitude</label>
                        <input type="text" name="latitude" value={formData.latitude} onChange={handleChange} style={{ width: '100%' }} required />
                    </div>
                    <div style={{ flex: 1 }}>
                        <label>Longitude</label>
                        <input type="text" name="longitude" value={formData.longitude} onChange={handleChange} style={{ width: '100%' }} required />
                    </div>
                </div>
                <button type="submit" className="btn" disabled={loading}>
                    {loading ? 'Submitting...' : 'Send Location Ping'}
                </button>
            </form>

            {result && (
                <div className="result-box">
                    {result.error ? (
                         <span className="status-danger">{result.error}</span>
                    ) : (
                         <div>
                            Status: <span className={`status-badge ${result.is_spoofed ? 'status-danger' : 'status-safe'}`}>
                                {result.is_spoofed ? 'Fraud Detected' : 'Normal'}
                            </span>
                         </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default SubmitLocation;
