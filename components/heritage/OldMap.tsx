import { MAP_BORDER, sheetPoint, smoothPath } from "@/lib/oldMap";

export type MapPin = { id: string; longitude: number; latitude: number; name: string; side: "west" | "east"; drop: number };

const land = smoothPath(MAP_BORDER);
const coast = smoothPath(MAP_BORDER.slice(0, 16), false);
const lake = smoothPath([[35.53, 32.89], [35.6, 32.89], [35.64, 32.82], [35.62, 32.73], [35.57, 32.7], [35.54, 32.77], [35.51, 32.84]]); // بحيرة طبريا
const deadSea = smoothPath([[35.5, 31.76], [35.57, 31.75], [35.59, 31.62], [35.56, 31.48], [35.55, 31.34], [35.46, 31.36], [35.44, 31.27], [35.5, 31.22], [35.46, 31.05], [35.39, 31.06], [35.37, 31.22], [35.4, 31.42], [35.46, 31.6]]);
const river =
  smoothPath([[35.62, 33.2], [35.6, 33.05], [35.62, 32.95], [35.61, 32.89]], false) +
  smoothPath([[35.57, 32.7], [35.56, 32.58], [35.57, 32.42], [35.55, 32.25], [35.54, 32.08], [35.52, 31.95], [35.55, 31.84], [35.54, 31.76]], false); // نهر الأردن

// خريطة فلسطين القديمة: الأرض والبحر والأنهار والبوصلة، ونقطة لكل مدينة فيها معلم (الدبوس والخيط بيترسموا فوقها)
export function OldMap({ pins, className }: { pins: MapPin[]; className: string }) {
  return (
    <svg className={className} viewBox="0 50 434 1312" role="img" aria-label="خريطة فلسطين">
      <defs>
        <filter id="rough" x="-30%" y="-5%" width="160%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves={3} seed={4} />
          <feDisplacementMap in="SourceGraphic" scale={9} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <mask id="sea" maskUnits="userSpaceOnUse" x="-400" y="0" width="1200" height="1500">
          <rect x="-400" width="1200" height="1500" fill="#fff" />
          <path d={land} fill="#000" />
        </mask>
        <clipPath id="in">
          <path d={land} />
        </clipPath>
      </defs>
      <g filter="url(#rough)">
        <g mask="url(#sea)" fill="none" stroke="#3F6660">
          {[[64, 0.16], [46, 0.22], [30, 0.3], [16, 0.42]].map(([width, opacity]) => (
            <path key={width} d={coast} strokeWidth={width + 3} strokeOpacity={opacity * 0.35} />
          ))}
        </g>
        <path d={land} fill="#D9B77C" fillOpacity=".55" />
        <g clipPath="url(#in)">
          <path d={land} fill="none" stroke="#8A1F30" strokeOpacity=".34" strokeWidth="26" />
        </g>
        <path d={land} fill="none" stroke="#4A2A18" strokeWidth="5" strokeLinejoin="round" />
        <path d={river} fill="none" stroke="#3F6660" strokeWidth="5" strokeLinecap="round" />
        <path d={lake} fill="#8FB0A6" stroke="#3F6660" strokeWidth="4" />
        <path d={deadSea} fill="#8FB0A6" stroke="#3F6660" strokeWidth="4" />
      </g>
      <text transform="translate(52 300) rotate(-74)" fontSize="40" textAnchor="middle" fillOpacity=".8" letterSpacing="0">البحر المتوسط</text>
      <text transform="translate(208 900)" fontSize="38" textAnchor="middle" fillOpacity=".75">النقب</text>
      <g transform="translate(368 1215) scale(.9)" fill="none" stroke="#5B3A22" strokeWidth="3">
        <circle r="64" />
        <circle r="56" strokeWidth="1.5" />
        <g fill="#5B3A22" stroke="none">
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <path transform={`rotate(${i * 90})`} d="M0-80L13-13L0 0Z" />
              <path transform={`rotate(${i * 90})`} d="M0-80L-13-13L0 0Z" fillOpacity=".45" />
              <path transform={`rotate(${i * 90 + 45}) scale(.62)`} d="M0-80L13-13L0 0L-13-13Z" fillOpacity=".6" />
            </g>
          ))}
        </g>
        <text y="-94" fontSize="40" textAnchor="middle" stroke="none">ش</text>
      </g>
      {pins.map(({ id, longitude, latitude, name, side, drop }) => {
        const [x, y] = sheetPoint([longitude, latitude]);
        return (
          <g key={id}>
            <circle data-pt={id} cx={x} cy={y} r="3" fill="#4A2A18" />
            <text data-place x={x + (side === "west" ? -30 : 30)} y={y + drop} direction="rtl" textAnchor={side === "west" ? "start" : "end"}>
              {name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
