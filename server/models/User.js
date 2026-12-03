const mongoose = require('mongoose')

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, default: '' },
    isGuest: { type: Boolean, default: false },
    // default songs this user removed from their own library
    hiddenSongs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Song' }]
  },
  { timestamps: true }
)

module.exports = mongoose.model('User', userSchema)
