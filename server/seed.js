const Song = require('./models/Song')
const { search } = require('./lib/itunes')

const plans = [
  ['horror movie soundtrack', ['horror', 'dark', 'suspense']],
  ['creepy suspense music', ['horror', 'suspense', 'dark']],
  ['mystery detective theme', ['mystery', 'suspense']],
  ['noir jazz mystery', ['mystery', 'dark', 'retro']],
  ['workout pump up', ['workout', 'dance']],
  ['gym motivation', ['workout']],
  ['party dance hits', ['party', 'dance', 'happy']],
  ['club anthems', ['party', 'dance']],
  ['study focus piano', ['focus', 'chill', 'sleep']],
  ['lofi chill beats', ['chill', 'focus']],
  ['sad breakup songs', ['sad', 'romantic']],
  ['rainy day acoustic', ['sad', 'chill']],
  ['summer beach songs', ['summer', 'happy', 'chill']],
  ['road trip classics', ['happy', 'retro', 'summer']],
  ['romantic love songs', ['romantic', 'chill']],
  ['80s hits', ['retro', 'dance']],
  ['sleep ambient', ['sleep', 'chill']]
]

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

module.exports = async function seed() {
  if ((await Song.countDocuments()) > 0) return
  console.log('Loading songs from iTunes, this takes about a minute')

  const byId = new Map()
  for (const [term, tags] of plans) {
    try {
      const results = await search(term, 12)
      results.forEach((song) => {
        const existing = byId.get(song.itunesId)
        const merged = new Set([...(existing ? existing.tags : []), ...tags])
        byId.set(song.itunesId, { ...song, tags: [...merged] })
      })
    } catch (err) {
      console.warn(`Skipped "${term}": ${err.message}`)
    }
    await wait(3200)
  }

  if (byId.size === 0) {
    console.warn('No songs were loaded. Use the search box on the Library page to add songs.')
    return
  }
  await Song.insertMany([...byId.values()])
  console.log(`Seeded ${byId.size} songs from iTunes`)
}
