const mongoose = require('mongoose')

const songSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  artist: { type: String, required: true, trim: true },
  album: { type: String, default: 'Single', trim: true },
  year: { type: Number, required: true, min: 1900, max: 2100 },
  duration: { type: Number, required: true, min: 1 },
  tags: { type: [String], default: [] },
  genre: { type: String, default: '' },
  previewUrl: { type: String, default: '' },
  artwork: { type: String, default: '' },
  itunesId: { type: Number, unique: true, sparse: true }
})

module.exports = mongoose.model('Song', songSchema)
