// ━━━━ shared.jsx ━━━━

// Shared visual primitives used across the three direction studies.
// Topo contours, scale bars, north arrows, crosshairs, image-plate placeholders.

// Topographic contour lines (SVG path stack). Looks like a real contour map
// when used as a background. Generated deterministically from a seeded noise
// so it stays consistent across renders.
function TopoLines({ stroke = 'rgba(15,27,51,0.10)', width = '100%', height = '100%', density = 8, seed = 7, style = {} }) {
  // Pre-baked offset paths — concentric organic blobs. Each is a smooth
  // closed curve with slight noise so they read as terrain contours.
  const paths = React.useMemo(() => {
    const out = [];
    const cx = 600, cy = 400;
    let s = seed;
    const rand = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    for (let i = 0; i < density; i++) {
      const r = 80 + i * 55;
      const pts = [];
      const N = 64;
      for (let j = 0; j < N; j++) {
        const a = (j / N) * Math.PI * 2;
        const wob = (rand() - 0.5) * 22 + Math.sin(a * 3 + i) * 14 + Math.cos(a * 2 + i * 0.7) * 10;
        const rr = r + wob;
        pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.7]);
      }
      const d = pts.map((p, k) => (k === 0 ? `M${p[0].toFixed(1)},${p[1].toFixed(1)}` : `L${p[0].toFixed(1)},${p[1].toFixed(1)}`)).join(' ') + ' Z';
      out.push(d);
    }
    return out;
  }, [density, seed]);
  return (
    <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice"
      style={{ width, height, display: 'block', pointerEvents: 'none', ...style }}>
      {paths.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={stroke} strokeWidth={i % 4 === 0 ? 1.1 : 0.55} />
      ))}
    </svg>
  );
}

// Map graticule (lat/long grid). Thin lines + labelled tick marks.
function Graticule({ stroke = 'rgba(15,27,51,0.15)', label = 'rgba(15,27,51,0.5)', cols = 8, rows = 6, style = {} }) {
  const lines = [];
  for (let i = 1; i < cols; i++) {
    const x = (i / cols) * 100;
    lines.push(<line key={`v${i}`} x1={`${x}%`} y1="0" x2={`${x}%`} y2="100%" stroke={stroke} strokeWidth="0.5" />);
  }
  for (let i = 1; i < rows; i++) {
    const y = (i / rows) * 100;
    lines.push(<line key={`h${i}`} x1="0" y1={`${y}%`} x2="100%" y2={`${y}%`} stroke={stroke} strokeWidth="0.5" />);
  }
  return (
    <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', ...style }}>
      {lines}
    </svg>
  );
}

// Scale bar — proper cartographic scale (alternating black/white segments + label)
function ScaleBar({ color = '#0F1B33', label = '0   50   100m', style = {} }) {
  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', gap: 4, fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color, letterSpacing: 0.5, ...style }}>
      <div style={{ display: 'flex', height: 6, border: `1px solid ${color}` }}>
        <div style={{ flex: 1, background: color }} />
        <div style={{ flex: 1 }} />
        <div style={{ flex: 1, background: color }} />
        <div style={{ flex: 1 }} />
      </div>
      <div>{label}</div>
    </div>
  );
}

// North arrow — minimal cartographic compass
function NorthArrow({ color = '#0F1B33', size = 28, style = {} }) {
  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 2, fontFamily: '"JetBrains Mono", monospace', fontSize: 9, color, letterSpacing: 1, ...style }}>
      <svg width={size} height={size} viewBox="0 0 28 28">
        <circle cx="14" cy="14" r="13" fill="none" stroke={color} strokeWidth="0.7" />
        <path d="M14 3 L18 18 L14 14 L10 18 Z" fill={color} />
        <path d="M14 14 L10 18 L14 25 L18 18 Z" fill="none" stroke={color} strokeWidth="0.7" />
      </svg>
      <span>N</span>
    </div>
  );
}

// Crosshair / register mark — for image plates
function RegisterMark({ size = 22, color = '#C97A1C', style = {} }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" style={{ ...style }}>
      <circle cx="11" cy="11" r="6" fill="none" stroke={color} strokeWidth="1" />
      <line x1="11" y1="1" x2="11" y2="8" stroke={color} strokeWidth="1" />
      <line x1="11" y1="14" x2="11" y2="21" stroke={color} strokeWidth="1" />
      <line x1="1" y1="11" x2="8" y2="11" stroke={color} strokeWidth="1" />
      <line x1="14" y1="11" x2="21" y2="11" stroke={color} strokeWidth="1" />
    </svg>
  );
}

// Image-plate placeholder: striped background + caption + optional corner registers.
// Use whenever a real ortho/thermal/point-cloud photo would go.
function ImagePlate({ tone = 'paper', caption = 'ORTHOMOSAIC · 2.4cm GSD · 04 MAY 2026', label = 'PLATE 01', style = {}, children, registers = true, scale = true, north = true, baseColor }) {
  const palettes = {
    paper:  { bg: '#E8E1CE', stripe: 'rgba(15,27,51,0.10)', ink: '#0F1B33', tag: '#C97A1C' },
    midnight:{ bg: '#0A0F14', stripe: 'rgba(245,179,36,0.10)', ink: '#E9EDEF', tag: '#F5B324' },
    bone:   { bg: '#EBE6D8', stripe: 'rgba(10,10,10,0.08)', ink: '#0a0a0a', tag: '#E8521C' },
    thermal:{ bg: 'linear-gradient(135deg,#1a0033 0%,#4a0066 25%,#cc3300 55%,#ff9900 75%,#ffee00 95%)', stripe: 'rgba(255,255,255,0.06)', ink: '#fff', tag: '#7EE0FF' },
    pointcloud:{ bg: 'radial-gradient(ellipse at 30% 30%, #1f4068 0%, #0a0f14 70%)', stripe: 'rgba(126,224,255,0.18)', ink: '#7EE0FF', tag: '#F5B324' },
  };
  const p = palettes[tone] || palettes.paper;
  return (
    <div style={{
      position: 'relative',
      background: baseColor || p.bg,
      backgroundImage: `repeating-linear-gradient(135deg, ${p.stripe} 0 1px, transparent 1px 12px)`,
      color: p.ink,
      overflow: 'hidden',
      ...style,
    }}>
      {/* corner register marks */}
      {registers && (
        <>
          <RegisterMark size={18} color={p.tag} style={{ position: 'absolute', top: 10, left: 10 }} />
          <RegisterMark size={18} color={p.tag} style={{ position: 'absolute', top: 10, right: 10 }} />
          <RegisterMark size={18} color={p.tag} style={{ position: 'absolute', bottom: 10, left: 10 }} />
          <RegisterMark size={18} color={p.tag} style={{ position: 'absolute', bottom: 10, right: 10 }} />
        </>
      )}
      {/* plate label */}
      <div style={{ position: 'absolute', top: 14, left: 36, fontFamily: '"JetBrains Mono", monospace', fontSize: 10, letterSpacing: 2, opacity: 0.9 }}>{label}</div>
      {/* center caption */}
      {children}
      {/* scale + north bottom strip */}
      <div style={{ position: 'absolute', bottom: 14, left: 36, right: 36, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        {scale ? <ScaleBar color={p.ink} label="0   25   50m" /> : <span />}
        <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 9, letterSpacing: 1, textAlign: 'center', flex: 1 }}>{caption}</div>
        {north ? <NorthArrow color={p.ink} /> : <span />}
      </div>
    </div>
  );
}

Object.assign(window, { TopoLines, Graticule, ScaleBar, NorthArrow, RegisterMark, ImagePlate });


// ━━━━ brand-d.jsx ━━━━

// ─────────────────────────────────────────────────────────────────────────
// brand-d.jsx — Sightline Geospatial / "Direction D" brand system atoms.
// All page files compose from these primitives. Constants + components
// declared here are visible to every later script in the bundle.
// ─────────────────────────────────────────────────────────────────────────

const D_PAPER       = '#F6F7F9';         // cool off-white ground
const D_PAPER_DEEP  = '#ECEFF3';         // 1-step deeper surface
const D_INK         = '#1B2A4A';         // brand navy
const D_INK_2       = '#2A3B65';         // lighter navy for hover/secondary
const D_INK_DEEP    = '#101A33';         // darker navy for plate gradient end
const D_INK_DIM     = 'rgba(27,42,74,0.55)';
const D_INK_FAINT   = 'rgba(27,42,74,0.30)';
const D_RULE        = 'rgba(27,42,74,0.16)';
const D_AMBER       = '#2563EB';         // cobalt accent on paper (locked)
const D_SIGNAL      = '#7DD3FC';         // sky-cyan accent on navy (locked)
const D_OK          = '#0EA371';         // green for status/success states

const dFont = {
  display: '"Bricolage Grotesque", "Geist", sans-serif',
  body:    '"Newsreader", Georgia, serif',
  sans:    '"Geist", -apple-system, sans-serif',
  mono:    '"JetBrains Mono", ui-monospace, monospace',
};

// ── Sightline mark (L2 — locked) ────────────────────────────────────────
function SightlineMark({ size = 36, color = D_INK, accent = D_AMBER }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" style={{ display: 'block' }}>
      <path d="M3 11 L3 3 L11 3"     stroke={color} strokeWidth="2.4" fill="none" strokeLinecap="square" />
      <path d="M25 3 L33 3 L33 11"   stroke={color} strokeWidth="2.4" fill="none" strokeLinecap="square" />
      <path d="M33 25 L33 33 L25 33" stroke={color} strokeWidth="2.4" fill="none" strokeLinecap="square" />
      <path d="M11 33 L3 33 L3 25"   stroke={color} strokeWidth="2.4" fill="none" strokeLinecap="square" />
      <line x1="18" y1="11" x2="18" y2="25" stroke={color} strokeWidth="1.8" />
      <line x1="11" y1="18" x2="25" y2="18" stroke={color} strokeWidth="1.8" />
      <circle cx="18" cy="18" r="2.8" fill={accent} />
    </svg>
  );
}

// ── DPage — fixed-width page container with cool ground ─────────────────
function DPage({ width = 1440, children, style = {} }) {
  return (
    <div style={{
      width, background: D_PAPER, color: D_INK, fontFamily: dFont.body,
      position: 'relative', overflow: 'hidden', ...style,
    }}>
      {/* navy left rail — shared across every page */}
      <DLeftRail />
      <div style={{ paddingLeft: 56 }}>{children}</div>
    </div>
  );
}

function DLeftRail() {
  return (
    <div style={{
      position: 'absolute', top: 0, bottom: 0, left: 0, width: 56,
      background: D_INK, color: D_PAPER, display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'space-between', padding: '28px 0', zIndex: 2,
    }}>
      <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 4, writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
        VOLUME III · 2026
      </div>
      <SightlineMark size={26} color={D_PAPER} accent={D_SIGNAL} />
      <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 4, writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
        41.6764°N · 91.5779°W
      </div>
    </div>
  );
}

// ── DNavbar — top nav + utility mono bar ────────────────────────────────
function DNavbar({ active }) {
  const items = ['Services', 'Industries', 'Solutions', 'Equipment', 'Company'];
  return (
    <header>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '20px 48px', borderBottom: `1px solid ${D_INK}`, background: D_PAPER,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <SightlineMark size={34} color={D_INK} accent={D_AMBER} />
          <div>
            <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 24, letterSpacing: -0.6, lineHeight: 1 }}>Sightline</div>
            <div style={{ fontFamily: dFont.mono, fontSize: 9, letterSpacing: 2.5, color: D_INK_DIM, marginTop: 3 }}>GEOSPATIAL</div>
          </div>
        </div>
        <nav style={{ display: 'flex', gap: 32, fontFamily: dFont.sans, fontSize: 14, fontWeight: 500 }}>
          {items.map((it) => (
            <span key={it} style={{
              position: 'relative',
              color: active === it ? D_INK : D_INK,
              fontWeight: active === it ? 600 : 500,
              paddingBottom: 4,
              borderBottom: active === it ? `2px solid ${D_AMBER}` : '2px solid transparent',
            }}>{it}</span>
          ))}
        </nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button aria-label="Search" style={{
            width: 36, height: 36, padding: 0, background: 'transparent', cursor: 'pointer',
            border: `1px solid ${D_RULE}`, color: D_INK,
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="8" cy="8" r="6"/>
              <line x1="12.5" y1="12.5" x2="16" y2="16" strokeLinecap="round"/>
            </svg>
          </button>
          <span style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 1.5, color: D_INK_DIM }}>Client login</span>
          <DButton>Commission a survey</DButton>
        </div>
      </div>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 48px', fontFamily: dFont.mono, fontSize: 10.5, letterSpacing: 1.6,
        color: D_INK_DIM, borderBottom: `1px solid ${D_RULE}`, background: D_PAPER,
      }}>
        <span>CORALVILLE, IA · ELEV 692 FT MSL</span>
        <span>NDAA §889 · FAA PART 107 · BLUE UAS · INSURED $2M</span>
        <span>+1 (319) 326-7212 · hello@sightlinegeospatial.com</span>
      </div>
    </header>
  );
}

// ── DButton — primary cobalt-on-paper or ghost ──────────────────────────
function DButton({ children, kind = 'primary', size = 'md', style = {}, withArrow = false }) {
  const sized = size === 'lg' ? { fontSize: 15, padding: '16px 24px' } : { fontSize: 14, padding: '12px 22px' };
  const kinds = {
    primary: { background: D_INK, color: D_PAPER, border: 'none' },
    ghost:   { background: 'transparent', color: D_INK, border: `1px solid ${D_INK}` },
    accent:  { background: D_AMBER, color: '#fff', border: 'none' },
    link:    { background: 'transparent', color: D_INK, border: 'none', padding: 0, borderBottom: `1.5px solid ${D_INK}` },
  };
  return (
    <button style={{
      ...sized, ...kinds[kind],
      fontFamily: dFont.sans, fontWeight: 600, letterSpacing: 0.2, cursor: 'pointer',
      display: 'inline-flex', alignItems: 'center', gap: 12, ...style,
    }}>
      {children}
      {withArrow && (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M1 7h12M8 2l5 5-5 5"/>
        </svg>
      )}
    </button>
  );
}

// ── DEyebrow — chip + label + rule + side annotation ─────────────────────
function DEyebrow({ number, label, accent, ruleWidth = 200, style = {} }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18,
      fontFamily: dFont.mono, fontSize: 11, letterSpacing: 2.5, color: D_INK_DIM, ...style,
    }}>
      {number && <span style={{ background: D_INK, color: D_PAPER, padding: '4px 8px' }}>{number}</span>}
      <span>{label}</span>
      <span style={{ flex: 1, height: 1, background: D_RULE, maxWidth: ruleWidth }} />
      {accent && <span style={{ color: D_AMBER }}>{accent}</span>}
    </div>
  );
}

// ── DBreadcrumb ─────────────────────────────────────────────────────────
function DBreadcrumb({ trail, style = {} }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10, fontFamily: dFont.mono,
      fontSize: 11, letterSpacing: 1.6, color: D_INK_DIM, ...style,
    }}>
      {trail.map((t, i) => (
        <React.Fragment key={i}>
          <span style={{ color: i === trail.length - 1 ? D_INK : D_INK_DIM }}>{t}</span>
          {i < trail.length - 1 && <span>›</span>}
        </React.Fragment>
      ))}
    </div>
  );
}

// ── DPageHeader — eyebrow + display headline + lede ─────────────────────
function DPageHeader({ eyebrowNumber, eyebrow, eyebrowAccent, title, accentWord, lede, size = 'lg' }) {
  const sizes = {
    xl: { fontSize: 96, letterSpacing: -3.4, lineHeight: 0.88 },
    lg: { fontSize: 76, letterSpacing: -2.6, lineHeight: 0.92 },
    md: { fontSize: 60, letterSpacing: -2, lineHeight: 0.95 },
  };
  return (
    <div>
      <DEyebrow number={eyebrowNumber} label={eyebrow} accent={eyebrowAccent} />
      <h1 style={{
        fontFamily: dFont.display, fontWeight: 700, ...sizes[size],
        margin: 0, color: D_INK, textWrap: 'balance', maxWidth: 1100,
      }}>
        {accentWord ? (
          <>
            {title.split(accentWord)[0]}
            <span style={{ color: D_AMBER }}>{accentWord}</span>
            {title.split(accentWord)[1]}
          </>
        ) : title}
      </h1>
      {lede && (
        <p style={{
          fontFamily: dFont.body, fontSize: 20, lineHeight: 1.4, margin: '24px 0 0',
          maxWidth: 740, textWrap: 'pretty',
        }}>{lede}</p>
      )}
    </div>
  );
}

// ── DPullQuote ──────────────────────────────────────────────────────────
function DPullQuote({ children, attribution, style = {} }) {
  return (
    <div style={{
      padding: '12px 16px', borderLeft: `2px solid ${D_AMBER}`,
      fontFamily: dFont.body, fontSize: 19, lineHeight: 1.35, fontStyle: 'italic', ...style,
    }}>
      "{children}"
      {attribution && (
        <div style={{
          marginTop: 8, fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.6,
          fontStyle: 'normal', color: D_INK_DIM,
        }}>— {attribution}</div>
      )}
    </div>
  );
}

// ── DSpec — labelled spec row, mono kv pairs ────────────────────────────
function DSpec({ pairs, style = {} }) {
  return (
    <dl style={{
      margin: 0, fontFamily: dFont.mono, fontSize: 11, letterSpacing: 1.2, color: D_INK_DIM, ...style,
    }}>
      {pairs.map(([k, v]) => (
        <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px dashed ${D_RULE}` }}>
          <dt>{k}</dt>
          <dd style={{ margin: 0, color: D_INK, textAlign: 'right' }}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

// ── DRegisterCorner — small register tick for image plate corners ───────
function DRegisterCorner({ x = 0, y = 0, size = 14, color = D_SIGNAL }) {
  return (
    <svg style={{ position: 'absolute', left: x, top: y, width: size, height: size, pointerEvents: 'none' }} viewBox={`0 0 ${size} ${size}`}>
      <line x1="0" y1={size/2} x2={size} y2={size/2} stroke={color} strokeWidth="0.8" />
      <line x1={size/2} y1="0" x2={size/2} y2={size} stroke={color} strokeWidth="0.8" />
    </svg>
  );
}

// ── DImagePlate — generic navy placeholder w/ register corners + caption
function DImagePlate({ label, caption, height = 320, style = {}, children, plate = 'aerial' }) {
  return (
    <div style={{
      position: 'relative', background: D_INK, color: D_PAPER, height, overflow: 'hidden', ...style,
    }}>
      {/* gradient ground */}
      <div style={{
        position: 'absolute', inset: 0,
        background: `linear-gradient(135deg, #2A3B65 0%, #1B2A4A 60%, #101A33 100%)`,
      }} />
      {plate === 'aerial' && <PlateAerial />}
      {plate === 'thermal' && <PlateThermal />}
      {plate === 'cloud' && <PlateCloud />}
      {plate === 'tagged' && <PlateTagged />}
      {plate === 'isometric' && <PlateIsometric />}
      {/* corner registers */}
      <DRegisterCorner x={8} y={8} />
      <DRegisterCorner x={'calc(100% - 22px)'} y={8} />
      <DRegisterCorner x={8} y={'calc(100% - 22px)'} />
      <DRegisterCorner x={'calc(100% - 22px)'} y={'calc(100% - 22px)'} />
      {/* label top, caption bottom */}
      {label && (
        <div style={{
          position: 'absolute', top: 12, left: 36, right: 36,
          display: 'flex', justifyContent: 'space-between',
          fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: 'rgba(246,247,249,0.85)',
        }}>
          <span>{label}</span>
          {caption && <span style={{ color: D_SIGNAL }}>{caption}</span>}
        </div>
      )}
      {children}
    </div>
  );
}

// inline plate visuals reused everywhere
function PlateAerial() {
  return (
    <svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <g opacity="0.45">
        <rect x="30"  y="40"  width="200" height="120" fill="#2d3f6a" />
        <rect x="230" y="20"  width="200" height="180" fill="#1f3158" />
        <rect x="430" y="60"  width="150" height="140" fill="#384a78" />
        <rect x="20"  y="200" width="280" height="150" fill="#243762" />
        <rect x="300" y="220" width="290" height="130" fill="#2c3e6d" />
      </g>
      <path d="M0,220 Q280,180 600,240" fill="none" stroke="#4a5d8a" strokeWidth="14" opacity="0.6" />
      <path d="M0,220 Q280,180 600,240" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="0.6" strokeDasharray="6 6" />
      {/* boustrophedon flight */}
      <path d="M40,60 L560,60 L560,110 L40,110 L40,160 L560,160 L560,210 L40,210 L40,260 L560,260 L560,310 L40,310 L40,360 L560,360" fill="none" stroke={D_SIGNAL} strokeWidth="1.1" strokeDasharray="4 4" />
      {[[140,90],[440,90],[300,210],[180,310],[460,310]].map((p,i) => (
        <g key={i} transform={`translate(${p[0]} ${p[1]})`}>
          <circle r="7" fill="none" stroke={D_SIGNAL} strokeWidth="0.9" />
          <line x1="-10" y1="0" x2="10" y2="0" stroke={D_SIGNAL} strokeWidth="0.6" />
          <line x1="0" y1="-10" x2="0" y2="10" stroke={D_SIGNAL} strokeWidth="0.6" />
        </g>
      ))}
    </svg>
  );
}
function PlateThermal() {
  return (
    <div style={{
      position: 'absolute', inset: 0,
      background: 'radial-gradient(circle at 32% 58%, #ffee00 0%, #ff9900 9%, #cc3300 22%, #4a0066 45%, #1a0033 70%, #0a0029 100%)',
    }} />
  );
}
function PlateCloud() {
  const dots = [];
  for (let i = 0; i < 360; i++) {
    const x = (i * 41) % 590 + 5;
    const y = ((i * 53) % 380) + 5;
    const o = 0.25 + ((i * 7) % 70) / 100;
    dots.push({ x, y, o: o * 0.7 });
  }
  return (
    <svg viewBox="0 0 600 400" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      {dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r="0.9" fill={D_SIGNAL} opacity={d.o} />)}
    </svg>
  );
}
function PlateTagged() {
  return (
    <svg viewBox="0 0 600 400" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <g opacity="0.4">
        <rect x="40"  y="50"  width="240" height="140" fill="#1f3158" />
        <rect x="280" y="40"  width="280" height="160" fill="#2c3e6d" />
        <rect x="60"  y="210" width="320" height="140" fill="#243762" />
        <rect x="380" y="220" width="180" height="130" fill="#384a78" />
      </g>
      {[[120,90,'A-12'],[360,110,'A-13'],[200,260,'A-14'],[460,290,'A-15'],[480,120,'A-16']].map(([x,y,t],i) => (
        <g key={i}>
          <rect x={x-1} y={y-1} width="34" height="14" fill={D_SIGNAL} />
          <text x={x+16} y={y+9} fontFamily="JetBrains Mono" fontSize="9" textAnchor="middle" fill={D_INK} fontWeight="600">{t}</text>
        </g>
      ))}
    </svg>
  );
}
// isometric placeholder — used for equipment / aircraft pages
function PlateIsometric() {
  return (
    <svg viewBox="0 0 600 400" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      {/* iso grid */}
      <g stroke="rgba(125,211,252,0.15)" strokeWidth="0.5" fill="none">
        {Array.from({ length: 14 }).map((_, i) => (
          <line key={`a${i}`} x1={-200 + i*60} y1="400" x2={i*60} y2="0" />
        ))}
        {Array.from({ length: 14 }).map((_, i) => (
          <line key={`b${i}`} x1={i*60} y1="0" x2={800 - i*60} y2="400" />
        ))}
      </g>
      {/* drone silhouette */}
      <g transform="translate(300,200)" fill="none" stroke={D_SIGNAL} strokeWidth="1.4">
        {/* body */}
        <rect x="-46" y="-12" width="92" height="24" rx="3" fill={D_INK_DEEP} stroke={D_SIGNAL} />
        {/* arms */}
        <line x1="-46" y1="-8"  x2="-110" y2="-46" />
        <line x1="-46" y1="8"   x2="-110" y2="46"  />
        <line x1="46"  y1="-8"  x2="110"  y2="-46" />
        <line x1="46"  y1="8"   x2="110"  y2="46"  />
        {/* rotors */}
        {[[-110,-46],[-110,46],[110,-46],[110,46]].map(([x,y],i) => (
          <g key={i}>
            <ellipse cx={x} cy={y} rx="28" ry="6" stroke="rgba(125,211,252,0.4)" fill="none" />
            <circle cx={x} cy={y} r="6" fill={D_SIGNAL} />
          </g>
        ))}
        {/* payload */}
        <rect x="-22" y="12" width="44" height="20" fill={D_INK_DEEP} stroke={D_SIGNAL} />
        <circle cx="0" cy="22" r="6" fill="none" stroke={D_SIGNAL} />
        {/* dimension lines */}
        <line x1="-110" y1="60" x2="110" y2="60" stroke={D_SIGNAL} strokeWidth="0.7" />
        <line x1="-110" y1="56" x2="-110" y2="64" stroke={D_SIGNAL} strokeWidth="0.7" />
        <line x1="110"  y1="56" x2="110"  y2="64" stroke={D_SIGNAL} strokeWidth="0.7" />
        <text x="0" y="76" fontSize="9" fontFamily="JetBrains Mono" textAnchor="middle" fill={D_SIGNAL}>1042 mm</text>
        {/* callouts */}
        <text x="-140" y="-70" fontSize="9" fontFamily="JetBrains Mono" fill={D_SIGNAL}>ROTOR · 22"</text>
        <text x="120" y="-70" fontSize="9" fontFamily="JetBrains Mono" fill={D_SIGNAL}>RTK GNSS</text>
        <text x="-50" y="58" fontSize="9" fontFamily="JetBrains Mono" fill={D_SIGNAL}>LR1 · 61 MP</text>
      </g>
    </svg>
  );
}

// ── DStatRow ────────────────────────────────────────────────────────────
function DStatRow({ stats, accentIndex = 2, style = {} }) {
  return (
    <div style={{
      paddingTop: 28, borderTop: `2px solid ${D_INK}`,
      display: 'grid', gridTemplateColumns: `repeat(${stats.length}, 1fr)`, gap: 36, ...style,
    }}>
      {stats.map(([num, label, sub], i) => (
        <div key={label}>
          <div style={{
            fontFamily: dFont.display, fontWeight: 700, fontSize: 60,
            letterSpacing: -2.2, lineHeight: 0.85, marginBottom: 12,
            color: i === accentIndex ? D_AMBER : D_INK,
          }}>{num}</div>
          <div style={{ fontFamily: dFont.sans, fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{label}</div>
          <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 1.4, color: D_INK_DIM }}>{sub}</div>
        </div>
      ))}
    </div>
  );
}

// ── DCTA — bottom-of-page conversion block ──────────────────────────────
function DCTA({ headline, sub, primary = 'Commission a survey', secondary = 'Book a call' }) {
  return (
    <section style={{
      borderTop: `1px solid ${D_INK}`, padding: '64px 48px',
      display: 'grid', gridTemplateColumns: '1fr 320px', gap: 64, alignItems: 'center',
    }}>
      <div>
        <DEyebrow number="→" label="ENGAGE" />
        <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 56, letterSpacing: -2, lineHeight: 0.95, margin: 0, textWrap: 'balance' }}>
          {headline}
        </h2>
        {sub && (
          <p style={{ fontFamily: dFont.body, fontSize: 18, lineHeight: 1.45, margin: '20px 0 0', maxWidth: 640 }}>{sub}</p>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start' }}>
        <DButton size="lg" withArrow>{primary}</DButton>
        <DButton size="lg" kind="ghost" withArrow>{secondary}</DButton>
        <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 1.4, color: D_INK_DIM, marginTop: 8 }}>
          RESPONSE · ONE BUSINESS DAY
        </div>
      </div>
    </section>
  );
}

// ── DFooter ─────────────────────────────────────────────────────────────
function DFooter() {
  const cols = [
    ['Company', ['Our Story', 'Leadership', 'Standards & Methodology', 'Compliance & Certifications', 'Insurance & Liability', 'Service Area', 'Careers']],
    ['Resources', ['Insights', 'Case Studies', 'Help Center', 'The Standard']],
    ['Engage', ['Discuss Your Project', 'Submit an RFP', 'Request a COI', 'Client Login']],
  ];
  return (
    <footer style={{ background: D_INK, color: D_PAPER }}>
      <div style={{ padding: '64px 48px 40px', display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr 1fr', gap: 48 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
            <SightlineMark size={34} color={D_PAPER} accent={D_SIGNAL} />
            <div>
              <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 22, letterSpacing: -0.5, lineHeight: 1 }}>Sightline</div>
              <div style={{ fontFamily: dFont.mono, fontSize: 9, letterSpacing: 2.5, color: 'rgba(246,247,249,0.55)', marginTop: 3 }}>GEOSPATIAL</div>
            </div>
          </div>
          <p style={{ fontFamily: dFont.body, fontSize: 16, lineHeight: 1.45, margin: '0 0 18px', color: D_PAPER, opacity: 0.9, maxWidth: 360 }}>
            Where engineering rigor meets aerial precision.
          </p>
          <div style={{ fontFamily: dFont.mono, fontSize: 11, lineHeight: 1.9, letterSpacing: 1.4, color: 'rgba(246,247,249,0.7)' }}>
            <div>CORALVILLE, IA · JOHNSON COUNTY</div>
            <div>hello@sightlinegeospatial.com</div>
            <div>+1 (319) 326-7212</div>
          </div>
        </div>
        {cols.map(([title, links]) => (
          <div key={title}>
            <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_SIGNAL, marginBottom: 16 }}>{title.toUpperCase()}</div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontFamily: dFont.sans, fontSize: 14, lineHeight: 2 }}>
              {links.map((l) => (
                <li key={l} style={{ color: 'rgba(246,247,249,0.85)' }}>{l}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {/* compliance ticker */}
      <div style={{
        borderTop: '1px solid rgba(125,211,252,0.18)',
        padding: '14px 48px', display: 'flex', alignItems: 'center', gap: 32,
        fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.6, color: 'rgba(246,247,249,0.7)',
      }}>
        {['● NDAA §889 COMPLIANT', '● FAA PART 107', '● BLUE UAS CLEARED', '● AUVSI MEMBER', '● $2M AVIATION LIABILITY', '● CGL INSURED'].map((c, i) => (
          <span key={c} style={{ color: i === 0 ? D_SIGNAL : 'rgba(246,247,249,0.7)' }}>{c}</span>
        ))}
      </div>
      {/* bottom */}
      <div style={{
        borderTop: '1px solid rgba(125,211,252,0.18)',
        padding: '20px 48px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        fontFamily: dFont.mono, fontSize: 11, letterSpacing: 1.4, color: 'rgba(246,247,249,0.55)',
      }}>
        <span>© 2026 SIGHTLINE GEOSPATIAL LLC · CORALVILLE, IOWA</span>
        <span style={{ display: 'flex', gap: 24 }}>
          <span>PRIVACY</span><span>TERMS</span><span>COOKIES</span><span>ACCESSIBILITY</span>
        </span>
      </div>
    </footer>
  );
}

// ── DTile — service / industry / solution card ──────────────────────────
function DTile({ n, title, body, spec, plate = 'aerial', href, style = {} }) {
  return (
    <article style={{
      padding: '24px 22px 24px',
      border: `1px solid ${D_RULE}`, background: '#fff',
      display: 'flex', flexDirection: 'column', gap: 14, minHeight: 360, ...style,
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        {n && <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 56, lineHeight: 0.85, letterSpacing: -2.4, color: D_INK }}>{n}</div>}
        <span style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_AMBER, marginTop: 6 }}>↗</span>
      </div>
      {plate && (
        <DImagePlate plate={plate} height={110} style={{ marginBottom: 4 }} />
      )}
      <h3 style={{ fontFamily: dFont.display, fontWeight: 600, fontSize: 20, letterSpacing: -0.4, margin: 0, lineHeight: 1.1 }}>{title}</h3>
      <p style={{ fontFamily: dFont.body, fontSize: 14.5, lineHeight: 1.45, margin: 0 }}>{body}</p>
      {spec && (
        <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: `1px dashed ${D_RULE}`, fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.4, color: D_INK_DIM }}>
          {spec}
        </div>
      )}
    </article>
  );
}

// Expose to bundle scope
Object.assign(window, {
  D_PAPER, D_PAPER_DEEP, D_INK, D_INK_2, D_INK_DEEP, D_INK_DIM, D_INK_FAINT, D_RULE, D_AMBER, D_SIGNAL, D_OK, dFont,
  SightlineMark, DPage, DLeftRail, DNavbar, DButton, DEyebrow, DBreadcrumb, DPageHeader,
  DPullQuote, DSpec, DRegisterCorner, DImagePlate, DStatRow, DCTA, DFooter, DTile,
});


// ━━━━ home-d.jsx ━━━━

// ─────────────────────────────────────────────────────────────────────────
// home-d.jsx — Sightline home page assembled from brand-d atoms.
// ─────────────────────────────────────────────────────────────────────────

function HomeHero() {
  return (
    <section style={{ position: 'relative', display: 'grid', gridTemplateColumns: '1fr 590px', minHeight: 760 }}>
      {/* LEFT — display */}
      <div style={{ padding: '56px 56px 40px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div>
          <DEyebrow number="01" label="THE PRACTICE" accent="EST. 2026" />
          <h1 style={{
            fontFamily: dFont.display, fontWeight: 700, fontSize: 96, lineHeight: 0.88,
            letterSpacing: -3.4, margin: 0, color: D_INK, textWrap: 'balance',
          }}>
            The flight<br />is the means.<br />
            <span style={{ color: D_AMBER }}>The deliverable</span><br />is the product.
          </h1>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'end', borderTop: `1px solid ${D_INK}`, paddingTop: 24 }}>
          <p style={{ fontFamily: dFont.body, fontSize: 20, lineHeight: 1.4, margin: 0, textWrap: 'pretty' }}>
            Precision data capture for infrastructure, energy, and government — headquartered
            in Iowa, serving the Midwest. <em style={{ color: D_INK_2 }}>NDAA-compliant. Blue UAS cleared. Engineered to drop into your workflow.</em>
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <DButton size="lg" withArrow>Commission a survey</DButton>
            <DButton kind="link" size="md">Read the 2025 field report</DButton>
          </div>
        </div>
      </div>

      {/* RIGHT — full-bleed deliverable plate */}
      <DImagePlate plate="aerial" label="PLATE 01 · TRANSMISSION CORRIDOR · LINN CO. IA" caption="● LIVE" height={760} style={{ minHeight: 760 }}>
        <div style={{
          position: 'absolute', top: 50, right: 24, padding: '12px 14px',
          background: 'rgba(8,25,53,0.85)', border: `1px solid rgba(125,211,252,0.4)`,
          fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.4, lineHeight: 1.9,
          color: D_PAPER, minWidth: 150,
        }}>
          <div style={{ color: D_SIGNAL, marginBottom: 4, letterSpacing: 2 }}>MISSION 0247</div>
          <div>AREA · <span style={{ color: D_PAPER }}>184 ac</span></div>
          <div>GSD · <span style={{ color: D_PAPER }}>2.4 cm</span></div>
          <div>RMSE-H · <span style={{ color: D_PAPER }}>0.018 m</span></div>
          <div>GCPs · <span style={{ color: D_PAPER }}>5</span></div>
        </div>
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          padding: '14px 24px', background: D_PAPER, color: D_INK, borderTop: `1px solid ${D_INK}`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.6,
        }}>
          <NorthArrow color={D_INK} size={22} />
          <ScaleBar color={D_INK} label="0   25   50m" />
          <span>FREEFLY ASTRO MAX · 04.MAY.2026</span>
        </div>
      </DImagePlate>
    </section>
  );
}

function HomeServices() {
  const services = [
    { n: '01', title: 'Infrastructure Inspection', body: 'Bridge, structure, and facility inspection. Georeferenced defect documentation, thermal anomaly mapping, 3D condition modeling.', spec: 'FOR · DOTs · ENG. FIRMS · MUNI', plate: 'aerial' },
    { n: '02', title: 'Utility & Transmission',    body: 'Aerial patrol of transmission, distribution, substations. Thermal hot-spots, vegetation clearance, NERC FAC-003 documentation.', spec: 'FOR · UTILITIES · CO-OPS · TX-OPS', plate: 'thermal' },
    { n: '03', title: 'Energy Asset Inspection',   body: 'Wind turbine blades and solar panel thermal. Cracking, erosion, delamination, hot-spots. Per-asset reporting.', spec: 'FOR · WIND · SOLAR · IPPs', plate: 'cloud' },
    { n: '04', title: 'Survey & Mapping',          body: 'RTK photogrammetry for topo, corridor design, earthwork volumetrics, construction monitoring. LiDAR for bare-earth.', spec: 'CM ACCURACY · LiDAR-READY', plate: 'tagged' },
  ];
  return (
    <section style={{ padding: '64px 48px 48px', borderTop: `1px solid ${D_INK}` }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 56 }}>
        <div>
          <DEyebrow number="02" label="THE WORK" />
          <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 84, letterSpacing: -3, lineHeight: 0.9, margin: 0 }}>
            Four artifacts.<br /><span style={{ color: D_AMBER }}>One coordinate frame.</span>
          </h2>
        </div>
        <div style={{ maxWidth: 340 }}>
          <p style={{ fontFamily: dFont.body, fontSize: 17, lineHeight: 1.45, margin: 0 }}>
            Every mission ships its products on a single registered grid. Layer, query, and operate without manual registration tax.
          </p>
          <DPullQuote attribution="SIGHTLINE OPERATING PRINCIPLE" style={{ marginTop: 14 }}>
            Most drone operators sell flights. We sell outcomes.
          </DPullQuote>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', borderTop: `1px solid ${D_INK}` }}>
        {services.map((s, i) => (
          <div key={s.n} style={{
            padding: '26px 24px 28px',
            borderRight: i < 3 ? `1px solid ${D_INK}` : 'none',
            display: 'flex', flexDirection: 'column', gap: 16, minHeight: 420,
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 84, lineHeight: 0.85, letterSpacing: -3.4 }}>{s.n}</div>
              <span style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_AMBER, marginTop: 8 }}>↗</span>
            </div>
            <DImagePlate plate={s.plate} height={130} />
            <h3 style={{ fontFamily: dFont.display, fontWeight: 600, fontSize: 22, letterSpacing: -0.5, lineHeight: 1.05, margin: 0 }}>{s.title}</h3>
            <p style={{ fontFamily: dFont.body, fontSize: 15, lineHeight: 1.45, margin: 0 }}>{s.body}</p>
            <div style={{ marginTop: 'auto', paddingTop: 14, borderTop: `1px dashed ${D_RULE}`, fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.4, color: D_INK_DIM }}>
              {s.spec}
            </div>
          </div>
        ))}
      </div>

      <DStatRow style={{ marginTop: 56 }} stats={[
        ['61 MP', 'imaging resolution', 'Sony LR1 · interchangeable lenses'],
        ['RTK', 'satellite positioning', 'centimeter-level accuracy'],
        ['NDAA', '§ 889 compliant', 'Blue UAS Cleared platform'],
        ['Midwest', 'service region', 'IA · IL · WI · MN'],
      ]} />
    </section>
  );
}

function HomeStandard() {
  const steps = [
    { n: '01', label: 'PLAN',  title: 'Before the Flight',  body: 'Airspace, weather aloft, TFRs, and risk assessment — filed and briefed days in advance.' },
    { n: '02', label: 'SETUP', title: 'On Site',           body: 'Choreographed arrival, defined operations area, ADS-B traffic awareness on a separate display.' },
    { n: '03', label: 'FLY',   title: 'In the Air',         body: 'Continuous direct sight, conservative battery thresholds, manned aircraft yielded to every time.' },
    { n: '04', label: 'CLOSE', title: 'After the Flight',   body: 'Airframe inspection, encrypted data transfer, flight logged, debrief documented.' },
    { n: '05', label: 'SHIP',  title: 'Persistent Record',  body: 'Branded client portal, accuracy reporting, formats that drop into engineering workflows.' },
  ];
  return (
    <section style={{ background: D_INK, color: D_PAPER, padding: '80px 48px 72px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56, marginBottom: 56, alignItems: 'flex-end' }}>
        <div>
          <DEyebrow number="03" label="THE STANDARD" style={{ color: 'rgba(246,247,249,0.7)' }} />
          <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 72, letterSpacing: -2.6, lineHeight: 0.95, margin: 0, color: D_PAPER, textWrap: 'balance' }}>
            Commercial drone operations have <span style={{ color: D_SIGNAL }}>bifurcated.</span>
          </h2>
        </div>
        <p style={{ fontFamily: dFont.body, fontSize: 19, lineHeight: 1.45, margin: 0, color: 'rgba(246,247,249,0.88)', maxWidth: 540 }}>
          Most operators are weekend hobbyists who got Part 107 certified and built a website. A small minority operate the way commercial aviation operates — with documented procedures, currency requirements, and post-flight records that would survive an insurance audit. <strong style={{ color: D_PAPER }}>We are the second kind.</strong>
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', borderTop: `1px solid rgba(125,211,252,0.3)` }}>
        {steps.map((s, i) => (
          <div key={s.n} style={{
            padding: '24px 20px 28px',
            borderRight: i < 4 ? `1px solid rgba(125,211,252,0.18)` : 'none',
            display: 'flex', flexDirection: 'column', gap: 12,
          }}>
            <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 2.5, color: D_SIGNAL }}>{s.n} / {s.label}</div>
            <h3 style={{ fontFamily: dFont.display, fontWeight: 600, fontSize: 22, letterSpacing: -0.4, lineHeight: 1.1, margin: 0, color: D_PAPER }}>{s.title}</h3>
            <p style={{ fontFamily: dFont.body, fontSize: 14.5, lineHeight: 1.45, margin: 0, color: 'rgba(246,247,249,0.85)' }}>{s.body}</p>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 48 }}>
        <DPullQuote attribution="THE OPERATIONS STANDARD" style={{ color: D_PAPER, fontSize: 24, borderColor: D_SIGNAL, maxWidth: 880 }}>
          Most drone operators sell flights. We sell outcomes — packaged as products that drop into our clients' workflows.
        </DPullQuote>
      </div>
    </section>
  );
}

function HomeAircraft() {
  return (
    <section style={{ padding: '72px 48px', borderTop: `1px solid ${D_INK}` }}>
      <div style={{ display: 'grid', gridTemplateColumns: '460px 1fr', gap: 56, alignItems: 'center' }}>
        <div>
          <DEyebrow number="04" label="THE PLATFORM" />
          <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 60, letterSpacing: -2, lineHeight: 0.95, margin: 0 }}>
            Built in the U.S. Cleared for federal work.
          </h2>
          <p style={{ fontFamily: dFont.body, fontSize: 17, lineHeight: 1.5, margin: '20px 0 24px', maxWidth: 440 }}>
            The Freefly Astro Max — designed and assembled in Woodinville, WA. Purpose-built for inspection, mapping, and survey. Cleared on the DoD Blue UAS list.
          </p>
          <DSpec pairs={[
            ['IMAGING', 'Sony LR1 · 61 MP'],
            ['THERMAL', 'LR1 Thermal Pro · LWIR'],
            ['POSITIONING', 'RTK GNSS'],
            ['FLIGHT TIME', 'Up to 39 min'],
            ['PAYLOAD', '3 kg / 6.6 lb'],
            ['COMPLIANCE', 'NDAA § 889 · Blue UAS'],
          ]} />
          <div style={{ marginTop: 24, display: 'flex', gap: 14 }}>
            <DButton withArrow>See the full spec</DButton>
            <DButton kind="link">Sensor calibration & QA</DButton>
          </div>
        </div>
        <DImagePlate plate="isometric" label="FREEFLY ASTRO MAX · NDAA · BLUE UAS" caption="ISO VIEW · 1:8" height={520} />
      </div>
    </section>
  );
}

function HomeCredentials() {
  const creds = [
    'FAA Part 107 Remote Pilot',
    'NDAA Section 889 Compliant',
    'Blue UAS Cleared Platform',
    'AUVSI Member',
    '$2M Aviation Liability',
    'Commercially Insured (CGL)',
  ];
  return (
    <section style={{ background: D_PAPER_DEEP, padding: '40px 48px', borderTop: `1px solid ${D_INK}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
        <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 2.5, color: D_AMBER, whiteSpace: 'nowrap' }}>
          ◆ VETTED, CERTIFIED, INSURED ◆
        </div>
        <div style={{ flex: 1, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          {creds.map((c) => (
            <span key={c} style={{
              fontFamily: dFont.sans, fontSize: 13, padding: '8px 14px',
              background: D_PAPER, border: `1px solid ${D_INK}`, color: D_INK, fontWeight: 500,
              display: 'inline-flex', alignItems: 'center', gap: 8,
            }}>
              <svg width="10" height="10" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4" fill="none" stroke={D_AMBER} strokeWidth="1.5"/><circle cx="5" cy="5" r="1.5" fill={D_AMBER}/></svg>
              {c}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function HomePage() {
  return (
    <DPage>
      <DNavbar />
      <HomeHero />
      <HomeServices />
      <HomeStandard />
      <HomeAircraft />
      <HomeCredentials />
      <DCTA
        headline="Discuss your project."
        sub="Tell us about the inspection, survey, or mapping need. We respond within one business day."
      />
      <DFooter />
    </DPage>
  );
}

Object.assign(window, { HomeHero, HomeServices, HomeStandard, HomeAircraft, HomeCredentials, HomePage });


// ━━━━ pages-services.jsx ━━━━

// ─────────────────────────────────────────────────────────────────────────
// pages-services.jsx — Services index + sample service detail
// ─────────────────────────────────────────────────────────────────────────

const SERVICE_CATEGORIES = [
  {
    n: '01', name: 'Visual Aerial Inspection', count: 4,
    items: [
      ['Drone Bridge Inspection',            'FHWA / AASHTO support · georeferenced defect documentation'],
      ['Industrial Facility Inspection',     'Roofing · stacks · process plants · pre-insurance renewal'],
      ['Public Infrastructure Inspection',   'Dams · levees · municipal structures'],
      ['Wind Turbine Blade (Visual)',        'Per-asset cracking, erosion, leading-edge wear'],
    ],
  },
  {
    n: '02', name: 'Thermal / Infrared Inspection', count: 4,
    items: [
      ['Solar Panel Thermal Scanning',         'Cell-level hot-spots, diode failures, junction box faults'],
      ['Substation & Switchyard Thermal',      'Connection hot-spots, transformer health, ΔT tagging'],
      ['Transmission Line Thermal Patrol',     'Splice integrity, hardware hot-spots, conductor anomalies'],
      ['Wind Turbine Blade Thermal',           'Sub-laminate defects invisible to visual inspection'],
    ],
  },
  {
    n: '03', name: 'Utility & Transmission Services', count: 4,
    items: [
      ['Transmission Line Patrol',             'Replace helicopter patrol with NERC-compliant aerial'],
      ['Distribution Line Inspection',         'Pole-by-pole condition, hardware, encroachment'],
      ['Substation Inspection',                'Visual + thermal · perimeter to bus-tie level'],
      ['Vegetation Encroachment Documentation','NERC FAC-003-5 evidence-grade'],
    ],
  },
  {
    n: '04', name: 'Government & Public-Sector Data Capture', count: 2,
    items: [
      ['County Drainage & Gravel Road Assessment', 'Cross-sections, drainage failure documentation'],
      ['DOT Corridor Capture',                     'RTK-corrected corridor mapping for design + ROW'],
    ],
  },
  {
    n: '05', name: 'Construction & Site Monitoring', count: 2,
    items: [
      ['Construction Progress Monitoring',  'Recurring captures · stockpile volumes · earthwork'],
      ['Pre-Construction Baseline Capture', 'Day-zero baseline for change-order disputes'],
    ],
  },
  {
    n: '06', name: 'Insurance & Catastrophe Response', count: 2,
    items: [
      ['Rapid Post-Storm Aerial Capture',  'On-site within 48 hr of declared event'],
      ['Claims Documentation Imagery',      'Per-parcel orthos + adjuster-ready PDFs'],
    ],
  },
  {
    n: '07', name: 'Aggregate, Quarry & Mining', count: 2,
    items: [
      ['Pit & Quarry Survey',          'Bench heights, face profiles, blast planning support'],
      ['Stockpile Volumetrics',         'Monthly retainer · audited volumes per pile'],
    ],
  },
  {
    n: '08', name: 'Pipeline & Right-of-Way', count: 1,
    items: [
      ['Pipeline ROW Patrol', 'PHMSA program patrols · encroachment + leak signal'],
    ],
  },
];

function ServicesIndexPage() {
  return (
    <DPage>
      <DNavbar active="Services" />
      <section style={{ padding: '56px 48px 32px' }}>
        <DBreadcrumb trail={['Sightline', 'Services']} style={{ marginBottom: 24 }} />
        <DPageHeader
          eyebrowNumber="§"
          eyebrow="ALL SERVICES"
          eyebrowAccent="21 OFFERINGS · 8 CATEGORIES"
          title="What we fly. What we deliver."
          accentWord="What we deliver."
          lede="Twenty-one service offerings across eight categories. Every engagement ships on a single coordinate frame — visual, thermal, photogrammetric, and LiDAR products co-registered for direct ingest into your engineering workflow."
          size="lg"
        />

        {/* secondary filter chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 32, alignItems: 'center' }}>
          <span style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 1.6, color: D_INK_DIM, marginRight: 8 }}>FILTER ·</span>
          {['ALL', 'Visual', 'Thermal', 'LiDAR', 'Photogrammetry', 'Compliance-driven', 'Recurring', 'Rapid response'].map((f, i) => (
            <span key={f} style={{
              fontFamily: dFont.sans, fontSize: 13, padding: '6px 12px',
              background: i === 0 ? D_INK : 'transparent',
              color: i === 0 ? D_PAPER : D_INK,
              border: i === 0 ? 'none' : `1px solid ${D_RULE}`,
            }}>{f}</span>
          ))}
        </div>
      </section>

      {/* Category strips */}
      <section style={{ padding: '0 48px 64px' }}>
        {SERVICE_CATEGORIES.map((cat, ci) => (
          <div key={cat.name} style={{ borderTop: `1px solid ${D_INK}`, padding: '32px 0 28px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 48, alignItems: 'flex-start' }}>
              <div style={{ position: 'sticky', top: 0 }}>
                <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 2.5, color: D_AMBER, marginBottom: 14 }}>§ {cat.n}</div>
                <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 34, letterSpacing: -1, lineHeight: 1.02, margin: '0 0 12px', textWrap: 'balance' }}>
                  {cat.name}
                </h2>
                <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.4, color: D_INK_DIM }}>
                  {cat.count} OFFERING{cat.count > 1 ? 'S' : ''}
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
                {cat.items.map(([name, desc], i) => (
                  <article key={name} style={{
                    padding: '20px 22px', border: `1px solid ${D_RULE}`, background: '#fff',
                    display: 'flex', flexDirection: 'column', gap: 8,
                    transition: 'border-color .15s', cursor: 'pointer',
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <h3 style={{ fontFamily: dFont.display, fontWeight: 600, fontSize: 17, letterSpacing: -0.3, margin: 0, lineHeight: 1.25 }}>{name}</h3>
                      <span style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_AMBER }}>↗</span>
                    </div>
                    <p style={{ fontFamily: dFont.body, fontSize: 14, lineHeight: 1.45, margin: 0, color: D_INK }}>{desc}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        ))}
      </section>

      <DCTA
        headline="Not sure which one fits?"
        sub="Send us the project brief — we'll scope the right service mix and ship a fixed-fee proposal within one business day."
      />
      <DFooter />
    </DPage>
  );
}

// ── Service Detail page ─────────────────────────────────────────────────
function ServiceDetailPage() {
  return (
    <DPage>
      <DNavbar active="Services" />
      <section style={{ padding: '40px 48px 0' }}>
        <DBreadcrumb trail={['Services', 'Thermal / Infrared Inspection', 'Substation & Switchyard Thermal Survey']} style={{ marginBottom: 28 }} />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 560px', gap: 48, alignItems: 'flex-end' }}>
          <div>
            <DEyebrow number="§ 02.02" label="THERMAL / INFRARED INSPECTION" accent="3-DAY TURNAROUND" />
            <h1 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 80, letterSpacing: -2.8, lineHeight: 0.92, margin: 0, textWrap: 'balance' }}>
              Substation & Switchyard <span style={{ color: D_AMBER }}>Thermal Survey.</span>
            </h1>
            <p style={{ fontFamily: dFont.body, fontSize: 19, lineHeight: 1.45, margin: '24px 0 0', maxWidth: 600 }}>
              Radiometric thermal capture of substation perimeter, bus-tie, transformer, and switchgear. Hot-spots tagged with ΔT, asset ID, and timestamped to your asset register — adjuster-ready evidence for predictive maintenance and warranty cases.
            </p>
          </div>
          <DImagePlate plate="thermal" label="PLATE · IR FRAME · 23.0°C AMB" caption="ΔT +47.2°C" height={360} />
        </div>
      </section>

      {/* sidebar TOC + main */}
      <section style={{ padding: '64px 48px', display: 'grid', gridTemplateColumns: '220px 1fr 280px', gap: 56 }}>
        {/* TOC */}
        <aside style={{ position: 'sticky', top: 0 }}>
          <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_INK_DIM, marginBottom: 14 }}>ON THIS PAGE</div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontFamily: dFont.sans, fontSize: 13, lineHeight: 2, fontWeight: 500 }}>
            {['Overview', 'What we deliver', 'Methodology', 'Standards & compliance', 'Engagement model', 'Related services'].map((t, i) => (
              <li key={t} style={{
                borderLeft: i === 0 ? `2px solid ${D_AMBER}` : `2px solid ${D_RULE}`,
                paddingLeft: 12, color: i === 0 ? D_INK : D_INK_DIM,
              }}>{t}</li>
            ))}
          </ul>
        </aside>

        {/* main */}
        <main style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
          <div>
            <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 30, letterSpacing: -0.8, margin: '0 0 16px' }}>Overview</h2>
            <p style={{ fontFamily: dFont.body, fontSize: 17, lineHeight: 1.55, margin: '0 0 12px' }}>
              Loose connections, failed clamps, and transformer hot-spots degrade silently. Catching them via line crew patrol means waiting until something audibly arcs. We fly the substation as a complete radiometric volume — every conductor, every joint, every cooling fin — and ship a tagged report your reliability engineers ingest directly.
            </p>
            <p style={{ fontFamily: dFont.body, fontSize: 17, lineHeight: 1.55, margin: 0 }}>
              Every hot-spot is geo-located, dated, and tied to your existing asset register. ΔT is reported against ambient at capture time and against the median surrounding temperature for the same asset class — the second number is what actually predicts failure.
            </p>
          </div>

          <div>
            <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 30, letterSpacing: -0.8, margin: '0 0 16px' }}>What we deliver</h2>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {[
                ['Tagged hot-spot CSV', 'Lat/lon · asset ID · ΔT · severity tier'],
                ['Annotated PDF report', 'Per-bay, with thermal frames + visible context'],
                ['Radiometric IR frames', '.SEQ / .R-JPG · re-analysable in FLIR Thermal Studio'],
                ['Orthorectified visible', 'Co-registered to thermal · for asset cross-ref'],
                ['Predictive ranking', 'Hot-spots scored against class baselines'],
                ['Adjuster-ready summary', 'Executive cover · for insurance + ops leadership'],
              ].map(([t, sub]) => (
                <li key={t} style={{ padding: '14px 16px', background: '#fff', border: `1px solid ${D_RULE}`, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <svg width="14" height="14" viewBox="0 0 14 14"><rect x="0.5" y="0.5" width="13" height="13" fill="none" stroke={D_AMBER} strokeWidth="1.2"/><path d="M3 7 L6 10 L11 4" fill="none" stroke={D_AMBER} strokeWidth="1.6"/></svg>
                    <h3 style={{ fontFamily: dFont.sans, fontWeight: 600, fontSize: 14, margin: 0 }}>{t}</h3>
                  </div>
                  <p style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 0.4, color: D_INK_DIM, margin: 0 }}>{sub}</p>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 30, letterSpacing: -0.8, margin: '0 0 16px' }}>Methodology</h2>
            <ol style={{ listStyle: 'none', padding: 0, margin: 0, counterReset: 'step' }}>
              {[
                ['Pre-flight load matching', 'Coordinate with operations to fly under representative load — cold-substation captures find nothing.'],
                ['Boustrophedon coverage',   'Overlapping horizontal sweeps at fixed AGL — every yard appears in two frames minimum.'],
                ['Visible + thermal pair',  'Co-registered visible context per IR frame for unambiguous asset identification.'],
                ['Radiometric calibration',  'Per-mission emissivity table per asset class — concrete vs. galvanized vs. porcelain.'],
                ['Engineer review',          'No raw export. A licensed inspector reviews every flagged anomaly before ship.'],
              ].map(([title, body], i) => (
                <li key={title} style={{ display: 'grid', gridTemplateColumns: '64px 1fr', gap: 16, padding: '16px 0', borderTop: i === 0 ? 'none' : `1px dashed ${D_RULE}` }}>
                  <div style={{ fontFamily: dFont.mono, fontSize: 13, letterSpacing: 2, color: D_AMBER }}>0{i+1}</div>
                  <div>
                    <h4 style={{ fontFamily: dFont.sans, fontWeight: 600, fontSize: 15, margin: '0 0 4px' }}>{title}</h4>
                    <p style={{ fontFamily: dFont.body, fontSize: 15, lineHeight: 1.5, margin: 0 }}>{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 30, letterSpacing: -0.8, margin: '0 0 16px' }}>Standards & compliance</h2>
            <DSpec pairs={[
              ['Sensor', 'FLIR Boson 640 · radiometric · LWIR 7.5–13.5 µm'],
              ['Sensitivity', 'NETD < 50 mK · 0.05°C'],
              ['Calibration', 'Per-mission against blackbody · cert. archived'],
              ['Platform', 'Freefly Astro Max · NDAA · Blue UAS'],
              ['Output formats', '.SEQ · .R-JPG · CSV · PDF · GeoTIFF'],
              ['Compliance', 'NETA ATS § 7.2 thermographic survey reference'],
            ]} />
          </div>

          <div>
            <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 30, letterSpacing: -0.8, margin: '0 0 16px' }}>Engagement</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
              {[
                ['One-time', 'Fixed-fee single survey · 3 day delivery', 'STARTS · $4,800'],
                ['Annual', 'Yearly thermal health assessment · retained', 'STARTS · $14,400'],
                ['Pre-renewal', 'Insurance renewal capture · expedited 5 day', 'STARTS · $7,200'],
              ].map(([k, body, price]) => (
                <div key={k} style={{ padding: '20px 18px', background: '#fff', border: `1px solid ${D_RULE}` }}>
                  <h4 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 22, letterSpacing: -0.4, margin: '0 0 8px' }}>{k}</h4>
                  <p style={{ fontFamily: dFont.body, fontSize: 14, lineHeight: 1.45, margin: '0 0 14px' }}>{body}</p>
                  <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 1.4, color: D_AMBER }}>{price}</div>
                </div>
              ))}
            </div>
          </div>
        </main>

        {/* right rail — quick-facts + related */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ padding: '20px 18px', background: D_INK, color: D_PAPER }}>
            <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_SIGNAL, marginBottom: 14 }}>QUICK FACTS</div>
            {[
              ['Turnaround', '3 business days'],
              ['Service area', 'IA · IL · WI · MN'],
              ['Min. site size', '1 substation bay'],
              ['Repeat scheduling', 'Annual / quarterly'],
              ['Compliance posture', 'NETA · NERC-friendly'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: 12, fontFamily: dFont.mono, letterSpacing: 0.4, borderBottom: `1px dashed rgba(125,211,252,0.2)` }}>
                <span style={{ color: 'rgba(246,247,249,0.6)' }}>{k}</span>
                <span>{v}</span>
              </div>
            ))}
            <DButton kind="accent" size="md" withArrow style={{ marginTop: 20, width: '100%', justifyContent: 'space-between' }}>Brief this work</DButton>
          </div>
          <div style={{ padding: '20px 18px', border: `1px solid ${D_RULE}` }}>
            <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_INK_DIM, marginBottom: 14 }}>RELATED</div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontFamily: dFont.sans, fontSize: 14, lineHeight: 1.9 }}>
              <li>Transmission Line Thermal Patrol ↗</li>
              <li>Solar Panel Thermal Scanning ↗</li>
              <li>Substation Visual Inspection ↗</li>
              <li>Wind Blade Thermal ↗</li>
            </ul>
          </div>
        </aside>
      </section>

      <DCTA
        headline="Want this work this quarter?"
        sub="Substation surveys book out 2–3 weeks ahead. Get on the schedule."
      />
      <DFooter />
    </DPage>
  );
}

Object.assign(window, { ServicesIndexPage, ServiceDetailPage });


// ━━━━ pages-industries.jsx ━━━━

// ─────────────────────────────────────────────────────────────────────────
// pages-industries.jsx — Industries index + sample industry detail
// ─────────────────────────────────────────────────────────────────────────

const INDUSTRY_CATEGORIES = [
  {
    n: '01', name: 'Transportation & Public Infrastructure', accent: '#2563EB',
    items: [
      ['County Engineers & Local Roads', 'Drainage, gravel-road condition, bridge support'],
      ['State DOTs',                     'Corridor capture · pre-design · post-construction'],
    ],
  },
  {
    n: '02', name: 'Energy & Utilities', accent: '#2563EB',
    items: [
      ['Electric Distribution & Cooperatives', 'Pole-by-pole · vegetation · storm response'],
      ['Electric Transmission',                 'Helicopter replacement · NERC FAC-003'],
      ['Oil & Gas Pipeline',                    'PHMSA programs · encroachment patrol'],
      ['Solar Energy',                          'Cell-level thermal · annual asset programs'],
      ['Wind Energy',                           'Blade visual + thermal · annual fleet programs'],
    ],
  },
  {
    n: '03', name: 'Government & Public Sector', accent: '#2563EB',
    items: [
      ['Drainage Districts & Floodplain Authorities', 'Levee inspection · channel capacity'],
      ['Emergency Management',                         'Pre-event baseline · post-event rapid capture'],
      ['Municipal Government',                         'Park assets · stormwater · code documentation'],
    ],
  },
  {
    n: '04', name: 'Insurance & Risk', accent: '#2563EB',
    items: [
      ['Property & Casualty Carriers', 'Pre-renewal capture · post-loss documentation'],
    ],
  },
  {
    n: '05', name: 'Aggregate, Mining & Materials', accent: '#2563EB',
    items: [
      ['Quarries & Aggregate Operators', 'Monthly volumetrics · pit/quarry survey'],
    ],
  },
];

function IndustriesIndexPage() {
  return (
    <DPage>
      <DNavbar active="Industries" />
      <section style={{ padding: '56px 48px 32px' }}>
        <DBreadcrumb trail={['Sightline', 'Industries']} style={{ marginBottom: 24 }} />
        <DPageHeader
          eyebrowNumber="§"
          eyebrow="INDUSTRIES SERVED"
          eyebrowAccent="12 VERTICALS · 5 CATEGORIES"
          title="Sectors that don't tolerate compromise."
          accentWord="don't tolerate compromise."
          lede="Sightline serves regulated industries where the deliverable matters more than the flight. Utility, transportation, government, insurance, and aggregate — each with documented compliance lenses and tailored deliverable templates."
          size="lg"
        />
      </section>

      {/* Industries grid — bigger, narrative cards */}
      <section style={{ padding: '0 48px 48px' }}>
        {INDUSTRY_CATEGORIES.map((cat) => (
          <div key={cat.name} style={{ borderTop: `1px solid ${D_INK}`, padding: '36px 0' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 56 }}>
              <div>
                <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 2.5, color: D_AMBER, marginBottom: 12 }}>§ {cat.n}</div>
                <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 36, letterSpacing: -1.1, lineHeight: 1, margin: '0 0 12px', textWrap: 'balance' }}>
                  {cat.name}
                </h2>
                <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.4, color: D_INK_DIM }}>
                  {cat.items.length} VERTICAL{cat.items.length > 1 ? 'S' : ''}
                </div>
              </div>
              <div style={{
                display: 'grid',
                gridTemplateColumns: cat.items.length >= 3 ? 'repeat(3, 1fr)' : `repeat(${cat.items.length}, 1fr)`,
                gap: 14,
              }}>
                {cat.items.map(([name, desc]) => (
                  <article key={name} style={{
                    padding: '20px 22px', background: '#fff', border: `1px solid ${D_RULE}`,
                    display: 'flex', flexDirection: 'column', gap: 8, minHeight: 140,
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <h3 style={{ fontFamily: dFont.display, fontWeight: 600, fontSize: 18, letterSpacing: -0.3, margin: 0, lineHeight: 1.2 }}>{name}</h3>
                      <span style={{ fontFamily: dFont.mono, fontSize: 10, color: D_AMBER }}>↗</span>
                    </div>
                    <p style={{ fontFamily: dFont.body, fontSize: 14, lineHeight: 1.45, margin: 0 }}>{desc}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        ))}
      </section>

      <DCTA
        headline="Outside this list? Tell us anyway."
        sub="We've flown projects that don't fit cleanly into a vertical — research, environmental, archaeological. Send the brief."
      />
      <DFooter />
    </DPage>
  );
}

// ── Industry detail page (Electric Transmission) ────────────────────────
function IndustryDetailPage() {
  return (
    <DPage>
      <DNavbar active="Industries" />
      <section style={{ padding: '40px 48px 0' }}>
        <DBreadcrumb trail={['Industries', 'Energy & Utilities', 'Electric Transmission']} style={{ marginBottom: 28 }} />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 580px', gap: 48 }}>
          <div>
            <DEyebrow number="§ 02.02" label="ENERGY & UTILITIES" accent="11 TX-OPS SERVED" />
            <h1 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 88, letterSpacing: -3, lineHeight: 0.9, margin: 0, textWrap: 'balance' }}>
              Electric <span style={{ color: D_AMBER }}>Transmission.</span>
            </h1>
            <p style={{ fontFamily: dFont.body, fontSize: 19, lineHeight: 1.45, margin: '24px 0 0', maxWidth: 600 }}>
              Replace helicopter patrol with NDAA-compliant aerial inspection. Visual + thermal + vegetation in a single pass — NERC FAC-003 evidence-grade, on a coordinate frame your asset register already understands.
            </p>
            <div style={{ marginTop: 28, display: 'flex', gap: 14 }}>
              <DButton withArrow>Discuss a patrol</DButton>
              <DButton kind="link">Read NERC FAC-003 brief</DButton>
            </div>
          </div>
          <DImagePlate plate="aerial" label="PLATE · 138 kV TX CORRIDOR · MILE 14–22" caption="● VEG ENCROACH" height={420} />
        </div>
      </section>

      {/* Why ops choose us — 3-up */}
      <section style={{ padding: '64px 48px 32px', borderTop: `1px solid ${D_INK}`, marginTop: 56 }}>
        <DEyebrow number="01" label="WHY TX-OPS CHOOSE US" />
        <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 60, letterSpacing: -2, lineHeight: 0.95, margin: '0 0 40px', maxWidth: 900, textWrap: 'balance' }}>
          We replace the helicopter, not the line crew.
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
          {[
            ['Helicopter-grade evidence at 1/8 the cost', 'Identical inspection scope (visual, thermal, vegetation) at fractional mobilization and per-mile rates.'],
            ['Evidence that survives a NERC audit', 'Frame-level timestamps, GPS, sensor metadata, and chain-of-custody preserved through to delivery.'],
            ['Co-registered with your GIS', 'Outputs ship as feature classes against your existing pole/line schema — not as a pile of JPGs.'],
          ].map(([t, body], i) => (
            <div key={t} style={{ padding: '24px 22px', background: '#fff', border: `1px solid ${D_RULE}` }}>
              <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 56, letterSpacing: -2.2, lineHeight: 0.85, color: D_AMBER, marginBottom: 14 }}>0{i+1}</div>
              <h3 style={{ fontFamily: dFont.display, fontWeight: 600, fontSize: 22, letterSpacing: -0.4, lineHeight: 1.1, margin: '0 0 10px', textWrap: 'balance' }}>{t}</h3>
              <p style={{ fontFamily: dFont.body, fontSize: 15, lineHeight: 1.45, margin: 0 }}>{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Service mix */}
      <section style={{ padding: '64px 48px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 56 }}>
          <div>
            <DEyebrow number="02" label="SERVICE MIX" />
            <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 44, letterSpacing: -1.4, lineHeight: 0.95, margin: 0, textWrap: 'balance' }}>
              What a typical transmission engagement includes.
            </h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
            {[
              ['Visual Patrol',                'Tower-by-tower visual capture. Hardware, foundation, ground-wire integrity.'],
              ['Thermal Patrol',               'Splice + connection thermography. Hot-spots tagged at ΔT > 10°C.'],
              ['Vegetation Encroachment',      'NERC FAC-003-5 evidence. Per-span clearance violations + photo proof.'],
              ['Right-of-Way Documentation',  'ROW boundary integrity. Encroachments by structures or new clearing.'],
              ['Storm Response',               'Same-day post-storm survey · damaged span isolation for restoration.'],
              ['As-Built Verification',        'Post-construction confirmation against design drawings.'],
            ].map(([title, desc]) => (
              <article key={title} style={{ padding: '20px 22px', border: `1px solid ${D_RULE}`, background: '#fff', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <h3 style={{ fontFamily: dFont.display, fontWeight: 600, fontSize: 17, letterSpacing: -0.2, margin: 0 }}>{title}</h3>
                  <span style={{ fontFamily: dFont.mono, fontSize: 10, color: D_AMBER }}>↗</span>
                </div>
                <p style={{ fontFamily: dFont.body, fontSize: 14, lineHeight: 1.45, margin: 0 }}>{desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Compliance lens */}
      <section style={{ padding: '64px 48px', background: D_INK, color: D_PAPER }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56 }}>
          <div>
            <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 2.5, color: D_SIGNAL, marginBottom: 18 }}>03 / COMPLIANCE LENS</div>
            <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 52, letterSpacing: -1.8, lineHeight: 0.95, margin: 0, color: D_PAPER, textWrap: 'balance' }}>
              Evidence-grade. Audit-ready. <span style={{ color: D_SIGNAL }}>Documented.</span>
            </h2>
            <p style={{ fontFamily: dFont.body, fontSize: 17, lineHeight: 1.5, margin: '20px 0 0', color: 'rgba(246,247,249,0.85)', maxWidth: 540 }}>
              Every transmission engagement is shipped with full chain-of-custody — frame-level GPS, sensor metadata, mission logs, and a signed inspection summary. The artifact is what survives the audit.
            </p>
          </div>
          <DSpec
            style={{ color: 'rgba(246,247,249,0.6)' }}
            pairs={[
              ['NERC FAC-003-5',  'Veg encroachment · evidence-grade'],
              ['FAA Part 107',    'Operational · waivers as needed'],
              ['NDAA § 889',      'Platform + radio · compliant'],
              ['Blue UAS',        'DoD cleared platform'],
              ['NESC',            'Clearance reference · used in tagging'],
              ['Aviation insurance','$2M aviation liability · COI on request'],
            ]}
          />
        </div>
      </section>

      {/* Recent missions strip */}
      <section style={{ padding: '64px 48px' }}>
        <DEyebrow number="04" label="RECENT TRANSMISSION MISSIONS" accent="ANONYMISED" />
        <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 48, letterSpacing: -1.6, lineHeight: 0.95, margin: '0 0 36px', textWrap: 'balance' }}>
          Patterns we've seen this year.
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18 }}>
          {[
            { miles: '142', client: 'Iowa cooperative · 161 kV', delivered: 'Visual + thermal + vegetation · 7 days' },
            { miles: '88',  client: 'Wisconsin G&T · 138 kV',    delivered: 'Hot-spot tagging · 4 hardware repairs flagged' },
            { miles: '64',  client: 'IL muni utility · 69 kV',    delivered: 'Post-storm rapid survey · 22 hr field-to-ship' },
          ].map((m, i) => (
            <div key={i} style={{ padding: '22px 20px', background: '#fff', border: `1px solid ${D_RULE}` }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 6 }}>
                <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 56, letterSpacing: -2, lineHeight: 0.9 }}>{m.miles}</div>
                <span style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.6, color: D_INK_DIM }}>MILES</span>
              </div>
              <div style={{ fontFamily: dFont.sans, fontSize: 14, fontWeight: 600 }}>{m.client}</div>
              <div style={{ fontFamily: dFont.body, fontSize: 14, marginTop: 6, color: D_INK }}>{m.delivered}</div>
            </div>
          ))}
        </div>
      </section>

      <DCTA
        headline="Brief a transmission mission."
        sub="Send the corridor, the schedule pressure, and the audit lens. We respond within one business day with scope + fixed fee."
      />
      <DFooter />
    </DPage>
  );
}

Object.assign(window, { IndustriesIndexPage, IndustryDetailPage });


// ━━━━ pages-solutions.jsx ━━━━

// ─────────────────────────────────────────────────────────────────────────
// pages-solutions.jsx — Solutions index + sample solution detail
// ─────────────────────────────────────────────────────────────────────────

const SOLUTION_CATEGORIES = [
  {
    n: '01', name: 'Compliance-Driven Programs',
    items: [
      ['NERC FAC-003 Vegetation Documentation Package', 'Audit-grade evidence · annualised', 'AUDIT-GRADE'],
      ['PHMSA Pipeline ROW Patrol Program',             'Recurring patrols · operator-of-record support', 'RECURRING'],
      ['FHWA/AASHTO Bridge Inspection Support',          'Augments licensed inspector workflow', 'AUGMENTED'],
    ],
  },
  {
    n: '02', name: 'Rapid Response & Catastrophe',
    items: [
      ['Catastrophe Response MSA',                    'Pre-signed master agreement · 48 hr deployment', 'PRE-SIGNED'],
      ['Insurance Claims Documentation Package',      'Per-parcel orthos + adjuster-ready PDFs',         '48-HR'],
    ],
  },
  {
    n: '03', name: 'Recurring Site & Asset Monitoring',
    items: [
      ['Construction Progress Monitoring Subscription', 'Weekly · monthly · quarterly cadences',     'SUBSCRIPTION'],
      ['Monthly Stockpile Volumetrics Retainer',        'Audited volumes · same-day shipment',        'RETAINER'],
    ],
  },
  {
    n: '04', name: 'Annual & Recurring Inspection Programs',
    items: [
      ['Solar Farm Annual Thermal Health Assessment', 'Cell-level thermal · year-over-year baseline',  'ANNUAL'],
      ['Substation Thermal Survey Program',            'Per-substation · annual or semi-annual',         'ANNUAL'],
      ['Transmission ROW Annual Patrol',               'Visual + thermal + vegetation in one pass',      'ANNUAL'],
      ['Wind Fleet Annual Inspection Program',          'Per-turbine visual + thermal at one cadence',    'ANNUAL'],
    ],
  },
  {
    n: '05', name: 'Government & Public-Sector Programs',
    items: [
      ['County Engineer On-Call Aerial Services', 'On-call retainer for county engineering', 'ON-CALL'],
    ],
  },
  {
    n: '06', name: 'Industrial & Energy Asset Programs',
    items: [
      ['Pre-Insurance-Renewal Facility Capture', 'Pre-renewal documentation for P&C carriers', 'PRE-RENEWAL'],
      ['Pre-Commissioning Blade Baseline',        'Day-zero blade documentation for warranty',   'BASELINE'],
    ],
  },
];

function SolutionsIndexPage() {
  return (
    <DPage>
      <DNavbar active="Solutions" />
      <section style={{ padding: '56px 48px 32px' }}>
        <DBreadcrumb trail={['Sightline', 'Solutions']} style={{ marginBottom: 24 }} />
        <DPageHeader
          eyebrowNumber="§"
          eyebrow="PACKAGED SOLUTIONS"
          eyebrowAccent="13 PROGRAMS · 6 CATEGORIES"
          title="Pre-scoped programs for predictable work."
          accentWord="for predictable work."
          lede="When work repeats — annual inspections, recurring monitoring, compliance documentation, catastrophe response — we offer pre-scoped programs with fixed cadences and known-cost engagement. Less negotiation, more flight."
          size="lg"
        />
      </section>

      <section style={{ padding: '0 48px 56px' }}>
        {SOLUTION_CATEGORIES.map((cat) => (
          <div key={cat.name} style={{ borderTop: `1px solid ${D_INK}`, padding: '32px 0' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 48 }}>
              <div>
                <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 2.5, color: D_AMBER, marginBottom: 12 }}>§ {cat.n}</div>
                <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 32, letterSpacing: -1, lineHeight: 1.02, margin: 0, textWrap: 'balance' }}>
                  {cat.name}
                </h2>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(cat.items.length, 3)}, 1fr)`, gap: 14 }}>
                {cat.items.map(([name, desc, tag]) => (
                  <article key={name} style={{ padding: '22px 22px 22px', background: '#fff', border: `1px solid ${D_RULE}`, position: 'relative' }}>
                    <div style={{ position: 'absolute', top: 12, right: 14, fontFamily: dFont.mono, fontSize: 9, letterSpacing: 1.8, color: D_AMBER }}>{tag}</div>
                    <h3 style={{ fontFamily: dFont.display, fontWeight: 600, fontSize: 18, letterSpacing: -0.3, margin: '0 0 8px', lineHeight: 1.2, maxWidth: '85%' }}>{name}</h3>
                    <p style={{ fontFamily: dFont.body, fontSize: 14, lineHeight: 1.45, margin: 0 }}>{desc}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        ))}
      </section>

      <DCTA
        headline="Want this scoped against your asset base?"
        sub="Send us your asset register or asset list — we'll come back with a sized program (count, cadence, fee) within one business day."
      />
      <DFooter />
    </DPage>
  );
}

// ── Solution detail: NERC FAC-003 Vegetation Documentation Package ──────
function SolutionDetailPage() {
  return (
    <DPage>
      <DNavbar active="Solutions" />
      <section style={{ padding: '40px 48px 0' }}>
        <DBreadcrumb trail={['Solutions', 'Compliance-Driven Programs', 'NERC FAC-003 Vegetation Documentation Package']} style={{ marginBottom: 28 }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 540px', gap: 48 }}>
          <div>
            <DEyebrow number="§ 01.01" label="COMPLIANCE-DRIVEN PROGRAM" accent="ANNUAL · AUDIT-GRADE" />
            <h1 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 76, letterSpacing: -2.6, lineHeight: 0.92, margin: 0, textWrap: 'balance' }}>
              NERC FAC-003-5<br />
              <span style={{ color: D_AMBER }}>Vegetation Documentation</span> Package.
            </h1>
            <p style={{ fontFamily: dFont.body, fontSize: 19, lineHeight: 1.45, margin: '24px 0 0', maxWidth: 600 }}>
              An annualised, audit-grade vegetation documentation program for applicable transmission lines.
              Per-span clearance evidence, photo proof, dated coordinate captures, and a delivered evidence package that drops directly into your NERC compliance binder.
            </p>
          </div>
          <DImagePlate plate="tagged" label="PLATE · 138 kV · SPAN 14–22" caption="● CLEARANCE TAGGED" height={380} />
        </div>
      </section>

      <section style={{ padding: '56px 48px', display: 'grid', gridTemplateColumns: '1fr 280px', gap: 48 }}>
        <main style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
          {/* What's included */}
          <div>
            <DEyebrow number="01" label="WHAT'S INCLUDED" />
            <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 40, letterSpacing: -1.2, lineHeight: 1, margin: '0 0 24px' }}>Eight artifacts per applicable line.</h2>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {[
                ['Per-span clearance CSV',         'Span ID · clearance distance · vegetation class · timestamp'],
                ['Photo evidence pack',             'Per-span photos · geo-tagged · timestamped · chain-of-custody'],
                ['GIS layer · MOT/MOL',             'Maintained-overhanging-trees / minimum-overall-clearance lines'],
                ['Annotated PDF report',            'Per-line summary · compliance posture · risk-ranked'],
                ['Auditor cover letter',            'Plain-English summary for the NERC auditor'],
                ['Inspection methodology PDF',      'How we measured · sensor specs · calibration records'],
                ['Pilot certification + COI',       'Signed cover for the audit binder'],
                ['Repeat-survey baseline',          'Next year\u2019s mission shows year-over-year delta'],
              ].map(([t, sub]) => (
                <li key={t} style={{ padding: '14px 16px', background: '#fff', border: `1px solid ${D_RULE}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                    <svg width="14" height="14" viewBox="0 0 14 14"><rect x="0.5" y="0.5" width="13" height="13" fill="none" stroke={D_AMBER} strokeWidth="1.2"/><path d="M3 7 L6 10 L11 4" fill="none" stroke={D_AMBER} strokeWidth="1.6"/></svg>
                    <h3 style={{ fontFamily: dFont.sans, fontWeight: 600, fontSize: 14, margin: 0 }}>{t}</h3>
                  </div>
                  <p style={{ fontFamily: dFont.mono, fontSize: 11, color: D_INK_DIM, margin: 0 }}>{sub}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Engagement model */}
          <div>
            <DEyebrow number="02" label="ENGAGEMENT MODEL" />
            <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 40, letterSpacing: -1.2, lineHeight: 1, margin: '0 0 24px' }}>Annual cadence, fixed fee per mile.</h2>
            <DSpec pairs={[
              ['Cadence',          'Annual · pre-growing-season recommended'],
              ['Pricing model',    'Fixed fee per circuit-mile · volume tiers'],
              ['Lead time',        '6–8 weeks ahead of preferred window'],
              ['Delivery',         '14 business days from flight'],
              ['Re-fly policy',    'Free re-flight for documented capture failure'],
              ['Renewal',          'Pre-scheduled · year-over-year delta in next year\'s package'],
            ]} />
          </div>

          {/* Standards reference */}
          <div>
            <DEyebrow number="03" label="STANDARDS REFERENCE" />
            <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 40, letterSpacing: -1.2, lineHeight: 1, margin: '0 0 24px' }}>What this evidence supports.</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
              {[
                ['NERC FAC-003-5',    'Transmission Vegetation Management — applicable lines, evidence grade'],
                ['NESC',              'Clearance reference framework — used in tagging'],
                ['IEEE 516',          'Live-line worker minimum approach distances'],
              ].map(([k, body]) => (
                <div key={k} style={{ padding: '18px 18px', background: '#fff', border: `1px solid ${D_RULE}` }}>
                  <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 1.6, color: D_AMBER, marginBottom: 8 }}>{k}</div>
                  <p style={{ fontFamily: dFont.body, fontSize: 14, lineHeight: 1.5, margin: 0 }}>{body}</p>
                </div>
              ))}
            </div>
          </div>
        </main>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: 24, position: 'sticky', top: 0 }}>
          <div style={{ padding: '22px 20px', background: D_INK, color: D_PAPER }}>
            <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_SIGNAL, marginBottom: 14 }}>PROGRAM AT-A-GLANCE</div>
            {[
              ['Type',           'Compliance program'],
              ['Cadence',        'Annual'],
              ['Per-mile fee',   '$ on request'],
              ['Delivery SLA',   '14 business days'],
              ['Audit posture',  'Evidence-grade'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontSize: 12, fontFamily: dFont.mono, letterSpacing: 0.4, borderBottom: `1px dashed rgba(125,211,252,0.2)` }}>
                <span style={{ color: 'rgba(246,247,249,0.6)' }}>{k}</span><span>{v}</span>
              </div>
            ))}
            <DButton kind="accent" size="md" withArrow style={{ marginTop: 18, width: '100%', justifyContent: 'space-between' }}>Discuss this program</DButton>
          </div>

          <div style={{ padding: '20px 18px', border: `1px solid ${D_RULE}` }}>
            <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_INK_DIM, marginBottom: 12 }}>RELATED</div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontFamily: dFont.sans, fontSize: 14, lineHeight: 1.9 }}>
              <li>Transmission ROW Annual Patrol ↗</li>
              <li>Distribution Line Inspection ↗</li>
              <li>Substation Thermal Program ↗</li>
            </ul>
          </div>
        </aside>
      </section>

      <DCTA
        headline="Get on next year's schedule."
        sub="FAC-003 surveys window in the spring. Get on the calendar now — late bookings push to the following year."
      />
      <DFooter />
    </DPage>
  );
}

Object.assign(window, { SolutionsIndexPage, SolutionDetailPage });


// ━━━━ pages-equipment.jsx ━━━━

// ─────────────────────────────────────────────────────────────────────────
// pages-equipment.jsx — Equipment index + Freefly Astro Max detail
// ─────────────────────────────────────────────────────────────────────────

function EquipmentAstroPage() {
  return (
    <DPage>
      <DNavbar active="Equipment" />
      <section style={{ padding: '40px 48px 0' }}>
        <DBreadcrumb trail={['Equipment', 'Aircraft Platforms', 'Freefly Astro Max']} style={{ marginBottom: 24 }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 620px', gap: 56, alignItems: 'center' }}>
          <div>
            <DEyebrow number="§ AC.01" label="PRIMARY AIRCRAFT PLATFORM" accent="NDAA · BLUE UAS" />
            <h1 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 92, letterSpacing: -3.2, lineHeight: 0.9, margin: 0, textWrap: 'balance' }}>
              Freefly<br /><span style={{ color: D_AMBER }}>Astro Max.</span>
            </h1>
            <p style={{ fontFamily: dFont.body, fontSize: 19, lineHeight: 1.45, margin: '24px 0 0', maxWidth: 560 }}>
              A U.S.-designed, U.S.-assembled industrial drone platform — purpose-built for professional inspection, mapping, and survey. Cleared under the Department of Defense Blue UAS program.
            </p>
            <div style={{ marginTop: 28, display: 'flex', gap: 14 }}>
              <DButton withArrow>Discuss a deployment</DButton>
              <DButton kind="link">Download datasheet [PDF]</DButton>
            </div>
          </div>
          <DImagePlate plate="isometric" label="ASTRO MAX · ISO VIEW · 1:8" caption="● OPERATIONAL" height={520} />
        </div>
      </section>

      {/* Quick specs strip */}
      <section style={{ padding: '64px 48px 36px', borderTop: `1px solid ${D_INK}`, marginTop: 56 }}>
        <DEyebrow number="01" label="AIRFRAME · AT-A-GLANCE" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 24, borderTop: `2px solid ${D_INK}`, paddingTop: 28 }}>
          {[
            ['61 MP',  'Imaging',    'Sony LR1'],
            ['LWIR',   'Thermal',    'LR1 Thermal Pro'],
            ['RTK',    'Positioning','Centimeter-grade'],
            ['39 min', 'Flight time','Per battery cycle'],
            ['3 kg',   'Payload',    '6.6 lb capacity'],
            ['NDAA',   'Compliance', 'Blue UAS cleared'],
          ].map(([num, label, sub], i) => (
            <div key={label}>
              <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 44, letterSpacing: -1.6, lineHeight: 0.85, marginBottom: 8, color: i === 5 ? D_AMBER : D_INK }}>{num}</div>
              <div style={{ fontFamily: dFont.sans, fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{label}</div>
              <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.4, color: D_INK_DIM }}>{sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Sensor stack */}
      <section style={{ padding: '64px 48px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: 48 }}>
          <div>
            <DEyebrow number="02" label="SENSOR STACK" />
            <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 44, letterSpacing: -1.4, lineHeight: 1, margin: 0, textWrap: 'balance' }}>
              Swap payload per mission, never the airframe.
            </h2>
            <p style={{ fontFamily: dFont.body, fontSize: 16, lineHeight: 1.5, margin: '18px 0 0', maxWidth: 360 }}>
              Smart Dovetail quick-swap interface. Visual, thermal, and LiDAR payloads run on the same airframe — same flight log, same coordinate frame, same chain-of-custody.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
            {[
              {
                tag: 'VISUAL',
                title: 'LR1 Visual Payload',
                body: 'Sony LR1 61MP full-frame body, interchangeable 24/35/50/75mm lenses. Inspection-grade detail at standoff.',
                spec: 'GSD 0.6 cm @ 50 m AGL',
              },
              {
                tag: 'THERMAL',
                title: 'LR1 Thermal Pro',
                body: 'LWIR radiometric thermal · 640×512 · NETD < 50 mK. Visible + thermal co-registered per frame.',
                spec: 'FLIR Boson · ΔT-tagged',
              },
              {
                tag: 'LiDAR',
                title: 'LiDAR Payload',
                body: 'Survey-grade point cloud for corridor mapping, volumetrics, clearance studies. ASPRS class-ready.',
                spec: '250+ pts/m² · LAS 1.4',
              },
            ].map((s) => (
              <div key={s.tag} style={{ padding: '22px 22px', background: '#fff', border: `1px solid ${D_RULE}`, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2.2, color: D_AMBER }}>{s.tag}</div>
                <h3 style={{ fontFamily: dFont.display, fontWeight: 600, fontSize: 20, letterSpacing: -0.3, lineHeight: 1.15, margin: 0 }}>{s.title}</h3>
                <p style={{ fontFamily: dFont.body, fontSize: 14.5, lineHeight: 1.45, margin: 0, flex: 1 }}>{s.body}</p>
                <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.4, color: D_INK_DIM, paddingTop: 12, borderTop: `1px dashed ${D_RULE}` }}>
                  {s.spec}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Spec tables */}
      <section style={{ padding: '64px 48px', background: D_INK, color: D_PAPER }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56 }}>
          <div>
            <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 2.5, color: D_SIGNAL, marginBottom: 18 }}>03 / AIRFRAME</div>
            <DSpec
              style={{ color: 'rgba(246,247,249,0.6)' }}
              pairs={[
                ['Origin',              'Woodinville, Washington · USA'],
                ['Wheelbase',           '1042 mm'],
                ['Max takeoff weight',  '8.4 kg'],
                ['Max flight time',     '39 min (typical)'],
                ['Wind tolerance',      'Up to 30 kt sustained'],
                ['IP rating',           'IP43 · light-rain capable'],
                ['Control range',       'Up to 8 km LOS'],
                ['Compliance',          'NDAA § 889 · Blue UAS Cleared'],
              ]}
            />
          </div>
          <div>
            <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 2.5, color: D_SIGNAL, marginBottom: 18 }}>04 / NAVIGATION & SAFETY</div>
            <DSpec
              style={{ color: 'rgba(246,247,249,0.6)' }}
              pairs={[
                ['Positioning',         'RTK GNSS · L1/L2/L5 multi-band'],
                ['Horizontal accuracy', '± 1 cm + 1 ppm'],
                ['ADS-B receiver',      'Yes · on separate display'],
                ['Remote ID',           'Compliant · broadcast active'],
                ['Encrypted data link', 'Yes · per mission keys'],
                ['Geofence',            'Operational area enforced'],
                ['FPV system',          'Available · close-range manual'],
                ['Redundancy',          'Dual IMU · dual barometer'],
              ]}
            />
          </div>
        </div>
      </section>

      {/* Equipment lineup */}
      <section style={{ padding: '64px 48px' }}>
        <DEyebrow number="05" label="ADDITIONAL EQUIPMENT" />
        <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 44, letterSpacing: -1.4, lineHeight: 0.95, margin: '0 0 32px', textWrap: 'balance' }}>
          The rest of the stack.
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
          {[
            ['Photogrammetric Processing', 'SfM pipeline · GCP-controlled outputs · ASPRS Class II'],
            ['Client Deliverable Portals',   'Branded portal per client · per-project access control'],
            ['Site Monitoring Platform',     'Volumetrics + recurring captures dashboard'],
            ['Survey Integration',            'GCP / RTK base station integration · co-registered with site survey'],
          ].map(([k, body]) => (
            <div key={k} style={{ padding: '20px 22px', background: '#fff', border: `1px solid ${D_RULE}` }}>
              <h3 style={{ fontFamily: dFont.display, fontWeight: 600, fontSize: 17, letterSpacing: -0.2, margin: '0 0 8px', lineHeight: 1.2 }}>{k}</h3>
              <p style={{ fontFamily: dFont.body, fontSize: 14, lineHeight: 1.45, margin: 0 }}>{body}</p>
            </div>
          ))}
        </div>
      </section>

      <DCTA
        headline="Bring this airframe to your site."
        sub="The Astro Max is operational across the Upper Midwest. Send the project — we'll send the scope + fee."
      />
      <DFooter />
    </DPage>
  );
}

Object.assign(window, { EquipmentAstroPage });


// ━━━━ pages-company.jsx ━━━━

// ─────────────────────────────────────────────────────────────────────────
// pages-company.jsx — About / Our Story + Standards & Methodology
// ─────────────────────────────────────────────────────────────────────────

function CompanyAboutPage() {
  return (
    <DPage>
      <DNavbar active="Company" />
      <section style={{ padding: '40px 48px 0' }}>
        <DBreadcrumb trail={['Company', 'Our Story']} style={{ marginBottom: 28 }} />
        <DPageHeader
          eyebrowNumber="01"
          eyebrow="OUR STORY"
          eyebrowAccent="EST. 2026"
          title="Where engineering rigor meets aerial precision."
          accentWord="aerial precision."
          lede="Sightline Geospatial is an NDAA-compliant aerial inspection and geospatial services firm based in Coralville, Iowa — founded on the conviction that commercial aerial data should be held to the same documentation standards as commercial aviation itself."
          size="lg"
        />
      </section>

      {/* Founder */}
      <section style={{ padding: '64px 48px', borderTop: `1px solid ${D_INK}`, marginTop: 56 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: 56 }}>
          <div>
            <DEyebrow number="02" label="FOUNDER" />
            <div style={{ position: 'relative', height: 420, background: D_PAPER_DEEP, border: `1px solid ${D_RULE}` }}>
              {/* placeholder portrait — striped */}
              <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(135deg, rgba(27,42,74,0.05) 0 1px, transparent 1px 12px)' }} />
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8 }}>
                <div style={{ width: 90, height: 90, borderRadius: '50%', background: D_INK, color: D_PAPER, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: dFont.display, fontWeight: 700, fontSize: 36, letterSpacing: -1 }}>WG</div>
                <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.6, color: D_INK_DIM, textAlign: 'center' }}>PORTRAIT PLACEHOLDER<br />[drop a photo here]</div>
              </div>
              <DRegisterCorner x={8} y={8} color={D_INK_FAINT} />
              <DRegisterCorner x={'calc(100% - 22px)'} y={8} color={D_INK_FAINT} />
              <DRegisterCorner x={8} y={'calc(100% - 22px)'} color={D_INK_FAINT} />
              <DRegisterCorner x={'calc(100% - 22px)'} y={'calc(100% - 22px)'} color={D_INK_FAINT} />
            </div>
          </div>
          <div>
            <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 56, letterSpacing: -1.8, lineHeight: 0.95, margin: 0, textWrap: 'balance' }}>
              Will Godfrey.<br /><span style={{ color: D_AMBER }}>Founder.</span>
            </h2>
            <p style={{ fontFamily: dFont.body, fontSize: 19, lineHeight: 1.5, margin: '24px 0 16px' }}>
              Nine years at McKinsey & Company as a Digital Practice Expert and the firm's leading specialist in enterprise technology systems.
              Sightline applies the rigor of top-tier consulting to the precision demands of aerial data capture.
            </p>
            <p style={{ fontFamily: dFont.body, fontSize: 17, lineHeight: 1.55, margin: '0 0 28px', color: D_INK }}>
              The thesis: drone services have bifurcated. Most operators sell flights and amateurise as they grow.
              A small minority operate the way commercial aviation operates — with documented procedures, currency
              requirements, post-flight records, and deliverables that survive an audit. We are the second kind.
            </p>
            <DPullQuote attribution="WILL GODFREY · FOUNDER">
              The flight is the means. The deliverable is the product. Everything we do is shaped by that one principle.
            </DPullQuote>
          </div>
        </div>
      </section>

      {/* Service area */}
      <section style={{ padding: '64px 48px', borderTop: `1px solid ${D_INK}` }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 620px', gap: 56, alignItems: 'center' }}>
          <div>
            <DEyebrow number="03" label="SERVICE AREA" />
            <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 56, letterSpacing: -1.8, lineHeight: 0.95, margin: 0, textWrap: 'balance' }}>
              Iowa-based. <span style={{ color: D_AMBER }}>Midwest-deployed.</span>
            </h2>
            <p style={{ fontFamily: dFont.body, fontSize: 17, lineHeight: 1.5, margin: '20px 0 24px', maxWidth: 480 }}>
              Headquartered in Coralville, Iowa — Johnson County. Rapid deployment across the Upper Midwest.
              Local presence means faster response, lower mobilization, and direct accountability to the
              communities we serve.
            </p>
            <DSpec pairs={[
              ['Headquarters',  'Coralville, IA · 41.6764°N, 91.5779°W'],
              ['Service area',  'IA · IL · WI · MN · MO · NE'],
              ['Catastrophe response', '48-hour deployment radius'],
              ['Permanent crew',  'Will Godfrey + on-call inspectors'],
            ]} />
          </div>
          <ServiceAreaMap />
        </div>
      </section>

      {/* Values / standards */}
      <section style={{ padding: '64px 48px', background: D_INK, color: D_PAPER }}>
        <DEyebrow number="04" label="MISSION & VALUES" style={{ color: 'rgba(246,247,249,0.7)' }} />
        <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 56, letterSpacing: -1.8, lineHeight: 0.95, margin: '0 0 36px', maxWidth: 1000, textWrap: 'balance' }}>
          Five operating principles. <span style={{ color: D_SIGNAL }}>Non-negotiable.</span>
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', borderTop: '1px solid rgba(125,211,252,0.3)' }}>
          {[
            ['Compliance is the floor',   'NDAA, FAA Part 107, Blue UAS — not negotiable. Not bypassable. Not a marketing line.'],
            ['Aviation, not aerial',       'Documented procedures, currency requirements, post-flight records, chain-of-custody.'],
            ['Deliver the artifact',       'We sell deliverables, not flights. The artifact is what the client pays for.'],
            ['Engineer the deliverable',   'Every output drops into the engineering workflow without manual registration.'],
            ['Show your work',              'Methodology PDFs ship with every engagement. Auditors should never have to ask.'],
          ].map(([title, body], i) => (
            <div key={title} style={{ padding: '24px 22px', borderRight: i < 4 ? '1px solid rgba(125,211,252,0.18)' : 'none' }}>
              <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 2.5, color: D_SIGNAL, marginBottom: 12 }}>0{i+1}</div>
              <h3 style={{ fontFamily: dFont.display, fontWeight: 600, fontSize: 22, letterSpacing: -0.4, lineHeight: 1.1, margin: '0 0 12px', color: D_PAPER, textWrap: 'balance' }}>{title}</h3>
              <p style={{ fontFamily: dFont.body, fontSize: 14.5, lineHeight: 1.45, margin: 0, color: 'rgba(246,247,249,0.85)' }}>{body}</p>
            </div>
          ))}
        </div>
      </section>

      <DCTA
        headline="Want to know more?"
        sub="Browse our standards, read past field reports, or just send a project brief. We make it easy."
        primary="Discuss a project"
        secondary="Read field reports"
      />
      <DFooter />
    </DPage>
  );
}

// Simple stylised Midwest map placeholder
function ServiceAreaMap() {
  // Five-state Upper Midwest, schematically drawn
  return (
    <div style={{ position: 'relative', height: 480, background: D_PAPER_DEEP, border: `1px solid ${D_INK}`, overflow: 'hidden' }}>
      <svg viewBox="0 0 620 480" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {/* graticule */}
        <g stroke={D_INK_FAINT} strokeWidth="0.5">
          {Array.from({ length: 7 }).map((_, i) => <line key={`v${i}`} x1={(i+1) * 80} y1="0" x2={(i+1) * 80} y2="480" />)}
          {Array.from({ length: 5 }).map((_, i) => <line key={`h${i}`} x1="0" y1={(i+1) * 80} x2="620" y2={(i+1) * 80} />)}
        </g>

        {/* Iowa center */}
        <path d="M 100,260 L 280,260 L 280,360 L 100,360 Z" fill="#fff" stroke={D_INK} strokeWidth="1.5" />
        {/* Illinois — right of iowa */}
        <path d="M 280,260 L 360,260 L 380,400 L 280,400 Z" fill="#fff" stroke={D_INK} strokeWidth="1.5" />
        {/* Minnesota — above iowa */}
        <path d="M 100,120 L 100,260 L 280,260 L 280,140 L 240,80 L 140,80 Z" fill="#fff" stroke={D_INK} strokeWidth="1.5" />
        {/* Wisconsin */}
        <path d="M 280,140 L 360,140 L 380,260 L 280,260 Z" fill="#fff" stroke={D_INK} strokeWidth="1.5" />
        {/* Missouri — below iowa */}
        <path d="M 100,360 L 280,360 L 280,440 L 100,440 Z" fill={D_PAPER_DEEP} stroke={D_INK} strokeWidth="1.5" strokeDasharray="3 3" />
        {/* Nebraska — left of iowa */}
        <path d="M 20,260 L 100,260 L 100,360 L 20,360 Z" fill={D_PAPER_DEEP} stroke={D_INK} strokeWidth="1.5" strokeDasharray="3 3" />

        {/* state labels */}
        <text x="190" y="320" fontFamily={dFont.mono} fontSize="11" textAnchor="middle" letterSpacing="2" fill={D_INK}>IOWA</text>
        <text x="320" y="330" fontFamily={dFont.mono} fontSize="9" textAnchor="middle" letterSpacing="2" fill={D_INK}>ILLINOIS</text>
        <text x="180" y="200" fontFamily={dFont.mono} fontSize="9" textAnchor="middle" letterSpacing="2" fill={D_INK}>MINNESOTA</text>
        <text x="325" y="210" fontFamily={dFont.mono} fontSize="9" textAnchor="middle" letterSpacing="2" fill={D_INK}>WISCONSIN</text>
        <text x="190" y="408" fontFamily={dFont.mono} fontSize="9" textAnchor="middle" letterSpacing="2" fill={D_INK_DIM}>MISSOURI</text>
        <text x="60"  y="318" fontFamily={dFont.mono} fontSize="8" textAnchor="middle" letterSpacing="2" fill={D_INK_DIM}>NEBR.</text>

        {/* HQ — Coralville */}
        <g transform="translate(214,322)">
          <circle r="36" fill="none" stroke={D_AMBER} strokeWidth="0.8" opacity="0.35" />
          <circle r="20" fill="none" stroke={D_AMBER} strokeWidth="0.8" opacity="0.6" />
          <circle r="6"  fill={D_AMBER} />
          <text x="14" y="4" fontFamily={dFont.mono} fontSize="9" letterSpacing="1.6" fill={D_INK}>HQ · CORALVILLE</text>
        </g>

        {/* compass */}
        <g transform="translate(560,60)">
          <circle r="18" fill="none" stroke={D_INK} strokeWidth="0.8" />
          <path d="M 0,-15 L 4,4 L 0,2 L -4,4 Z" fill={D_INK} />
          <text x="0" y="32" fontFamily={dFont.mono} fontSize="9" textAnchor="middle" fill={D_INK}>N</text>
        </g>

        {/* scale bar */}
        <g transform="translate(40,440)">
          <rect x="0"  y="0" width="20" height="6" fill={D_INK} />
          <rect x="20" y="0" width="20" height="6" fill="#fff" stroke={D_INK} strokeWidth="0.6" />
          <rect x="40" y="0" width="20" height="6" fill={D_INK} />
          <text x="0" y="22" fontFamily={dFont.mono} fontSize="9" fill={D_INK}>0   100   200 mi</text>
        </g>
      </svg>

      {/* top label */}
      <div style={{ position: 'absolute', top: 12, left: 18, right: 18, display: 'flex', justifyContent: 'space-between', fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_INK_DIM }}>
        <span>SERVICE AREA · UPPER MIDWEST</span>
        <span>EPSG:4326</span>
      </div>
    </div>
  );
}

// ── Standards & Methodology page ────────────────────────────────────────
function StandardsPage() {
  return (
    <DPage>
      <DNavbar active="Company" />
      <section style={{ padding: '40px 48px 0' }}>
        <DBreadcrumb trail={['Company', 'Standards & Methodology']} style={{ marginBottom: 28 }} />
        <DPageHeader
          eyebrowNumber="§"
          eyebrow="STANDARDS & METHODOLOGY"
          eyebrowAccent="OPERATIONS V 3.4.2"
          title="The Operations Standard."
          accentWord="Operations Standard."
          lede="Every Sightline mission follows a documented operations cadence — pre-flight, on-site, in-air, post-flight, and persistent record. The cadence is what the deliverable inherits."
          size="lg"
        />
      </section>

      {/* The 5-step cadence as a horizontal flight log */}
      <section style={{ padding: '64px 0', borderTop: `1px solid ${D_INK}`, marginTop: 56, background: D_INK, color: D_PAPER }}>
        <div style={{ padding: '0 48px' }}>
          <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 2.5, color: D_SIGNAL, marginBottom: 28 }}>OP-CADENCE · STANDARD SLA</div>
          <div style={{
            display: 'grid', gridTemplateColumns: '90px 110px 1fr 220px 80px',
            fontSize: 13, letterSpacing: 0.4, fontFamily: dFont.sans,
          }}>
            {['T-CODE', 'STAGE', 'OPERATIONS', 'DELIVERABLE', 'SLA'].map((h) => (
              <div key={h} style={{ padding: '12px 14px', color: D_SIGNAL, borderBottom: `1px solid ${D_SIGNAL}`, fontFamily: dFont.mono, fontSize: 11, letterSpacing: 1.6, fontWeight: 600 }}>{h}</div>
            ))}
            {[
              ['T−14d', 'BRIEF',     'Scope · NOTAMs · airspace coord · access',         'Mission packet',          'D+0'],
              ['T−07d', 'PLAN',      'GCP layout · flight plan · risk assessment',        'Flight log + GCP map',    'D+0'],
              ['T−01d', 'PREFLIGHT', 'Weather window · airframe check · permissions',     'Go / no-go memo',         'D+0'],
              ['T+00h', 'FLIGHT',    'Boustrophedon coverage · sensor redundancy',         'Raw imagery + telemetry', 'D+1'],
              ['T+02d', 'PROCESS',   'SfM · GCP control · radiometric calibration',         'Orthomosaic · DEM · cloud','D+5'],
              ['T+05d', 'TAG',       'Engineer review · defect annotation',                 'Tagged inspection report','D+7'],
              ['T+07d', 'SHIP',      'GIS-ready ingest · access provisioned',                'Final dossier',           '—'],
            ].map((row, i) => (
              <React.Fragment key={i}>
                <div style={{ padding: '20px 14px', color: D_SIGNAL, borderBottom: `1px solid rgba(125,211,252,0.18)`, fontFamily: dFont.mono, letterSpacing: 0.4 }}>{row[0]}</div>
                <div style={{ padding: '20px 14px', color: D_PAPER, borderBottom: `1px solid rgba(125,211,252,0.18)`, fontFamily: dFont.mono, fontWeight: 600, letterSpacing: 2 }}>{row[1]}</div>
                <div style={{ padding: '20px 14px', color: 'rgba(246,247,249,0.85)', borderBottom: `1px solid rgba(125,211,252,0.18)`, fontFamily: dFont.body }}>{row[2]}</div>
                <div style={{ padding: '20px 14px', color: D_SIGNAL, borderBottom: `1px solid rgba(125,211,252,0.18)`, fontFamily: dFont.body }}>↳ {row[3]}</div>
                <div style={{ padding: '20px 14px', color: D_PAPER, borderBottom: `1px solid rgba(125,211,252,0.18)`, textAlign: 'right', fontFamily: dFont.mono }}>{row[4]}</div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* Document inventory */}
      <section style={{ padding: '64px 48px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 48 }}>
          <div>
            <DEyebrow number="02" label="DOCUMENT INVENTORY" />
            <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 44, letterSpacing: -1.4, lineHeight: 0.95, margin: 0, textWrap: 'balance' }}>
              Every mission ships with paperwork.
            </h2>
            <p style={{ fontFamily: dFont.body, fontSize: 16, lineHeight: 1.5, margin: '18px 0 0', maxWidth: 360 }}>
              Field-grade documentation is what separates aviation from aerial. Below is what arrives in every dossier.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
            {[
              ['Pre-flight risk assessment',  'Airspace · weather aloft · NOTAMs · TFR check'],
              ['Flight log',                   'Per-flight telemetry · battery cycles · pilot signature'],
              ['GCP control sheet',            'Latitude/longitude · accuracy · timestamp · photo'],
              ['Sensor calibration record',   'Pre-mission calibration trace · cert. on file'],
              ['Methodology PDF',              'How we measured, with sensor specs and assumptions'],
              ['Chain-of-custody log',         'From SD card → archive → delivery'],
              ['Inspection sign-off',           'Licensed inspector signature on tagged findings'],
              ['Pilot certification + COI',    'Part 107 + insurance · current dates · scannable'],
            ].map(([t, sub]) => (
              <div key={t} style={{ padding: '14px 16px', background: '#fff', border: `1px solid ${D_RULE}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <svg width="14" height="14" viewBox="0 0 14 14"><rect x="0.5" y="0.5" width="13" height="13" fill="none" stroke={D_AMBER} strokeWidth="1.2"/><path d="M3 7 L6 10 L11 4" fill="none" stroke={D_AMBER} strokeWidth="1.6"/></svg>
                  <h3 style={{ fontFamily: dFont.sans, fontWeight: 600, fontSize: 14, margin: 0 }}>{t}</h3>
                </div>
                <p style={{ fontFamily: dFont.mono, fontSize: 11, color: D_INK_DIM, margin: 0 }}>{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <DCTA
        headline="Want the full standards PDF?"
        sub="The complete Sightline operations standard — including incident response, currency requirements, and audit procedures — is available on request."
        primary="Request the standards PDF"
        secondary="Discuss a project"
      />
      <DFooter />
    </DPage>
  );
}

Object.assign(window, { CompanyAboutPage, StandardsPage, ServiceAreaMap });


// ━━━━ pages-conversion.jsx ━━━━

// ─────────────────────────────────────────────────────────────────────────
// pages-conversion.jsx — Contact + Book a Call + Client Login
// ─────────────────────────────────────────────────────────────────────────

function ContactPage() {
  return (
    <DPage>
      <DNavbar />
      <section style={{ padding: '56px 48px 64px' }}>
        <DBreadcrumb trail={['Contact']} style={{ marginBottom: 24 }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 560px', gap: 56 }}>
          {/* Left — narrative + contact info */}
          <div>
            <DEyebrow number="→" label="DISCUSS A PROJECT" accent="RESPONSE · 1 BUSINESS DAY" />
            <h1 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 88, letterSpacing: -3, lineHeight: 0.9, margin: 0, textWrap: 'balance' }}>
              Discuss your <span style={{ color: D_AMBER }}>project.</span>
            </h1>
            <p style={{ fontFamily: dFont.body, fontSize: 19, lineHeight: 1.45, margin: '24px 0 36px', maxWidth: 580 }}>
              Tell us about the inspection, survey, or mapping need. The more detail the better — site, schedule, deliverable format, compliance lens. We come back within one business day with scope, fee, and an honest timeline.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
              {[
                ['EMAIL',           'hello@sightlinegeospatial.com'],
                ['PHONE',           '+1 (319) 326-7212'],
                ['LOCATION',        'Coralville, Iowa'],
                ['SERVICE AREA',    'IA · IL · WI · MN'],
                ['BUSINESS HOURS',  'Mon–Fri · 0700–1900 CST'],
                ['CATASTROPHE',     '24/7 within 48-hr deploy radius'],
              ].map(([k, v]) => (
                <div key={k} style={{ padding: '14px 0', borderBottom: `1px solid ${D_RULE}` }}>
                  <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_INK_DIM, marginBottom: 4 }}>{k}</div>
                  <div style={{ fontFamily: dFont.sans, fontSize: 16, fontWeight: 600 }}>{v}</div>
                </div>
              ))}
            </div>

            {/* Quick alternatives */}
            <div style={{ marginTop: 40, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              <DButton kind="ghost" withArrow>Book a 30-min call</DButton>
              <DButton kind="ghost" withArrow>Submit an RFP</DButton>
              <DButton kind="ghost" withArrow>Request a COI</DButton>
            </div>
          </div>

          {/* Right — form */}
          <form style={{ background: '#fff', border: `1px solid ${D_INK}`, padding: '36px 32px', display: 'flex', flexDirection: 'column', gap: 18, position: 'relative' }}>
            <div style={{ position: 'absolute', top: -1, left: -1, right: -1, height: 6, background: D_INK }} />
            <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_AMBER }}>NEW PROJECT BRIEF</div>
            <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 28, letterSpacing: -0.6, margin: 0, lineHeight: 1.1 }}>Send the brief.</h2>

            {[
              ['NAME', 'text', 'Required', 'Your full name'],
              ['EMAIL', 'email', 'Required', 'name@org.com'],
              ['ORGANIZATION', 'text', 'Optional', 'Company / agency'],
              ['PROJECT TYPE', 'select', 'Required', null],
              ['LOCATION', 'text', 'Optional', 'City, county, state'],
              ['TIMING', 'select', 'Optional', null],
            ].map(([label, kind, req, placeholder]) => (
              <DField key={label} label={label} kind={kind} required={req} placeholder={placeholder} />
            ))}

            <DField label="PROJECT DETAILS" kind="textarea" required="Required" placeholder="Scope, deliverable format, compliance lens, what's driving the timeline…" rows={6} />

            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginTop: 4, fontFamily: dFont.sans, fontSize: 13, lineHeight: 1.4 }}>
              <input type="checkbox" style={{ marginTop: 3 }} />
              <span>I'd like a follow-up call to discuss in person. Sightline will reach out to schedule.</span>
            </label>

            <DButton size="lg" withArrow style={{ marginTop: 8, justifyContent: 'space-between' }}>Send the brief</DButton>

            <div style={{ paddingTop: 14, borderTop: `1px dashed ${D_RULE}`, fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.4, color: D_INK_DIM, display: 'flex', justifyContent: 'space-between' }}>
              <span>● ENCRYPTED IN TRANSIT</span>
              <span>NEVER SHARED</span>
            </div>
          </form>
        </div>
      </section>
      <DFooter />
    </DPage>
  );
}

// Reusable input atom (purely visual — no real state)
function DField({ label, kind = 'text', required, placeholder, rows = 1 }) {
  const baseInput = {
    fontFamily: dFont.sans, fontSize: 15, padding: '10px 12px',
    background: D_PAPER, border: `1px solid ${D_RULE}`, color: D_INK,
    width: '100%', boxSizing: 'border-box', outline: 'none', resize: 'none',
  };
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 6 }}>
        <label style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_INK_DIM }}>{label}</label>
        {required && <span style={{ fontFamily: dFont.mono, fontSize: 9, letterSpacing: 1.5, color: required === 'Required' ? D_AMBER : D_INK_DIM }}>{required.toUpperCase()}</span>}
      </div>
      {kind === 'textarea' ? (
        <textarea rows={rows} placeholder={placeholder} style={baseInput} />
      ) : kind === 'select' ? (
        <div style={{ ...baseInput, display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: D_INK_DIM }}>
          <span>Select…</span>
          <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke={D_INK_DIM} strokeWidth="1.6"><path d="M2 4l3.5 3.5L9 4"/></svg>
        </div>
      ) : (
        <input type={kind} placeholder={placeholder} style={baseInput} />
      )}
    </div>
  );
}

// ── Book a Call ─────────────────────────────────────────────────────────
function BookCallPage() {
  // mock a calendar grid
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const dates = Array.from({ length: 35 }, (_, i) => i - 3); // offset so 1 lands on a wed
  const today = 18;
  const available = new Set([8, 9, 12, 13, 14, 15, 16, 19, 20, 22, 23, 26, 27, 28]);
  const selected = 20;
  const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '14:00', '14:30', '15:00', '15:30', '16:00'];
  const pickedSlot = '14:30';

  return (
    <DPage>
      <DNavbar />
      <section style={{ padding: '56px 48px 64px' }}>
        <DBreadcrumb trail={['Contact', 'Book a Call']} style={{ marginBottom: 24 }} />

        <div style={{ display: 'grid', gridTemplateColumns: '420px 1fr', gap: 56 }}>
          {/* Left — context */}
          <div>
            <DEyebrow number="→" label="30-MINUTE DISCOVERY CALL" accent="NO COMMITMENT" />
            <h1 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 64, letterSpacing: -2.2, lineHeight: 0.92, margin: 0, textWrap: 'balance' }}>
              Book a 30-minute <span style={{ color: D_AMBER }}>discovery call.</span>
            </h1>
            <p style={{ fontFamily: dFont.body, fontSize: 17, lineHeight: 1.5, margin: '20px 0 28px' }}>
              For scoping new work, audit-evidence questions, RFP support, or just understanding whether Sightline is the right fit. No deck, no canned pitch.
            </p>

            <div style={{ marginBottom: 24 }}>
              <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_INK_DIM, marginBottom: 12 }}>WHAT WE COVER</div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontFamily: dFont.body, fontSize: 15, lineHeight: 1.9 }}>
                {['Your project, in your words', 'Compliance posture & evidence requirements', 'Realistic scope, schedule, and fee', 'Recommended service mix', 'Next-step paperwork (NDA, COI, MSA)'].map((l) => (
                  <li key={l} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <svg width="12" height="12" viewBox="0 0 12 12" style={{ marginTop: 6, flex: 'none' }}><path d="M2 6 L5 9 L10 3" stroke={D_AMBER} strokeWidth="1.8" fill="none"/></svg>
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div style={{ padding: '16px 18px', background: D_PAPER_DEEP, border: `1px solid ${D_RULE}`, fontFamily: dFont.body, fontSize: 14, lineHeight: 1.5 }}>
              <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_AMBER, marginBottom: 6 }}>WHO YOU'LL TALK TO</div>
              Will Godfrey — founder. Every discovery call is with the principal, not a sales rep.
            </div>
          </div>

          {/* Right — calendar mock */}
          <div style={{ background: '#fff', border: `1px solid ${D_INK}`, padding: '32px 28px' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 18 }}>
              <div>
                <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_INK_DIM }}>SELECT A DATE</div>
                <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 28, letterSpacing: -0.6, margin: '6px 0 0' }}>May 2026</h2>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {['‹', '›'].map((g) => (
                  <button key={g} style={{ width: 36, height: 36, border: `1px solid ${D_RULE}`, background: '#fff', fontSize: 16, cursor: 'pointer' }}>{g}</button>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.6, color: D_INK_DIM, marginBottom: 8 }}>
              {days.map((d) => <div key={d} style={{ padding: '6px 0', textAlign: 'center' }}>{d}</div>)}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
              {dates.map((d, i) => {
                const valid = d > 0 && d <= 31;
                const isToday = d === today;
                const isSel = d === selected;
                const isAvail = available.has(d);
                return (
                  <div key={i} style={{
                    aspectRatio: '1',
                    background: isSel ? D_INK : isAvail ? '#fff' : 'transparent',
                    color: !valid ? 'transparent' : isSel ? D_PAPER : isAvail ? D_INK : D_INK_FAINT,
                    border: isSel ? 'none' : isAvail ? `1px solid ${D_AMBER}` : `1px solid ${D_RULE}`,
                    fontFamily: dFont.mono, fontSize: 13, fontWeight: isSel ? 700 : 500,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    position: 'relative', cursor: isAvail ? 'pointer' : 'default',
                  }}>
                    {valid ? d : ''}
                    {isToday && <span style={{ position: 'absolute', bottom: 4, width: 4, height: 4, borderRadius: 2, background: isSel ? D_SIGNAL : D_AMBER }} />}
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 28, paddingTop: 20, borderTop: `1px solid ${D_RULE}` }}>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14 }}>
                <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_INK_DIM }}>AVAILABLE · WED MAY 20</div>
                <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.6, color: D_INK_DIM }}>CDT · UTC−5</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
                {slots.map((s) => (
                  <div key={s} style={{
                    padding: '12px 0', textAlign: 'center',
                    fontFamily: dFont.mono, fontSize: 13, letterSpacing: 0.6, fontWeight: s === pickedSlot ? 700 : 500,
                    background: s === pickedSlot ? D_AMBER : '#fff',
                    color: s === pickedSlot ? '#fff' : D_INK,
                    border: s === pickedSlot ? 'none' : `1px solid ${D_RULE}`,
                    cursor: 'pointer',
                  }}>{s}</div>
                ))}
              </div>
            </div>

            <DButton size="lg" withArrow style={{ marginTop: 22, width: '100%', justifyContent: 'space-between' }}>
              Confirm · Wed May 20 · 14:30 CDT
            </DButton>
            <div style={{ marginTop: 12, fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.4, color: D_INK_DIM, textAlign: 'center' }}>
              CALL INVITE SENT TO YOUR EMAIL · CANCEL OR RESCHEDULE FREELY
            </div>
          </div>
        </div>
      </section>
      <DFooter />
    </DPage>
  );
}

// ── Client Login ────────────────────────────────────────────────────────
function ClientLoginPage() {
  return (
    <DPage>
      <DNavbar />
      <section style={{ padding: '64px 48px 64px', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', minHeight: 660 }}>
        <div style={{ width: 460, position: 'relative' }}>
          <DBreadcrumb trail={['Client Portal']} style={{ marginBottom: 24, justifyContent: 'center' }} />

          <div style={{ background: '#fff', border: `1px solid ${D_INK}`, padding: '40px 36px', position: 'relative' }}>
            {/* navy strap */}
            <div style={{ position: 'absolute', top: -1, left: -1, right: -1, height: 6, background: D_INK }} />

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
              <SightlineMark size={32} color={D_INK} accent={D_AMBER} />
              <div>
                <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_AMBER }}>CLIENT PORTAL</div>
                <h1 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 26, letterSpacing: -0.5, margin: 0, lineHeight: 1 }}>Sign in to your dossier.</h1>
              </div>
            </div>

            <p style={{ fontFamily: dFont.body, fontSize: 15, lineHeight: 1.5, color: D_INK, margin: '0 0 24px' }}>
              Access your project deliverables, ortho tiles, tagged reports, and audit-grade documentation.
            </p>

            <form style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <DField label="EMAIL" kind="email" placeholder="name@org.com" required="Required" />
              <DField label="PASSWORD" kind="password" placeholder="••••••••••" required="Required" />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: dFont.sans, fontSize: 13 }}>
                  <input type="checkbox" /> Remember this device
                </label>
                <span style={{ fontFamily: dFont.sans, fontSize: 13, color: D_AMBER, fontWeight: 500, cursor: 'pointer', borderBottom: `1px solid ${D_AMBER}` }}>Forgot password</span>
              </div>

              <DButton size="lg" withArrow style={{ marginTop: 12, justifyContent: 'space-between' }}>
                Sign in
              </DButton>

              {/* SSO row */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '14px 0 6px' }}>
                <div style={{ flex: 1, height: 1, background: D_RULE }} />
                <span style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_INK_DIM }}>OR</span>
                <div style={{ flex: 1, height: 1, background: D_RULE }} />
              </div>
              <DButton kind="ghost" style={{ justifyContent: 'center' }}>Sign in with SSO</DButton>
            </form>

            <div style={{ marginTop: 24, paddingTop: 18, borderTop: `1px dashed ${D_RULE}`, display: 'flex', justifyContent: 'space-between', fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.4, color: D_INK_DIM }}>
              <span>● MFA AVAILABLE</span>
              <span>ENCRYPTED IN TRANSIT</span>
              <span>SOC 2 IN PROGRESS</span>
            </div>
          </div>

          <div style={{ marginTop: 18, textAlign: 'center', fontFamily: dFont.body, fontSize: 14, color: D_INK }}>
            Not a client yet? <span style={{ color: D_AMBER, borderBottom: `1px solid ${D_AMBER}`, fontWeight: 600 }}>Discuss your project</span>
          </div>
        </div>
      </section>
      <DFooter />
    </DPage>
  );
}

Object.assign(window, { ContactPage, BookCallPage, ClientLoginPage, DField });


// ━━━━ pages-brand.jsx ━━━━

// ─────────────────────────────────────────────────────────────────────────
// pages-brand.jsx — Locked palette + locked logo, as reference docs.
// (D and L2 are already locked; these are documentation, not exploration.)
// ─────────────────────────────────────────────────────────────────────────

function PaletteStudy() {
  const palettes = [
    { id: 'D', name: 'Brand navy + cool off-white + cobalt + sky-cyan', tag: 'LOCKED',  bg: '#F6F7F9', ink: '#1B2A4A', accent: '#2563EB', signal: '#7DD3FC', body: 'The locked Sightline palette. Cool off-white ground lets the brand navy read crisp; cobalt highlights on paper; sky-cyan for in-image overlays on the navy plate where cobalt would disappear.', preferred: true },
    { id: 'A', name: 'Warm bone + deep navy + amber',                   tag: 'REJECTED', bg: '#F4EFE2', ink: '#0E2348', accent: '#C97A1C', signal: '#C97A1C', body: 'Original direction. Reads beautifully on print but the warm bone and cool navy fought slightly on screen.', preferred: false },
    { id: 'B', name: 'Pure white + brand navy + cobalt',                tag: 'REJECTED', bg: '#FFFFFF', ink: '#1B2A4A', accent: '#2563EB', signal: '#2563EB', body: 'Hardest cut. Reads as "modern tech" — loses the editorial warmth.', preferred: false },
    { id: 'C', name: 'Stone gray + brand navy + cobalt',                tag: 'REJECTED', bg: '#ECEFF3', ink: '#1B2A4A', accent: '#2563EB', signal: '#2563EB', body: 'Most dossier-like. Heavier feeling than the chosen cool off-white.', preferred: false },
  ];

  return (
    <div style={{ width: 1440, height: 1140, background: '#FAFAFA', color: D_INK, fontFamily: dFont.body, padding: '48px 56px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 32 }}>
        <div>
          <DEyebrow number="P" label="PALETTE · LOCKED" accent="D · ALL-BLUE" />
          <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 60, letterSpacing: -2, lineHeight: 0.95, margin: 0, textWrap: 'balance' }}>
            Locked: <span style={{ color: D_AMBER }}>D · all-blue.</span>
          </h2>
        </div>
        <div style={{ maxWidth: 360, fontFamily: dFont.body, fontSize: 16, lineHeight: 1.45 }}>
          All four palettes use the brand navy <span style={{ fontFamily: dFont.mono, fontSize: 13 }}>#1B2A4A</span>. Only the ground and accent change.
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {palettes.map((p) => (
          <div key={p.id} style={{
            background: p.bg, color: p.ink, padding: '22px 22px 24px',
            border: p.preferred ? `2px solid ${p.accent}` : `1px solid rgba(27,42,74,0.18)`,
            position: 'relative',
            minHeight: 540, display: 'flex', flexDirection: 'column', gap: 14,
          }}>
            {p.preferred && (
              <div style={{
                position: 'absolute', top: 10, right: 10, background: p.accent, color: '#fff',
                padding: '3px 8px', fontFamily: dFont.mono, fontSize: 9, letterSpacing: 2, fontWeight: 600,
              }}>LOCKED</div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: 'rgba(27,42,74,0.55)' }}>
              <span>PAL · {p.id}</span>
              {!p.preferred && <span>{p.tag}</span>}
            </div>
            <div style={{ flex: 1, position: 'relative', padding: '14px 14px 12px', border: `1px solid ${p.ink}`, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontFamily: dFont.mono, fontSize: 8, letterSpacing: 1.6, color: 'rgba(27,42,74,0.55)' }}>NDAA · PART 107 · BLUE UAS</div>
              <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 28, letterSpacing: -1, lineHeight: 0.88 }}>
                The flight<br />is the means.<br /><span style={{ color: p.accent }}>The deliverable</span><br />is the product.
              </div>
              <div style={{ flex: 1 }} />
              <div style={{ background: p.ink, color: p.bg, padding: '8px 12px', fontSize: 11, fontWeight: 600, alignSelf: 'flex-start', fontFamily: dFont.sans }}>
                Commission a survey →
              </div>
              <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                <div style={{ width: 22, height: 22, background: p.bg, border: '1px solid rgba(0,0,0,0.1)' }} />
                <div style={{ width: 22, height: 22, background: p.ink }} />
                <div style={{ width: 22, height: 22, background: p.accent }} />
                <div style={{ width: 22, height: 22, background: p.signal }} />
              </div>
            </div>
            <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.4, color: 'rgba(27,42,74,0.55)' }}>
              BG · {p.bg}  INK · {p.ink}  ACC · {p.accent}
            </div>
            <h3 style={{ fontFamily: dFont.display, fontWeight: 600, fontSize: 16, letterSpacing: -0.3, margin: 0, lineHeight: 1.15 }}>{p.name}</h3>
            <p style={{ fontFamily: dFont.body, fontSize: 13.5, lineHeight: 1.45, margin: 0 }}>{p.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function LogoBoardV2() {
  const variants = [
    {
      id: 'L2', tag: 'LOCKED', preferred: true,
      desc: 'Bolder-weight viewfinder + register crosshair. The locked Sightline mark.',
      svg: ({ ink = D_INK, accent = D_AMBER, ...props } = {}) => (
        <svg {...props} viewBox="0 0 36 36">
          <path d="M3 11 L3 3 L11 3"     stroke={ink} strokeWidth="2.4" fill="none" strokeLinecap="square" />
          <path d="M25 3 L33 3 L33 11"   stroke={ink} strokeWidth="2.4" fill="none" strokeLinecap="square" />
          <path d="M33 25 L33 33 L25 33" stroke={ink} strokeWidth="2.4" fill="none" strokeLinecap="square" />
          <path d="M11 33 L3 33 L3 25"   stroke={ink} strokeWidth="2.4" fill="none" strokeLinecap="square" />
          <line x1="18" y1="11" x2="18" y2="25" stroke={ink} strokeWidth="1.8" />
          <line x1="11" y1="18" x2="25" y2="18" stroke={ink} strokeWidth="1.8" />
          <circle cx="18" cy="18" r="2.8" fill={accent} />
        </svg>
      ),
    },
    {
      id: 'L1', tag: 'BASELINE',
      desc: 'Original lighter-weight version. Reads softer; ok for body text inline but loses presence at favicon size.',
      svg: ({ ink = D_INK, accent = D_AMBER, ...props } = {}) => (
        <svg {...props} viewBox="0 0 36 36">
          <path d="M3 10 L3 3 L10 3"   stroke={ink} strokeWidth="1.6" fill="none" />
          <path d="M26 3 L33 3 L33 10" stroke={ink} strokeWidth="1.6" fill="none" />
          <path d="M33 26 L33 33 L26 33" stroke={ink} strokeWidth="1.6" fill="none" />
          <path d="M10 33 L3 33 L3 26"   stroke={ink} strokeWidth="1.6" fill="none" />
          <line x1="18" y1="9"  x2="18" y2="27" stroke={ink} strokeWidth="1.2" />
          <line x1="9"  y1="18" x2="27" y2="18" stroke={ink} strokeWidth="1.2" />
          <circle cx="18" cy="18" r="2.4" fill={accent} />
        </svg>
      ),
    },
    {
      id: 'L3', tag: 'ASYMMETRIC',
      desc: 'Camera focus-bracket style. Considered but rejected — less stable identity at scale.',
      svg: ({ ink = D_INK, accent = D_AMBER, ...props } = {}) => (
        <svg {...props} viewBox="0 0 36 36">
          <path d="M3 11 L3 3 L11 3"   stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="square" />
          <path d="M33 25 L33 33 L25 33" stroke={ink} strokeWidth="2.2" fill="none" strokeLinecap="square" />
          <line x1="18" y1="6"  x2="18" y2="30" stroke={ink} strokeWidth="1.4" />
          <line x1="6"  y1="18" x2="30" y2="18" stroke={ink} strokeWidth="1.4" />
          <circle cx="18" cy="18" r="2.6" fill={accent} />
        </svg>
      ),
    },
    {
      id: 'L4', tag: 'GCP TARGET',
      desc: 'Pure surveyor concentric-target mark. Considered but rejected — loses the camera reference.',
      svg: ({ ink = D_INK, accent = D_AMBER, ...props } = {}) => (
        <svg {...props} viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="14" fill="none" stroke={ink} strokeWidth="1.6" />
          <circle cx="18" cy="18" r="8"  fill="none" stroke={ink} strokeWidth="1.6" />
          <line x1="18" y1="1"  x2="18" y2="35" stroke={ink} strokeWidth="1.2" />
          <line x1="1"  y1="18" x2="35" y2="18" stroke={ink} strokeWidth="1.2" />
          <circle cx="18" cy="18" r="2.4" fill={accent} />
        </svg>
      ),
    },
  ];

  return (
    <div style={{ width: 1440, height: 1060, background: D_PAPER, color: D_INK, fontFamily: dFont.body, padding: '48px 56px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 36 }}>
        <div>
          <DEyebrow number="L" label="LOGO · LOCKED" accent="L2 · BOLDER WEIGHT" />
          <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 56, letterSpacing: -2, lineHeight: 0.95, margin: 0 }}>
            Locked: <span style={{ color: D_AMBER }}>L2.</span>
          </h2>
        </div>
        <div style={{ maxWidth: 360, fontFamily: dFont.body, fontSize: 16, lineHeight: 1.45 }}>
          Same viewfinder + register-crosshair DNA. Heavier stroke for stronger favicon-scale presence.
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {variants.map((v) => (
          <div key={v.id} style={{
            padding: '24px 22px 22px',
            background: v.preferred ? '#fff' : 'transparent',
            border: v.preferred ? `1px solid ${D_AMBER}` : `1px solid ${D_RULE}`,
            position: 'relative', minHeight: 540, display: 'flex', flexDirection: 'column', gap: 16,
          }}>
            {v.preferred && (
              <div style={{
                position: 'absolute', top: 10, right: 10, background: D_AMBER, color: '#fff',
                padding: '3px 8px', fontFamily: dFont.mono, fontSize: 9, letterSpacing: 2, fontWeight: 600, zIndex: 1,
              }}>LOCKED</div>
            )}
            <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_INK_DIM }}>
              {v.id} · {!v.preferred && v.tag}
            </div>
            <div style={{ height: 170, background: D_PAPER_DEEP, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${D_RULE}` }}>
              {v.svg({ width: 130, height: 130 })}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', background: D_PAPER_DEEP, border: `1px solid ${D_RULE}` }}>
              {v.svg({ width: 18, height: 18 })}
              {v.svg({ width: 36, height: 36 })}
              <div style={{ flex: 1, height: 1, background: D_RULE }} />
              <span style={{ fontFamily: dFont.mono, fontSize: 9, letterSpacing: 1.6, color: D_INK_DIM }}>18 · 36 px</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '10px 12px', background: D_INK, color: D_PAPER }}>
              {v.svg({ width: 22, height: 22, ink: D_PAPER, accent: D_SIGNAL })}
              <div>
                <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 14, letterSpacing: -0.3, lineHeight: 1 }}>Sightline</div>
                <div style={{ fontFamily: dFont.mono, fontSize: 7, letterSpacing: 2, color: 'rgba(246,247,249,0.55)', marginTop: 2 }}>GEOSPATIAL</div>
              </div>
            </div>
            <p style={{ fontFamily: dFont.body, fontSize: 13.5, lineHeight: 1.45, margin: 0, color: D_INK }}>{v.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

Object.assign(window, { PaletteStudy, LogoBoardV2 });


// ━━━━ pages-logo-kit.jsx ━━━━

// ─────────────────────────────────────────────────────────────────────────
// pages-logo-kit.jsx — Visual catalog of every Sightline logo variant +
// usage rules. Mirrors what's saved to brand-assets/ on disk so the user
// can browse before downloading the files.
// ─────────────────────────────────────────────────────────────────────────

// Reusable mark renderer (in JSX so swatches can render here)
function Mark({ size = 36, color = D_INK, accent = D_AMBER }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" style={{ display: 'block' }}>
      <path d="M3 11 L3 3 L11 3"     stroke={color} strokeWidth="2.4" fill="none" strokeLinecap="square" />
      <path d="M25 3 L33 3 L33 11"   stroke={color} strokeWidth="2.4" fill="none" strokeLinecap="square" />
      <path d="M33 25 L33 33 L25 33" stroke={color} strokeWidth="2.4" fill="none" strokeLinecap="square" />
      <path d="M11 33 L3 33 L3 25"   stroke={color} strokeWidth="2.4" fill="none" strokeLinecap="square" />
      <line x1="18" y1="11" x2="18" y2="25" stroke={color} strokeWidth="1.8" />
      <line x1="11" y1="18" x2="25" y2="18" stroke={color} strokeWidth="1.8" />
      <circle cx="18" cy="18" r="2.8" fill={accent} />
    </svg>
  );
}

// Generic frame for one logo specimen
function Specimen({ title, file, bg, children, height = 200, dark = false, badge }) {
  return (
    <div style={{ background: '#fff', border: `1px solid ${D_RULE}`, overflow: 'hidden', position: 'relative' }}>
      <div style={{ background: bg, height, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        {children}
        {badge && (
          <div style={{ position: 'absolute', top: 10, left: 10, background: D_AMBER, color: '#fff', padding: '3px 8px', fontFamily: dFont.mono, fontSize: 9, letterSpacing: 1.6, fontWeight: 600 }}>{badge}</div>
        )}
      </div>
      <div style={{ padding: '12px 14px 14px', borderTop: `1px solid ${D_RULE}` }}>
        <div style={{ fontFamily: dFont.sans, fontSize: 13, fontWeight: 600, marginBottom: 4 }}>{title}</div>
        <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.2, color: D_INK_DIM, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file}</div>
      </div>
    </div>
  );
}

// Horizontal lockup component for the visual catalog
function LockupHorizontal({ ink, accent, dim }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <Mark size={56} color={ink} accent={accent} />
      <div>
        <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 36, letterSpacing: -1, lineHeight: 1, color: ink }}>Sightline</div>
        <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 3, color: dim, marginTop: 4 }}>GEOSPATIAL</div>
      </div>
    </div>
  );
}

function LockupStacked({ ink, accent, dim }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <Mark size={56} color={ink} accent={accent} />
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 32, letterSpacing: -1, lineHeight: 1, color: ink }}>Sightline</div>
        <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 3, color: dim, marginTop: 4 }}>GEOSPATIAL</div>
      </div>
    </div>
  );
}

function LogoKitPage() {
  return (
    <DPage>
      <DNavbar active="Company" />
      <section style={{ padding: '56px 48px 32px' }}>
        <DBreadcrumb trail={['Company', 'Brand', 'Logo Asset Kit']} style={{ marginBottom: 24 }} />
        <DPageHeader
          eyebrowNumber="§"
          eyebrow="LOGO ASSET KIT"
          eyebrowAccent="22 SVG · 37 PNG · ALL FORMATS"
          title="One mark. Every surface."
          accentWord="Every surface."
          lede="The locked Sightline mark and lockup variants for web, social, app stores, print, email, merch — and everywhere else. Vector masters in /svg, pre-rendered PNGs in /png. Open the brand-assets folder to download."
          size="lg"
        />
      </section>

      {/* ── PRIMARY MARK ─────────────────────────────────────────────── */}
      <section style={{ padding: '40px 48px', borderTop: `1px solid ${D_INK}` }}>
        <DEyebrow number="01" label="THE MARK" />
        <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 48, letterSpacing: -1.6, lineHeight: 0.95, margin: '0 0 12px' }}>The primary mark.</h2>
        <p style={{ fontFamily: dFont.body, fontSize: 17, lineHeight: 1.5, margin: '0 0 32px', maxWidth: 700 }}>
          The L2 viewfinder + register-crosshair mark. Brand navy on paper, paper white on navy. Cobalt and sky-cyan are the only accept­able accent colors — use cobalt on light grounds, sky-cyan on dark.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          <Specimen title="Primary · on light"            file="mark-navy.svg"        bg={D_PAPER} badge="PRIMARY">
            <Mark size={120} color={D_INK} accent={D_AMBER} />
          </Specimen>
          <Specimen title="Primary · on navy"             file="mark-white.svg"       bg={D_INK}>
            <Mark size={120} color={D_PAPER} accent={D_SIGNAL} />
          </Specimen>
          <Specimen title="Mono black · for print"        file="mark-mono-black.svg"  bg="#fff">
            <Mark size={120} color="#000" accent="#000" />
          </Specimen>
          <Specimen title="Mono white · reverse print"    file="mark-mono-white.svg"  bg="#000">
            <Mark size={120} color="#fff" accent="#fff" />
          </Specimen>
        </div>

        <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
          <Specimen title="On navy · padded (drop anywhere)" file="mark-on-navy.svg" bg={D_PAPER_DEEP}>
            <div style={{ background: D_INK, padding: 24 }}>
              <Mark size={120} color={D_PAPER} accent={D_SIGNAL} />
            </div>
          </Specimen>
          <Specimen title="On paper · padded (drop anywhere)" file="mark-on-paper.svg" bg={D_INK}>
            <div style={{ background: D_PAPER, padding: 24 }}>
              <Mark size={120} color={D_INK} accent={D_AMBER} />
            </div>
          </Specimen>
        </div>
      </section>

      {/* ── LOCKUPS ──────────────────────────────────────────────────── */}
      <section style={{ padding: '40px 48px', borderTop: `1px solid ${D_INK}` }}>
        <DEyebrow number="02" label="LOCKUPS" />
        <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 48, letterSpacing: -1.6, lineHeight: 0.95, margin: '0 0 12px' }}>Mark + wordmark.</h2>
        <p style={{ fontFamily: dFont.body, fontSize: 17, lineHeight: 1.5, margin: '0 0 32px', maxWidth: 700 }}>
          Horizontal for nav, footer, email signatures. Stacked for tighter compositions, square crops, and merchandise. The wordmark uses Bricolage Grotesque 700 with JetBrains Mono 500 for "GEOSPATIAL".
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 16 }}>
          <Specimen title="Horizontal · on light"  file="lockup-horizontal-navy.svg"  bg={D_PAPER} height={180} badge="PRIMARY LOCKUP">
            <LockupHorizontal ink={D_INK} accent={D_AMBER} dim={D_INK_DIM} />
          </Specimen>
          <Specimen title="Horizontal · on navy"   file="lockup-horizontal-white.svg" bg={D_INK} height={180}>
            <LockupHorizontal ink={D_PAPER} accent={D_SIGNAL} dim="rgba(246,247,249,0.6)" />
          </Specimen>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          <Specimen title="Stacked · on light"     file="lockup-stacked-navy.svg"     bg={D_PAPER} height={200}>
            <LockupStacked ink={D_INK} accent={D_AMBER} dim={D_INK_DIM} />
          </Specimen>
          <Specimen title="Stacked · on navy"      file="lockup-stacked-white.svg"    bg={D_INK} height={200}>
            <LockupStacked ink={D_PAPER} accent={D_SIGNAL} dim="rgba(246,247,249,0.6)" />
          </Specimen>
          <Specimen title="Horizontal · mono black · print" file="lockup-horizontal-black.svg" bg="#fff" height={200}>
            <LockupHorizontal ink="#000" accent="#000" dim="rgba(0,0,0,0.55)" />
          </Specimen>
        </div>
      </section>

      {/* ── FAVICON & SCALE LADDER ──────────────────────────────────── */}
      <section style={{ padding: '40px 48px', borderTop: `1px solid ${D_INK}` }}>
        <DEyebrow number="03" label="FAVICON & SCALE LADDER" />
        <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 48, letterSpacing: -1.6, lineHeight: 0.95, margin: '0 0 12px' }}>How it survives shrinking.</h2>
        <p style={{ fontFamily: dFont.body, fontSize: 17, lineHeight: 1.5, margin: '0 0 32px', maxWidth: 700 }}>
          The mark holds together to 16×16. Below 100px wide, prefer the mark alone or the stacked lockup — the horizontal wordmark gets unreadable.
        </p>

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 32, padding: '36px 32px', background: D_PAPER_DEEP, border: `1px solid ${D_RULE}`, marginBottom: 16 }}>
          {[16, 24, 32, 48, 64, 96, 128, 192].map((sz) => (
            <div key={sz} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
              <Mark size={sz} color={D_INK} accent={D_AMBER} />
              <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.4, color: D_INK_DIM }}>{sz}px</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          <Specimen title="Favicon · navy on transparent" file="favicon-navy.svg" bg="#fff" height={160}>
            <div style={{ width: 64, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Mark size={64} color={D_INK} accent={D_AMBER} />
            </div>
          </Specimen>
          <Specimen title="Favicon · on navy bg"          file="favicon-on-navy.svg" bg={D_PAPER_DEEP} height={160}>
            <div style={{ width: 64, height: 64, background: D_INK, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Mark size={48} color={D_PAPER} accent={D_SIGNAL} />
            </div>
          </Specimen>
          <Specimen title="App icon · square · 1024×1024" file="app-icon-navy.svg" bg={D_PAPER_DEEP} height={160}>
            <div style={{ width: 120, height: 120, background: D_INK, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Mark size={64} color={D_PAPER} accent={D_SIGNAL} />
            </div>
          </Specimen>
          <Specimen title="App icon · rounded · iOS-safe" file="app-icon-navy-rounded.svg" bg={D_PAPER_DEEP} height={160}>
            <div style={{ width: 120, height: 120, background: D_INK, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Mark size={64} color={D_PAPER} accent={D_SIGNAL} />
            </div>
          </Specimen>
        </div>
      </section>

      {/* ── SOCIAL & OG ─────────────────────────────────────────────── */}
      <section style={{ padding: '40px 48px', borderTop: `1px solid ${D_INK}` }}>
        <DEyebrow number="04" label="SOCIAL & OPEN GRAPH" />
        <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 48, letterSpacing: -1.6, lineHeight: 0.95, margin: '0 0 32px' }}>Off-site appearances.</h2>

        {/* OG image preview */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16, marginBottom: 16 }}>
          <Specimen title="Open Graph · 1200 × 630"  file="og-image-navy.svg" bg={D_PAPER_DEEP} height={400}>
            <div style={{ width: 600, height: 315, background: D_INK, padding: '32px 36px', position: 'relative', boxSizing: 'border-box', boxShadow: '0 4px 16px rgba(0,0,0,0.18)' }}>
              <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 30, background: D_PAPER, opacity: 0.95 }} />
              <div style={{ marginLeft: 30, display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
                <Mark size={42} color={D_PAPER} accent={D_SIGNAL} />
                <div>
                  <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 22, color: D_PAPER, lineHeight: 1, letterSpacing: -0.6 }}>Sightline</div>
                  <div style={{ fontFamily: dFont.mono, fontSize: 8, letterSpacing: 2, color: 'rgba(246,247,249,0.65)', marginTop: 2 }}>GEOSPATIAL</div>
                </div>
              </div>
              <div style={{ marginLeft: 30, fontFamily: dFont.display, fontWeight: 700, fontSize: 36, letterSpacing: -1.2, lineHeight: 0.95, color: D_PAPER }}>
                The flight is the means.<br/>
                The <span style={{ color: D_SIGNAL }}>deliverable</span> is the product.
              </div>
              <div style={{ position: 'absolute', bottom: 18, left: 66, fontFamily: dFont.mono, fontSize: 9, letterSpacing: 2, color: 'rgba(246,247,249,0.6)' }}>
                NDAA · PART 107 · BLUE UAS · CORALVILLE, IA
              </div>
            </div>
          </Specimen>
          <Specimen title="LinkedIn banner · 1584 × 396" file="linkedin-banner-navy.svg" bg={D_PAPER_DEEP} height={400}>
            <div style={{ width: 500, height: 125, background: D_INK, padding: '20px 24px', position: 'relative', boxSizing: 'border-box', boxShadow: '0 4px 16px rgba(0,0,0,0.18)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Mark size={56} color={D_PAPER} accent={D_SIGNAL} />
                <div>
                  <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 26, color: D_PAPER, letterSpacing: -0.8, lineHeight: 1 }}>Sightline Geospatial</div>
                  <div style={{ fontFamily: dFont.mono, fontSize: 9, letterSpacing: 1.8, color: 'rgba(246,247,249,0.65)', marginTop: 6 }}>PRECISION DATA CAPTURE · MIDWEST</div>
                </div>
              </div>
            </div>
          </Specimen>
        </div>
      </section>

      {/* ── CLEAR SPACE & DON'TS ────────────────────────────────────── */}
      <section style={{ padding: '40px 48px', borderTop: `1px solid ${D_INK}` }}>
        <DEyebrow number="05" label="USAGE RULES" />
        <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 48, letterSpacing: -1.6, lineHeight: 0.95, margin: '0 0 32px' }}>How not to break it.</h2>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
          {/* Clear space */}
          <div style={{ background: '#fff', border: `1px solid ${D_RULE}`, padding: '24px 24px' }}>
            <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_AMBER, marginBottom: 14 }}>CLEAR SPACE</div>
            <h3 style={{ fontFamily: dFont.display, fontWeight: 600, fontSize: 20, letterSpacing: -0.3, margin: '0 0 18px' }}>One bracket on every side.</h3>
            <div style={{ position: 'relative', display: 'inline-block', padding: 36, background: D_PAPER_DEEP }}>
              {/* clear-space outline */}
              <div style={{ position: 'absolute', inset: 0, border: `1px dashed ${D_AMBER}` }} />
              <Mark size={144} color={D_INK} accent={D_AMBER} />
              <div style={{ position: 'absolute', top: -22, left: 0, right: 0, textAlign: 'center', fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.5, color: D_AMBER }}>↕ ONE BRACKET MIN</div>
            </div>
            <p style={{ fontFamily: dFont.body, fontSize: 14, lineHeight: 1.5, margin: '18px 0 0', color: D_INK }}>
              The mark needs at least one bracket-corner of empty space around it on every side. Never crowd it.
            </p>
          </div>

          {/* Minimum size */}
          <div style={{ background: '#fff', border: `1px solid ${D_RULE}`, padding: '24px 24px' }}>
            <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_AMBER, marginBottom: 14 }}>MINIMUM SIZE</div>
            <h3 style={{ fontFamily: dFont.display, fontWeight: 600, fontSize: 20, letterSpacing: -0.3, margin: '0 0 18px' }}>16px for the mark. 100px for the horizontal lockup.</h3>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 24, padding: '24px 16px', background: D_PAPER_DEEP }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <Mark size={16} color={D_INK} accent={D_AMBER} />
                <div style={{ fontFamily: dFont.mono, fontSize: 9, letterSpacing: 1.4, color: D_INK_DIM }}>MARK · 16px MIN</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 100 }}>
                  <LockupHorizontal ink={D_INK} accent={D_AMBER} dim={D_INK_DIM} />
                </div>
                <div style={{ fontFamily: dFont.mono, fontSize: 9, letterSpacing: 1.4, color: D_INK_DIM }}>LOCKUP · 100px MIN</div>
              </div>
            </div>
            <p style={{ fontFamily: dFont.body, fontSize: 14, lineHeight: 1.5, margin: '18px 0 0', color: D_INK }}>
              Below 100px wide for the horizontal lockup, the wordmark gets unreadable — use the mark alone or switch to the stacked lockup.
            </p>
          </div>
        </div>

        {/* Don'ts */}
        <div style={{ background: '#fff', border: `1px solid ${D_RULE}`, padding: '24px 24px' }}>
          <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_AMBER, marginBottom: 18 }}>DON'TS</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 16 }}>
            {[
              { label: "Don't recolor",      svg: <Mark size={64} color="#E91E63" accent="#9C27B0" /> },
              { label: "Don't rotate",       svg: <div style={{ transform: 'rotate(22deg)' }}><Mark size={64} color={D_INK} accent={D_AMBER} /></div> },
              { label: "Don't stretch",      svg: <div style={{ transform: 'scaleX(1.6)', transformOrigin: 'center' }}><Mark size={64} color={D_INK} accent={D_AMBER} /></div> },
              { label: "Don't drop-shadow",  svg: <div style={{ filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.5))' }}><Mark size={64} color={D_INK} accent={D_AMBER} /></div> },
              { label: "Don't outline",      svg: <div style={{ textShadow: '0 0 6px rgba(0,0,0,0.6)' }}><Mark size={64} color={D_PAPER} accent={D_PAPER} /></div> },
              { label: "Don't use amber",    svg: <Mark size={64} color={D_INK} accent="#D17C1E" /> },
            ].map((d) => (
              <div key={d.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 96, height: 96, background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', opacity: 0.92 }}>
                  <div style={{ background: D_PAPER_DEEP, padding: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d.svg}</div>
                  {/* big red X overlay */}
                  <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}><line x1="0" y1="0" x2="100%" y2="100%" stroke="#E11D48" strokeWidth="2.5"/><line x1="100%" y1="0" x2="0" y2="100%" stroke="#E11D48" strokeWidth="2.5"/></svg>
                </div>
                <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.2, color: D_INK_DIM, textAlign: 'center' }}>{d.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DOWNLOAD POINTER ────────────────────────────────────────── */}
      <section style={{ padding: '48px 48px', borderTop: `1px solid ${D_INK}`, background: D_INK, color: D_PAPER }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 56, alignItems: 'center' }}>
          <div>
            <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 2.5, color: D_SIGNAL, marginBottom: 14 }}>↓ DOWNLOAD THE KIT</div>
            <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 48, letterSpacing: -1.6, lineHeight: 0.95, margin: 0, color: D_PAPER, textWrap: 'balance' }}>
              Everything ships in <span style={{ color: D_SIGNAL }}>/brand-assets</span>.
            </h2>
            <p style={{ fontFamily: dFont.body, fontSize: 17, lineHeight: 1.5, margin: '20px 0 0', color: 'rgba(246,247,249,0.85)', maxWidth: 620 }}>
              22 SVG vector masters across /svg, 37 pre-rendered PNGs across /png, plus a README with the full color tokens, lockup rules, clear-space spec, and minimum-size table. Use the file panel to drag the whole folder out, or download via the Project menu.
            </p>
          </div>
          <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 1.4, color: 'rgba(246,247,249,0.7)', lineHeight: 1.9 }}>
            <div style={{ color: D_SIGNAL, marginBottom: 8 }}>FOLDER STRUCTURE</div>
            <div>/brand-assets</div>
            <div>├ README.md</div>
            <div>├ /svg</div>
            <div>│ ├ /mark · 7 files</div>
            <div>│ ├ /lockup · 5 files</div>
            <div>│ ├ /favicon · 3 files</div>
            <div>│ ├ /app-icon · 3 files</div>
            <div>│ └ /social · 4 files</div>
            <div>└ /png</div>
            <div>  ├ /mark-navy · 8 sizes</div>
            <div>  ├ /mark-on-navy · 8 sizes</div>
            <div>  ├ /mark-on-paper · 8 sizes</div>
            <div>  ├ /mark-mono-black · 8 sizes</div>
            <div>  └ /app-icon · 5 sizes</div>
          </div>
        </div>
      </section>

      <DFooter />
    </DPage>
  );
}

Object.assign(window, { LogoKitPage, Mark, LockupHorizontal, LockupStacked });


// ━━━━ pages-print.jsx ━━━━

// ─────────────────────────────────────────────────────────────────────────
// pages-print.jsx — Moo Luxe business cards + Luxe postcard note cards.
//
// Sizes (displayed at 4× for canvas legibility):
//   Business card · 88×55 mm (3.46" × 2.17")  → 1100 × 688 px display
//   Postcard A6   · 148×105 mm (5.83" × 4.13") → 1400 × 992 px display
//
// Print-ready files (300 DPI w/ Moo bleed) are exported separately to
// /print-assets via run_script.
// ─────────────────────────────────────────────────────────────────────────

// Card display dimensions — US Standard Landscape Business Card (Moo).
//   Bleed   3.66" × 2.16"  →  1098 × 648 px  (300 DPI exact)
//   Trim    3.50" × 2.00"  →  1050 × 600 px
//   Safe    3.34" × 1.84"  →  1002 × 552 px  (keep all type/logo inside)
// Postcard — Moo Standard Landscape 6" × 4" Luxe.
//   Bleed   6.16" × 4.16"  →  1848 × 1248 px  (300 DPI exact)
//   Trim    6.00" × 4.00"  →  1800 × 1200 px
//   Safe    5.84" × 3.84"  →  1752 × 1152 px
const BC_W = 1098, BC_H = 648;
const NC_W = 1848, NC_H = 1248;


// Small reusable: paired front + back card with the navy seam shown to the side
function CardPair({ width, height, frontLabel, backLabel, front, back }) {
  const seamHeight = height;
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 28 }}>
      {/* edge / seam representation */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, marginTop: 28 }}>
        <div style={{ fontFamily: dFont.mono, fontSize: 9, letterSpacing: 1.6, color: D_INK_DIM }}>SEAM</div>
        <div style={{ position: 'relative', width: 22, height: seamHeight, boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: '50%', background: D_PAPER, borderTop: `1px solid ${D_RULE}`, borderLeft: `1px solid ${D_RULE}`, borderRight: `1px solid ${D_RULE}` }} />
          <div style={{ position: 'absolute', top: 'calc(50% - 4px)', left: 0, right: 0, height: 8, background: D_INK }} />
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, top: '50%', background: D_PAPER, borderBottom: `1px solid ${D_RULE}`, borderLeft: `1px solid ${D_RULE}`, borderRight: `1px solid ${D_RULE}` }} />
        </div>
        <div style={{ fontFamily: dFont.mono, fontSize: 9, letterSpacing: 1.6, color: D_INK }}>#1B2A4A</div>
      </div>
      {/* cards stacked */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28, flex: 1 }}>
        {[['FRONT', frontLabel, front], ['BACK', backLabel, back]].map(([side, label, content]) => (
          <div key={side} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: dFont.mono, fontSize: 11, letterSpacing: 1.6, color: D_INK_DIM }}>
              <span style={{ color: D_AMBER, fontWeight: 600 }}>{side}</span>
              <span style={{ flex: 1, height: 1, background: D_RULE }} />
              <span>{label}</span>
            </div>
            <div style={{ width, height, boxShadow: '0 16px 40px rgba(0,0,0,0.14), 0 2px 6px rgba(0,0,0,0.06)' }}>
              {content}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Mini reusable: subtle corner crop marks for that printed feel
function CropTicks({ color = D_INK_FAINT, inset = 14, size = 8 }) {
  const ticks = [
    [inset, inset, 'tl'], [`calc(100% - ${inset}px - ${size}px)`, inset, 'tr'],
    [inset, `calc(100% - ${inset}px - ${size}px)`, 'bl'], [`calc(100% - ${inset}px - ${size}px)`, `calc(100% - ${inset}px - ${size}px)`, 'br'],
  ];
  return (
    <>
      {ticks.map(([x, y, k]) => (
        <svg key={k} width={size} height={size} viewBox="0 0 8 8" style={{ position: 'absolute', left: x, top: y, opacity: 0.4 }}>
          <line x1="0" y1="4" x2="8" y2="4" stroke={color} strokeWidth="0.5" />
          <line x1="4" y1="0" x2="4" y2="8" stroke={color} strokeWidth="0.5" />
        </svg>
      ))}
    </>
  );
}

// ── BUSINESS CARD V1 — Editorial classic ─────────────────────────────────
// Front: centered mark + wordmark on paper. Back: navy with name+contact.
function BC_V1_Front() {
  return (
    <div style={{ width: BC_W, height: BC_H, background: '#FFFFFF', position: 'relative' }}>
      <CropTicks />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
        <SightlineMark size={172} color={D_INK} accent={D_AMBER} />
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 88, letterSpacing: -2.6, lineHeight: 1, color: D_INK }}>Sightline</div>
          <div style={{ fontFamily: dFont.mono, fontSize: 22, letterSpacing: 6, color: D_INK_DIM, marginTop: 14, fontWeight: 500 }}>GEOSPATIAL</div>
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 30, left: 44, right: 44, display: 'flex', justifyContent: 'space-between', fontFamily: dFont.mono, fontSize: 18, letterSpacing: 2.4, color: D_INK_FAINT, fontWeight: 500 }}>
        <span>NDAA · PART 107 · BLUE UAS</span>
        <span>VOLUME III · 2026</span>
      </div>
    </div>
  );
}
function BC_V1_Back() {
  return (
    <div style={{ width: BC_W, height: BC_H, background: D_INK, color: D_PAPER, position: 'relative' }}>
      <CropTicks color={D_SIGNAL} />
      <div style={{ padding: '40px 44px', height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontFamily: dFont.mono, fontSize: 19, letterSpacing: 2.8, color: D_SIGNAL, fontWeight: 500 }}>
          <span style={{ background: D_SIGNAL, color: D_INK, padding: '4px 10px', fontWeight: 700 }}>S</span>
          <span>SIGHTLINE GEOSPATIAL</span>
        </div>
        <div>
          <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 84, letterSpacing: -2.6, lineHeight: 0.95, color: D_PAPER }}>Will Godfrey</div>
          <div style={{ fontFamily: dFont.mono, fontSize: 24, letterSpacing: 3.5, color: D_SIGNAL, marginTop: 16, fontWeight: 600 }}>PRINCIPAL</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px 40px' }}>
          {[
            ['T', '+1 (319) 326-7212'],
            ['E', 'will@sightlinegeospatial.com'],
            ['W', 'sightlinegeospatial.com'],
            ['L', 'Coralville, Iowa'],
          ].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
              <span style={{ fontFamily: dFont.mono, fontSize: 19, color: D_SIGNAL, letterSpacing: 1.8, fontWeight: 700, width: 20 }}>{k}</span>
              <span style={{ fontFamily: dFont.sans, fontSize: 24, color: D_PAPER, fontWeight: 500 }}>{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── BUSINESS CARD V2 — Pull quote front ──────────────────────────────────
// Front: massive display quote. Back: navy with brand letterhead + name + contact.
// All content kept inside 1002×552 safe area (48px inset on all sides).
function BC_V2_Front() {
  return (
    <div style={{ width: BC_W, height: BC_H, background: '#FFFFFF', position: 'relative' }}>
      <CropTicks />
      <div style={{ padding: '48px 48px', height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontFamily: dFont.mono, fontSize: 18, letterSpacing: 2.6, color: D_AMBER, fontWeight: 500 }}>
          <SightlineMark size={32} color={D_INK} accent={D_AMBER} />
          <span style={{ color: D_INK }}>SIGHTLINE GEOSPATIAL</span>
          <span style={{ flex: 1, height: 1, background: D_RULE }} />
        </div>
        <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 64, letterSpacing: -2.2, lineHeight: 0.94, color: D_INK, margin: 0, textWrap: 'balance' }}>
          The flight is the means.<br/>
          <span style={{ color: D_AMBER }}>The deliverable</span> is the product.
        </h2>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: dFont.mono, fontSize: 17, letterSpacing: 2.4, color: D_INK_DIM, fontWeight: 500 }}>
          <span>OPERATING PRINCIPLE</span>
          <span>EST. 2026 · CORALVILLE, IA</span>
        </div>
      </div>
    </div>
  );
}
function BC_V2_Back() {
  return (
    <div style={{ width: BC_W, height: BC_H, background: D_INK, color: D_PAPER, position: 'relative' }}>
      <CropTicks color={D_SIGNAL} />
      <div style={{ padding: '40px 48px 36px', height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Top — brand lockup, letterhead style */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <SightlineMark size={48} color={D_PAPER} accent={D_SIGNAL} />
            <div>
              <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 30, letterSpacing: -0.8, lineHeight: 1, color: D_PAPER }}>Sightline</div>
              <div style={{ fontFamily: dFont.mono, fontSize: 12, letterSpacing: 3.4, color: 'rgba(246,247,249,0.65)', marginTop: 5, fontWeight: 500 }}>GEOSPATIAL</div>
            </div>
          </div>
          <div style={{ fontFamily: dFont.mono, fontSize: 12, letterSpacing: 2.4, color: 'rgba(246,247,249,0.55)', textAlign: 'right', fontWeight: 500, lineHeight: 1.5 }}>
            <div>41.6764°N · 91.5779°W</div>
            <div style={{ color: D_SIGNAL, fontWeight: 600 }}>NDAA · PART 107 · BLUE UAS</div>
          </div>
        </div>

        <div style={{ height: 1, background: 'rgba(125,211,252,0.32)' }} />

        {/* Bottom — name on left, contact on right */}
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, alignItems: 'center' }}>
          <div>
            <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 64, letterSpacing: -2, lineHeight: 0.95, color: D_PAPER, textWrap: 'balance' }}>Will Godfrey</div>
            <div style={{ fontFamily: dFont.mono, fontSize: 20, letterSpacing: 3.4, color: D_SIGNAL, marginTop: 12, fontWeight: 600 }}>PRINCIPAL</div>
          </div>
          <div style={{ borderLeft: `1px solid rgba(125,211,252,0.28)`, paddingLeft: 24 }}>
            {[
              ['T', '+1 (319) 326-7212'],
              ['E', 'will@sightlinegeospatial.com'],
              ['W', 'sightlinegeospatial.com'],
              ['L', 'Coralville, Iowa'],
            ].map(([k, v], i, arr) => (
              <div key={k} style={{ display: 'flex', alignItems: 'baseline', gap: 14, padding: '8px 0', borderBottom: i < arr.length - 1 ? '1px dashed rgba(125,211,252,0.22)' : 'none' }}>
                <span style={{ fontFamily: dFont.mono, fontSize: 19, color: D_SIGNAL, letterSpacing: 1.8, fontWeight: 700, width: 20 }}>{k}</span>
                <span style={{ fontFamily: dFont.sans, fontSize: 22, color: D_PAPER, fontWeight: 500 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── BUSINESS CARD V3 — Big mark on navy, info on back ──────────────────
function BC_V3_Front() {
  return (
    <div style={{ width: BC_W, height: BC_H, background: D_INK, position: 'relative', overflow: 'hidden' }}>
      <CropTicks color={D_SIGNAL} />
      {/* subtle background graticule */}
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.18, pointerEvents: 'none' }}>
        <defs><pattern id="bc-grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0 L0 0 L0 40" fill="none" stroke={D_SIGNAL} strokeWidth="0.5"/></pattern></defs>
        <rect width="100%" height="100%" fill="url(#bc-grid)" />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <SightlineMark size={340} color={D_PAPER} accent={D_SIGNAL} />
      </div>
      <div style={{ position: 'absolute', top: 28, left: 44, right: 44, display: 'flex', justifyContent: 'space-between', fontFamily: dFont.mono, fontSize: 18, letterSpacing: 2.4, color: 'rgba(246,247,249,0.55)', fontWeight: 500 }}>
        <span style={{ color: D_SIGNAL }}>● SIGHTLINE / GEO</span>
        <span>VOLUME III · 2026</span>
      </div>
      <div style={{ position: 'absolute', bottom: 28, left: 44, right: 44, display: 'flex', justifyContent: 'space-between', fontFamily: dFont.mono, fontSize: 18, letterSpacing: 2.4, color: 'rgba(246,247,249,0.55)', fontWeight: 500 }}>
        <span>41.6764°N</span>
        <span>CORALVILLE, IA</span>
        <span>91.5779°W</span>
      </div>
    </div>
  );
}
function BC_V3_Back() {
  return (
    <div style={{ width: BC_W, height: BC_H, background: '#FFFFFF', position: 'relative' }}>
      <CropTicks />
      <div style={{ padding: '40px 44px', height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        {/* Top — name */}
        <div>
          <div style={{ fontFamily: dFont.mono, fontSize: 22, letterSpacing: 2.8, color: D_AMBER, marginBottom: 16, fontWeight: 600 }}>PRINCIPAL · FOUNDER</div>
          <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 92, letterSpacing: -3, lineHeight: 0.9, color: D_INK }}>Will<br/>Godfrey</div>
        </div>
        {/* Bottom — lockup + contact 4-up */}
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 40px', borderTop: `1px solid ${D_INK}`, paddingTop: 18, marginBottom: 18 }}>
            {[
              ['T', '+1 (319) 326-7212'],
              ['E', 'will@sightlinegeospatial.com'],
              ['W', 'sightlinegeospatial.com'],
              ['L', 'Coralville, Iowa'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                <span style={{ fontFamily: dFont.mono, fontSize: 19, color: D_AMBER, letterSpacing: 1.8, fontWeight: 700, width: 20 }}>{k}</span>
                <span style={{ fontFamily: dFont.sans, fontSize: 22, color: D_INK, fontWeight: 500 }}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <SightlineMark size={36} color={D_INK} accent={D_AMBER} />
              <div>
                <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 26, letterSpacing: -0.6, lineHeight: 1, color: D_INK }}>Sightline</div>
                <div style={{ fontFamily: dFont.mono, fontSize: 12, letterSpacing: 3, color: D_INK_DIM, marginTop: 4, fontWeight: 500 }}>GEOSPATIAL</div>
              </div>
            </div>
            <span style={{ fontFamily: dFont.mono, fontSize: 16, letterSpacing: 2.2, color: D_INK_FAINT, fontWeight: 500 }}>NDAA · PART 107 · BLUE UAS</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── NOTE CARD V1 — Mark centered (very minimal) ─────────────────────────
function NC_V1_Front() {
  return (
    <div style={{ width: NC_W, height: NC_H, background: '#FFFFFF', position: 'relative' }}>
      <CropTicks size={12} inset={28} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40 }}>
        <SightlineMark size={228} color={D_INK} accent={D_AMBER} />
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 108, letterSpacing: -3, lineHeight: 1, color: D_INK }}>Sightline</div>
          <div style={{ fontFamily: dFont.mono, fontSize: 20, letterSpacing: 6, color: D_INK_DIM, marginTop: 18 }}>GEOSPATIAL</div>
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 64, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 40, fontFamily: dFont.mono, fontSize: 15, letterSpacing: 2.6, color: D_INK }}>
        <span>+1.319.326.7212</span>
        <span style={{ color: D_AMBER }}>·</span>
        <span>CORALVILLE, IA</span>
        <span style={{ color: D_AMBER }}>·</span>
        <span>SIGHTLINEGEOSPATIAL.COM</span>
      </div>
    </div>
  );
}

// ── NOTE CARD V1B — Logo + wordmark only, no contact info ──────────────
function NC_V1B_Front() {
  return (
    <div style={{ width: NC_W, height: NC_H, background: '#FFFFFF', position: 'relative' }}>
      <CropTicks size={12} inset={28} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 48 }}>
        <SightlineMark size={260} color={D_INK} accent={D_AMBER} />
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 124, letterSpacing: -3.4, lineHeight: 1, color: D_INK }}>Sightline</div>
          <div style={{ fontFamily: dFont.mono, fontSize: 22, letterSpacing: 7, color: D_INK_DIM, marginTop: 22 }}>GEOSPATIAL</div>
        </div>
      </div>
    </div>
  );
}

// ── NOTE CARD V2 — Mark top-left (editorial, asymmetric) ────────────────
function NC_V2_Front() {
  return (
    <div style={{ width: NC_W, height: NC_H, background: '#FFFFFF', position: 'relative', overflow: 'hidden' }}>
      <CropTicks size={12} inset={28} />
      {/* Top-left lockup — inside 48px safe inset */}
      <div style={{ position: 'absolute', top: 80, left: 80, display: 'flex', alignItems: 'center', gap: 24 }}>
        <SightlineMark size={86} color={D_INK} accent={D_AMBER} />
        <div>
          <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 56, letterSpacing: -1.6, lineHeight: 1, color: D_INK }}>Sightline</div>
          <div style={{ fontFamily: dFont.mono, fontSize: 15, letterSpacing: 4, color: D_INK_DIM, marginTop: 10 }}>GEOSPATIAL</div>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 92, right: 80, textAlign: 'right' }}>
        <div style={{ fontFamily: dFont.mono, fontSize: 13, letterSpacing: 2.6, color: D_AMBER }}>WITH THANKS</div>
        <div style={{ fontFamily: dFont.mono, fontSize: 12, letterSpacing: 1.6, color: D_INK_DIM, marginTop: 8 }}>41.6764°N · 91.5779°W</div>
      </div>
      <div style={{ position: 'absolute', bottom: 80, left: 80, right: 80 }}>
        <div style={{ height: 1, background: D_INK, marginBottom: 22 }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontFamily: dFont.mono, fontSize: 16, letterSpacing: 2.6 }}>
          <span style={{ color: D_INK }}>+1 (319) 326-7212</span>
          <span style={{ color: D_INK }}>CORALVILLE, IOWA</span>
          <span style={{ color: D_INK }}>SIGHTLINEGEOSPATIAL.COM</span>
        </div>
      </div>
    </div>
  );
}

function NC_Back() {
  return (
    <div style={{ width: NC_W, height: NC_H, background: '#FFFFFF', position: 'relative' }}>
      <CropTicks size={12} inset={28} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontFamily: dFont.mono, fontSize: 13, letterSpacing: 2.5, color: D_INK_FAINT }}>BACK · BLANK FOR HANDWRITTEN MESSAGE</div>
      </div>
    </div>
  );
}

// ── Master PRINT PAGE — assembles all variations ────────────────────────
function PrintPage() {
  return (
    <DPage>
      <DNavbar active="Company" />
      <section style={{ padding: '56px 48px 24px' }}>
        <DBreadcrumb trail={['Company', 'Brand', 'Print Collateral']} style={{ marginBottom: 24 }} />
        <DPageHeader
          eyebrowNumber="§"
          eyebrow="PRINT COLLATERAL"
          eyebrowAccent="MOO LUXE · NAVY SEAM"
          title="Business cards and note cards."
          accentWord="and note cards."
          lede="Designed for Moo's Luxe line — 32pt thick stock with a navy seam sandwiched between the front and back papers. Three business-card variations and two note-card variations follow. Print-ready files (300 DPI, full bleed) ship in /print-assets."
          size="lg"
        />
      </section>

      {/* BC1 */}
      <section style={{ padding: '40px 48px', borderTop: `1px solid ${D_INK}`, marginTop: 32 }}>
        <DEyebrow number="01" label="BUSINESS CARD · V1 · EDITORIAL CLASSIC" accent="MARK FRONT · DOSSIER BACK" />
        <p style={{ fontFamily: dFont.body, fontSize: 16, lineHeight: 1.5, margin: '0 0 32px', maxWidth: 720 }}>
          Centered mark + wordmark on the paper front; navy back with name, title, and a 2×2 contact dossier in mono. The most traditional of the three — safest distribution to engineers and procurement officers.
        </p>
        <CardPair width={BC_W} height={BC_H} frontLabel="3.66×2.16” bleed · paper #F6F7F9" backLabel="3.66×2.16” bleed · navy #1B2A4A" front={<BC_V1_Front />} back={<BC_V1_Back />} />
      </section>

      {/* BC2 */}
      <section style={{ padding: '40px 48px', borderTop: `1px solid ${D_INK}` }}>
        <DEyebrow number="02" label="BUSINESS CARD · V2 · OPERATING PRINCIPLE" accent="PULL-QUOTE FRONT" />
        <p style={{ fontFamily: dFont.body, fontSize: 16, lineHeight: 1.5, margin: '0 0 32px', maxWidth: 720 }}>
          The thesis line on the front (treated as an editorial display headline), with the name + contact stacked on a navy back. Memorable — works as a piece of paper somebody keeps on their desk.
        </p>
        <CardPair width={BC_W} height={BC_H} frontLabel="3.66×2.16” bleed · paper · principle" backLabel="3.66×2.16” bleed · navy · letterhead" front={<BC_V2_Front />} back={<BC_V2_Back />} />
      </section>

      {/* BC3 */}
      <section style={{ padding: '40px 48px', borderTop: `1px solid ${D_INK}` }}>
        <DEyebrow number="03" label="BUSINESS CARD · V3 · INVERTED — BIG MARK FRONT" accent="NAVY FRONT · PAPER BACK" />
        <p style={{ fontFamily: dFont.body, fontSize: 16, lineHeight: 1.5, margin: '0 0 32px', maxWidth: 720 }}>
          Inverts the convention: huge mark on the navy front (the card is the mark), all info on the paper back. The most distinctive — feels less like a business card and more like a small archival print.
        </p>
        <CardPair width={BC_W} height={BC_H} frontLabel="3.66×2.16” bleed · navy · mark only" backLabel="3.66×2.16” bleed · paper · name + contact" front={<BC_V3_Front />} back={<BC_V3_Back />} />
      </section>

      {/* NC1 */}
      <section style={{ padding: '40px 48px', borderTop: `1px solid ${D_INK}` }}>
        <DEyebrow number="04" label="NOTE CARD · V1 · MARK CENTERED" accent="MINIMAL · CEREMONIAL" />
        <p style={{ fontFamily: dFont.body, fontSize: 16, lineHeight: 1.5, margin: '0 0 32px', maxWidth: 720 }}>
          Centered mark with the wordmark below, contact line at the bottom. Generous whitespace. Reads as a formal correspondence card. Back blank for handwriting.
        </p>
        <CardPair width={NC_W} height={NC_H} frontLabel="6.16×4.16” bleed · paper" backLabel="6.16×4.16” bleed · blank · handwriting" front={<NC_V1_Front />} back={<NC_Back />} />
      </section>

      {/* NC2 */}
      <section style={{ padding: '40px 48px', borderTop: `1px solid ${D_INK}` }}>
        <DEyebrow number="05" label="NOTE CARD · V2 · TOP-LEFT, EDITORIAL" accent="WITH SUBTLE TOPO WASH" />
        <p style={{ fontFamily: dFont.body, fontSize: 16, lineHeight: 1.5, margin: '0 0 32px', maxWidth: 720 }}>
          Asymmetric — mark and lockup top-left, "WITH THANKS" tag top-right, contact strip across the bottom edge separated by a thin navy rule. A faint cartographic topo wash anchors the page. Back blank for handwriting.
        </p>
        <CardPair width={NC_W} height={NC_H} frontLabel="6.16×4.16” bleed · paper · editorial" backLabel="6.16×4.16” bleed · blank · handwriting" front={<NC_V2_Front />} back={<NC_Back />} />
      </section>

      {/* Spec for printer */}
      <section style={{ padding: '40px 48px', borderTop: `1px solid ${D_INK}`, background: D_INK, color: D_PAPER }}>
        <DEyebrow number="§" label="PRINTER SPECIFICATION" accent="MOO LUXE" style={{ color: 'rgba(246,247,249,0.7)' }} />
        <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 48, letterSpacing: -1.6, lineHeight: 0.95, margin: '0 0 32px', color: D_PAPER }}>
          What to upload to Moo.
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56 }}>
          <DSpec style={{ color: 'rgba(246,247,249,0.6)' }} pairs={[
            ['Product',         'Moo Luxe Business Cards — US Standard Landscape'],
            ['Stock',            '32pt · 4-layer · cotton finish'],
            ['Seam color',       'Navy · custom (closest to brand #1B2A4A)'],
            ['Trim size',         '3.50" × 2.00" (US Standard)'],
            ['Bleed size',        '3.66" × 2.16" · extend background fully'],
            ['Safe area',         '3.34" × 1.84" · type + mark inside this'],
            ['Resolution',        '300 DPI minimum · PDF/x-1a'],
            ['Color profile',     'CMYK · coated GRACoL 2006'],
          ]} />
          <DSpec style={{ color: 'rgba(246,247,249,0.6)' }} pairs={[
            ['Product',           'Moo Luxe Postcards — Standard 6” × 4”'],
            ['Size',              '6.00" × 4.00" trim'],
            ['Stock',             '32pt · 4-layer · cotton finish'],
            ['Seam color',         'Navy · matches business cards'],
            ['Bleed size',         '6.16" × 4.16" · extend background fully'],
            ['Safe area',          '5.84" × 3.84" · type + mark inside this'],
            ['Front',              'Designed (see V1 / V2)'],
            ['Back',               'Blank · for handwriting'],
          ]} />
        </div>
      </section>

      <DFooter />
    </DPage>
  );
}

Object.assign(window, { PrintPage, BC_V1_Front, BC_V1_Back, BC_V2_Front, BC_V2_Back, BC_V3_Front, BC_V3_Back, NC_V1_Front, NC_V1B_Front, NC_V2_Front, NC_Back });


// ━━━━ pages-envelope.jsx ━━━━

// ─────────────────────────────────────────────────────────────────────────
// pages-envelope.jsx — A6 envelope back-flap return address design.
// A6 envelope: 4 3/4" × 6 1/2" (4.75" × 6.5") — Paper Mill Store stock.
//
// The back flap on A6 envelopes is typically a contour/pointed flap that
// folds down over the top. To keep things print-flexible, this design uses
// a 6.5" × 2.5" rectangular layout that fits any A6 flap variant —
// printers can crop to the flap shape when imposing.
// ─────────────────────────────────────────────────────────────────────────

const ENV_W = 1950;   // 6.5"  × 300 DPI
const ENV_H = 750;    // 2.5"  × 300 DPI  (works for both square + pointed flaps)
const ENV_BLEED = 24; // ~0.08" margin from edges

function EnvelopeBackFlap() {
  return (
    <div style={{
      width: ENV_W, height: ENV_H, background: '#FFFFFF', position: 'relative',
      fontFamily: dFont.body, color: D_INK, overflow: 'hidden',
    }}>
      {/* Centered logo + wordmark + address. The logo is "bigger" per request. */}
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        gap: 28,
      }}>
        {/* Lockup: mark + Sightline wordmark + GEOSPATIAL eyebrow */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <SightlineMark size={132} color={D_INK} accent={D_AMBER} />
          <div>
            <div style={{
              fontFamily: dFont.display, fontWeight: 700, fontSize: 92,
              letterSpacing: -2.6, lineHeight: 1, color: D_INK,
            }}>Sightline</div>
            <div style={{
              fontFamily: dFont.mono, fontSize: 20, letterSpacing: 6,
              color: D_INK_DIM, marginTop: 12, fontWeight: 500,
            }}>GEOSPATIAL</div>
          </div>
        </div>

        {/* Return address on one line below */}
        <div style={{
          fontFamily: dFont.mono, fontSize: 28, letterSpacing: 3,
          color: D_INK, fontWeight: 500, textAlign: 'center',
        }}>
          1502 BROWN DEER RD · CORALVILLE, IOWA · 52241
        </div>
      </div>
    </div>
  );
}

// Variant — logo and wordmark left, address right (asymmetric, more editorial)
// Transparent background — designed to print directly on the envelope's
// natural paper, no white ink coverage.
function EnvelopeBackFlapAlt() {
  return (
    <div style={{
      width: ENV_W, height: ENV_H, background: 'transparent', position: 'relative',
      fontFamily: dFont.body, color: D_INK, overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', inset: '0 80px',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        gap: 32,
      }}>
        {/* Logo big, centered */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <SightlineMark size={108} color={D_INK} accent={D_AMBER} />
          <div>
            <div style={{
              fontFamily: dFont.display, fontWeight: 700, fontSize: 76,
              letterSpacing: -2.2, lineHeight: 1, color: D_INK,
            }}>Sightline</div>
            <div style={{
              fontFamily: dFont.mono, fontSize: 17, letterSpacing: 5,
              color: D_INK_DIM, marginTop: 10, fontWeight: 500,
            }}>GEOSPATIAL</div>
          </div>
        </div>

        {/* Thin rule + address */}
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
          <div style={{ width: '60%', height: 1, background: D_RULE }} />
          <div style={{
            fontFamily: dFont.mono, fontSize: 26, letterSpacing: 3,
            color: D_INK, fontWeight: 500, textAlign: 'center',
          }}>
            1502 BROWN DEER RD · CORALVILLE, IOWA · 52241
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { EnvelopeBackFlap, EnvelopeBackFlapAlt, ENV_W, ENV_H });


// ━━━━ pages-vest.jsx ━━━━

// ─────────────────────────────────────────────────────────────────────────
// pages-vest.jsx — Hi-Viz vest logo placement on the actual vest photo.
// Print area: the dotted box on the lime mesh between the two horizontal
// reflective stripes. The background is LIME mesh, NOT black — so use
// the on-paper color treatment: navy ink + cobalt accent.
// ─────────────────────────────────────────────────────────────────────────

// Vest photo lives at uploads/CleanShot 2026-05-18 at 12.45.48@2x.png.
// Photo is roughly 1050 × 1500 (portrait), and the dotted print area is
// approximately:  left ~155px, top ~520px, right ~890px, bottom ~915px
//                → 735px wide × 395px tall  (~1.86:1 ratio)
// We'll place an absolutely-positioned logo lockup inside that box.
const VEST_PHOTO = 'uploads/CleanShot 2026-05-18 at 12.45.48@2x.png';
const VEST_PHOTO_W = 1050;
const VEST_PHOTO_H = 1500;

// Print area coords as percentages of the photo (so they scale)
const PRINT_AREA = {
  leftPct:   155 / VEST_PHOTO_W * 100,
  topPct:    520 / VEST_PHOTO_H * 100,
  widthPct:  735 / VEST_PHOTO_W * 100,
  heightPct: 395 / VEST_PHOTO_H * 100,
};

// On lime: navy ink + cobalt center dot (the on-paper "full color" variant).
// This gives maximum contrast and reads as the brand on every page of the site.
function VestLogoOnLime({ orientation = 'horizontal', sizePct = 0.78 }) {
  // sizePct: how much of the print area's height the logo should consume
  if (orientation === 'stacked') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        <SightlineMark size={148} color={D_INK} accent={D_AMBER} />
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 88, letterSpacing: -2.4, lineHeight: 1, color: D_INK }}>Sightline</div>
          <div style={{ fontFamily: dFont.mono, fontSize: 18, letterSpacing: 6, color: D_INK_DIM, marginTop: 12, fontWeight: 500 }}>GEOSPATIAL</div>
        </div>
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
      <SightlineMark size={140} color={D_INK} accent={D_AMBER} />
      <div>
        <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 96, letterSpacing: -2.6, lineHeight: 1, color: D_INK }}>Sightline</div>
        <div style={{ fontFamily: dFont.mono, fontSize: 20, letterSpacing: 6, color: D_INK_DIM, marginTop: 12, fontWeight: 500 }}>GEOSPATIAL</div>
      </div>
    </div>
  );
}

// One vest mockup with the logo placed inside the print area
function VestMockup({ orientation = 'horizontal', scale = 1, showPrintArea = false }) {
  const w = VEST_PHOTO_W * scale;
  const h = VEST_PHOTO_H * scale;
  return (
    <div style={{ position: 'relative', width: w, height: h }}>
      <img src={VEST_PHOTO} alt="Kishigo VS5002 vest back"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }} />
      {showPrintArea && (
        <div style={{
          position: 'absolute',
          left: `${PRINT_AREA.leftPct}%`,
          top: `${PRINT_AREA.topPct}%`,
          width: `${PRINT_AREA.widthPct}%`,
          height: `${PRINT_AREA.heightPct}%`,
          border: `2px dashed ${D_AMBER}`,
          pointerEvents: 'none',
        }} />
      )}
      <div style={{
        position: 'absolute',
        left: `${PRINT_AREA.leftPct}%`,
        top: `${PRINT_AREA.topPct}%`,
        width: `${PRINT_AREA.widthPct}%`,
        height: `${PRINT_AREA.heightPct}%`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{ transform: `scale(${scale * (orientation === 'stacked' ? 0.95 : 1.05)})`, transformOrigin: 'center' }}>
          <VestLogoOnLime orientation={orientation} />
        </div>
      </div>
    </div>
  );
}

// Mark-only hero variant — single biggest readable element
function VestMockupMarkHero({ scale = 1 }) {
  const w = VEST_PHOTO_W * scale;
  const h = VEST_PHOTO_H * scale;
  return (
    <div style={{ position: 'relative', width: w, height: h }}>
      <img src={VEST_PHOTO} alt="Kishigo VS5002 vest back"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }} />
      <div style={{
        position: 'absolute',
        left: `${PRINT_AREA.leftPct}%`,
        top: `${PRINT_AREA.topPct}%`,
        width: `${PRINT_AREA.widthPct}%`,
        height: `${PRINT_AREA.heightPct}%`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22 * scale,
      }}>
        <SightlineMark size={260 * scale} color={D_INK} accent={D_AMBER} />
        <div style={{ borderLeft: `3px solid ${D_INK}`, paddingLeft: 22 * scale }}>
          <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 64 * scale, letterSpacing: -1.6 * scale, lineHeight: 1, color: D_INK }}>Sightline</div>
          <div style={{ fontFamily: dFont.mono, fontSize: 16 * scale, letterSpacing: 5 * scale, color: D_INK_DIM, marginTop: 8 * scale, fontWeight: 500 }}>GEOSPATIAL</div>
        </div>
      </div>
    </div>
  );
}

// ── The full page laying it all out ─────────────────────────────────────
function VestPage() {
  return (
    <DPage>
      <DNavbar active="Company" />
      <section style={{ padding: '56px 48px 32px' }}>
        <DBreadcrumb trail={['Company', 'Brand', 'Field Apparel · Hi-Viz Vest']} style={{ marginBottom: 24 }} />
        <DPageHeader
          eyebrowNumber="§"
          eyebrow="HI-VIZ VEST · BACK PANEL"
          eyebrowAccent="KISHIGO VS5002 · CLASS 2"
          title="Full-color logo for the back of the vest."
          accentWord="back of the vest."
          lede="Three placement options inside the print area on the back of the Kishigo VS5002 — the dotted rectangle on the lime mesh between the two horizontal reflective stripes. Because the print background is lime (not black), the logo uses the on-paper color treatment: navy ink + cobalt accent dot. This is the maximum-contrast, most legible version of the locked mark."
          size="lg"
        />
      </section>

      {/* Three options — each on the real vest photo */}
      <section style={{ padding: '32px 48px 48px', borderTop: `1px solid ${D_INK}` }}>
        <DEyebrow number="01" label="THREE PLACEMENT OPTIONS" accent="ALL FIT WITHIN DOTTED PRINT AREA" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28, marginTop: 24 }}>
          {[
            { content: <VestMockup orientation="horizontal" scale={0.4} />, label: 'A · Horizontal lockup', body: 'Mark + Sightline + GEOSPATIAL inline. Fills the print area\u2019s width. Most readable at distance because the wordmark gets the most horizontal room.' },
            { content: <VestMockup orientation="stacked" scale={0.4} />,    label: 'B · Stacked lockup',    body: 'Mark above wordmark. Less wide, taller — uses more of the print area\u2019s vertical room. Reads as a single bold patch.' },
            { content: <VestMockupMarkHero scale={0.4} />,                   label: 'C · Hero mark + side wordmark', body: 'Biggest mark, with a small wordmark column to the right separated by a navy rule. Most striking — the mark is the hero, the name supports.' },
          ].map(({ content, label, body }, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
              <div style={{ background: D_PAPER_DEEP, padding: 16, border: `1px solid ${D_RULE}` }}>
                {content}
              </div>
              <div style={{ fontFamily: dFont.display, fontWeight: 600, fontSize: 17, letterSpacing: -0.2 }}>{label}</div>
              <p style={{ fontFamily: dFont.body, fontSize: 14, lineHeight: 1.45, margin: 0, maxWidth: 380, textAlign: 'center' }}>{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* RECOMMENDATION + SPEC */}
      <section style={{ padding: '48px 48px', borderTop: `1px solid ${D_INK}`, background: D_INK, color: D_PAPER }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56 }}>
          <div>
            <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 2.5, color: D_SIGNAL, marginBottom: 18 }}>02 / MY RECOMMENDATION</div>
            <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 56, letterSpacing: -1.8, lineHeight: 0.95, margin: 0, color: D_PAPER, textWrap: 'balance' }}>
              Option A. <span style={{ color: D_SIGNAL }}>Horizontal.</span>
            </h2>
            <p style={{ fontFamily: dFont.body, fontSize: 17, lineHeight: 1.55, margin: '20px 0 0', color: 'rgba(246,247,249,0.85)', maxWidth: 540 }}>
              The print area is wider than it is tall (about 1.86:1) — the horizontal lockup fills it naturally and lets "Sightline" sit at its biggest readable size. From 50–100ft away on a substation or corridor, the word "Sightline" is the thing that's recognized, not the mark. Optimize for that.
            </p>
            <p style={{ fontFamily: dFont.body, fontSize: 15, lineHeight: 1.55, margin: '14px 0 0', color: 'rgba(246,247,249,0.75)', maxWidth: 540 }}>
              Stacked (B) wastes the print area's width. Hero mark (C) loses the wordmark from a distance.
            </p>
          </div>
          <div>
            <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 2.5, color: D_SIGNAL, marginBottom: 18 }}>03 / WHAT TO UPLOAD</div>
            <DSpec
              style={{ color: 'rgba(246,247,249,0.6)' }}
              pairs={[
                ['Format',         'SVG (vector) preferred · PNG OK'],
                ['File',           '/brand-assets/svg/lockup/lockup-horizontal-navy.svg'],
                ['Background',      'Transparent (mark prints directly on lime mesh)'],
                ['Color profile',  'CMYK or sRGB · printer will convert'],
                ['Min. resolution','300 DPI at print size (vector preferred)'],
                ['Print method',   'Heat transfer / sublimation · vendor choice'],
                ['Print area',      '~ 7.5\" × 4\" (lime mesh, between strips)'],
                ['Logo on vest',   'Lockup ~7\" wide · centered in print area'],
              ]}
            />
          </div>
        </div>
      </section>

      {/* Spec footnote */}
      <section style={{ padding: '40px 48px', borderTop: `1px solid ${D_INK}` }}>
        <DEyebrow number="§" label="ON SPECS" accent="WHAT I FOUND" />
        <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 32, letterSpacing: -0.9, lineHeight: 1.05, margin: '0 0 16px', textWrap: 'balance' }}>
          Traffic Safety Store doesn't publish exact file requirements.
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, marginTop: 8 }}>
          <p style={{ fontFamily: dFont.body, fontSize: 16, lineHeight: 1.55, margin: 0 }}>
            The product page lists <strong style={{ color: D_AMBER }}>"Add Full Color Graphic"</strong> as a customization option but doesn't link to a spec sheet or file template. After ordering, they typically email you a customization request asking for the artwork — that's when they'll confirm the exact file format and any size constraints.
          </p>
          <p style={{ fontFamily: dFont.body, fontSize: 16, lineHeight: 1.55, margin: 0 }}>
            Industry norms for full-color vest graphics: <strong>vector formats (SVG / EPS / AI / PDF) are always accepted</strong> and preferred. PNG at 300 DPI at the final print size is the standard raster fallback. Their printer will likely use heat-transfer — works fine on the lime mesh and reproduces the navy + cobalt + sky-cyan palette accurately.
          </p>
        </div>
        <p style={{ marginTop: 24, padding: '14px 18px', background: D_PAPER_DEEP, borderLeft: `3px solid ${D_AMBER}`, fontFamily: dFont.body, fontSize: 15, lineHeight: 1.5 }}>
          <strong>Send them <code style={{ fontFamily: dFont.mono, fontSize: 13, background: '#fff', padding: '1px 6px' }}>brand-assets/svg/lockup/lockup-horizontal-navy.svg</code></strong> when they ask. It's already navy + cobalt on transparent — perfect for the lime mesh print area. They may come back with a raster ask; if so, send <code style={{ fontFamily: dFont.mono, fontSize: 13, background: '#fff', padding: '1px 6px' }}>brand-assets/png/mark-navy/mark-navy-1024.png</code> with the wordmark separately, or have them rasterize the SVG.
        </p>
      </section>

      <DFooter />
    </DPage>
  );
}

function VestMockup_A_Full() { return <VestMockup orientation="horizontal" scale={0.7} />; }
function VestMockup_B_Full() { return <VestMockup orientation="stacked" scale={0.7} />; }
function VestMockup_C_Full() { return <VestMockupMarkHero scale={0.7} />; }

Object.assign(window, {
  VestPage, VestMockup, VestMockupMarkHero, VestLogoOnLime,
  VestMockup_A_Full, VestMockup_B_Full, VestMockup_C_Full,
});


// ━━━━ pages-sticker.jsx ━━━━

// ─────────────────────────────────────────────────────────────────────────
// pages-sticker.jsx — Hard hat sticker design.
// Studson hard hat in brand navy. Sticker zone is roughly 3"×2" front-
// center between the two vent panels. Printastic Laminated Stickers.
// Printer specs: 300 DPI, RGB, 0.125" bleed for die-cut shapes.
// ─────────────────────────────────────────────────────────────────────────

const HELMET_PHOTO = 'uploads/CleanShot 2026-05-18 at 13.24.13@2x.png';
const HELMET_W = 1370;  // approx
const HELMET_H = 770;

// Approximate sticker zone on the helmet (from the yellow box in user's pic).
// As percentages so it scales with display size.
const STICKER_ZONE = {
  leftPct:   34,
  topPct:    18,
  widthPct:  29,
  heightPct: 49,
};

// Sticker dimensions — 3" × 2" laminated sticker, 0.125" bleed.
const STK_W_IN = 3, STK_H_IN = 2;
const STK_BLEED_IN = 0.125;
const DPI = 300;
const STK_W = STK_W_IN * DPI;          // 900 px @ 300 DPI
const STK_H = STK_H_IN * DPI;          // 600 px
const STK_BLEED = STK_BLEED_IN * DPI;  // 37.5 px

// ── Sticker design variants ─────────────────────────────────────────────
// Each renders at full bleed dimensions (3.25" × 2.25" = 975 × 675 px).
// The visible trim is the inner 900 × 600 px area.

const STK_BLEED_W = STK_W + STK_BLEED * 2;
const STK_BLEED_H = STK_H + STK_BLEED * 2;

// Helper — full-bleed background w/ visible trim border for previewing
function StickerFrame({ children, bg = '#FFFFFF', showTrim = false }) {
  return (
    <div style={{
      width: STK_BLEED_W, height: STK_BLEED_H,
      position: 'relative', overflow: 'hidden', background: bg,
    }}>
      {children}
      {showTrim && (
        <div style={{
          position: 'absolute', left: STK_BLEED, top: STK_BLEED,
          width: STK_W, height: STK_H,
          border: `2px dashed ${D_AMBER}`, pointerEvents: 'none',
        }} />
      )}
    </div>
  );
}

// Stacked lockup tuned for the sticker dimensions
function StickerStacked({ color = D_INK, accent = D_AMBER, dim = D_INK_DIM }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
      <SightlineMark size={250} color={color} accent={accent} />
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 124, letterSpacing: -3.4, lineHeight: 1, color }}>Sightline</div>
        <div style={{ fontFamily: dFont.mono, fontSize: 24, letterSpacing: 7, color: dim, marginTop: 18, fontWeight: 500 }}>GEOSPATIAL</div>
      </div>
    </div>
  );
}

// Horizontal lockup variant for the wider sticker shape
function StickerHorizontal({ color = D_INK, accent = D_AMBER, dim = D_INK_DIM }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
      <SightlineMark size={240} color={color} accent={accent} />
      <div>
        <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 144, letterSpacing: -4, lineHeight: 1, color }}>Sightline</div>
        <div style={{ fontFamily: dFont.mono, fontSize: 26, letterSpacing: 8, color: dim, marginTop: 16, fontWeight: 500 }}>GEOSPATIAL</div>
      </div>
    </div>
  );
}

// Option A — white sticker, full-color logo (navy + cobalt), stacked
function Sticker_A({ showTrim = false }) {
  return (
    <StickerFrame bg="#FFFFFF" showTrim={showTrim}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <StickerStacked color={D_INK} accent={D_AMBER} dim={D_INK_DIM} />
      </div>
    </StickerFrame>
  );
}

// Option B — white sticker, full-color logo, HORIZONTAL (better fit for 3×2)
function Sticker_B({ showTrim = false }) {
  return (
    <StickerFrame bg="#FFFFFF" showTrim={showTrim}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <StickerHorizontal color={D_INK} accent={D_AMBER} dim={D_INK_DIM} />
      </div>
    </StickerFrame>
  );
}

// Option C — die-cut shape, logo only (transparent background)
// Sticker would be cut to the SHAPE of the logo, no rectangle around it.
function Sticker_C({ showTrim = false }) {
  return (
    <div style={{
      width: STK_BLEED_W, height: STK_BLEED_H, position: 'relative',
      background: '#1B2A4A',  // navy preview = helmet color, so user can see how die-cut would look on helmet
      backgroundImage: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.04) 0 12px, transparent 12px 24px)',
      overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <StickerStacked color="#FFFFFF" accent={D_SIGNAL} dim="rgba(255,255,255,0.65)" />
      </div>
      {showTrim && (
        <div style={{
          position: 'absolute', left: STK_BLEED, top: STK_BLEED, width: STK_W, height: STK_H,
          border: `2px dashed ${D_AMBER}`, pointerEvents: 'none',
        }} />
      )}
    </div>
  );
}

// Option D — navy sticker matching helmet, white logo
function Sticker_D({ showTrim = false }) {
  return (
    <StickerFrame bg="#1B2A4A" showTrim={showTrim}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <StickerStacked color="#FFFFFF" accent={D_SIGNAL} dim="rgba(255,255,255,0.65)" />
      </div>
    </StickerFrame>
  );
}

// ── Helmet preview — places a scaled sticker into the zone on the helmet
function HelmetWithSticker({ Sticker, scale = 0.42 }) {
  const w = HELMET_W * scale;
  const h = HELMET_H * scale;
  return (
    <div style={{ position: 'relative', width: w, height: h, background: '#FFFFFF' }}>
      <img src={HELMET_PHOTO} alt="Studson hard hat"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }} />
      <div style={{
        position: 'absolute',
        left: `${STICKER_ZONE.leftPct}%`,
        top: `${STICKER_ZONE.topPct}%`,
        width: `${STICKER_ZONE.widthPct}%`,
        height: `${STICKER_ZONE.heightPct}%`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden',
      }}>
        {/* Wrap sticker preview in a sized container at the zone proportions */}
        <div style={{
          width: '100%', height: '100%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{
            transform: `scale(${scale * 0.36})`,
            transformOrigin: 'center',
            boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
          }}>
            <Sticker />
          </div>
        </div>
      </div>
    </div>
  );
}

function StickerPage() {
  return (
    <DPage>
      <DNavbar active="Company" />
      <section style={{ padding: '56px 48px 32px' }}>
        <DBreadcrumb trail={['Company', 'Brand', 'Field Apparel · Hard Hat Sticker']} style={{ marginBottom: 24 }} />
        <DPageHeader
          eyebrowNumber="§"
          eyebrow="HARD HAT STICKER"
          eyebrowAccent="STUDSON · PRINTASTIC LAMINATED"
          title="Four options for the front of the hat."
          accentWord="front of the hat."
          lede="Stickers are 3″ × 2″ laminated, ordered from Printastic. The Studson hard hat is the same brand navy as our identity, so a navy-background sticker disappears into the hat — that's the test for each option below. My recommendation follows the comparison."
          size="lg"
        />
      </section>

      {/* Four options shown on the helmet */}
      <section style={{ padding: '32px 48px 48px', borderTop: `1px solid ${D_INK}` }}>
        <DEyebrow number="01" label="ON THE HELMET" accent="REAL HELMET PHOTO · STICKER PREVIEWED IN PLACE" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 28, marginTop: 24 }}>
          {[
            { Sticker: Sticker_A, label: 'A · White sticker · full-color logo · STACKED',
              body: 'Classic. Cleanest read against the navy hat. The white sticker creates a clear "frame" around the logo so it pops at any angle.' },
            { Sticker: Sticker_B, label: 'B · White sticker · full-color logo · HORIZONTAL',
              body: 'Same approach but fills the wider 3:2 sticker shape more efficiently. "Sightline" reads bigger from a distance. Probably the best fit for the actual sticker dimensions.' },
            { Sticker: Sticker_C, label: 'C · Die-cut · logo only · no background',
              body: 'No rectangular sticker — the sticker IS the logo, cut to its outline. The hat shows through everywhere the logo isn\u2019t. Most premium look, but harder to read from a distance.' },
            { Sticker: Sticker_D, label: 'D · Navy sticker · white logo',
              body: 'Sticker matches the hat color. Only the logo is visible. Very subtle. Good if you don\u2019t want a "brand sticker" obvious vibe.' },
          ].map(({ Sticker, label, body }, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ background: D_PAPER_DEEP, padding: 16, border: `1px solid ${D_RULE}`, display: 'flex', justifyContent: 'center' }}>
                <HelmetWithSticker Sticker={Sticker} scale={0.42} />
              </div>
              <div style={{ fontFamily: dFont.display, fontWeight: 600, fontSize: 18, letterSpacing: -0.3 }}>{label}</div>
              <p style={{ fontFamily: dFont.body, fontSize: 14, lineHeight: 1.45, margin: 0, maxWidth: 580 }}>{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sticker artwork detail — what's in the file */}
      <section style={{ padding: '40px 48px', borderTop: `1px solid ${D_INK}` }}>
        <DEyebrow number="02" label="THE STICKER ITSELF" accent="3″ × 2″ AT 300 DPI · WITH 0.125″ BLEED" />
        <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 36, letterSpacing: -1.1, lineHeight: 1, margin: '0 0 28px' }}>
          Each design at sticker-actual proportions.
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 24 }}>
          {[
            ['A · Stacked, full-color', <Sticker_A showTrim={true} />],
            ['B · Horizontal, full-color', <Sticker_B showTrim={true} />],
            ['C · Die-cut logo', <Sticker_C showTrim={true} />],
            ['D · Navy + white', <Sticker_D showTrim={true} />],
          ].map(([label, content], i) => (
            <div key={i} style={{ background: D_PAPER_DEEP, padding: 18, border: `1px solid ${D_RULE}`, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.6, color: D_INK_DIM }}>
                <span style={{ color: D_AMBER, fontWeight: 600 }}>{label}</span>
                <span>BLEED · {STK_W_IN + STK_BLEED_IN * 2}″ × {STK_H_IN + STK_BLEED_IN * 2}″</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', background: '#fafafa', padding: 12 }}>
                <div style={{ transform: 'scale(0.45)', transformOrigin: 'top center' }}>{content}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* RECOMMENDATION + SPEC */}
      <section style={{ padding: '48px 48px', borderTop: `1px solid ${D_INK}`, background: D_INK, color: D_PAPER }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56 }}>
          <div>
            <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 2.5, color: D_SIGNAL, marginBottom: 18 }}>03 / MY RECOMMENDATION</div>
            <h2 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 56, letterSpacing: -1.8, lineHeight: 0.95, margin: 0, color: D_PAPER, textWrap: 'balance' }}>
              Option B. <span style={{ color: D_SIGNAL }}>White, horizontal.</span>
            </h2>
            <p style={{ fontFamily: dFont.body, fontSize: 17, lineHeight: 1.55, margin: '20px 0 0', color: 'rgba(246,247,249,0.85)', maxWidth: 540 }}>
              You said "I think it needs to be the stacked lockup," but the sticker shape is 3:2 wider-than-tall — horizontal fills that proportion better and lets "Sightline" sit at its biggest readable size on the hat. A white sticker against the navy helmet also creates a clear visual frame that reads from much farther away than a die-cut shape.
            </p>
            <p style={{ fontFamily: dFont.body, fontSize: 15, lineHeight: 1.55, margin: '14px 0 0', color: 'rgba(246,247,249,0.75)', maxWidth: 540 }}>
              If you really want stacked, switch to Option A — same idea, different lockup. Die-cut (C) is the most premium look but loses legibility at distance. Navy-on-navy (D) is the most subtle and looks deliberate, but barely registers as a sticker.
            </p>
          </div>
          <div>
            <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 2.5, color: D_SIGNAL, marginBottom: 18 }}>04 / FILE SPEC (PRINTASTIC)</div>
            <DSpec
              style={{ color: 'rgba(246,247,249,0.6)' }}
              pairs={[
                ['Size',           '3″ × 2″ trim · 3.25″ × 2.25″ with bleed'],
                ['Resolution',     '300 DPI'],
                ['Color mode',     'RGB (Printastic requires)'],
                ['Format',         'PNG (no compression) · or PDF'],
                ['Bleed',          '0.125″ all sides (required for die-cut)'],
                ['Text',           'All converted to outlines (vector)'],
                ['Strokes',        'All expanded (vector)'],
                ['Background',     'B = white · C = transparent · D = navy'],
              ]}
            />
          </div>
        </div>
      </section>

      {/* On the printer specs / process */}
      <section style={{ padding: '40px 48px', borderTop: `1px solid ${D_INK}` }}>
        <DEyebrow number="§" label="WHAT TO UPLOAD TO PRINTASTIC" />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48 }}>
          <div>
            <h3 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 22, letterSpacing: -0.4, margin: '0 0 10px' }}>For rectangular stickers (A, B, D)</h3>
            <p style={{ fontFamily: dFont.body, fontSize: 15, lineHeight: 1.55, margin: 0 }}>
              Right-click the artboard ⋯ → <strong>Download PNG</strong>. The export is 975 × 675px at 300 DPI — that's a 3.25″ × 2.25″ file including bleed. Upload as-is. Printastic trims to 3″ × 2″, the extra 0.125″ on each side is the bleed allowance.
            </p>
          </div>
          <div>
            <h3 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 22, letterSpacing: -0.4, margin: '0 0 10px' }}>For die-cut (C)</h3>
            <p style={{ fontFamily: dFont.body, fontSize: 15, lineHeight: 1.55, margin: 0 }}>
              Die-cut needs a vector cut path. Send <code style={{ fontFamily: dFont.mono, fontSize: 13, background: D_PAPER_DEEP, padding: '1px 6px' }}>brand-assets/svg/lockup/lockup-stacked-navy-tight.svg</code> and tell Printastic to cut on the outer logo silhouette with 0.125″ bleed. They'll redraw the cut path and send you a proof to approve.
            </p>
          </div>
        </div>
        <div style={{ marginTop: 24, padding: '14px 18px', background: D_PAPER_DEEP, borderLeft: `3px solid ${D_AMBER}`, fontFamily: dFont.body, fontSize: 15, lineHeight: 1.5 }}>
          <strong>Note on the dashed amber line</strong> in the stickers above — that's the trim line where Printastic will cut. The 0.125″ outside it is the bleed (gets cut off, but ensures no white edge if cutting drifts). Don't include the dashed line in the file you upload; that's just a guide here.
        </div>
      </section>

      <DFooter />
    </DPage>
  );
}

Object.assign(window, {
  StickerPage, Sticker_A, Sticker_B, Sticker_C, Sticker_D,
  StickerStacked, StickerHorizontal, HelmetWithSticker,
});


// ━━━━ pages-search.jsx ━━━━

// ─────────────────────────────────────────────────────────────────────────
// pages-search.jsx — Search overlay design for the navbar search icon.
// Three states: empty, query-with-results, no-results.
// ─────────────────────────────────────────────────────────────────────────

// Result type chip — used in every result row
function ResultTypeChip({ kind }) {
  const palette = {
    SERVICE:   D_AMBER,
    INDUSTRY:  '#0EA371',
    SOLUTION:  '#7C3AED',
    EQUIPMENT: '#0EA5E9',
    INSIGHT:   D_INK_DIM,
    COMPANY:   D_INK_DIM,
  };
  return (
    <span style={{
      display: 'inline-block', padding: '3px 8px',
      fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.8, fontWeight: 600,
      color: '#fff', background: palette[kind] || D_INK_DIM, minWidth: 76, textAlign: 'center',
    }}>{kind}</span>
  );
}

// One result row
function SearchResult({ kind, title, desc, match, selected }) {
  // Highlight matched text within title/desc
  const hi = (t) => {
    if (!match) return t;
    const parts = t.split(new RegExp(`(${match})`, 'i'));
    return parts.map((p, i) =>
      p.toLowerCase() === match.toLowerCase()
        ? <mark key={i} style={{ background: 'rgba(37,99,235,0.18)', color: D_AMBER, padding: '0 2px', fontWeight: 600 }}>{p}</mark>
        : <React.Fragment key={i}>{p}</React.Fragment>
    );
  };
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '94px 1fr 18px', gap: 16, alignItems: 'center',
      padding: '14px 18px',
      background: selected ? D_PAPER_DEEP : 'transparent',
      borderLeft: selected ? `3px solid ${D_AMBER}` : `3px solid transparent`,
      cursor: 'pointer',
    }}>
      <ResultTypeChip kind={kind} />
      <div style={{ minWidth: 0 }}>
        <div style={{ fontFamily: dFont.display, fontWeight: 600, fontSize: 16, letterSpacing: -0.2, lineHeight: 1.25, color: D_INK, marginBottom: 3 }}>
          {hi(title)}
        </div>
        <div style={{ fontFamily: dFont.body, fontSize: 13.5, lineHeight: 1.4, color: D_INK_DIM, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {hi(desc)}
        </div>
      </div>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={selected ? D_AMBER : D_INK_FAINT} strokeWidth="1.6">
        <path d="M1 7h12M8 2l5 5-5 5"/>
      </svg>
    </div>
  );
}

// Section header within the modal
function SearchSection({ label, count, children, style = {} }) {
  return (
    <div style={{ ...style }}>
      <div style={{
        padding: '14px 18px 8px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
        fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_INK_DIM, fontWeight: 600,
        borderBottom: `1px solid ${D_RULE}`,
      }}>
        <span>{label}</span>
        {count != null && <span>{count}</span>}
      </div>
      {children}
    </div>
  );
}

// Keyboard hint chip
function KeyHint({ k }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      minWidth: 18, height: 18, padding: '0 4px',
      fontFamily: dFont.mono, fontSize: 10, fontWeight: 600, color: D_INK,
      background: '#fff', border: `1px solid ${D_RULE}`, borderRadius: 2,
    }}>{k}</span>
  );
}

function KeyHintGroup({ keys, label }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: dFont.sans, fontSize: 12, color: D_INK_DIM }}>
      {keys.map((k, i) => <KeyHint key={i} k={k} />)}
      <span>{label}</span>
    </span>
  );
}

// The search modal — 720px wide, variable height based on state
function SearchModal({ state }) {
  const isEmpty = state === 'empty';
  const isNoResults = state === 'no-results';
  const query = isEmpty ? '' : isNoResults ? 'spaceship telemetry' : 'thermal';
  const selectedIndex = isEmpty ? 0 : isNoResults ? null : 1;

  return (
    <div style={{
      width: 720, background: D_PAPER, border: `1px solid ${D_INK}`,
      boxShadow: '0 32px 80px rgba(8,15,25,0.32), 0 4px 12px rgba(8,15,25,0.18)',
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
    }}>
      {/* navy strap at top */}
      <div style={{ height: 6, background: D_INK }} />

      {/* SEARCH INPUT BAR */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 16, padding: '20px 22px',
        borderBottom: `1px solid ${D_INK}`,
      }}>
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke={isEmpty ? D_INK_DIM : D_INK} strokeWidth="1.8">
          <circle cx="10" cy="10" r="7"/>
          <line x1="15.5" y1="15.5" x2="20" y2="20" strokeLinecap="round"/>
        </svg>
        <div style={{ flex: 1, position: 'relative' }}>
          {isEmpty ? (
            <span style={{ fontFamily: dFont.body, fontSize: 20, color: D_INK_DIM }}>Search services, industries, solutions, equipment…</span>
          ) : (
            <span style={{ fontFamily: dFont.body, fontSize: 20, color: D_INK, fontWeight: 500 }}>
              {query}
              <span style={{ display: 'inline-block', width: 2, height: 22, background: D_AMBER, marginLeft: 2, verticalAlign: 'middle', animation: 'blink 1s steps(2) infinite' }} />
            </span>
          )}
        </div>
        <KeyHint k="⌘K" />
        <button aria-label="Close" style={{
          width: 26, height: 26, padding: 0, border: 'none', background: 'transparent', cursor: 'pointer',
          color: D_INK_DIM, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M2 2l10 10M12 2L2 12" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      {/* BODY — varies by state */}
      <div style={{ background: D_PAPER }}>
        {isEmpty && (
          <>
            <SearchSection label="POPULAR · 7 SEARCHES THIS WEEK">
              <div style={{ padding: '14px 18px', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {[
                  'Substation thermal',
                  'NERC FAC-003',
                  'Transmission patrol',
                  'Stockpile volumetrics',
                  'Wind blade inspection',
                  'NDAA compliance',
                  'Storm response',
                ].map((q, i) => (
                  <span key={q} style={{
                    fontFamily: dFont.sans, fontSize: 13, padding: '7px 12px',
                    background: '#fff', border: `1px solid ${D_RULE}`, color: D_INK, cursor: 'pointer',
                    display: 'inline-flex', alignItems: 'center', gap: 8,
                  }}>
                    <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke={D_INK_DIM} strokeWidth="1.6"><circle cx="5" cy="5" r="3.5"/><line x1="8" y1="8" x2="10.5" y2="10.5" strokeLinecap="round"/></svg>
                    {q}
                  </span>
                ))}
              </div>
            </SearchSection>

            <SearchSection label="JUMP TO" style={{ marginTop: 12 }}>
              {[
                { kind: 'COMPANY',   title: 'Services index',           desc: '21 offerings across 8 categories', sel: true },
                { kind: 'COMPANY',   title: 'Industries we serve',      desc: '12 verticals · 5 categories' },
                { kind: 'COMPANY',   title: 'Packaged solutions',       desc: '13 pre-scoped programs' },
                { kind: 'COMPANY',   title: 'The Operations Standard',  desc: 'Methodology · cadence · documentation' },
                { kind: 'COMPANY',   title: 'Book a discovery call',    desc: '30-minute, no commitment' },
              ].map((r, i) => (
                <SearchResult key={i} kind={r.kind} title={r.title} desc={r.desc} selected={r.sel} />
              ))}
            </SearchSection>
          </>
        )}

        {!isEmpty && !isNoResults && (
          <SearchSection label={`9 RESULTS FOR "${query}"`} count="9 / 9">
            {[
              { kind: 'SERVICE',   title: 'Substation & Switchyard Thermal Survey',  desc: 'Radiometric thermal of perimeter, bus-tie, transformer, switchgear · ΔT-tagged · 3 day turn' },
              { kind: 'SERVICE',   title: 'Transmission Line Thermal Patrol',         desc: 'Splice integrity · hardware hot-spots · conductor anomalies · NERC-friendly evidence', sel: true },
              { kind: 'SERVICE',   title: 'Solar Panel Thermal Scanning',             desc: 'Cell-level hot-spots, diode failures, junction-box faults · annual baseline' },
              { kind: 'SERVICE',   title: 'Wind Turbine Blade Thermal Inspection',    desc: 'Sub-laminate defects invisible to visual inspection · per-blade reporting' },
              { kind: 'EQUIPMENT', title: 'LR1 Thermal Pro',                          desc: 'LWIR · 640×512 · NETD < 50mK · co-registered with visible per frame' },
              { kind: 'SOLUTION',  title: 'Substation Thermal Survey Program',         desc: 'Per-substation · annual or semi-annual · audit-grade evidence pack' },
              { kind: 'SOLUTION',  title: 'Solar Farm Annual Thermal Health Assessment', desc: 'Year-over-year baseline · cell-level findings · maintenance work order ready' },
              { kind: 'INDUSTRY',  title: 'Solar Energy',                              desc: 'O&M · IPPs · pre-renewal capture · thermal-heavy engagement profile' },
              { kind: 'INSIGHT',   title: 'Why thermal beats visual on substations',  desc: 'Field report · Mar 2026 · what the IR sees that the line crew can\u2019t' },
            ].map((r, i) => (
              <SearchResult key={i} kind={r.kind} title={r.title} desc={r.desc} match={query} selected={i === selectedIndex} />
            ))}
          </SearchSection>
        )}

        {isNoResults && (
          <div style={{ padding: '48px 32px' }}>
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <div style={{ display: 'inline-block', position: 'relative' }}>
                <svg width="64" height="64" viewBox="0 0 64 64" fill="none" stroke={D_INK_FAINT} strokeWidth="1.5">
                  <circle cx="28" cy="28" r="20"/>
                  <line x1="43" y1="43" x2="56" y2="56" strokeLinecap="round"/>
                  <line x1="20" y1="20" x2="36" y2="36" stroke={D_AMBER} strokeWidth="2"/>
                  <line x1="36" y1="20" x2="20" y2="36" stroke={D_AMBER} strokeWidth="2"/>
                </svg>
              </div>
              <h3 style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 26, letterSpacing: -0.6, lineHeight: 1.1, margin: '14px 0 8px', color: D_INK }}>
                No matches for "{query}".
              </h3>
              <p style={{ fontFamily: dFont.body, fontSize: 15, lineHeight: 1.5, color: D_INK_DIM, margin: 0, maxWidth: 440, marginLeft: 'auto', marginRight: 'auto' }}>
                We couldn't find that. If you'd like a project we don't have a page for, send a brief — we've flown things outside our standard categories.
              </p>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
              <DButton withArrow>Discuss your project</DButton>
              <DButton kind="ghost">Browse all services</DButton>
            </div>
            <div style={{ marginTop: 32, paddingTop: 24, borderTop: `1px dashed ${D_RULE}` }}>
              <div style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 2, color: D_INK_DIM, textAlign: 'center', marginBottom: 14 }}>OR TRY ONE OF THESE</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
                {['Bridge inspection', 'Substation thermal', 'NERC FAC-003', 'LiDAR corridor', 'Stockpile volumetrics'].map((q) => (
                  <span key={q} style={{
                    fontFamily: dFont.sans, fontSize: 13, padding: '7px 12px',
                    background: '#fff', border: `1px solid ${D_RULE}`, color: D_INK, cursor: 'pointer',
                  }}>{q}</span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* FOOTER — keyboard hints */}
      <div style={{
        borderTop: `1px solid ${D_INK}`, background: D_PAPER_DEEP, padding: '12px 18px',
        display: 'flex', alignItems: 'center', gap: 20,
      }}>
        <KeyHintGroup keys={['↑', '↓']} label="Navigate" />
        <KeyHintGroup keys={['↵']} label="Select" />
        <KeyHintGroup keys={['esc']} label="Close" />
        <span style={{ flex: 1 }} />
        <span style={{ fontFamily: dFont.mono, fontSize: 10, letterSpacing: 1.4, color: D_INK_DIM }}>
          SEARCH POWERED BY SIGHTLINE
        </span>
      </div>
    </div>
  );
}

// Full-screen page with the navbar + dimmed backdrop + modal centered
function SearchScreen({ state, label }) {
  return (
    <DPage>
      <DNavbar />
      {/* Below navbar: dimmed page content with modal on top */}
      <div style={{ position: 'relative', height: 1100, background: D_PAPER, overflow: 'hidden' }}>
        {/* faint hint of page content (ghosted) */}
        <div style={{
          position: 'absolute', inset: 0, padding: '64px 56px', opacity: 0.18, pointerEvents: 'none',
        }}>
          <div style={{ fontFamily: dFont.mono, fontSize: 11, letterSpacing: 2.5, color: D_INK_DIM, marginBottom: 28 }}>01 · THE PRACTICE</div>
          <div style={{ fontFamily: dFont.display, fontWeight: 700, fontSize: 96, letterSpacing: -3.4, lineHeight: 0.88, color: D_INK, marginBottom: 28 }}>
            The flight<br/>is the means.<br/><span style={{ color: D_AMBER }}>The deliverable</span><br/>is the product.
          </div>
        </div>

        {/* navy dim overlay */}
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(27,42,74,0.72)', backdropFilter: 'blur(6px)' }} />

        {/* modal centered horizontally, anchored ~80px from top */}
        <div style={{ position: 'absolute', top: 64, left: '50%', transform: 'translateX(-50%)' }}>
          <SearchModal state={state} />
        </div>

        {/* state label (for canvas legibility, not part of real UI) */}
        <div style={{
          position: 'absolute', top: 16, right: 56,
          fontFamily: dFont.mono, fontSize: 11, letterSpacing: 2.5, color: D_SIGNAL, fontWeight: 600,
          background: 'rgba(8,15,25,0.7)', padding: '6px 12px', borderRadius: 0,
          border: `1px solid ${D_SIGNAL}`,
        }}>
          STATE · {label}
        </div>
      </div>
    </DPage>
  );
}

function SearchEmptyPage()    { return <SearchScreen state="empty"        label="EMPTY · INITIAL OPEN" />; }
function SearchResultsPage()  { return <SearchScreen state="results"      label="QUERY · TYPING \u201CTHERMAL\u201D" />; }
function SearchNoResultsPage(){ return <SearchScreen state="no-results"   label="NO RESULTS · DEAD-END" />; }

Object.assign(window, { SearchModal, SearchScreen, SearchEmptyPage, SearchResultsPage, SearchNoResultsPage });


// ━━━━ canvas.jsx ━━━━

// ─────────────────────────────────────────────────────────────────────────
// canvas.jsx — Sightline Geospatial / Direction D pages laid out.
// Every artboard is a full page composed from the brand-d atoms.
// ─────────────────────────────────────────────────────────────────────────

const ROOT = ReactDOM.createRoot(document.getElementById('root'));

// Page heights — pages are 1440 wide. Heights are tall enough to fit content
// without scroll-clipping in the artboard frame.
const H = {
  home:        4400,
  servicesIdx: 3120,
  serviceDet:  3160,
  industriesIdx: 2820,
  industryDet:   3200,
  solutionsIdx:  2680,
  solutionDet:   2540,
  equipment:     2980,
  about:         2980,
  standards:     2280,
  contact:       1720,
  bookCall:      1740,
  login:         1420,
  brandPalette:  1140,
  brandLogo:     1060,
  logoKit:       3200,
  print:         11400,
  search:        1230,
  printExport:   {bc: 720, nc: 992},
};

function App() {
  return (
    <DesignCanvas minScale={0.04} maxScale={2}>

      <DCSection
        id="home"
        title="Home"
        subtitle="The locked Direction D system applied across every page of the site. Click ⤢ on any page to view it full-screen, or pinch-zoom in to inspect at native scale."
      >
        <DCArtboard id="home-page" label="Home · sightlinegeospatial.com" width={1440} height={H.home}>
          <HomePage />
        </DCArtboard>
      </DCSection>

      <DCSection
        id="services"
        title="Services"
        subtitle="The full service taxonomy (21 offerings, 8 categories) and a representative detail page — Substation & Switchyard Thermal Survey."
      >
        <DCArtboard id="services-index" label="Services · index" width={1440} height={H.servicesIdx}>
          <ServicesIndexPage />
        </DCArtboard>
        <DCArtboard id="service-detail" label="Service · Substation Thermal Survey" width={1440} height={H.serviceDet}>
          <ServiceDetailPage />
        </DCArtboard>
      </DCSection>

      <DCSection
        id="industries"
        title="Industries"
        subtitle="All 12 verticals across 5 categories, plus a representative detail page — Electric Transmission."
      >
        <DCArtboard id="industries-index" label="Industries · index" width={1440} height={H.industriesIdx}>
          <IndustriesIndexPage />
        </DCArtboard>
        <DCArtboard id="industry-detail" label="Industry · Electric Transmission" width={1440} height={H.industryDet}>
          <IndustryDetailPage />
        </DCArtboard>
      </DCSection>

      <DCSection
        id="solutions"
        title="Solutions"
        subtitle="13 packaged programs, plus a representative detail page — the NERC FAC-003 Vegetation Documentation Package."
      >
        <DCArtboard id="solutions-index" label="Solutions · index" width={1440} height={H.solutionsIdx}>
          <SolutionsIndexPage />
        </DCArtboard>
        <DCArtboard id="solution-detail" label="Solution · NERC FAC-003 Package" width={1440} height={H.solutionDet}>
          <SolutionDetailPage />
        </DCArtboard>
      </DCSection>

      <DCSection
        id="equipment"
        title="Equipment"
        subtitle="Primary aircraft platform — Freefly Astro Max — with sensor stack, full spec, and equipment lineup."
      >
        <DCArtboard id="astro-max" label="Equipment · Freefly Astro Max" width={1440} height={H.equipment}>
          <EquipmentAstroPage />
        </DCArtboard>
      </DCSection>

      <DCSection
        id="company"
        title="Company"
        subtitle="The founder narrative, service area map, and the Operations Standard methodology — your 5-step cadence rendered as a real flight log."
      >
        <DCArtboard id="about" label="Company · Our Story" width={1440} height={H.about}>
          <CompanyAboutPage />
        </DCArtboard>
        <DCArtboard id="standards" label="Company · Standards & Methodology" width={1440} height={H.standards}>
          <StandardsPage />
        </DCArtboard>
      </DCSection>

      <DCSection
        id="convert"
        title="Conversion"
        subtitle="The pages where prospects become clients — long-form contact, 30-min discovery call booking, and the client portal sign-in."
      >
        <DCArtboard id="contact" label="Contact · Discuss your project" width={1440} height={H.contact}>
          <ContactPage />
        </DCArtboard>
        <DCArtboard id="book-call" label="Book a Call" width={1440} height={H.bookCall}>
          <BookCallPage />
        </DCArtboard>
        <DCArtboard id="client-login" label="Client Portal · Sign in" width={1440} height={H.login}>
          <ClientLoginPage />
        </DCArtboard>
      </DCSection>

      <DCSection
        id="search"
        title="Search overlay — when you click the magnifying glass"
        subtitle="Three states for the navbar search: empty (popular searches + jump-to nav), query results (typing 'thermal'), and no-results (dead-end with fallback). Each is a centered 720px modal with a navy backdrop dimming the page beneath."
      >
        <DCArtboard id="search-empty" label="Search · empty state · initial open" width={1440} height={H.search}>
          <SearchEmptyPage />
        </DCArtboard>
        <DCArtboard id="search-results" label="Search · query results · 'thermal'" width={1440} height={H.search}>
          <SearchResultsPage />
        </DCArtboard>
        <DCArtboard id="search-no-results" label="Search · no results · dead-end" width={1440} height={H.search}>
          <SearchNoResultsPage />
        </DCArtboard>
      </DCSection>

      <DCSection
        id="sticker"
        title="Hard hat sticker — Studson + Printastic"
        subtitle="3″ × 2″ laminated sticker for the front of the Studson hard hat. Four options previewed on the actual helmet photo; print-ready exports at 300 DPI with 0.125″ bleed."
      >
        <DCArtboard id="sticker-catalog" label="Sticker · catalog with all 4 options + spec" width={1440} height={2400}>
          <StickerPage />
        </DCArtboard>
        <DCArtboard id="sticker-a" label="A · White · stacked full-color · 3.25×2.25 bleed" width={975} height={675}>
          <Sticker_A />
        </DCArtboard>
        <DCArtboard id="sticker-b" label="B · White · horizontal full-color · RECOMMENDED" width={975} height={675}>
          <Sticker_B />
        </DCArtboard>
        <DCArtboard id="sticker-c" label="C · Die-cut · stacked white logo on transparent" width={975} height={675}>
          <Sticker_C />
        </DCArtboard>
        <DCArtboard id="sticker-d" label="D · Navy · stacked white logo" width={975} height={675}>
          <Sticker_D />
        </DCArtboard>
      </DCSection>

      <DCSection
        id="vest"
        title="Hi-Viz vest — back panel logo"
        subtitle="Full-color logo placement on the Kishigo VS5002 Premium Black Series Surveyors Vest. Logo sits inside the print area on the lime mesh, between the two reflective stripes. Three options — see the catalog page for recommendation + spec."
      >
        <DCArtboard id="vest-catalog" label="Vest · catalog with all 3 options + spec" width={1440} height={2280}>
          <VestPage />
        </DCArtboard>
        <DCArtboard id="vest-a" label="Option A · horizontal · RECOMMENDED" width={735} height={1050}>
          <VestMockup_A_Full />
        </DCArtboard>
        <DCArtboard id="vest-b" label="Option B · stacked" width={735} height={1050}>
          <VestMockup_B_Full />
        </DCArtboard>
        <DCArtboard id="vest-c" label="Option C · hero mark + side wordmark" width={735} height={1050}>
          <VestMockup_C_Full />
        </DCArtboard>
      </DCSection>

      <DCSection
        id="envelope"
        title="A6 Envelope — back flap return address"
        subtitle="Designed for Paper Mill Store A6 envelopes (4¾″ × 6½″, Superfine Ultrawhite 80lb). Pure white background — the envelope's natural paper shows through. Two layout variations; both render at 6.5″ × 2.5″ which crops cleanly to any A6 flap shape."
      >
        <DCArtboard id="env-back-centered" label="Envelope · centered lockup + address" width={1950} height={750}>
          <EnvelopeBackFlap />
        </DCArtboard>
        <DCArtboard id="env-back-rule" label="Envelope · with hairline rule · transparent bg" width={1950} height={750}>
          <EnvelopeBackFlapAlt />
        </DCArtboard>
      </DCSection>

      <DCSection
        id="print"
        title="Print collateral — Moo Luxe"
        subtitle="Three business-card variations + two note-card variations, designed for Moo's Luxe line (32pt, 4-layer stock with a navy seam). Use the per-artboard 'Download PNG' menu (⋯ on each export card) to grab Moo-ready files at ~960 DPI."
      >
        <DCArtboard id="print-page" label="Print collateral · catalog page" width={1440} height={H.print}>
          <PrintPage />
        </DCArtboard>
      </DCSection>

      <DCSection
        id="print-export"
        title="Print-ready exports (Moo upload)"
        subtitle="Each card face as a standalone artboard at full bleed. Click the ⋯ menu on any artboard → Download PNG. The exported PNG is ~3× the artboard width (≈960 DPI for these card sizes), well over Moo's 300 DPI minimum."
      >
        <DCArtboard id="bc-v1-front" label="BC V1 · Front · paper · 3.66×2.16” bleed" width={1098} height={648}>
          <BC_V1_Front />
        </DCArtboard>
        <DCArtboard id="bc-v1-back" label="BC V1 · Back · navy · 3.66×2.16” bleed" width={1098} height={648}>
          <BC_V1_Back />
        </DCArtboard>
        <DCArtboard id="bc-v2-front" label="BC V2 · Front · principle" width={1098} height={648}>
          <BC_V2_Front />
        </DCArtboard>
        <DCArtboard id="bc-v2-back" label="BC V2 · Back · letterhead + name + contact" width={1098} height={648}>
          <BC_V2_Back />
        </DCArtboard>
        <DCArtboard id="bc-v3-front" label="BC V3 · Front · big mark" width={1098} height={648}>
          <BC_V3_Front />
        </DCArtboard>
        <DCArtboard id="bc-v3-back" label="BC V3 · Back · name+contact" width={1098} height={648}>
          <BC_V3_Back />
        </DCArtboard>
        <DCArtboard id="nc-v1-front" label="Note Card V1 · Front · 6.16×4.16” bleed" width={1848} height={1248}>
          <NC_V1_Front />
        </DCArtboard>
        <DCArtboard id="nc-v1b-front" label="Note Card V1B · Logo + name only · no contact" width={1848} height={1248}>
          <NC_V1B_Front />
        </DCArtboard>
        <DCArtboard id="nc-v2-front" label="Note Card V2 · Front · editorial · 6.16×4.16” bleed" width={1848} height={1248}>
          <NC_V2_Front />
        </DCArtboard>
        <DCArtboard id="nc-back" label="Note Card · Back · blank · 6.16×4.16” bleed" width={1848} height={1248}>
          <NC_Back />
        </DCArtboard>
      </DCSection>

      <DCSection
        id="brand-system"
        title="Brand system (locked)"
        subtitle="Documentation of the locked palette, logo, and full asset kit. The logo asset kit shows every variant available in /brand-assets/ on disk."
      >
        <DCArtboard id="logo-kit" label="Logo Asset Kit · every variant + usage rules" width={1440} height={H.logoKit}>
          <LogoKitPage />
        </DCArtboard>
        <DCArtboard id="brand-palette" label="Palette · D · all-blue" width={1440} height={H.brandPalette}>
          <PaletteStudy />
        </DCArtboard>
        <DCArtboard id="brand-logo" label="Logo · L2 (bolder weight) — locked" width={1440} height={H.brandLogo}>
          <LogoBoardV2 />
        </DCArtboard>
      </DCSection>

    </DesignCanvas>
  );
}

ROOT.render(<App />);
