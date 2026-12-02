const router = require('express').Router()
const Playlist = require('../models/Playlist')

router.get('/', async (req, res, next) => {
  try {
    res.json(await Playlist.find().sort({ createdAt: -1 }).populate('songs'))
  } catch (err) {
    next(err)
  }
})

router.get('/:id', async (req, res, next) => {
  try {
    const playlist = await Playlist.findById(req.params.id).populate('songs')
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
    const playlist = await Playlist.create({ name, songs: songIds })
    res.status(201).json(await playlist.populate('songs'))
  } catch (err) {
    next(err)
  }
})

router.put('/:id', async (req, res, next) => {
  try {
    const { name } = req.body
    if (!name || !name.trim()) return res.status(400).json({ error: 'Playlist name is required' })
    const playlist = await Playlist.findByIdAndUpdate(req.params.id, { name }, { new: true, runValidators: true }).populate('songs')
    if (!playlist) return res.status(404).json({ error: 'Playlist not found' })
    res.json(playlist)
  } catch (err) {
    next(err)
  }
})

router.delete('/:id/songs/:songId', async (req, res, next) => {
  try {
    const playlist = await Playlist.findByIdAndUpdate(req.params.id, { $pull: { songs: req.params.songId } }, { new: true }).populate('songs')
    if (!playlist) return res.status(404).json({ error: 'Playlist not found' })
    res.json(playlist)
  } catch (err) {
    next(err)
  }
})

router.delete('/:id', async (req, res, next) => {
  try {
    const playlist = await Playlist.findByIdAndDelete(req.params.id)
    if (!playlist) return res.status(404).json({ error: 'Playlist not found' })
    res.json({ deleted: playlist._id })
  } catch (err) {
    next(err)
  }
})

module.exports = router
