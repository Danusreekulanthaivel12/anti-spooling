import React, { useState } from 'react';
import { getValidationStatus } from '../services/api';

const ValidationPanel = () => {
    const [userId, setUserId] = useState('1');
    const [statusData, setStatusData] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleValidate = async () => {
        setLoading(true);
        try {
            const data = await getValidationStatus(userId);
            setStatusData(data);
        } catch (error) {
            console.error("Validation error", error);
            setStatusData({ error: "Failed to validate" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="glass-card">
            <h2 className="card-title">⚡ Real-Time Validation</h2>
            <div className="form-group">
                <label>Target User ID for Analysis</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input 
                        type="number" 
                        value={userId} 
                        onChange={(e) => setUserId(e.target.value)} 
                        style={{ flex: 1 }}
                    />
                    <button type="button" className="btn" onClick={handleValidate} disabled={loading} style={{ width: 'auto', background: 'var(--warning)' }}>
                        Validate
                    </button>
                </div>
            </div>

            {statusData && (
                <div className="result-box">
                    {statusData.error ? (
                        <span className="status-danger">{statusData.error}</span>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            <div>
                                Confidence Score: <strong>{(statusData.confidence_score * 100).toFixed(1)}%</strong>
                            </div>
                            <div>
                                Engine Status: <span className={`status-badge ${statusData.is_spoofed ? 'status-danger' : 'status-safe'}`}>
                                    {statusData.status}
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ValidationPanel;
