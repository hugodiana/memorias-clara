// C:\Dev\memorias-clara\models\Memory.js

const mongoose = require('mongoose');

const MemorySchema = new mongoose.Schema({
  title: { type: String, required: true },
  text: { type: String, required: true },
  // ATUALIZAÇÃO: Um array simples para guardar as URLs das imagens
  imageUrls: [{ type: String }],
  // ATUALIZAÇÃO: Um campo SÓ para o ID do vídeo do YouTube
  youtubeVideoId: { type: String },
  memoryDate: { type: Date, required: true },
  author: {
    id: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    name: String
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Memory', MemorySchema);