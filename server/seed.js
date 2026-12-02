const Song = require('./models/Song')

const data = [
  ['Midnight Corridor', 'Vesper Lane', 'Hollow Halls', 2019, 243, 'horror,dark,suspense'],
  ['The Lantern Went Out', 'Ashen Choir', 'Hollow Halls', 2019, 312, 'horror,mystery,dark'],
  ['Whispers in the Study', 'Mara Quill', 'Clue by Clue', 2021, 198, 'mystery,suspense'],
  ['Last Seen at Nine', 'Detective Static', 'Clue by Clue', 2021, 271, 'mystery,suspense,dark'],
  ['Cellar Door', 'The Hushed', 'Basement Tapes', 1998, 226, 'horror,dark'],
  ['Poison in the Teacup', 'Mara Quill', 'Clue by Clue', 2021, 254, 'mystery,dark,retro'],
  ['Fog Over Harrow Lane', 'Ashen Choir', 'Nocturne Files', 2014, 347, 'mystery,dark,chill'],
  ['Footsteps Upstairs', 'Vesper Lane', 'Hollow Halls', 2019, 189, 'horror,suspense'],
  ['Ballroom Alibi', 'Velvet Parlor', 'Masquerade', 1987, 265, 'mystery,retro,party'],
  ['Candle Wax', 'The Hushed', 'Basement Tapes', 1998, 301, 'horror,dark,sad'],
  ['Neon Sprint', 'Kito Wave', 'Overdrive', 2023, 182, 'workout,dance,party'],
  ['Lift Heavy', 'Ironbloom', 'Reps', 2020, 205, 'workout'],
  ['Pre-Game Pulse', 'Kito Wave', 'Overdrive', 2023, 214, 'party,dance,workout'],
  ['Disco Inferno Jr.', 'Velvet Parlor', 'Masquerade', 1979, 331, 'party,dance,retro'],
  ['Saturday Static', 'Glow Arcade', 'Pixel Heart', 2016, 198, 'party,dance,happy'],
  ['Sunburn Season', 'Coral Drive', 'Salt & Citrus', 2018, 224, 'summer,happy,chill'],
  ['Boardwalk Radio', 'Coral Drive', 'Salt & Citrus', 2018, 207, 'summer,happy,retro'],
  ['Paper Boats', 'Linden', 'Quiet Rooms', 2012, 256, 'chill,focus,sleep'],
  ['Library Hours', 'Linden', 'Quiet Rooms', 2012, 312, 'focus,chill'],
  ['Rain on Tin', 'Pale Meadow', 'Weather Notes', 2009, 278, 'chill,sad,sleep'],
  ['Slow Blue Morning', 'Pale Meadow', 'Weather Notes', 2009, 341, 'sleep,chill,sad'],
  ['Letters I Never Sent', 'Rowan Hale', 'Return to Sender', 2017, 237, 'sad,romantic'],
  ['Held Your Hand Once', 'Rowan Hale', 'Return to Sender', 2017, 219, 'sad,romantic'],
  ['Candlelit Kitchen', 'Juniper & Co', 'Evenings', 2022, 245, 'romantic,chill'],
  ['Dance With Me Slowly', 'Juniper & Co', 'Evenings', 2022, 288, 'romantic,retro'],
  ['Overpass', 'Glow Arcade', 'Pixel Heart', 2016, 176, 'focus,dance'],
  ['Highway Hum', 'Dust Cassette', 'Mile Marker', 1994, 262, 'chill,retro,happy'],
  ['Gas Station Sunrise', 'Dust Cassette', 'Mile Marker', 1994, 238, 'happy,retro,summer'],
  ['Tin Soldier March', 'Ironbloom', 'Reps', 2020, 193, 'workout,dark'],
  ['Golden Hour Again', 'Coral Drive', 'Salt & Citrus', 2018, 251, 'happy,summer,romantic'],
  ['Cassette Heart', 'Velvet Parlor', 'Masquerade', 1987, 227, 'retro,romantic,dance'],
  ['Deep Focus No. 4', 'Linden', 'Quiet Rooms', 2012, 405, 'focus,sleep'],
  ['Graveyard Shift', 'The Hushed', 'Basement Tapes', 1998, 214, 'horror,dark,suspense'],
  ['Open Windows', 'Pale Meadow', 'Weather Notes', 2009, 193, 'happy,chill'],
  ["Tomorrow's Headline", 'Detective Static', 'Clue by Clue', 2021, 229, 'mystery,suspense,focus'],
  ['Confetti Cannon', 'Glow Arcade', 'Pixel Heart', 2016, 171, 'party,happy,dance']
]

module.exports = async function seed() {
  if ((await Song.countDocuments()) > 0) return
  await Song.insertMany(
    data.map(([title, artist, album, year, duration, tags]) => ({
      title,
      artist,
      album,
      year,
      duration,
      tags: tags.split(',')
    }))
  )
  console.log('Seeded songs')
}
