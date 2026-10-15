'use client';

interface SkillRadarData {
  listening: number;
  speaking: number;
  vocabulary: number;
  grammar: number;
  pronunciation?: number;
  connectedSpeech?: number;
  reading?: number;
  writing?: number;
}

interface SkillRadarChartProps {
  data: SkillRadarData;
  size?: number;
  className?: string;
  showLabels?: boolean;
}

// 6 axes matching Image 4: Reading, Writing, Speaking, Listening, Grammar, Vocabulary
const AXES = [
  { key: 'reading', label: 'Reading', fallback: 70 },
  { key: 'writing', label: 'Writing', fallback: 60 },
  { key: 'speaking', label: 'Speaking', fallback: 75 },
  { key: 'listening', label: 'Listening', fallback: 85 },
  { key: 'grammar', label: 'Grammar', fallback: 55 },
  { key: 'vocabulary', label: 'Vocabulary', fallback: 65 },
] as const;

export default function SkillRadarChart({
  data,
  size = 280,
  className = '',
  showLabels = true,
}: SkillRadarChartProps) {
  const center = size / 2;
  const radius = (size / 2) * 0.65;
  const totalAxes = AXES.length;
  const angleStep = (Math.PI * 2) / totalAxes;

  // 5 concentric hexagonal rings (20%, 40%, 60%, 80%, 100%)
  const levels = [0.2, 0.4, 0.6, 0.8, 1.0];

  const getCoordinates = (index: number, valRatio: number) => {
    // Start at top (-PI/2)
    const angle = index * angleStep - Math.PI / 2;
    const r = radius * valRatio;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  // Build the user data polygon points
  const points = AXES.map((axis, i) => {
    const rawVal =
      data[axis.key as keyof SkillRadarData] ??
      (axis.key === 'reading' ? data.listening * 0.9 : data[axis.key as keyof SkillRadarData]) ??
      axis.fallback;
    const ratio = Math.max(0.18, Math.min(1.0, (rawVal as number) / 100));
    const { x, y } = getCoordinates(i, ratio);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className={`relative inline-flex flex-col items-center select-none ${className}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
        <defs>
          {/* Prismatic Gemstone Gradient */}
          <linearGradient id="prismGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#48CFAD" stopOpacity="0.7" />
            <stop offset="35%" stopColor="#4FC1E9" stopOpacity="0.65" />
            <stop offset="70%" stopColor="#FFCE54" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#FF7E90" stopOpacity="0.75" />
          </linearGradient>

          {/* Inner Crystal Facet Gradient */}
          <linearGradient id="facetGrad" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#48CFAD" stopOpacity="0.2" />
          </linearGradient>

          <filter id="gemGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer and Inner Hexagonal Grid Lines */}
        {levels.map((lvl) => {
          const polyPoints = AXES.map((_, i) => {
            const { x, y } = getCoordinates(i, lvl);
            return `${x},${y}`;
          }).join(' ');
          return (
            <polygon
              key={lvl}
              points={polyPoints}
              fill={lvl === 1.0 ? '#FDFBF7' : 'none'}
              fillOpacity={0.6}
              stroke="#E8E2D8"
              strokeWidth={lvl === 1.0 ? 1.8 : 1}
              strokeDasharray={lvl < 1.0 ? '3 3' : undefined}
            />
          );
        })}

        {/* Axis Spokes from Center */}
        {AXES.map((_, i) => {
          const { x, y } = getCoordinates(i, 1.0);
          return (
            <line
              key={i}
              x1={center}
              y1={center}
              x2={x}
              y2={y}
              stroke="#E8E2D8"
              strokeWidth="1.2"
            />
          );
        })}

        {/* Gemstone Prismatic Fill */}
        <polygon
          points={points}
          fill="url(#prismGrad)"
          stroke="#48CFAD"
          strokeWidth="2.5"
          filter="url(#gemGlow)"
          className="transition-all duration-700 ease-out"
        />

        {/* Facet Lines radiating from center to polygon vertices for 3D Diamond Cut */}
        {AXES.map((axis, i) => {
          const rawVal =
            data[axis.key as keyof SkillRadarData] ??
            (axis.key === 'reading' ? data.listening * 0.9 : data[axis.key as keyof SkillRadarData]) ??
            axis.fallback;
          const ratio = Math.max(0.18, Math.min(1.0, (rawVal as number) / 100));
          const { x, y } = getCoordinates(i, ratio);
          return (
            <line
              key={`facet-${i}`}
              x1={center}
              y1={center}
              x2={x}
              y2={y}
              stroke="#FFFFFF"
              strokeWidth="1.5"
              strokeOpacity="0.75"
            />
          );
        })}

        {/* Central Glowing Gem Diamond */}
        <polygon
          points={`${center},${center - 12} ${center + 10},${center} ${center},${center + 12} ${center - 10},${center}`}
          fill="url(#facetGrad)"
          stroke="#FFFFFF"
          strokeWidth="2"
        />

        {/* Gemstone Facet Vertices */}
        {AXES.map((axis, i) => {
          const rawVal =
            data[axis.key as keyof SkillRadarData] ??
            (axis.key === 'reading' ? data.listening * 0.9 : data[axis.key as keyof SkillRadarData]) ??
            axis.fallback;
          const ratio = Math.max(0.18, Math.min(1.0, (rawVal as number) / 100));
          const { x, y } = getCoordinates(i, ratio);
          return (
            <g key={axis.key}>
              <circle cx={x} cy={y} r="5.5" fill="#FFFFFF" stroke="#48CFAD" strokeWidth="2.5" />
              <circle cx={x} cy={y} r="2.5" fill="#FF7E90" />
            </g>
          );
        })}

        {/* Labels matching Image 4 */}
        {showLabels &&
          AXES.map((axis, i) => {
            const { x, y } = getCoordinates(i, 1.28);
            const rawVal =
              data[axis.key as keyof SkillRadarData] ??
              (axis.key === 'reading' ? Math.round(data.listening * 0.9) : data[axis.key as keyof SkillRadarData]) ??
              axis.fallback;
            return (
              <text
                key={axis.key}
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="central"
                className="fill-[#2D3436] text-[11px] font-extrabold tracking-tight"
              >
                {axis.label}
                {axis.key === 'speaking' && (
                  <tspan className="fill-[#48CFAD] text-[10px] ml-1"> ({rawVal}%)</tspan>
                )}
              </text>
            );
          })}
      </svg>
    </div>
  );
}
