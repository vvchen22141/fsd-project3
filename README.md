# Muify

A playlist mixer with shuffle modes and playlist generators that regular music apps do not have.

## Features

- Shuffle by song length or release year (ascending, descending, or mixed within buckets)
- Roulette: spin a wheel to pick songs one at a time and build a playlist
- Prompt mix: describe a theme such as "murder mystery" and get a matching playlist
- Library with search, sorting and deleting songs, plus a search box that adds real songs from the iTunes Search API
- Real 30 second previews play from the player bar, with album artwork
- Save, rename and delete playlists, remove songs from them
- Player bar with queue, next and previous

## Stack

React, React Router, Axios, Vite, Node, Express, MongoDB, Mongoose

## Run locally

You need Node 18+ and a MongoDB connection string (local or MongoDB Atlas).

```
cd server
npm install
cp .env.example .env
npm start
```

In a second terminal:

```
cd client
npm install
npm run dev
```

Open http://localhost:5173. The first time the server connects to an empty database it loads real songs from the iTunes Search API, which takes about a minute. To wipe the songs and playlists and load a fresh set, run `npm run reseed` in `server/`.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| GET | /api/songs | List songs, supports `q`, `sort`, `dir` |
| GET | /api/songs/stats | Totals for the home page |
| GET | /api/itunes/search | Search iTunes, query `term` |
| POST | /api/songs | Add a song to the library |
| DELETE | /api/songs/:id | Delete a song |
| GET | /api/shuffle | Query `by=length\|year`, `dir=asc\|desc\|mix` |
| GET | /api/roulette/wheel | Random wheel of songs, `exclude` and `size` |
| POST | /api/roulette/spin | Pick a winning index for a wheel |
| POST | /api/generate | Body `{ prompt, limit }` returns matching songs |
| GET | /api/playlists | List playlists |
| GET | /api/playlists/:id | One playlist |
| POST | /api/playlists | Create from song ids |
| PUT | /api/playlists/:id | Rename |
| DELETE | /api/playlists/:id | Delete |
| DELETE | /api/playlists/:id/songs/:songId | Remove a song |
