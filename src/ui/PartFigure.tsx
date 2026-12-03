import type { Illustration } from '../domain/types.ts'

export function PartFigure({ kind, frame = 0 }: { kind: Illustration; frame?: number }) {
  const shift = frame === 0 ? 0 : 10
  return (
    <svg viewBox="0 0 320 240" role="presentation">
      <rect width="320" height="240" fill="#e4e7e9" />
      <path d="M16 16h40M16 16v40M304 224h-40M304 224v-40" fill="none" stroke="#26529a" strokeWidth="2" />
      <g transform={`translate(${shift} 0)`}>
        {kind === 'pads' ? <Pads /> : null}
        {kind === 'rotor' ? <Rotor /> : null}
        {kind === 'filter-oil' ? <Canister /> : null}
        {kind === 'filter-air' ? <PanelFilter /> : null}
        {kind === 'filter-fuel' ? <InlineFilter /> : null}
        {kind === 'oil' ? <Jug /> : null}
        {kind === 'shock' ? <Shock /> : null}
        {kind === 'plugs' ? <Plugs /> : null}
        {kind === 'joint' ? <Joint /> : null}
        {kind === 'pump' ? <Pump /> : null}
        {kind === 'gasket' ? <Gasket /> : null}
        {kind === 'sensor' ? <Sensor /> : null}
        {kind === 'belt' ? <Belt /> : null}
        {kind === 'mat' ? <Mat /> : null}
        {kind === 'wiper' ? <Wiper /> : null}
        {kind === 'bulb' ? <Bulb /> : null}
        {kind === 'charger' ? <Charger /> : null}
      </g>
    </svg>
  )
}

function Pads() {
  return (
    <g fill="none" stroke="#0c1f3b" strokeWidth="3">
      <path d="M78 70h70c18 0 28 16 28 36v48c0 10-8 16-18 16H96c-16 0-28-8-28-22V96c0-16 4-26 10-26z" fill="#ffffff" />
      <path d="M168 78h62c14 0 22 12 22 28v52c0 12-8 18-20 18h-46c-12 0-20-8-20-20V96c0-12 2-18 2-18z" fill="#d0d6da" />
      <path d="M98 108h48M102 128h40M190 112h40M194 132h32" stroke="#ceb34b" strokeWidth="4" />
    </g>
  )
}

function Rotor() {
  return (
    <g fill="none" stroke="#0c1f3b" strokeWidth="3">
      <circle cx="160" cy="120" r="78" fill="#bac0c2" />
      <circle cx="160" cy="120" r="28" fill="#f5f7f9" />
      <circle cx="160" cy="120" r="8" fill="#0c1f3b" stroke="none" />
      <path d="M160 52v18M160 170v18M92 120h18M210 120h18" stroke="#765c1c" />
      <circle cx="160" cy="120" r="58" stroke="#9b9b9b" strokeDasharray="4 6" />
    </g>
  )
}

function Canister() {
  return (
    <g fill="none" stroke="#0c1f3b" strokeWidth="3">
      <rect x="118" y="48" width="84" height="18" rx="2" fill="#ceb34b" stroke="#765c1c" />
      <rect x="104" y="66" width="112" height="120" fill="#ffffff" />
      <path d="M104 96h112M104 126h112M104 156h112" stroke="#9b9b9b" />
      <rect x="132" y="186" width="56" height="16" fill="#0c1f3b" />
    </g>
  )
}

function PanelFilter() {
  return (
    <g fill="none" stroke="#0c1f3b" strokeWidth="3">
      <rect x="54" y="58" width="212" height="124" fill="#ffffff" />
      <path d="M78 58v124M110 58v124M142 58v124M174 58v124M206 58v124M238 58v124" stroke="#9b9b9b" />
      <rect x="54" y="58" width="212" height="16" fill="#0c1f3b" />
    </g>
  )
}

function InlineFilter() {
  return (
    <g fill="none" stroke="#0c1f3b" strokeWidth="3">
      <path d="M36 120h48" />
      <rect x="84" y="78" width="152" height="84" fill="#ffffff" />
      <path d="M108 78v84M140 78v84M172 78v84M204 78v84" stroke="#ceb34b" />
      <path d="M236 120h48" />
    </g>
  )
}

function Jug() {
  return (
    <g fill="none" stroke="#0c1f3b" strokeWidth="3">
      <path d="M128 46h40l16 22H112z" fill="#ceb34b" stroke="#765c1c" />
      <rect x="108" y="68" width="104" height="122" fill="#ffffff" />
      <path d="M108 150h104" stroke="#9b9b9b" />
      <path d="M132 108h56M148 92v32" stroke="#0c1f3b" />
    </g>
  )
}

function Shock() {
  return (
    <g fill="none" stroke="#0c1f3b" strokeWidth="3">
      <circle cx="160" cy="42" r="14" fill="#ffffff" />
      <path d="M160 56v28" />
      <rect x="132" y="84" width="56" height="92" fill="#d0d6da" />
      <rect x="144" y="96" width="32" height="48" fill="#ffffff" />
      <path d="M160 176v28" />
      <path d="M132 214h56" strokeWidth="6" />
    </g>
  )
}

function Plugs() {
  return (
    <g fill="none" stroke="#0c1f3b" strokeWidth="3">
      {[70, 130, 190, 250].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <rect x="-14" y="48" width="28" height="22" fill="#ceb34b" stroke="#765c1c" />
          <rect x="-10" y="70" width="20" height="70" fill="#ffffff" />
          <path d="M-6 140h12l-6 36z" fill="#d0d6da" />
        </g>
      ))}
    </g>
  )
}

function Joint() {
  return (
    <g fill="none" stroke="#0c1f3b" strokeWidth="3">
      <circle cx="118" cy="120" r="36" fill="#ffffff" />
      <circle cx="118" cy="120" r="12" fill="#0c1f3b" stroke="none" />
      <path d="M150 120h92" strokeWidth="10" />
      <path d="M230 96v48" strokeWidth="8" />
    </g>
  )
}

function Pump() {
  return (
    <g fill="none" stroke="#0c1f3b" strokeWidth="3">
      <circle cx="148" cy="124" r="58" fill="#d0d6da" />
      <circle cx="148" cy="124" r="18" fill="#f5f7f9" />
      <rect x="196" y="78" width="70" height="36" fill="#ffffff" />
      <path d="M206 96h50" stroke="#ceb34b" strokeWidth="4" />
      <path d="M148 66V42h36" />
    </g>
  )
}

function Gasket() {
  return (
    <g fill="none" stroke="#0c1f3b" strokeWidth="3">
      <rect x="70" y="48" width="180" height="144" fill="#ffffff" />
      <rect x="98" y="76" width="124" height="88" />
      <circle cx="86" cy="64" r="6" fill="#0c1f3b" stroke="none" />
      <circle cx="234" cy="64" r="6" fill="#0c1f3b" stroke="none" />
      <circle cx="86" cy="176" r="6" fill="#0c1f3b" stroke="none" />
      <circle cx="234" cy="176" r="6" fill="#0c1f3b" stroke="none" />
    </g>
  )
}

function Sensor() {
  return (
    <g fill="none" stroke="#0c1f3b" strokeWidth="3">
      <rect x="138" y="36" width="44" height="28" fill="#0c1f3b" />
      <path d="M150 64h20v24h-20z" fill="#ceb34b" stroke="#765c1c" />
      <rect x="146" y="88" width="28" height="70" fill="#ffffff" />
      <path d="M146 158l14 40 14-40" fill="#d0d6da" />
    </g>
  )
}

function Belt() {
  return (
    <g fill="none" stroke="#0c1f3b" strokeWidth="3">
      <circle cx="104" cy="92" r="34" fill="#d0d6da" />
      <circle cx="222" cy="86" r="26" fill="#d0d6da" />
      <circle cx="170" cy="170" r="30" fill="#d0d6da" />
      <path d="M78 70c40-40 130-36 166-6M248 100c-6 50-40 92-80 100M140 194c-40 4-84-32-70-80" strokeWidth="8" stroke="#0c1f3b" />
      <circle cx="104" cy="92" r="8" fill="#ceb34b" stroke="#765c1c" />
      <circle cx="222" cy="86" r="6" fill="#ceb34b" stroke="#765c1c" />
      <circle cx="170" cy="170" r="7" fill="#ceb34b" stroke="#765c1c" />
    </g>
  )
}

function Mat() {
  return (
    <g fill="none" stroke="#0c1f3b" strokeWidth="3">
      <path d="M92 44h120l14 22v124c0 8-6 14-14 14H92c-8 0-14-6-14-14V58c0-8 6-14 14-14z" fill="#d0d6da" />
      <path d="M100 76h104M100 98h104M100 120h104M100 142h104M100 164h104" stroke="#26529a" strokeWidth="4" />
      <rect x="226" y="88" width="40" height="80" fill="#ffffff" />
      <path d="M234 104h24M234 120h24M234 136h24M234 152h24" stroke="#9b9b9b" />
    </g>
  )
}

function Wiper() {
  return (
    <g fill="none" stroke="#0c1f3b" strokeWidth="3">
      <path d="M40 150L270 72" strokeWidth="10" stroke="#0c1f3b" />
      <path d="M46 162L276 84" strokeWidth="4" stroke="#9b9b9b" />
      <path d="M150 112l18 40" strokeWidth="6" />
      <rect x="156" y="150" width="26" height="18" fill="#ceb34b" stroke="#765c1c" />
      <path d="M60 196L216 144" strokeWidth="8" stroke="#26529a" />
    </g>
  )
}

function Bulb() {
  return (
    <g fill="none" stroke="#0c1f3b" strokeWidth="3">
      <path d="M160 40c-34 0-56 26-56 56 0 22 14 36 24 48h64c10-12 24-26 24-48 0-30-22-56-56-56z" fill="#ffffff" />
      <path d="M144 96c8 10 24 10 32 0M160 106v38" stroke="#ceb34b" strokeWidth="4" />
      <rect x="128" y="144" width="64" height="16" fill="#bac0c2" />
      <rect x="132" y="160" width="56" height="16" fill="#d0d6da" />
      <path d="M140 176h40l-8 22h-24z" fill="#0c1f3b" />
    </g>
  )
}

function Charger() {
  return (
    <g fill="none" stroke="#0c1f3b" strokeWidth="3">
      <path d="M126 44h68v38l-10 96h-48l-10-96z" fill="#0c1f3b" />
      <rect x="140" y="56" width="14" height="8" fill="#ffffff" stroke="none" />
      <rect x="166" y="56" width="14" height="8" fill="#ffffff" stroke="none" />
      <circle cx="160" cy="100" r="6" fill="#2194cc" stroke="none" />
      <path d="M144 178h32v20h-32z" fill="#bac0c2" />
      <path d="M160 198v14" strokeWidth="6" stroke="#ceb34b" />
    </g>
  )
}
