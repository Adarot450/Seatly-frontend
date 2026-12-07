import { QRCodeSVG } from 'qrcode.react'

// Dark modules on white with a two-module quiet zone, so phone cameras and door scanners read it reliably.
function QrCode({ value, label, className = '' }) {
  return (
    <QRCodeSVG
      value={value}
      title={label}
      role="img"
      aria-label={label}
      level="M"
      marginSize={2}
      fgColor="#261816"
      bgColor="#ffffff"
      className={className}
    />
  )
}

export default QrCode
