class AnomalyDetector {
    // A simplified DBSCAN for grouping matching coordinates.
    // EPS in degrees (approx 0.001 is 111m)
    static detectFraudRings(locations, eps = 0.001, minSamples = 2) {
        if (!locations || locations.length < minSamples) return [];

        const clusters = [];
        const visited = new Set();
        const noise = new Set();

        const getRegion = (point) => {
            return locations.filter(p => 
                Math.abs(p.lat - point.lat) <= eps && 
                Math.abs(p.lon - point.lon) <= eps
            );
        };

        let clusterIdCounter = 0;

        for (let i = 0; i < locations.length; i++) {
            const p = locations[i];
            if (visited.has(p.id)) continue;
            visited.add(p.id);

            const neighbors = getRegion(p);
            if (neighbors.length < minSamples) {
                noise.add(p.id);
            } else {
                clusterIdCounter++;
                const currentClusterUsers = new Set();
                currentClusterUsers.add(p.userId);

                // Expand cluster
                for (let j = 0; j < neighbors.length; j++) {
                    const n = neighbors[j];
                    if (!visited.has(n.id)) {
                        visited.add(n.id);
                        const nNeighbors = getRegion(n);
                        if (nNeighbors.length >= minSamples) {
                            neighbors.push(...nNeighbors);
                        }
                    }
                    if (!noise.has(n.id)) {
                        currentClusterUsers.add(n.userId);
                    }
                }
                
                // Only consider it a fraud ring if more than 1 distinct user is at identical spot
                if (currentClusterUsers.size > 1) {
                    clusters.push({
                        cluster_id: clusterIdCounter,
                        users_involved: Array.from(currentClusterUsers)
                    });
                }
            }
        }
        return clusters;
    }
}

module.exports = AnomalyDetector;
