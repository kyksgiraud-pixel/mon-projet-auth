require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const bcrypt = require('bcrypt');
const auth = require('./middleware/auth');
const admin = require('./middleware/admin');

const app = express();

// Gestion des erreurs globales
process.on('uncaughtException', (err) => {
    console.error('ERREUR NON CAPTURÉE:', err.message);
    console.error(err.stack);
});

mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('✓ MongoDB connecté');
        console.log(`Dispo sur le port ${process.env.PORT}`);
    })
    .catch(err => {
        console.error('✗ Erreur MongoDB:', err.message);
        process.exit(1);
    });

const User = require('./models/User');

app.set('view engine', 'ejs');
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, httpOnly: true }
}));

app.get('/', (req, res) => {
    console.log('GET / - Affichage de index.ejs');
    res.render('index', { user: req.session });
});

app.get('/login', (req, res) => {
    res.render('login', { user: req.session });
});

app.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });

        if (user && await bcrypt.compare(password, user.password)) {
            req.session.userId = user._id;
            req.session.role = user.role;
            req.session.fname = user.fname;

            return res.redirect('/');
        } else {
            res.redirect('/');
        }
    } catch (e) {
        res.status(500).send("Erreur lors de la connexion");
    }
});
app.get('/signup', (req, res) => {
    console.log('GET /signup');
    try {
        res.render('signup', { user: req.session, error: null });
    } catch (e) {
        console.error('Erreur render signup:', e.message);
        res.status(500).send('Erreur: ' + e.message);
    }
});

app.post('/signup', async (req, res) => {
    const { fname, email, password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
        return res.render('signup', { user: req.session, error: 'Les mots de passe ne correspondent pas' });
    }

    try {
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.render('signup', { user: req.session, error: 'Email déjà utilisé' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({
            fname,
            email,
            password: hashedPassword,
            role: 'user'
        });

        await newUser.save();
        console.log('✓ Utilisateur créé:', email);
        res.redirect('/login');
    } catch (e) {
        console.error('Erreur inscription:', e.message);
        res.render('signup', { user: req.session, error: 'Erreur: ' + e.message });
    }
});

app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

app.get('/admin', auth, admin, async (req, res) => {
    const users = await User.find();
    res.render('admin', { user: req.session, allUsers: users });
});

app.listen(process.env.PORT, () => {
    console.log(`✓ Serveur actif sur http://localhost:${process.env.PORT}`);
    console.log('En attente de connexions...');
});

