// C:\Dev\memorias-clara\routes\memories.js

const express = require('express');
const router = express.Router();
const multer = require('multer');
const { storage } = require('../config/cloudinary');
// ATUALIZAÇÃO: Usando 'array' para aceitar até 10 arquivos por vez
const upload = multer({ storage }).array('media', 10);
const authMiddleware = require('../middleware/authMiddleware');
const Memory = require('../models/Memory');
const Countdown = require('../models/Countdown');
const User = require('../models/User');

// Criar nova memória (protegida e atualizada)
router.post('/create', authMiddleware, upload, async (req, res) => {
  // ATUALIZAÇÃO: Pegando a data do formulário
  const { title, text, memoryDate } = req.body;

  if (!req.files || req.files.length === 0) {
    return res.status(400).send('Nenhum arquivo enviado.');
  }

  // ATUALIZAÇÃO: Mapeia cada arquivo para o formato que o nosso modelo espera
  const mediaFiles = req.files.map(file => ({
    url: file.path,
    mediaType: file.mimetype.startsWith('image') ? 'image' : 'video'
  }));

  const newMemory = new Memory({
    title,
    text,
    memoryDate, // Salva a data do formulário
    media: mediaFiles // Salva o array de mídias
  });

  try {
    await newMemory.save();
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.status(500).send('Erro ao salvar a memória.');
  }
});

// O restante do arquivo (delete, update countdown) continua igual...
// Deletar memória (protegida)
router.post('/:id/delete', authMiddleware, async (req, res) => {
  try {
    await Memory.findByIdAndDelete(req.params.id);
    res.redirect('/dashboard');
  } catch (err) {
    res.status(500).send('Erro ao deletar a memória.');
  }
});

// Atualizar contagem regressiva (protegida)
router.post('/countdown/update', authMiddleware, async (req, res) => {
    const { title, targetDate } = req.body;
    try {
        let countdown = await Countdown.getSingleton();
        countdown.title = title;
        countdown.targetDate = targetDate;
        await countdown.save();
        res.redirect('/dashboard');
    } catch (err) {
        console.error(err);
        res.status(500).send("Erro ao atualizar contagem.");
    }
});

router.post('/create', authMiddleware, upload, async (req, res) => {
  const { title, text, memoryDate } = req.body;
  
  try {
    const user = await User.findById(req.user.id); // Busca o usuário logado

    if (!req.files || req.files.length === 0) {
      return res.status(400).send('Nenhum arquivo enviado.');
    }
  
    const mediaFiles = req.files.map(file => ({
      url: file.path,
      mediaType: file.mimetype.startsWith('image') ? 'image' : 'video'
    }));
  
    const newMemory = new Memory({
      title,
      text,
      memoryDate,
      media: mediaFiles,
      // ATUALIZAÇÃO: Adiciona a informação do autor
      author: {
          id: req.user.id,
          name: user.name
      }
    });
  
    await newMemory.save();
    res.redirect('/dashboard');

  } catch (err) {
    console.error(err);
    res.status(500).send('Erro ao salvar a memória.');
  }
});


module.exports = router;