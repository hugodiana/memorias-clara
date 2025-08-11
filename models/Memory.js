// C:\Dev\memorias-clara\models\Memory.js

const mongoose = require('mongoose');

const MemorySchema = new mongoose.Schema({
  title: { type: String, required: true },
  text: { type: String, required: true },
  media: [{
    url: { type: String, required: true },
    mediaType: { type: String, enum: ['image', 'video'], required: true }
  }],
  memoryDate: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
  // ATUALIZAÇÃO: Campo para guardar a referência do autor
  author: {
    id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    name: String
  }
});

module.exports = mongoose.model('Memory', MemorySchema);