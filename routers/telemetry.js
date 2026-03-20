const express = require('express');
const { User, LocationLog, SensorLog, TrustScoreHistory, AnomalyReport } = require('../database');
const GeoValidationEngine = require('../core/engine');

const router = express.Router();

router.post('/location', async (req, res) => {
    try {
        const { user_id, latitude, longitude, ip_address, wifi_ssid, cell_tower_id, accuracy } = req.body;
        
        const user = await User.findByPk(user_id);
        if (!user) return res.status(404).json({ error: "User not found" });

        const lastLog = await LocationLog.findOne({ where: { userId: user_id }, order: [['createdAt', 'DESC']] });
        const currentMs = Date.now();
        
        const { isTeleport, speedKmh, distKm } = GeoValidationEngine.checkTeleportation(lastLog, latitude, longitude, currentMs);
        
        let ipMismatch = false;
        if (lastLog && lastLog.ip_address && ip_address && lastLog.ip_address !== ip_address) {
            ipMismatch = true;
        }

        let penalty = 0;
        let isSpoofed = isTeleport;
        let sensorMismatch = false;

        const lastSensor = await SensorLog.findOne({ where: { userId: user_id }, order: [['createdAt', 'DESC']] });
        if (lastSensor && !lastSensor.is_moving && speedKmh > 10.0) {
            sensorMismatch = true;
            isSpoofed = true;
        }

        penalty = GeoValidationEngine.calculateTrustPenalty(isTeleport, ipMismatch, speedKmh, sensorMismatch);

        if (penalty > 0) {
            const newScore = Math.max(0.0, user.trust_score - penalty);
            await TrustScoreHistory.create({ userId: user.id, change_amount: -penalty, reason: 'Speed/Sensor Violation', new_score: newScore });
            user.trust_score = newScore;
            user.tier = GeoValidationEngine.determineTier(newScore);
            await user.save();

            if (isTeleport || penalty > 15) {
                await AnomalyReport.create({ userId: user.id, anomaly_type: 'teleportation/spoof', severity: 0.8, description: `Speed ${speedKmh.toFixed(2)} km/h detected.` });
            }
        } else {
            const pingCount = await LocationLog.count({ where: { userId: user.id } });
            const reward = GeoValidationEngine.calculateTrustReward(pingCount);
            if (reward > 0) {
                const newScore = Math.min(100.0, user.trust_score + reward);
                await TrustScoreHistory.create({ userId: user.id, change_amount: reward, reason: 'Consistent valid pings', new_score: newScore });
                user.trust_score = newScore;
                user.tier = GeoValidationEngine.determineTier(newScore);
                await user.save();
            }
        }

        const confidenceScore = Math.max(0.0, 1.0 - (penalty / 100.0));

        const newLog = await LocationLog.create({
            userId: user.id, latitude, longitude, ip_address, wifi_ssid, cell_tower_id, accuracy,
            confidence_score: confidenceScore, is_spoofed: isSpoofed
        });

        res.status(201).json(newLog);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/sensor', async (req, res) => {
    try {
        const { user_id, accel_x, accel_y, accel_z, gyro_x, gyro_y, gyro_z, is_moving } = req.body;
        
        const variance = Math.abs(accel_x) + Math.abs(accel_y) + Math.abs(accel_z);
        const actualMoving = is_moving || variance > 0.5;

        const log = await SensorLog.create({
            userId: user_id, accel_x, accel_y, accel_z, gyro_x, gyro_y, gyro_z, is_moving: actualMoving
        });
        res.status(201).json(log);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/trust-score/:userId', async (req, res) => {
    try {
        const user = await User.findByPk(req.params.userId);
        if (!user) return res.status(404).json({ error: "User not found" });
        res.json({ trust_score: user.trust_score, tier: user.tier });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/validate-location/:userId', async (req, res) => {
    try {
        const lastLog = await LocationLog.findOne({ 
            where: { userId: req.params.userId }, 
            order: [['createdAt', 'DESC']] 
        });
        if (!lastLog) return res.status(404).json({ error: "No location data found for user" });
        res.json({ 
            confidence_score: lastLog.confidence_score, 
            status: lastLog.is_spoofed ? "Fraud Detected" : "Normal",
            is_spoofed: lastLog.is_spoofed
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/geo-fence-check', async (req, res) => {
    try {
        const { user_id, latitude, longitude } = req.body;
        // Hardcoded geo-fence center for demonstration purposes
        const CENTER_LAT = 11.0;
        const CENTER_LON = 77.0;
        const RADIUS_KM = 50.0;
        
        const distKm = GeoValidationEngine.haversine(CENTER_LAT, CENTER_LON, latitude, longitude);
        const isInside = distKm <= RADIUS_KM;
        
        res.json({ status: isInside ? "Inside boundary" : "Outside boundary", distance_km: distKm.toFixed(2) });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
