const genreMap = [
  ['soundtrack', ['suspense', 'dark']],
  ['score', ['suspense', 'focus']],
  ['metal', ['workout', 'dark', 'horror']],
  ['hip-hop', ['workout', 'party', 'dark']],
  ['rap', ['workout', 'party', 'dark']],
  ['dance', ['dance', 'party', 'workout']],
  ['electronic', ['dance', 'party', 'workout']],
  ['house', ['dance', 'party']],
  ['pop', ['happy', 'party']],
  ['rock', ['workout', 'retro', 'dark']],
  ['punk', ['workout', 'party']],
  ['classical', ['focus', 'sleep', 'chill']],
  ['jazz', ['chill', 'romantic']],
  ['r&b', ['romantic', 'chill']],
  ['soul', ['romantic', 'chill']],
  ['country', ['happy', 'summer']],
  ['reggae', ['summer', 'chill', 'happy']],
  ['ambient', ['sleep', 'chill', 'focus']],
  ['new age', ['sleep', 'chill', 'focus']],
  ['easy listening', ['sleep', 'chill']],
  ['alternative', ['chill', 'sad', 'dark']],
  ['indie', ['chill', 'sad']],
  ['singer/songwriter', ['sad', 'romantic']],
  ['latin', ['dance', 'party', 'summer']],
  ['blues', ['sad', 'chill']],
  ['oldies', ['retro']]
]

function genreTags(genre = '') {
  const g = genre.toLowerCase()
  const tags = new Set()
  genreMap.forEach(([key, list]) => {
    if (g.includes(key)) list.forEach((t) => tags.add(t))
  })
  return [...tags]
}

function normalize(r) {
  return {
    itunesId: r.trackId,
    title: r.trackName,
    artist: r.artistName,
    album: r.collectionName || 'Single',
    year: new Date(r.releaseDate).getFullYear(),
    duration: Math.round(r.trackTimeMillis / 1000),
    previewUrl: r.previewUrl,
    artwork: (r.artworkUrl100 || '').replace('100x100bb', '300x300bb'),
    genre: r.primaryGenreName || ''
  }
}

const usable = (r) => r.trackId && r.previewUrl && r.trackTimeMillis && r.releaseDate

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) })
  if (!res.ok) throw new Error(`Request failed with status ${res.status}`)
  return res.json()
}

async function search(term, limit = 25) {
  const params = new URLSearchParams({ term, media: 'music', entity: 'song', limit: String(limit) })
  const data = await getJson(`https://itunes.apple.com/search?${params}`)
  return data.results.filter(usable).map(normalize)
}

async function topSongIds() {
  for (const count of [100, 50]) {
    try {
      const data = await getJson(`https://rss.applemarketingtools.com/api/v2/us/music/most-played/${count}/songs.json`)
      return data.feed.results.map((r) => r.id)
    } catch (err) {
      if (count === 50) throw err
    }
  }
}

async function lookup(ids) {
  const found = []
  for (let i = 0; i < ids.length; i += 100) {
    const data = await getJson(`https://itunes.apple.com/lookup?id=${ids.slice(i, i + 100).join(',')}`)
    found.push(...data.results.filter(usable).map(normalize))
  }
  return found
}

module.exports = { search, lookup, topSongIds, genreTags }
