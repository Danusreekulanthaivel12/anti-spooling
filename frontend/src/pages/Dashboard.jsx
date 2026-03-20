import React from 'react';
import SubmitLocation from '../components/SubmitLocation';
import TrustScore from '../components/TrustScore';
import ValidationPanel from '../components/ValidationPanel';
import FraudAlerts from '../components/FraudAlerts';
import GeoFence from '../components/GeoFence';

const Dashboard = () => {
    return (
        <div className="dashboard-grid">
            <SubmitLocation />
            <ValidationPanel />
            <TrustScore />
            <GeoFence />
            <div style={{ gridColumn: '1 / -1' }}>
                <FraudAlerts />
            </div>
        </div>
    );
};

export default Dashboard;
