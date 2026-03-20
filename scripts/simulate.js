

const BASE_URL = 'http://localhost:8000';

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function registerUser(username, email, password) {
    const res = await fetch(`${BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
    });
    return await res.json();
}

async function simulateNormalDriver(userId) {
    console.log(`Simulating normal driver (user ${userId})...`);
    let lat = 40.7128;
    let lon = -74.0060; // NYC
    
    for (let i = 0; i < 5; i++) {
        lat += 0.001;
        lon += 0.001;
        
        const res = await fetch(`${BASE_URL}/telemetry/location`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_id: userId,
                latitude: lat,
                longitude: lon,
                ip_address: "192.168.1.10"
            })
        });
        const data = await res.json();
        console.log(`Location ping ${i+1} | Spoofed: ${data.is_spoofed} | Confidence: ${data.confidence_score}`);
        
        await fetch(`${BASE_URL}/telemetry/sensor`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_id: userId,
                accel_x: (Math.random() * 1.5) + 0.5,
                accel_y: (Math.random() * 1.5) + 0.5,
                accel_z: 9.8,
                gyro_x: 0.1,
                gyro_y: 0.1,
                gyro_z: 0.1,
                is_moving: true
            })
        });
        await sleep(1000);
    }
    
    const trustRes = await fetch(`${BASE_URL}/telemetry/trust-score/${userId}`);
    console.log(`Normal driver trust profile:`, await trustRes.json());
}

async function simulateSpoofingDriver(userId) {
    console.log(`\nSimulating spoofing driver (user ${userId})...`);
    
    // Ping 1
    await fetch(`${BASE_URL}/telemetry/location`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            user_id: userId,
            latitude: 40.7128,
            longitude: -74.0060,
            ip_address: "10.0.0.5"
        })
    });
    
    await sleep(2000);
    
    console.log("Teleporting to Los Angeles instantly...");
    let res = await fetch(`${BASE_URL}/telemetry/location`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            user_id: userId,
            latitude: 34.0522,
            longitude: -118.2437,
            ip_address: "10.0.0.5"
        })
    });
    let data = await res.json();
    console.log(`Teleport Location Response | Spoofed: ${data.is_spoofed} | Confidence: ${data.confidence_score}`);

    console.log("Simulating sensor mismatch (GPS moves, physics doesn't)...");
    await fetch(`${BASE_URL}/telemetry/sensor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            user_id: userId,
            accel_x: 0.0,
            accel_y: 0.0,
            accel_z: 9.8,
            gyro_x: 0.0,
            gyro_y: 0.0,
            gyro_z: 0.0,
            is_moving: false
        })
    });
    
    res = await fetch(`${BASE_URL}/telemetry/location`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            user_id: userId,
            latitude: 34.0600,
            longitude: -118.2500,
            ip_address: "10.0.0.5"
        })
    });
    data = await res.json();
    console.log(`Sensor Mismatch Response | Spoofed: ${data.is_spoofed}`);
    
    const trustRes = await fetch(`${BASE_URL}/telemetry/trust-score/${userId}`);
    console.log(`Spoofer trust profile:`, await trustRes.json());
}

async function run() {
    try {
        const rand = Math.floor(Math.random() * 1000);
        const user1 = await registerUser(`alice_${rand}`, `alice${rand}@ex.com`, `pass123`);
        const user2 = await registerUser(`bob_${rand}`, `bob${rand}@ex.com`, `pass123`);

        if (user1.id) await simulateNormalDriver(user1.id);
        console.log("-------");
        if (user2.id) await simulateSpoofingDriver(user2.id);
        console.log("-------");

        console.log("Running Fraud Detection Clustering on admin endpoint...");
        const adminRes = await fetch(`${BASE_URL}/admin/run-fraud-detection`, { method: 'POST' });
        console.log(`Fraud clusters detected (raw details):`, await adminRes.json());

        console.log("\nRecent Anomalies Database Report:");
        const anomRes = await fetch(`${BASE_URL}/admin/anomalies`);
        const anoms = await anomRes.json();
        anoms.forEach(anom => {
             console.log(`- Type: ${anom.anomaly_type}, Severity: ${anom.severity}, Desc: ${anom.description}`);
        });

    } catch (e) {
        console.error("Could not connect. Ensure the Express server is running with 'node index.js'", e.message);
    }
}

run();
