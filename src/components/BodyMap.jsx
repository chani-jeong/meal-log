import SHAPES from './bodyMapShapes.js';
import { organRisks } from '../lib/bodyRisk.js';

const LABELS = {
  heart: '심장',
  vessels: '혈관',
  brain: '뇌',
  liver: '간',
  kidneys: '신장',
  stomach: '위',
  body: '근육·전신',
};
const ORDER = ['heart', 'vessels', 'brain', 'liver', 'kidneys', 'stomach', 'body'];

// 기준 초과 등으로 부담이 생긴 부위를 붉게 겹쳐 그립니다. 투명도가 부담의 크기입니다.
function Hot({ d, line = false, risk }) {
  return (
    <path
      d={d}
      className={line ? 'bm-hot-line' : 'bm-hot-fill'}
      style={{ opacity: risk }}
      filter="url(#bm-glow)"
    />
  );
}

export default function BodyMap({ percent }) {
  const risks = organRisks(percent);
  const list = ORDER.map((key) => ({ key, label: LABELS[key], value: risks[key] }))
    .filter((item) => item.value > 0.05)
    .sort((a, b) => b.value - a.value);

  return (
    <div className="glass body-card">
      <svg className="body-svg" viewBox="0 0 300 640" role="img" aria-label="장기별 영양 부담 시각화">
        <defs>
          <linearGradient id="bm-body" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor="#8fc4ff" stopOpacity="0.24" />
            <stop offset="0.5" stopColor="#3a7ae6" stopOpacity="0.10" />
            <stop offset="1" stopColor="#1d4fb8" stopOpacity="0.20" />
          </linearGradient>
          <linearGradient id="bm-rim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.75" />
            <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.16" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.5" />
          </linearGradient>
          <linearGradient id="bm-organ" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.10" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.03" />
          </linearGradient>
          <radialGradient id="bm-hot" cx="0.4" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#ff8a96" />
            <stop offset="0.55" stopColor="#ff3347" />
            <stop offset="1" stopColor="#8f0a1d" />
          </radialGradient>
          <filter id="bm-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <clipPath id="bm-clip">
            <path d={SHAPES.body} />
          </clipPath>
        </defs>

        <g>
          <path d={SHAPES.body} fill="url(#bm-body)" stroke="url(#bm-rim)" strokeWidth="1.1" />
          {risks.body > 0 && <Hot d={SHAPES.body} risk={risks.body} />}
        </g>

        <g className="bm-ctx">
          <ellipse cx="122" cy="246" rx="22" ry="40" fill="url(#bm-organ)" stroke="rgba(200,235,255,0.42)" strokeWidth="1" />
          <ellipse cx="180" cy="246" rx="21" ry="38" fill="url(#bm-organ)" stroke="rgba(200,235,255,0.42)" strokeWidth="1" />
        </g>

        <g clipPath="url(#bm-clip)">
          <path className="bm-line" d={SHAPES.aorta} strokeWidth="4" />
          <path className="bm-line" d={SHAPES.pulm} strokeWidth="3" />
          <path className="bm-line" d={SHAPES.vcava} strokeWidth="3.5" />
          <Hot d={SHAPES.aorta} line risk={risks.vessels} />
          <Hot d={SHAPES.pulm} line risk={risks.vessels} />
          <Hot d={SHAPES.vcava} line risk={risks.vessels} />
        </g>

        <g>
          <path className="bm-fill" d={SHAPES.heart} />
          <Hot d={SHAPES.heart} risk={risks.heart} />
        </g>

        <g>
          <path className="bm-fill" d={SHAPES.liver} />
          <Hot d={SHAPES.liver} risk={risks.liver} />
        </g>
        <g>
          <path className="bm-fill" d={SHAPES.stomach} />
          <Hot d={SHAPES.stomach} risk={risks.stomach} />
        </g>
        <g>
          <path className="bm-fill" d={SHAPES.panc} />
        </g>
        <g>
          <ellipse className="bm-fill" cx="124" cy="372" rx="9" ry="14" />
          <ellipse className="bm-fill" cx="176" cy="372" rx="9" ry="14" />
          <Hot d="M115 372 a9 14 0 1 0 18 0 a9 14 0 1 0 -18 0" risk={risks.kidneys} />
          <Hot d="M167 372 a9 14 0 1 0 18 0 a9 14 0 1 0 -18 0" risk={risks.kidneys} />
        </g>
        <path className="bm-line thin" d={SHAPES.intest} strokeWidth="7" />

        <g>
          <path className="bm-fill" d={SHAPES.brain} />
          <path className="bm-line thin" d={SHAPES.gyri} />
          <Hot d={SHAPES.brain} risk={risks.brain} />
        </g>
      </svg>

      <div className="body-legend">
        <p className="body-title">장기별 부담</p>
        {list.length === 0 ? (
          <p className="body-ok">모든 장기가 기준 안에 있어요</p>
        ) : (
          <ul className="body-list">
            {list.map((item) => (
              <li key={item.key}>
                <span className="body-name">{item.label}</span>
                <span className="body-track">
                  <span className="body-fill" style={{ width: `${Math.round(item.value * 100)}%` }} />
                </span>
                <span className="body-pct">{Math.round(item.value * 100)}%</span>
              </li>
            ))}
          </ul>
        )}
        <p className="body-note">참고용 시각화입니다. 진단이 아닙니다.</p>
      </div>
    </div>
  );
}
