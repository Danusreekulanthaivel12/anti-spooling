const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../database');

const router = express.Router();
const SECRET_KEY = "geoshield_super_secret"; 

router.post('/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const exists = await User.findOne({ where: { email } });
        if (exists) return res.status(400).json({ error: "Email already registered" });

        const hashed_password = await bcrypt.hash(password, 10);
        const user = await User.create({ username, email, hashed_password });
        res.status(201).json({ id: user.id, username, email, trust_score: user.trust_score });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ where: { email } });
        if (!user || !(await bcrypt.compare(password, user.hashed_password))) {
            return res.status(401).json({ error: "Invalid credentials" });
        }
        
        const token = jwt.sign({ userId: user.id, tier: user.tier }, SECRET_KEY, { expiresIn: '1d' });
        res.json({ token, trust_score: user.trust_score, tier: user.tier });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
