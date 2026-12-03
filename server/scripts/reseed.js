require('dotenv').config()
const mongoose = require('mongoose')
const Song = require('../models/Song')
const Playlist = require('../models/Playlist')
const seed = require('../seed')

async function run() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/muify')
  await Playlist.deleteMany({})
  await Song.deleteMany({})
  await Song.syncIndexes()
  await seed()
  await mongoose.disconnect()
}

run().catch((err) => {
  console.error(err.message)
  process.exit(1)
})
