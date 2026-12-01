import { useMemo } from 'react'
import QRCode from 'qrcode'

function buildPath(value) {
  const { modules } = QRCode.create(value, { errorCorrectionLevel: 'M' })
  let path = ''
  for (let row = 0; row < modules.size; row += 1) {
    for (let col = 0; col < modules.size; col += 1) {
      if (modules.get(row, col)) path += `M${col} ${row}h1v1h-1z`
    }
  }
  return { path, size: modules.size }
}

function QrCode({ value, label, className = '' }) {
  const { path, size } = useMemo(() => buildPath(value), [value])
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`-2 -2 ${size + 4} ${size + 4}`}
      shapeRendering="crispEdges"
      className={className}
    >
      <rect x="-2" y="-2" width={size + 4} height={size + 4} className="fill-white" />
      <path d={path} fill="currentColor" />
    </svg>
  )
}

export default QrCode
