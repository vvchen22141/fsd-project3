import { useApp } from '../AppContext'
import { formatTime } from '../format'
import Cover from './Cover'

export default function SongTable({ songs, renderAction, empty = 'No songs to show yet' }) {
  const { playSong, current } = useApp()

  if (songs.length === 0) return <p className="muted pad">{empty}</p>

  return (
    <div className="table-wrap">
      <table className="songs">
        <thead>
          <tr>
            <th>Title</th>
            <th>Album</th>
            <th className="n">Year</th>
            <th className="n">Time</th>
            {renderAction && <th></th>}
          </tr>
        </thead>
        <tbody>
          {songs.map((song, i) => (
            <tr key={song._id} className={current?._id === song._id ? 'row-active' : ''}>
              <td>
                <button className="title-cell" onClick={() => playSong(songs, i)} aria-label={`Play ${song.title}`}>
                  <Cover song={song} />
                  <span>
                    <strong>{song.title}</strong>
                    <small>{song.artist}</small>
                  </span>
                </button>
              </td>
              <td>{song.album}</td>
              <td className="n">{song.year}</td>
              <td className="n">{formatTime(song.duration)}</td>
              {renderAction && <td className="action">{renderAction(song)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
