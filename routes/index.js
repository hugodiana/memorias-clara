// C:\Dev\memorias-clara\routes\index.js

const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const Memory = require('../models/Memory');
const Countdown = require('../models/Countdown');

// Rota Pública Principal
router.get('/', async (req, res) => {
  try {
    // ATUALIZAÇÃO: Ordenando por 'memoryDate' em ordem ascendente (cronológica)
    const memories = await Memory.find().sort({ memoryDate: 'asc' });
    const countdown = await Countdown.getSingleton();
    res.render('index', { 
        title: 'Memórias da Clara', 
        memories: memories, 
        countdown: countdown 
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Erro ao carregar a página.");
  }
});

// Rota do Dashboard (Protegida)
router.get('/dashboard', authMiddleware, async (req, res) => {
  try {
    // No dashboard, vamos manter a ordem de mais recente primeiro
    const memories = await Memory.find().sort({ memoryDate: 'desc' });
    const countdown = await Countdown.getSingleton();
    res.render('dashboard', {
      title: 'Painel de Controle',
      memories: memories,
      countdown: countdown
    });
  } catch (err) {
    res.status(500).send("Erro ao carregar o dashboard.");
  }
});

module.exports = router;