import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Log in',
  description: 'Sign in or create an account.',
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'row',
      }}
    >
      {/* ── Left: Flow Field Panel ── */}
      <div
        style={{
          display: 'none',
          position: 'relative',
          overflow: 'hidden',
          flex: '0 0 50%',
          width: '50%',
        }}
        className="lg-left-panel"
      >
        <FlowFieldBackground />
      </div>

      {/* ── Right: Auth Form ── */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#ffffff',
          padding: '48px 24px',
          minHeight: '100vh',
        }}
      >
        {children}
      </div>

      <style>{`
        @media (min-width: 1024px) {
          .lg-left-panel {
            display: block !important;
          }
        }
      `}</style>
    </div>
  );
}

// ─── Flow Field Background ────────────────────────────────────────────────────

function FlowFieldBackground() {
  const arrows = generateArrows(22, 30);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'linear-gradient(145deg, #c8dfe2 0%, #daeaec 30%, #b8d8dc 60%, #a0cdd2 100%)',
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 660 920"
        preserveAspectRatio="xMidYMid slice"
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <radialGradient id="blob1" cx="58%" cy="36%" r="42%">
            <stop offset="0%" stopColor="#00c8d8" stopOpacity="0.82" />
            <stop offset="60%" stopColor="#00b8cc" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#00b8cc" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="blob2" cx="22%" cy="62%" r="38%">
            <stop offset="0%" stopColor="#6ee8f0" stopOpacity="0.60" />
            <stop offset="100%" stopColor="#6ee8f0" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="blob3" cx="68%" cy="82%" r="32%">
            <stop offset="0%" stopColor="#00b0c8" stopOpacity="0.50" />
            <stop offset="100%" stopColor="#00b0c8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="blob4" cx="8%" cy="10%" r="25%">
            <stop offset="0%" stopColor="#80dce8" stopOpacity="0.40" />
            <stop offset="100%" stopColor="#80dce8" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="383" cy="331" rx="290" ry="230" fill="url(#blob1)" />
        <ellipse cx="145" cy="571" rx="230" ry="190" fill="url(#blob2)" />
        <ellipse cx="449" cy="755" rx="200" ry="165" fill="url(#blob3)" />
        <ellipse cx="53" cy="92" rx="160" ry="130" fill="url(#blob4)" />

        <g>{arrows}</g>
      </svg>
    </div>
  );
}

// ─── Arrow Generator (stable, SSR-safe) ──────────────────────────────────────

function generateArrows(cols: number, rows: number) {
  const W = 660;
  const H = 920;
  const cw = W / cols;
  const ch = H / rows;

  const pseudoRand = (i: number, j: number) =>
    ((Math.sin(i * 127.1 + j * 311.7) * 43758.5453) % 1 + 1) % 1;

  const elements: React.ReactNode[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = c * cw + cw / 2;
      const cy = r * ch + ch / 2;

      const nx = (cx / W - 0.5) * 2;
      const ny = (cy / H - 0.5) * 2;
      const angle =
        Math.atan2(
          ny + Math.sin(nx * 3.2 + 0.8),
          nx + Math.cos(ny * 2.6 + 0.4),
        ) *
        (180 / Math.PI);

      const rand1 = pseudoRand(r, c);
      const rand2 = pseudoRand(c, r + 7);
      const len = 7 + rand1 * 5;
      const opacity = 0.22 + rand2 * 0.48;

      elements.push(
        <line
          key={`a-${r}-${c}`}
          x1={cx - len * 0.35}
          y1={cy}
          x2={cx + len * 0.65}
          y2={cy}
          stroke="white"
          strokeWidth="1.1"
          strokeLinecap="round"
          opacity={opacity}
          transform={`rotate(${angle}, ${cx}, ${cy})`}
        />,
      );
    }
  }

  return elements;
}