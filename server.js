require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const cookieParser = require('cookie-parser');

const app = express();

// Conectar ao MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Conectado.'))
  .catch(err => console.error(err));

// Middlewares
app.set('view engine', 'ejs'); // Configura EJS como motor de visualização
app.set('views', path.join(__dirname, 'views')); // Define a pasta de views
app.use(express.static(path.join(__dirname, 'public'))); // Serve arquivos estáticos (CSS, JS)
app.use(express.urlencoded({ extended: true })); // Para ler dados de formulários
app.use(express.json()); // Para ler JSON
app.use(cookieParser()); // Para ler cookies (onde ficará o token)

// Rotas
app.use('/', require('./routes/index'));
app.use('/auth', require('./routes/auth'));
app.use('/memories', require('./routes/memories'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));