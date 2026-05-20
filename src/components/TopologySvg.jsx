export function TopologySvg({ scenario, width = 230, height = 55 }) {
  if (!scenario) return (
    <svg width={width} height={height}>
      <text x={width/2} y={height/2+4} fill="#484f58" fontSize="10" fontFamily="monospace" textAnchor="middle">
        シナリオを選択
      </text>
    </svg>
  )

  const getNodes = () => {
    if (scenario.topoType === 'mux') return ['装置①', 'Mux', 'DeMux', '装置②']
    if (scenario.topoType === 'custom' && scenario.customNodes) return scenario.customNodes
    return ['CPE', 'ローゼット', 'MDF', 'PP', '事業者装置']
  }

  const nodes = getNodes()
  const n = nodes.length
  const nW = 38, nH = 18
  const sp = Math.min((width - 16) / (n || 1), 48)
  const totalW = (n - 1) * sp + nW
  const sx = (width - totalW) / 2
  const cy = Math.floor(height / 2) - 5

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {nodes.slice(0, -1).map((_, i) => (
        <line
          key={i}
          x1={sx + i * sp + nW} y1={cy + 9}
          x2={sx + (i + 1) * sp} y2={cy + 9}
          stroke="#30363d" strokeWidth="1.5" strokeDasharray="3,2"
        />
      ))}
      {nodes.map((name, i) => {
        const x = sx + i * sp
        const short = name.length > 4 ? name.slice(0, 4) : name
        return (
          <g key={i}>
            <rect x={x} y={cy} width={nW} height={nH} rx="3" fill="#1c2333" stroke="#484f58" strokeWidth="1" />
            <text x={x + nW / 2} y={cy + 12} fill="#e6edf3" fontSize="8" fontFamily="monospace" fontWeight="600" textAnchor="middle">
              {short}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
