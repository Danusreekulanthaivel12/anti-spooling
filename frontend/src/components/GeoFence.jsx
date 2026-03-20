import React, { useState } from 'react';
import { checkGeoFence } from '../services/api';

const GeoFence = () => {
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

    const handleCheck = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const data = await checkGeoFence({
                user_id: parseInt(formData.user_id),
                latitude: parseFloat(formData.latitude),
                longitude: parseFloat(formData.longitude)
            });
            setResult(data);
        } catch (error) {
            console.error("Geo-fence check error", error);
            setResult({ error: "Failed to verify boundary" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="glass-card">
            <h2 className="card-title">🌐 Geo-Fence Checker</h2>
            <form onSubmit={handleCheck}>
                <div className="form-group" style={{ display: 'flex', flexDirection: 'row', gap: '1rem' }}>
                    <div style={{ flex: 1 }}>
                        <label>Lat</label>
                        <input type="text" name="latitude" value={formData.latitude} onChange={handleChange} style={{ width: '100%' }} required />
                    </div>
                    <div style={{ flex: 1 }}>
                        <label>Lon</label>
                        <input type="text" name="longitude" value={formData.longitude} onChange={handleChange} style={{ width: '100%' }} required />
                    </div>
                </div>
                <button type="submit" className="btn" disabled={loading} style={{ background: 'var(--success)' }}>
                    {loading ? 'Checking...' : 'Check Boundary'}
                </button>
            </form>

            {result && (
                <div className="result-box">
                    {result.error ? (
                        <span className="status-danger">{result.error}</span>
                    ) : (
                        <div>
                            Result: <span className={`status-badge ${result.status.includes('Inside') ? 'status-safe' : 'status-danger'}`}>
                                {result.status}
                            </span>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                                Distance from center: {result.distance_km} km
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default GeoFence;
