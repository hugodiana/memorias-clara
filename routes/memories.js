// C:\Dev\memorias-clara\routes\memories.js

const express = require('express');
const router = express.Router();
const multer = require('multer');
const { storage } = require('../config/cloudinary');
// ATUALIZAÇÃO: Usando 'array' para aceitar até 10 arquivos por vez
const upload = multer({ storage }).array('images', 10);const authMiddleware = require('../middleware/authMiddleware');
const Memory = require('../models/Memory');
const Countdown = require('../models/Countdown');
const User = require('../models/User');

// Criar nova memória (protegida e atualizada)
router.post('/create', authMiddleware, upload, async (req, res) => {
    try {
        const { title, text, memoryDate, youtubeUrl } = req.body;
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).send('Usuário não encontrado.');
        }

        // Pega as URLs das imagens que foram enviadas
        const imageUrls = req.files ? req.files.map(file => file.path) : [];
        
        // Extrai o ID do vídeo do YouTube
        const youtubeVideoId = getYouTubeId(youtubeUrl);

        const newMemory = new Memory({
            title,
            text,
            memoryDate,
            imageUrls,
            youtubeVideoId,
            author: {
                id: req.user.id,
                name: user.name
            }
        });

        await newMemory.save();
        res.redirect('/dashboard');

    } catch (err) {
        console.error("ERRO AO CRIAR MEMÓRIA:", err); // Log para nos ajudar a debugar
        res.status(500).send('Erro ao salvar a memória.');
    }
});

function getYouTubeId(url) {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}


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