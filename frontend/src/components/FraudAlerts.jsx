import React, { useState, useEffect } from 'react';
import { getFraudAlerts } from '../services/api';

const FraudAlerts = () => {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchAlerts = async () => {
        try {
            const data = await getFraudAlerts();
            setAlerts(data);
        } catch (error) {
            console.error("Error fetching alerts", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAlerts();
        // Auto-refresh alerts every 10 seconds
        const intervalId = setInterval(fetchAlerts, 10000);
        return () => clearInterval(intervalId);
    }, []);

    return (
        <div className="glass-card" style={{ background: 'rgba(239, 68, 68, 0.05)', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h2 className="card-title" style={{ color: 'var(--danger)', marginBottom: 0 }}>🚨 System Fraud Alerts</h2>
                <span className="status-badge" style={{ background: 'rgba(255,255,255,0.1)' }}>Auto-updating</span>
            </div>
            
            {loading && alerts.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>Loading alerts...</p>
            ) : alerts.length === 0 ? (
                <div className="result-box" style={{ textAlign: 'center', color: 'var(--success)' }}>
                    ✅ No anomalies detected recently. System is secure.
                </div>
            ) : (
                <div className="alerts-list">
                    {alerts.map((alert, idx) => (
                        <div key={idx} className="alert-item">
                            <div>
                                User Flagged: <span className="user">User #{alert.userId}</span>
                                <span style={{ float: 'right', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    {new Date(alert.createdAt).toLocaleTimeString()}
                                </span>
                            </div>
                            <span className="desc">
                                <strong>{alert.anomaly_type.toUpperCase()}:</strong> {alert.description}
                            </span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default FraudAlerts;
