const genreMap = [
  ['soundtrack', ['suspense', 'dark']],
  ['score', ['suspense', 'focus']],
  ['metal', ['workout', 'dark']],
  ['hip-hop', ['workout', 'party']],
  ['rap', ['workout', 'party']],
  ['dance', ['dance', 'party', 'workout']],
  ['electronic', ['dance', 'party', 'workout']],
  ['house', ['dance', 'party']],
  ['pop', ['happy', 'party']],
  ['rock', ['workout', 'retro']],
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
  ['alternative', ['chill', 'sad']],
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

async function search(term, limit = 25) {
  const params = new URLSearchParams({ term, media: 'music', entity: 'song', limit: String(limit) })
  const res = await fetch(`https://itunes.apple.com/search?${params}`, { signal: AbortSignal.timeout(10000) })
  if (!res.ok) throw new Error(`iTunes search failed with status ${res.status}`)
  const data = await res.json()
  return data.results
    .filter((r) => r.trackId && r.previewUrl && r.trackTimeMillis && r.releaseDate)
    .map((r) => ({
      itunesId: r.trackId,
      title: r.trackName,
      artist: r.artistName,
      album: r.collectionName || 'Single',
      year: new Date(r.releaseDate).getFullYear(),
      duration: Math.round(r.trackTimeMillis / 1000),
      previewUrl: r.previewUrl,
      artwork: (r.artworkUrl100 || '').replace('100x100bb', '300x300bb'),
      genre: r.primaryGenreName || ''
    }))
}

module.exports = { search, genreTags }
