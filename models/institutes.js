const mongoose = require('mongoose');

const instituteSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  address: { type: String, required: true },
  image: { type: String },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  // AJOUT DES SERVICES
  services: [{
    name: { type: String, required: true },
    price: { type: Number, required: true },
    duration: { type: String, default: "30 min" }
  }],

  // AJOUT DES APPRENTIS
  apprentices: [{
    name: { type: String, required: true },
    age: { type: Number, required: true },
  }]
});

module.exports = mongoose.model('Institute', instituteSchema);