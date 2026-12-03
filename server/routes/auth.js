const router = require('express').Router()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const crypto = require('crypto')
const User = require('../models/User')
const { requireAuth } = require('../middleware/auth')

const sign = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' })
const publicUser = (user) => ({ id: user._id, username: user.username, isGuest: user.isGuest })
const session = (user) => ({ token: sign(user), user: publicUser(user) })

router.post('/register', async (req, res, next) => {
  try {
    const username = String(req.body.username || '').trim().toLowerCase()
    const password = String(req.body.password || '')
    if (!/^[a-z0-9_]{3,20}$/.test(username)) {
      return res.status(400).json({ error: 'Username must be 3 to 20 letters, numbers or underscores' })
    }
    if (username.startsWith('guest')) return res.status(400).json({ error: 'That username is reserved' })
    if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' })
    if (await User.findOne({ username })) return res.status(409).json({ error: 'That username is taken' })

    const user = await User.create({ username, passwordHash: await bcrypt.hash(password, 10) })
    res.status(201).json(session(user))
  } catch (err) {
    next(err)
  }
})

router.post('/login', async (req, res, next) => {
  try {
    const username = String(req.body.username || '').trim().toLowerCase()
    const password = String(req.body.password || '')
    const user = await User.findOne({ username, isGuest: false })
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Wrong username or password' })
    }
    res.json(session(user))
  } catch (err) {
    next(err)
  }
})

router.post('/guest', async (req, res, next) => {
  try {
    // random names can collide, so retry a few times before giving up
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const user = await User.create({ username: `guest-${crypto.randomBytes(4).toString('hex')}`, isGuest: true })
        return res.status(201).json(session(user))
      } catch (err) {
        if (err.code !== 11000) throw err
      }
    }
    res.status(503).json({ error: 'Could not create a guest session, try again' })
  } catch (err) {
    next(err)
  }
})

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) })
})

module.exports = router
