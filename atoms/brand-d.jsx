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
