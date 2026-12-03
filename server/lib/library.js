// A user's library is the shared default songs (owner: null) plus the songs they added themselves,
// minus any default songs they removed (kept per user in hiddenSongs, so nobody else loses them).
function libraryFilter(user) {
  return {
    $or: [{ owner: null }, { owner: user._id }],
    _id: { $nin: user.hiddenSongs || [] }
  }
}

// Combine the library filter with another query without the two $or clauses overwriting each other
const inLibrary = (user, extra = {}) => ({ $and: [libraryFilter(user), extra] })

module.exports = { libraryFilter, inLibrary }
