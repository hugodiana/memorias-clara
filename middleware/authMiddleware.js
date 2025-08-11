const jwt = require('jsonwebtoken');

module.exports = function(req, res, next) {
  const token = req.cookies.token; // Vamos usar cookies para armazenar o token

  if (!token) {
    return res.status(401).redirect('/login'); // Não autorizado, redireciona para login
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).redirect('/login');
  }
};