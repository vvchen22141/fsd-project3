const router = require('express').Router()
const Song = require('../models/Song')
const { genreTags } = require('../lib/itunes')
const { requireAuth, requireAccount } = require('../middleware/auth')

const sortable = ['title', 'artist', 'year', 'duration']

router.get('/', async (req, res, next) => {
  try {
    const { q, sort = 'title', dir = 'asc' } = req.query
    const filter = {}
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
      filter.$or = [{ title: rx }, { artist: rx }, { album: rx }]
    }
    const field = sortable.includes(sort) ? sort : 'title'
    const songs = await Song.find(filter).sort({ [field]: dir === 'desc' ? -1 : 1 })
    res.json(songs)
  } catch (err) {
    next(err)
  }
})

router.get('/stats', async (req, res, next) => {
  try {
    const songs = await Song.find({}, 'duration artist')
    const seconds = songs.reduce((sum, s) => sum + s.duration, 0)
    res.json({
      tracks: songs.length,
      hours: Math.round((seconds / 3600) * 10) / 10,
      artists: new Set(songs.map((s) => s.artist)).size
    })
  } catch (err) {
    next(err)
  }
})

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { title, artist, album, year, duration, tags, genre, previewUrl, artwork, itunesId } = req.body
    const list = Array.isArray(tags) && tags.length > 0 ? tags : genreTags(genre)
    const song = await Song.create({
      title,
      artist,
      album: album || undefined,
      year: Number(year),
      duration: Number(duration),
      tags: list,
      genre,
      previewUrl,
      artwork,
      itunesId
    })
    res.status(201).json(song)
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'That song is already in your library' })
    next(err)
  }
})

router.delete('/:id', requireAuth, requireAccount, async (req, res, next) => {
  try {
    const song = await Song.findByIdAndDelete(req.params.id)
    if (!song) return res.status(404).json({ error: 'Song not found' })
    res.json({ deleted: song._id })
  } catch (err) {
    next(err)
  }
})

module.exports = router
