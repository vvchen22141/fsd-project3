const jwt = require('jsonwebtoken')
const User = require('../models/User')

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ error: 'Sign in to continue' })
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(id)
    if (!user) return res.status(401).json({ error: 'Account not found, sign in again' })
    req.user = user
    next()
  } catch (err) {
    res.status(401).json({ error: 'Your session expired, sign in again' })
  }
}

function requireAccount(req, res, next) {
  if (req.user.isGuest) return res.status(403).json({ error: 'Create an account to do that' })
  next()
}

module.exports = { requireAuth, requireAccount }
