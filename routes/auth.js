const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Rota para exibir a página de login
router.get('/login', (req, res) => {
  res.render('login', { title: 'Login' });
});

// Rota para processar o login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (!user) {
      return res.status(400).send('Credenciais inválidas.');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).send('Credenciais inválidas.');
    }

    const payload = { user: { id: user.id } };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '24h' });
    
    res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });
    res.redirect('/dashboard');

  } catch (err) {
    res.status(500).send('Erro no servidor.');
  }
});

// Rota de Logout
router.get('/logout', (req, res) => {
    res.clearCookie('token');
    res.redirect('/');
});


// Rota para registrar o primeiro usuário (rode apenas uma vez ou proteja depois)
// Para registrar você e sua esposa, acesse /register manualmente no navegador
router.get('/register', (req, res) => {
    res.send(`
        <h1>Registrar Administrador</h1>
        <form action="/auth/register" method="POST">
            <input type="text" name="name" placeholder="Nome (Ex: Papai, Mamãe)" required>
            <input type="email" name="email" placeholder="Email" required>
            <input type="password" name="password" placeholder="Senha" required>
            <button type="submit">Registrar</button>
        </form>
    `);
});

router.post('/register', async (req, res) => {
    // ATUALIZAÇÃO: Pegando o nome do formulário
    const { name, email, password } = req.body;
    try {
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).send('Usuário já existe.');
        }
        // ATUALIZAÇÃO: Salvando o nome no novo usuário
        user = new User({ name, email, password });
        await user.save();
        res.send('Usuário registrado com sucesso! Agora você pode fazer login.');
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Erro no servidor.');
    }
});

module.exports = router;