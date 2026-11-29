// Hand-drawn SVG (no chart library): one petal per aspect around "you".
// A petal's size and fill show how much of that aspect you've explored (0–3).
type Petal = { id: string; label: string; explored: number }

export function AspectPetals({
  petals,
  color,
  selected,
  onSelect,
}: {
  petals: Petal[]
  color: string
  selected?: string
  onSelect?: (id: string) => void
}) {
  const n = petals.length
  const cx = 200
  const cy = 145
  const labelRadius = 128
  const summary = petals.map((p) => `${p.label}: ${['not explored yet', 'a little', 'some', 'well explored'][p.explored]}`).join('; ')
  return (
    <svg viewBox="0 0 400 285" className="petals" role="img" aria-label={`How much you've explored each part. ${summary}`}>
      {petals.map((p, i) => {
        const angle = (360 / n) * i - 90
        const len = 24 + p.explored * 11
        const rad = (angle * Math.PI) / 180
        const lx = cx + Math.cos(rad) * labelRadius
        const ly = cy + Math.sin(rad) * labelRadius
        const isSel = p.id === selected
        return (
          <g key={p.id} onClick={() => onSelect?.(p.id)} style={{ cursor: onSelect ? 'pointer' : undefined }}>
            <ellipse
              cx={cx + Math.cos(rad) * len}
              cy={cy + Math.sin(rad) * len}
              rx={len}
              ry={Math.max(12, 22 - n)}
              transform={`rotate(${angle} ${cx + Math.cos(rad) * len} ${cy + Math.sin(rad) * len})`}
              fill={color}
              fillOpacity={p.explored ? 0.25 + p.explored * 0.22 : 0.06}
              stroke={color}
              strokeWidth={isSel ? 3 : 1.5}
              strokeDasharray={p.explored ? undefined : '4 4'}
              style={{ mixBlendMode: 'multiply' }}
            />
            <text
              x={lx}
              y={ly}
              textAnchor={Math.abs(Math.cos(rad)) < 0.3 ? 'middle' : Math.cos(rad) > 0 ? 'start' : 'end'}
              dominantBaseline="middle"
              className={`petal-label ${isSel ? 'petal-label-on' : ''}`}
            >
              {p.label}
            </text>
          </g>
        )
      })}
      <circle cx={cx} cy={cy} r={17} fill="var(--navy)" />
      <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="middle" className="petal-center">
        you
      </text>
    </svg>
  )
}
