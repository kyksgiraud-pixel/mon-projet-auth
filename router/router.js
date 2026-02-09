const jwt = require('jsonwebtoken');

router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ message: 'Identifiants incorrects' });

        const matchPassword = await bcrypt.compare(password, user.password);
        if (!matchPassword) return res.status(401).json({ message: 'Identifiants incorrects' });

        //création preuve de connexion ---
        const token = jwt.sign(
            { userId: user._id, role: user.role }, //données token
            'SECRET_TRES_SECURISE',           //clé secrète(à mettre en .env)
            { expiresIn: '24h' }                  //durée de validité
        );

        res.status(200).json({
            message: `Bienvenue ${user.fname}`,
            token: token //envoie le token au client
        });

    } catch (error) {
        res.status(500).json({ message: "Erreur serveur" });
    }
});