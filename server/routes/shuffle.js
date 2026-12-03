const router = require('express').Router()
const Song = require('../models/Song')
const { requireAuth } = require('../middleware/auth')
const { libraryFilter } = require('../lib/library')

function shuffle(list) {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const by = req.query.by === 'year' ? 'year' : 'length'
    const dir = ['asc', 'desc', 'mix'].includes(req.query.dir) ? req.query.dir : 'mix'
    const songs = await Song.find(libraryFilter(req.user))
    const value = (s) => (by === 'year' ? s.year : s.duration)

    if (dir === 'asc') return res.json(shuffle(songs).sort((a, b) => value(a) - value(b)))
    if (dir === 'desc') return res.json(shuffle(songs).sort((a, b) => value(b) - value(a)))

    const bucketOf = (s) => (by === 'year' ? Math.floor(s.year / 10) * 10 : Math.floor(s.duration / 60))
    const buckets = new Map()
    songs.forEach((s) => {
      const key = bucketOf(s)
      if (!buckets.has(key)) buckets.set(key, [])
      buckets.get(key).push(s)
    })
    const mixed = shuffle([...buckets.values()]).flatMap((group) => shuffle(group))
    res.json(mixed)
  } catch (err) {
    next(err)
  }
})

module.exports = router
