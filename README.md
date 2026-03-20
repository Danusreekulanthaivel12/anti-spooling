# GeoShield Node.js API Backend

GeoShield is a smart Anti-Spoofing Intelligence System designed to detect and prevent GPS location fraud using multi-layered verification and custom generic ML clustering techniques.

This version of the project has been fully ported to a **Node.js Express** stack.

## Features
- **Validation Engine**: Cross-validates GPS logs with Haversine distance, speed logic, IP consistency, and sensor data (accelerometer/gyroscope mismatch detection).
- **Cluster Anomaly Detection**: Unsupervised matching algorithm running in NodeJS to catch Fraud Rings based on geographical grouping.
- **Trust Tier System**: Dynamic trust profiling dropping from 100 on offenses.
    - Tier 1: Trusted
    - Tier 2: Warning
    - Tier 3: OTP Verification Required
    - Tier 4: Blocked/Manual Review

## How to run locally

**1. Install dependencies**
```bash
npm install
```

**2. Start the Server**
```bash
node index.js
```
The Express server will boot up and bind to `http://localhost:8000`.

**3. Run the Simulation Script**
In a separate terminal, execute the script to see the anomaly detection engine analyzing driver traffic:
```bash
node scripts/simulate.js
```
