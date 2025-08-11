const jwt = require('jsonwebtoken');

module.exports = function(req, res, next) {
  const token = req.cookies.token;

  if (!token) {
    // AQUI ESTÁ A CORREÇÃO: Mudar de '/login' para '/auth/login'
    return res.status(401).redirect('/auth/login'); // Não autorizado, redireciona para a URL correta
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user;
    next();
  } catch (err) {
    // E AQUI TAMBÉM: Mudar de '/login' para '/auth/login'
    res.status(401).redirect('/auth/login');
  }
};