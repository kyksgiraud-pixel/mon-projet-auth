module.exports = (req, res, next) => {
    if (req.session && req.session.role === 'admin') {
        next();
    } else {
        res.status(403).send("Accès réservé aux administrateurs");
    }
};