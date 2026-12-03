const router = require('express').Router()
const Song = require('../models/Song')
const User = require('../models/User')
const Playlist = require('../models/Playlist')
const { genreTags } = require('../lib/itunes')
const { libraryFilter, inLibrary } = require('../lib/library')
const { requireAuth, requireAccount } = require('../middleware/auth')

const sortable = ['title', 'artist', 'year', 'duration']

router.use(requireAuth)

router.get('/', async (req, res, next) => {
  try {
    const { q, sort = 'title', dir = 'asc' } = req.query
    const search = {}
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
      search.$or = [{ title: rx }, { artist: rx }, { album: rx }]
    }
    const field = sortable.includes(sort) ? sort : 'title'
    const songs = await Song.find(inLibrary(req.user, search)).sort({ [field]: dir === 'desc' ? -1 : 1 })
    res.json(songs)
  } catch (err) {
    next(err)
  }
})

router.get('/stats', async (req, res, next) => {
  try {
    const songs = await Song.find(libraryFilter(req.user), 'duration artist')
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

router.post('/', async (req, res, next) => {
  try {
    const { title, artist, album, year, duration, tags, genre, previewUrl, artwork, itunesId } = req.body

    if (itunesId) {
      const existing = await Song.findOne({ itunesId, $or: [{ owner: null }, { owner: req.user._id }] })
      if (existing) {
        const hidden = req.user.hiddenSongs.some((id) => id.equals(existing._id))
        if (!hidden) return res.status(409).json({ error: 'That song is already in your library' })
        // a default song this user removed earlier: just bring it back
        await User.updateOne({ _id: req.user._id }, { $pull: { hiddenSongs: existing._id } })
        return res.status(200).json(existing)
      }
    }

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
      itunesId,
      owner: req.user._id
    })
    res.status(201).json(song)
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'That song is already in your library' })
    next(err)
  }
})

router.delete('/:id', requireAccount, async (req, res, next) => {
  try {
    const song = await Song.findOne(inLibrary(req.user, { _id: req.params.id }))
    if (!song) return res.status(404).json({ error: 'Song not found' })

    if (song.owner && song.owner.equals(req.user._id)) {
      await song.deleteOne()
    } else {
      // a default song: hide it for this user only
      await User.updateOne({ _id: req.user._id }, { $addToSet: { hiddenSongs: song._id } })
    }
    await Playlist.updateMany({ owner: req.user._id }, { $pull: { songs: song._id } })
    res.json({ deleted: song._id })
  } catch (err) {
    next(err)
  }
})

module.exports = router
