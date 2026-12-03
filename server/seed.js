const Song = require('./models/Song')
const { lookup, topSongIds, genreTags } = require('./lib/itunes')

module.exports = async function seed() {
  if ((await Song.countDocuments()) > 0) return
  console.log('Loading the most played songs from iTunes')

  let songs = []
  try {
    const ids = await topSongIds()
    songs = await lookup(ids)
  } catch (err) {
    console.warn(`Could not load songs: ${err.message}`)
  }

  if (songs.length === 0) {
    console.warn('No songs were loaded. Use the search box on the Library page to add songs.')
    return
  }

  await Song.insertMany(songs.map((song) => ({ ...song, tags: genreTags(song.genre) })))
  console.log(`Seeded ${songs.length} songs from the iTunes most played chart`)
}
