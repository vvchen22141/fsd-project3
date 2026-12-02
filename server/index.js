require('dotenv').config()
const express = require('express')
const cors = require('cors')
const mongoose = require('mongoose')
const seed = require('./seed')

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api/songs', require('./routes/songs'))
app.use('/api/shuffle', require('./routes/shuffle'))
app.use('/api/roulette', require('./routes/roulette'))
app.use('/api/generate', require('./routes/generate'))
app.use('/api/playlists', require('./routes/playlists'))

app.use((err, req, res, next) => {
  console.error(err)
  res.status(err.name === 'ValidationError' || err.name === 'CastError' ? 400 : 500).json({ error: err.message })
})

const port = process.env.PORT || 5000

mongoose
  .connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/muify')
  .then(seed)
  .then(() => app.listen(port, () => console.log(`Server running on port ${port}`)))
  .catch((err) => {
    console.error('Could not start server:', err.message)
    process.exit(1)
  })
