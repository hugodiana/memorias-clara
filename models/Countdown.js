const mongoose = require('mongoose');

const CountdownSchema = new mongoose.Schema({
  title: { type: String, default: 'Contagem regressiva para a chegada da Clara!' },
  targetDate: { type: Date, required: true }
});

// Garante que haverá apenas um documento de contagem regressiva
CountdownSchema.statics.getSingleton = async function() {
  let countdown = await this.findOne();
  if (!countdown) {
    // Cria um padrão se não existir
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    countdown = await this.create({ targetDate: tomorrow });
  }
  return countdown;
};

module.exports = mongoose.model('Countdown', CountdownSchema);