const router = require('express').Router()
const Song = require('../models/Song')
const { requireAuth } = require('../middleware/auth')
const { libraryFilter } = require('../lib/library')

const themes = {
  murder: ['horror', 'dark', 'suspense', 'mystery'],
  mystery: ['mystery', 'suspense', 'dark'],
  detective: ['mystery', 'suspense'],
  clue: ['mystery', 'suspense'],
  horror: ['horror', 'dark'],
  scary: ['horror', 'suspense'],
  spooky: ['horror', 'dark', 'suspense'],
  haunted: ['horror', 'dark'],
  halloween: ['horror', 'party', 'dark'],
  party: ['party', 'dance', 'happy'],
  dance: ['dance', 'party'],
  club: ['dance', 'party'],
  workout: ['workout', 'dance'],
  gym: ['workout', 'dark'],
  run: ['workout', 'dance'],
  study: ['focus', 'chill'],
  focus: ['focus', 'chill'],
  homework: ['focus', 'chill'],
  sleep: ['sleep', 'chill'],
  relax: ['chill', 'sleep'],
  chill: ['chill', 'happy'],
  beach: ['summer', 'happy', 'chill'],
  summer: ['summer', 'happy'],
  road: ['chill', 'happy', 'retro'],
  drive: ['chill', 'happy', 'retro'],
  breakup: ['sad', 'romantic'],
  sad: ['sad', 'chill'],
  rain: ['sad', 'chill', 'sleep'],
  love: ['romantic'],
  date: ['romantic', 'chill'],
  dinner: ['romantic', 'chill'],
  retro: ['retro'],
  throwback: ['retro', 'dance'],
  happy: ['happy', 'summer']
}

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const prompt = String(req.body.prompt || '').toLowerCase().trim()
    if (!prompt) return res.status(400).json({ error: 'Enter a theme or prompt' })
    const limit = Math.min(Number(req.body.limit) || 8, 20)

    const weights = {}
    Object.entries(themes).forEach(([word, tags]) => {
      if (prompt.includes(word)) tags.forEach((t, i) => (weights[t] = (weights[t] || 0) + (tags.length - i)))
    })

    const songs = await Song.find(libraryFilter(req.user))
    const known = new Set(songs.flatMap((s) => s.tags))
    prompt.split(/\W+/).forEach((w) => {
      if (known.has(w)) weights[w] = (weights[w] || 0) + 3
    })

    const matched = Object.keys(weights)
    const scored = songs
      .map((song) => ({
        song,
        score: song.tags.reduce((sum, t) => sum + (weights[t] || 0), 0) + Math.random() * 0.9
      }))
      .filter((x) => matched.length === 0 || x.score >= 1)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((x) => x.song)

    const result = matched.length ? scored : songs.sort(() => Math.random() - 0.5).slice(0, limit)
    res.json({ songs: result, tags: matched.sort((a, b) => weights[b] - weights[a]), fallback: matched.length === 0 })
  } catch (err) {
    next(err)
  }
})

module.exports = router
