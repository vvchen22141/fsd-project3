import { Music } from 'lucide-react'

export default function Cover({ song, size = 44 }) {
  if (song?.artwork) {
    return <img className="cover" src={song.artwork} alt="" width={size} height={size} style={{ objectFit: 'cover' }} />
  }
  return (
    <div className="cover empty" style={{ width: size, height: size }} aria-hidden="true">
      <Music size={Math.max(14, Math.round(size * 0.4))} strokeWidth={1.5} />
    </div>
  )
}
