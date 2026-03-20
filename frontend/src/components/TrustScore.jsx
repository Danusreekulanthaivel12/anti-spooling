import React, { useState } from 'react';
import { getTrustScore } from '../services/api';

const TrustScore = () => {
    const [userId, setUserId] = useState('1');
    const [scoreData, setScoreData] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleCheck = async () => {
        if (!userId) return;
        setLoading(true);
        try {
            const data = await getTrustScore(userId);
            setScoreData(data);
        } catch (error) {
            console.error("Error fetching trust score", error);
            setScoreData({ error: 'Not Found' });
        } finally {
            setLoading(false);
        }
    };

    const getScoreColor = (score) => {
        if (score >= 80) return 'var(--success)';
        if (score >= 50) return 'var(--warning)';
        return 'var(--danger)';
    };

    return (
        <div className="glass-card">
            <h2 className="card-title">🛡️ Trust Score Viewer</h2>
            <div className="form-group" style={{ flexDirection: 'row', gap: '0.5rem' }}>
                <input 
                    type="number" 
                    value={userId} 
                    onChange={(e) => setUserId(e.target.value)} 
                    placeholder="User ID"
                    style={{ flex: 1 }}
                />
                <button type="button" className="btn" onClick={handleCheck} disabled={loading} style={{ width: 'auto' }}>
                    {loading ? '...' : 'Check'}
                </button>
            </div>

            {scoreData && !scoreData.error && (
                <div className="score-display">
                    <div className="score-value" style={{ color: getScoreColor(scoreData.trust_score) }}>
                        {Math.round(scoreData.trust_score)}
                    </div>
                    <div className="status-badge" style={{ marginTop: '0.5rem', background: 'rgba(255,255,255,0.1)', color: 'white' }}>
                        Tier {scoreData.tier} Profile
                    </div>
                </div>
            )}
            {scoreData && scoreData.error && (
                 <div className="result-box status-danger" style={{ textAlign: 'center' }}>User Not Found</div>
            )}
        </div>
    );
};

export default TrustScore;
