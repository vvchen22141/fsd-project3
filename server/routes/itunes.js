const router = require('express').Router()
const Song = require('../models/Song')
const { search } = require('../lib/itunes')
const { requireAuth } = require('../middleware/auth')
const { inLibrary } = require('../lib/library')

router.get('/search', requireAuth, async (req, res) => {
  const term = String(req.query.term || '').trim()
  if (!term) return res.status(400).json({ error: 'Enter something to search for' })
  try {
    const results = await search(term, 20)
    const owned = await Song.find(inLibrary(req.user, { itunesId: { $in: results.map((r) => r.itunesId) } }), 'itunesId')
    const ownedIds = new Set(owned.map((s) => s.itunesId))
    res.json(results.map((r) => ({ ...r, inLibrary: ownedIds.has(r.itunesId) })))
  } catch (err) {
    res.status(502).json({ error: `Could not reach iTunes: ${err.message}` })
  }
})

module.exports = router
