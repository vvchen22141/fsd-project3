const router = require('express').Router()
const Playlist = require('../models/Playlist')
const Song = require('../models/Song')
const { inLibrary } = require('../lib/library')
const { requireAuth } = require('../middleware/auth')

router.use(requireAuth)

const mine = (req) => ({ _id: req.params.id, owner: req.user._id })

router.get('/', async (req, res, next) => {
  try {
    res.json(await Playlist.find({ owner: req.user._id }).sort({ createdAt: -1 }).populate('songs'))
  } catch (err) {
    next(err)
  }
})

router.get('/:id', async (req, res, next) => {
  try {
    const playlist = await Playlist.findOne(mine(req)).populate('songs')
    if (!playlist) return res.status(404).json({ error: 'Playlist not found' })
    res.json(playlist)
  } catch (err) {
    next(err)
  }
})

router.post('/', async (req, res, next) => {
  try {
    const { name, songIds = [] } = req.body
    if (!name || !name.trim()) return res.status(400).json({ error: 'Playlist name is required' })
    // only songs from this user's own library can go into their playlist
    const ids = [...new Set(songIds.map(String))]
    const owned = await Song.countDocuments(inLibrary(req.user, { _id: { $in: ids } }))
    if (owned !== ids.length) return res.status(400).json({ error: 'Some of those songs are not in your library' })
    const playlist = await Playlist.create({ name, songs: ids, owner: req.user._id })
    res.status(201).json(await playlist.populate('songs'))
  } catch (err) {
    next(err)
  }
})

router.put('/:id', async (req, res, next) => {
  try {
    const { name } = req.body
    if (!name || !name.trim()) return res.status(400).json({ error: 'Playlist name is required' })
    const playlist = await Playlist.findOneAndUpdate(mine(req), { name }, { new: true, runValidators: true }).populate('songs')
    if (!playlist) return res.status(404).json({ error: 'Playlist not found' })
    res.json(playlist)
  } catch (err) {
    next(err)
  }
})

router.delete('/:id/songs/:songId', async (req, res, next) => {
  try {
    const playlist = await Playlist.findOneAndUpdate(mine(req), { $pull: { songs: req.params.songId } }, { new: true }).populate('songs')
    if (!playlist) return res.status(404).json({ error: 'Playlist not found' })
    res.json(playlist)
  } catch (err) {
    next(err)
  }
})

router.delete('/:id', async (req, res, next) => {
  try {
    const playlist = await Playlist.findOneAndDelete(mine(req))
    if (!playlist) return res.status(404).json({ error: 'Playlist not found' })
    res.json({ deleted: playlist._id })
  } catch (err) {
    next(err)
  }
})

module.exports = router
