const router = require('express').Router()
const Song = require('../models/Song')
const { requireAuth } = require('../middleware/auth')
const { inLibrary } = require('../lib/library')

router.get('/wheel', requireAuth, async (req, res, next) => {
  try {
    const size = Math.min(Math.max(Number(req.query.size) || 8, 2), 12)
    const exclude = String(req.query.exclude || '').split(',').filter(Boolean)
    const pool = await Song.find(inLibrary(req.user, { _id: { $nin: exclude } }))
    const picked = pool.sort(() => Math.random() - 0.5).slice(0, size)
    res.json(picked)
  } catch (err) {
    next(err)
  }
})

router.post('/spin', (req, res) => {
  const { ids } = req.body
  if (!Array.isArray(ids) || ids.length < 2) {
    return res.status(400).json({ error: 'Send at least two song ids' })
  }
  res.json({ index: Math.floor(Math.random() * ids.length) })
})

module.exports = router
