const express = require('express');
const { syncDb } = require('./database');
const authRouter = require('./routers/auth');
const telemetryRouter = require('./routers/telemetry');
const adminRouter = require('./routers/admin');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

app.use('/auth', authRouter);
app.use('/telemetry', telemetryRouter);
app.use('/admin', adminRouter);

app.get('/', (req, res) => {
    res.json({ status: "GeoShield Node.js Core Engine Running" });
});

const PORT = process.env.PORT || 8000;

syncDb().then(() => {
    app.listen(PORT, () => {
        console.log(`GeoShield API server started on http://localhost:${PORT}`);
    });
});
