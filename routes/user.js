const express = require('express');
const router = express.Router();
const User = require('../models/User');
const auth = require('../middleware/auth');

router.post('/login', async (req, res) => {
});

router.get('/mon-profil', auth, async (req, res) => {
    try {
        const user = await User.findById(req.auth.userId).select('-password');
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
});

module.exports = router;