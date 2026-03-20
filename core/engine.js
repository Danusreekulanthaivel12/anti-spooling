class GeoValidationEngine {
    static haversine(lat1, lon1, lat2, lon2) {
        const toRad = x => x * Math.PI / 180;
        const R = 6371; // km
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
                  Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    static calculateSpeedKmh(distKm, timeDiffSeconds) {
        if (timeDiffSeconds <= 0) return 0.0;
        const hours = timeDiffSeconds / 3600.0;
        return distKm / hours;
    }

    static checkTeleportation(prevLog, currentLat, currentLon, timestampEpochMs) {
        if (!prevLog) return { isTeleport: false, speedKmh: 0.0, distKm: 0.0 };

        const distKm = this.haversine(prevLog.latitude, prevLog.longitude, currentLat, currentLon);
        const prevEpochTime = new Date(prevLog.createdAt).getTime();
        const timeDiff = (timestampEpochMs - prevEpochTime) / 1000.0;

        const speedKmh = this.calculateSpeedKmh(distKm, timeDiff);
        const isTeleport = speedKmh > 150.0; // Over 150km/h is deemed physically impossible for standard app agents

        return { isTeleport, speedKmh, distKm };
    }

    static determineTier(trustScore) {
        if (trustScore >= 80) return 1;
        if (trustScore >= 60) return 2;
        if (trustScore >= 30) return 3; // OTP
        return 4; // Blocked
    }

    static calculateTrustPenalty(isTeleport, ipMismatch, speedKmh, sensorMismatch) {
        let penalty = 0.0;
        if (isTeleport) penalty += 20.0;
        if (ipMismatch) penalty += 5.0;
        if (speedKmh > 400.0) penalty += 30.0; // Airplane speeds
        if (sensorMismatch) penalty += 15.0; // Device moved significantly via GPS but accelerometer shows 0 movement
        return penalty;
    }

    static calculateTrustReward(pingCount) {
        if (pingCount > 0 && pingCount % 10 === 0) return 1.0;
        return 0.0;
    }
}

module.exports = GeoValidationEngine;
