import { useState, useMemo } from 'react'
import matchesData from './matches.json'
import './App.css'

const TODAY = new Date().toISOString().split('T')[0]

const PHASE_ORDER = [
  'Fase de grupos',
  '16avos de final',
  'Octavos de final',
  'Cuartos de final',
  'Semifinal',
  'Tercer puesto',
  'Final',
]

const PHASE_META = {
  'Fase de grupos':   { label: 'Fase de Grupos',   short: 'Grupos',     cls: 'pc-grupos'  },
  '16avos de final':  { label: '16avos de Final',  short: '16avos',     cls: 'pc-16avos'  },
  'Octavos de final': { label: 'Octavos de Final', short: 'Octavos',    cls: 'pc-octavos' },
  'Cuartos de final': { label: 'Cuartos de Final', short: 'Cuartos',    cls: 'pc-cuartos' },
  'Semifinal':        { label: 'Semifinal',        short: 'Semifinal',  cls: 'pc-semi'    },
  'Tercer puesto':    { label: 'Tercer Puesto',    short: '3er Puesto', cls: 'pc-tercero' },
  'Final':            { label: 'Final',            short: 'Final',      cls: 'pc-final'   },
}

const KNOCKOUT_PHASES = ['16avos de final', 'Octavos de final', 'Cuartos de final', 'Semifinal', 'Final']

const COUNTRY_FLAGS = {
  'México': '🇲🇽', 'Sudáfrica': '🇿🇦', 'Corea del Sur': '🇰🇷', 'República Checa': '🇨🇿',
  'Canadá': '🇨🇦', 'Bosnia y Herzegovina': '🇧🇦', 'Estados Unidos': '🇺🇸', 'Paraguay': '🇵🇾',
  'Brasil': '🇧🇷', 'Egipto': '🇪🇬', 'Argentina': '🇦🇷', 'Ghana': '🇬🇭',
  'Alemania': '🇩🇪', 'Arabia Saudita': '🇸🇦', 'Bélgica': '🇧🇪', 'Venezuela': '🇻🇪',
  'España': '🇪🇸', 'Camerún': '🇨🇲', 'Francia': '🇫🇷', 'Nigeria': '🇳🇬',
  'Portugal': '🇵🇹', 'Rumania': '🇷🇴', 'Uruguay': '🇺🇾', 'Ecuador': '🇪🇨',
  'Marruecos': '🇲🇦', 'Senegal': '🇸🇳', 'Países Bajos': '🇳🇱', 'Hungría': '🇭🇺',
  'Inglaterra': '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'Perú': '🇵🇪', 'Italia': '🇮🇹', 'Serbia': '🇷🇸',
  'Croacia': '🇭🇷', 'Colombia': '🇨🇴', 'Japón': '🇯🇵', 'Australia': '🇦🇺',
  'Turquía': '🇹🇷', 'Ucrania': '🇺🇦', 'Suiza': '🇨🇭', 'Escocia': '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
  'Irán': '🇮🇷', 'Congo': '🇨🇩', 'Austria': '🇦🇹', 'Grecia': '🇬🇷',
  'Polonia': '🇵🇱', 'Argelia': '🇩🇿', 'Dinamarca': '🇩🇰', 'Costa Rica': '🇨🇷',
  'Suecia': '🇸🇪', 'Kenia': '🇰🇪', 'Qatar': '🇶🇦', 'Costa de Marfil': '🇨🇮',
  'Nueva Zelanda': '🇳🇿', 'Tanzania': '🇹🇿', 'Eslovenia': '🇸🇮', 'Cuba': '🇨🇺',
  'Chile': '🇨🇱', 'Uzbekistán': '🇺🇿', 'Albania': '🇦🇱',
}

function getFlag(name) {
  if (!name) return '🏳️'
  if (COUNTRY_FLAGS[name]) return COUNTRY_FLAGS[name]
  if (name.startsWith('Ganador') || name.startsWith('Perdedor')) return '🔮'
  return '🏳️'
}

function isPlaceholder(name) {
  return !name || name.startsWith('Ganador') || name.startsWith('Perdedor')
}

function shortDate(fecha) {
  return new Date(fecha + 'T12:00:00').toLocaleDateString('es-AR', {
    weekday: 'short', day: 'numeric', month: 'short',
  })
}

function longDate(fecha) {
  return new Date(fecha + 'T12:00:00').toLocaleDateString('es-AR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })
}

/* ─── Inline SVG line icons (las banderas siguen siendo emoji) ─── */
function Icon({ path, size = 13 }) {
  return (
    <svg
      viewBox="0 0 24 24" width={size} height={size}
      fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
    >
      {path}
    </svg>
  )
}

const ICONS = {
  calendar: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M16 2v4M8 2v4M3 9h18" /></>,
  stadium:  <><path d="M3 21h18" /><path d="M6 21v-8M10 21v-8M14 21v-8M18 21v-8" /><path d="m12 3 8.5 6h-17L12 3Z" /></>,
  pin:      <><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>,
  trophy:   <><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" /><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" /><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" /><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" /><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" /></>,
  bracket:  <><path d="M4 4h5v5H4zM4 15h5v5H4z" /><path d="M9 6.5h4v11H9" /><path d="M13 12h3" /><path d="M16 9.5h4v5h-4z" /></>,
}

/* SVG concentric oval rings — the brand motif (subtle background) */
function HeroRings() {
  const rings = [
    { rx: 520, ry: 240, color: '#B06BFF' },
    { rx: 460, ry: 210, color: '#4D9FFF' },
    { rx: 400, ry: 182, color: '#2BD9EA' },
    { rx: 340, ry: 154, color: '#3DDC68' },
    { rx: 280, ry: 126, color: '#FFD400' },
    { rx: 220, ry: 98,  color: '#FF8A4C' },
    { rx: 160, ry: 70,  color: '#FF4D63' },
  ]
  return (
    <div className="hero-rings" aria-hidden="true">
      <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
        {rings.map((r, i) => (
          <ellipse
            key={i}
            cx="600" cy="210"
            rx={r.rx} ry={r.ry}
            fill="none"
            stroke={r.color}
            strokeWidth="10"
          />
        ))}
      </svg>
    </div>
  )
}

function MatchCard({ match, phaseClass, isToday = false }) {
  const isGroup = match.fase === 'Fase de grupos'
  const badge = isGroup ? `Grupo ${match.grupo}` : (PHASE_META[match.fase]?.label ?? match.fase)
  const cls = phaseClass ?? PHASE_META[match.fase]?.cls ?? 'pc-octavos'

  return (
    <article className={`match-card ${cls}${isToday ? ' today-card' : ''}`}>
      <div className="mc-top">
        <span className="mc-badge">{badge}</span>
        {isToday && <span className="mc-hoy">Hoy</span>}
        <span className="mc-num">#{String(match.n).padStart(2, '0')}</span>
      </div>

      <div className="mc-main">
        <div className="mc-team home">
          <span className="mc-flag">{getFlag(match.sel1)}</span>
          <span className={`mc-name${isPlaceholder(match.sel1) ? ' placeholder' : ''}`}>
            {match.sel1}
          </span>
        </div>

        <div className="mc-center">
          <span className="mc-time">{match.horario}</span>
          <span className="mc-time-unit">hs</span>
        </div>

        <div className="mc-team away">
          <span className={`mc-name${isPlaceholder(match.sel2) ? ' placeholder' : ''}`}>
            {match.sel2}
          </span>
          <span className="mc-flag">{getFlag(match.sel2)}</span>
        </div>
      </div>

      <div className="mc-meta">
        <span className="mc-meta-item">
          <Icon path={ICONS.calendar} />
          {shortDate(match.fecha)}
        </span>
        <span className="mc-meta-item">
          <Icon path={ICONS.stadium} />
          {match.estadio}
        </span>
        <span className="mc-meta-item">
          <Icon path={ICONS.pin} />
          {match.ciudad}
        </span>
      </div>
    </article>
  )
}

function SectionHeader({ icon, tone, title, subtitle }) {
  return (
    <div className="section-header">
      <div className={`section-icon ${tone}`}>
        <Icon path={icon} size={20} />
      </div>
      <div className="section-title-block">
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
    </div>
  )
}

function TodaySection() {
  const todayMatches = useMemo(() => matchesData.filter(m => m.fecha === TODAY), [])

  const nextDate = useMemo(() => {
    if (todayMatches.length) return null
    const future = matchesData.filter(m => m.fecha > TODAY).map(m => m.fecha).sort()
    return future[0] ?? null
  }, [todayMatches])

  const nextMatches = useMemo(
    () => (nextDate ? matchesData.filter(m => m.fecha === nextDate) : []),
    [nextDate]
  )

  const formattedDate = longDate(TODAY)

  return (
    <section className="today-section">
      <SectionHeader
        icon={ICONS.calendar}
        tone="today"
        title="Partidos de Hoy"
        subtitle={formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1)}
      />

      {todayMatches.length === 0 ? (
        <>
          <div className="no-matches-today">
            <h3>Sin Partidos Hoy</h3>
            <p>No hay partidos programados para el día de hoy.</p>
          </div>

          {nextDate && (
            <div className="upcoming-block">
              <div className="upcoming-header">
                <span className="upcoming-label">Próxima fecha</span>
                <span className="upcoming-date">{longDate(nextDate)}</span>
              </div>
              <div className="today-grid">
                {nextMatches.map(m => (
                  <MatchCard key={m.n} match={m} />
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="today-grid">
          {todayMatches.map(m => (
            <MatchCard key={m.n} match={m} isToday />
          ))}
        </div>
      )}
    </section>
  )
}

function PhaseSection({ phase, matches }) {
  const { label, cls } = PHASE_META[phase] ?? { label: phase, cls: 'pc-octavos' }
  const isGroup = phase === 'Fase de grupos'

  const byGroup = useMemo(() => {
    if (!isGroup) return null
    return matches.reduce((acc, m) => {
      const g = m.grupo ?? '-'
      if (!acc[g]) acc[g] = []
      acc[g].push(m)
      return acc
    }, {})
  }, [matches, isGroup])

  const groups = byGroup ? Object.keys(byGroup).sort() : null

  return (
    <div className={`phase-section ${cls}`}>
      <div className="phase-header">
        <span className="phase-marker" />
        <h3 className="phase-title">{label}</h3>
        <span className="phase-count">{matches.length} partidos</span>
      </div>

      {isGroup && byGroup ? (
        groups.map(g => (
          <div key={g} className="group-section">
            <div className="group-label">Grupo {g}</div>
            <div className="matches-grid">
              {byGroup[g].map(m => (
                <MatchCard key={m.n} match={m} phaseClass={cls} />
              ))}
            </div>
          </div>
        ))
      ) : (
        <div className="matches-grid">
          {matches.map(m => (
            <MatchCard key={m.n} match={m} phaseClass={cls} />
          ))}
        </div>
      )}
    </div>
  )
}

function DateSortedView({ activePhase }) {
  const filtered = useMemo(() => {
    const base = activePhase === 'all'
      ? matchesData
      : matchesData.filter(m => m.fase === activePhase)
    return [...base].sort((a, b) => {
      if (a.fecha !== b.fecha) return a.fecha.localeCompare(b.fecha)
      return a.n - b.n
    })
  }, [activePhase])

  const byDate = useMemo(() => {
    return filtered.reduce((acc, m) => {
      if (!acc[m.fecha]) acc[m.fecha] = []
      acc[m.fecha].push(m)
      return acc
    }, {})
  }, [filtered])

  const dates = Object.keys(byDate)

  if (dates.length === 0) {
    return (
      <div className="no-matches-today">
        <h3>Sin Partidos</h3>
        <p>No hay partidos para la fase seleccionada.</p>
      </div>
    )
  }

  return (
    <div className="date-sorted-view">
      {dates.map(date => {
        const matches = byDate[date]
        const d = new Date(date + 'T12:00:00')
        return (
          <div key={date} className="date-group">
            <div className="date-group-header">
              <div className="date-group-pill">
                <span className="date-group-day">{matches[0].dia}</span>
                <span className="date-group-full">
                  {d.toLocaleDateString('es-AR', { day: 'numeric', month: 'long' })} · {d.getFullYear()}
                </span>
              </div>
              <span className="date-group-count">
                {matches.length} {matches.length === 1 ? 'partido' : 'partidos'}
              </span>
            </div>
            <div className="matches-grid">
              {matches.map(m => (
                <MatchCard key={m.n} match={m} />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function AllMatchesSection() {
  const [activePhase, setActivePhase] = useState('all')
  const [sortByDate, setSortByDate] = useState(false)

  const phases = useMemo(() => {
    const present = new Set(matchesData.map(m => m.fase))
    return PHASE_ORDER.filter(p => present.has(p))
  }, [])

  const byPhase = useMemo(() => {
    if (sortByDate) return {}
    return phases.reduce((acc, phase) => {
      const phaseMatches =
        activePhase === 'all' || activePhase === phase
          ? matchesData.filter(m => m.fase === phase)
          : []
      if (phaseMatches.length) acc[phase] = phaseMatches
      return acc
    }, {})
  }, [activePhase, phases, sortByDate])

  return (
    <section>
      <SectionHeader
        icon={ICONS.trophy}
        tone="all"
        title="Todos los Partidos"
        subtitle={`${matchesData.length} partidos · 7 instancias · 16 grupos`}
      />

      <div className="filters-bar">
        <span className="filter-label">Fase:</span>
        <button
          className={`filter-btn${activePhase === 'all' ? ' active' : ''}`}
          onClick={() => setActivePhase('all')}
        >
          Todas
        </button>
        {phases.map(phase => (
          <button
            key={phase}
            className={`filter-btn${activePhase === phase ? ' active' : ''}`}
            onClick={() => setActivePhase(phase)}
          >
            {PHASE_META[phase]?.label ?? phase}
          </button>
        ))}

        <div className="filters-separator" />

        <button
          className={`sort-btn${sortByDate ? ' sort-btn--active' : ''}`}
          onClick={() => setSortByDate(v => !v)}
          title={sortByDate ? 'Ver por fase' : 'Ordenar por fecha'}
        >
          <span className="sort-btn-arrows">
            <svg width="11" height="16" viewBox="0 0 11 16" fill="none" aria-hidden="true">
              <path d="M5.5 1L1 6h9L5.5 1Z" fill="currentColor" opacity={sortByDate ? '1' : '0.4'} />
              <path d="M5.5 15L10 10H1l4.5 5Z" fill="currentColor" opacity={sortByDate ? '0.4' : '1'} />
            </svg>
          </span>
          <span>{sortByDate ? 'Por Fecha' : 'Por Fase'}</span>
        </button>
      </div>

      {sortByDate
        ? <DateSortedView activePhase={activePhase} />
        : Object.entries(byPhase).map(([phase, matches]) => (
            <PhaseSection key={phase} phase={phase} matches={matches} />
          ))
      }
    </section>
  )
}

/* ─── Bracket (Llaves) ─── */
function BracketCard({ match }) {
  const cls = PHASE_META[match.fase]?.cls ?? 'pc-octavos'
  return (
    <div className={`bk-card ${cls}`}>
      {[match.sel1, match.sel2].map((t, i) => (
        <div key={i} className="bk-row">
          <span className="bk-flag">{getFlag(t)}</span>
          <span className={`bk-name${isPlaceholder(t) ? ' placeholder' : ''}`}>{t}</span>
        </div>
      ))}
      <div className="bk-foot">
        <span>#{match.n}</span>
        <span>{shortDate(match.fecha)}</span>
        <span>{match.horario} hs</span>
      </div>
    </div>
  )
}

function BracketSection() {
  const rounds = useMemo(
    () =>
      KNOCKOUT_PHASES
        .map(phase => ({
          phase,
          matches: matchesData
            .filter(m => m.fase === phase)
            .sort((a, b) => a.n - b.n),
        }))
        .filter(r => r.matches.length),
    []
  )

  const thirdPlace = useMemo(
    () => matchesData.filter(m => m.fase === 'Tercer puesto'),
    []
  )

  return (
    <section>
      <SectionHeader
        icon={ICONS.bracket}
        tone="bracket"
        title="Cuadro de Eliminatorias"
        subtitle="De 16avos de final a la Final · Camino al título"
      />

      <div className="bracket-scroll">
        <div className="bracket">
          {rounds.map(({ phase, matches }) => (
            <div key={phase} className={`bracket-round ${PHASE_META[phase].cls}`}>
              <div className="bracket-round-title">
                {PHASE_META[phase].short}
                <span>{matches.length}</span>
              </div>
              <div className="bracket-round-list">
                {matches.map(m => (
                  <BracketCard key={m.n} match={m} />
                ))}

                {phase === 'Final' && thirdPlace.length > 0 && (
                  <div className="bracket-third">
                    <div className="bracket-round-title pc-tercero">3er Puesto</div>
                    {thirdPlace.map(m => (
                      <BracketCard key={m.n} match={m} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const [view, setView] = useState('today')

  const totalGroups = useMemo(() => {
    const groups = new Set(
      matchesData.filter(m => m.fase === 'Fase de grupos').map(m => m.grupo)
    )
    return groups.size
  }, [])

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="rainbow-stripe" />
        <div className="header-inner">
          <div className="header-brand">
            <div className="header-emblem">🏆</div>
            <div className="header-title">
              <span className="main">World Cup</span>
              <span className="sub">USA · Canada · Mexico 2026</span>
            </div>
          </div>
          <nav className="header-nav">
            <button
              className={`nav-btn${view === 'today' ? ' active' : ''}`}
              onClick={() => setView('today')}
            >
              Hoy
            </button>
            <button
              className={`nav-btn${view === 'all' ? ' active' : ''}`}
              onClick={() => setView('all')}
            >
              Fixture
            </button>
            <button
              className={`nav-btn${view === 'bracket' ? ' active' : ''}`}
              onClick={() => setView('bracket')}
            >
              Llaves
            </button>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <div className="hero">
        <HeroRings />
        <div className="hero-content">
          <div className="hero-badge">
            <span>🌎</span>
            <span>11 Jun – 19 Jul 2026</span>
          </div>
          <div className="hero-title">
            <span className="line1">Copa del Mundo</span>
            <span className="line2">2026</span>
            <span className="line3">Fixture Completo</span>
          </div>
          <p className="hero-desc">
            Estados Unidos, Canadá y México reciben al mundo. Seguí todos
            los partidos, fechas y estadios en un solo lugar.
          </p>
          <div className="hero-stats">
            <div className="stat-pill">
              <span className="stat-num" style={{ color: 'var(--wc-red)' }}>{matchesData.length}</span>
              <span className="stat-label">Partidos</span>
            </div>
            <div className="stat-pill">
              <span className="stat-num" style={{ color: 'var(--wc-yellow)' }}>48</span>
              <span className="stat-label">Selecciones</span>
            </div>
            <div className="stat-pill">
              <span className="stat-num" style={{ color: 'var(--wc-green)' }}>{totalGroups}</span>
              <span className="stat-label">Grupos</span>
            </div>
            <div className="stat-pill">
              <span className="stat-num" style={{ color: 'var(--wc-teal)' }}>16</span>
              <span className="stat-label">Estadios</span>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="main-content">
        {view === 'today' && <TodaySection />}
        {view === 'all' && <AllMatchesSection />}
        {view === 'bracket' && <BracketSection />}
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="rainbow-stripe footer-rainbow" />
        <div className="footer-inner">
          <p>
            Fixture <span>World Cup 2026</span> · USA · Canada · Mexico ·
            Horarios en <span>hora Argentina (UTC-3)</span>
          </p>
        </div>
      </footer>
    </div>
  )
}
