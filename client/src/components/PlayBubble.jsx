import { Pause, Play } from 'lucide-react'

// The signature glass bubble. Every play action uses it, and nothing else does.
export default function PlayBubble({ playing = false, label, small = false, ...props }) {
  const Icon = playing ? Pause : Play
  const size = small ? 14 : 18
  const bubble = (
    <span className={`bubble-btn${small ? ' small' : ''}`} aria-hidden={label ? 'true' : undefined}>
      <Icon size={size} strokeWidth={1.5} style={playing ? undefined : { marginLeft: 2 }} />
    </span>
  )

  if (label) {
    return (
      <button type="button" className="play-label" {...props}>
        {bubble}
        {label}
      </button>
    )
  }

  return (
    <button type="button" className={`bubble-btn${small ? ' small' : ''}`} {...props}>
      <Icon size={size} strokeWidth={1.5} style={playing ? undefined : { marginLeft: 2 }} />
    </button>
  )
}
