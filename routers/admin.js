const express = require('express');
const { LocationLog, FraudCluster, AnomalyReport } = require('../database');
const AnomalyDetector = require('../ml/anomaly');

const router = express.Router();

router.get('/anomalies', async (req, res) => {
    try {
        const anomalies = await AnomalyReport.findAll({
            order: [['createdAt', 'DESC']],
            limit: 50
        });
        res.json(anomalies);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/run-fraud-detection', async (req, res) => {
    try {
        const logs = await LocationLog.findAll({
            order: [['createdAt', 'DESC']],
            limit: 1000
        });

        if (!logs || logs.length === 0) {
            return res.json({ status: "No logs to process" });
        }

        const locations = logs.map(l => ({
            id: l.id,
            userId: l.userId,
            lat: l.latitude,
            lon: l.longitude
        }));

        const rings = AnomalyDetector.detectFraudRings(locations);
        
        const savedClusters = [];
        for (const ring of rings) {
            const cluster = await FraudCluster.create({
                cluster_id: ring.cluster_id,
                users_involved: JSON.stringify(ring.users_involved),
                reason: "Coordinated spoofing detected via generic Density Clustering"
            });
            savedClusters.push(cluster);
        }

        res.json({ message: "Fraud detection complete", clusters_found: savedClusters });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
