export default function Cover({ song, size = 44 }) {
  if (song?.artwork) {
    return <img className="cover" src={song.artwork} alt="" width={size} height={size} style={{ objectFit: 'cover' }} />
  }
  const seed = [...(song?.album || song?.title || 'x')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7)
  const style = {
    width: size,
    height: size,
    background: `linear-gradient(135deg, hsl(${seed} 70% 52%), hsl(${(seed + 70) % 360} 65% 22%))`
  }
  return <div className="cover" style={style} aria-hidden="true" />
}
