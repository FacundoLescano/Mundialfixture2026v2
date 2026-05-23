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
  'Fase de grupos':    { icon: '⚽', label: 'Fase de Grupos',  cls: 'pc-grupos'  },
  '16avos de final':  { icon: '🎯', label: '16avos de Final', cls: 'pc-16avos'  },
  'Octavos de final': { icon: '🔷', label: 'Octavos de Final',cls: 'pc-octavos' },
  'Cuartos de final': { icon: '💎', label: 'Cuartos de Final', cls: 'pc-cuartos' },
  'Semifinal':        { icon: '🔥', label: 'Semifinal',        cls: 'pc-semi'    },
  'Tercer puesto':    { icon: '🥉', label: 'Tercer Puesto',    cls: 'pc-tercero' },
  'Final':            { icon: '🏆', label: 'Final',            cls: 'pc-final'   },
}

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

/* SVG concentric oval rings — the brand motif */
function HeroRings() {
  const rings = [
    { rx: 520, ry: 240, color: '#7B2FBE' },
    { rx: 460, ry: 210, color: '#0052B4' },
    { rx: 400, ry: 182, color: '#00B8CC' },
    { rx: 340, ry: 154, color: '#2DC84D' },
    { rx: 280, ry: 126, color: '#FFD400' },
    { rx: 220, ry: 98,  color: '#FF5F15' },
    { rx: 160, ry: 70,  color: '#E8001E' },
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
            strokeWidth="28"
          />
        ))}
        <ellipse cx="600" cy="210" rx="100" ry="42" fill="rgba(255,255,255,0.04)" />
      </svg>
    </div>
  )
}

function MatchCard({ match, phaseClass, isToday = false }) {
  const isGroup = match.fase === 'Fase de grupos'
  const badge = isGroup ? match.grupo : (PHASE_META[match.fase]?.label ?? match.fase)
  const cls = phaseClass ?? PHASE_META[match.fase]?.cls ?? 'pc-octavos'

  return (
    <div className={`match-card ${cls}${isToday ? ' today-card' : ''}`}>
      <div className="card-accent" />
      <div className="card-body">
        <div className="match-card-top">
          <span className="match-num">Partido #{match.n}</span>
          <span className="match-group-badge">
            {isGroup ? `Grupo ${badge}` : badge}
          </span>
        </div>

        <div className="match-teams">
          <div className="team">
            <span className="team-flag">{getFlag(match.sel1)}</span>
            <span className={`team-name${isPlaceholder(match.sel1) ? ' placeholder' : ''}`}>
              {match.sel1}
            </span>
          </div>

          <div className="vs-separator">
            <span className="vs-text">VS</span>
            <span className="match-time-badge">{match.horario}</span>
          </div>

          <div className="team">
            <span className="team-flag">{getFlag(match.sel2)}</span>
            <span className={`team-name${isPlaceholder(match.sel2) ? ' placeholder' : ''}`}>
              {match.sel2}
            </span>
          </div>
        </div>

        <div className="match-card-footer">
          <div className="match-info-row">
            <span className="info-icon">📅</span>
            <span>
              {match.dia},{' '}
              {new Date(match.fecha + 'T12:00:00').toLocaleDateString('es-AR', {
                day: 'numeric', month: 'long', year: 'numeric',
              })}
            </span>
          </div>
          <div className="match-info-row">
            <span className="info-icon">🏟️</span>
            <span>{match.estadio}</span>
          </div>
          <div className="match-info-row">
            <span className="info-icon">📍</span>
            <span>{match.ciudad}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function TodaySection() {
  const todayMatches = useMemo(() => matchesData.filter(m => m.fecha === TODAY), [])

  const formattedDate = new Date(TODAY + 'T12:00:00').toLocaleDateString('es-AR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  })

  return (
    <section className="today-section">
      <div className="section-header">
        <div className="section-icon today">📅</div>
        <div className="section-title-block">
          <h2>Partidos de Hoy</h2>
          <p>{formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1)}</p>
        </div>
      </div>

      {todayMatches.length === 0 ? (
        <div className="no-matches-today">
          <div className="emoji">🗓️</div>
          <h3>Sin Partidos Hoy</h3>
          <p>No hay partidos programados para el día de hoy. ¡Volvé pronto!</p>
        </div>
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
  const { icon, label, cls } = PHASE_META[phase] ?? { icon: '⚽', label: phase, cls: 'pc-octavos' }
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
        <span className="phase-icon">{icon}</span>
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
        <div className="emoji">🔍</div>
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
        const dayLabel = d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })
        const yearLabel = d.getFullYear()
        return (
          <div key={date} className="date-group">
            <div className="date-group-header">
              <div className="date-group-pill">
                <span className="date-group-day">{matches[0].dia}</span>
                <span className="date-group-full">
                  {d.toLocaleDateString('es-AR', { day: 'numeric', month: 'long' })} · {yearLabel}
                </span>
              </div>
              <span className="date-group-count">{matches.length} {matches.length === 1 ? 'partido' : 'partidos'}</span>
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
      <div className="section-header">
        <div className="section-icon all">🏆</div>
        <div className="section-title-block">
          <h2>Todos los Partidos</h2>
          <p>{matchesData.length} partidos · 7 instancias · 16 grupos</p>
        </div>
      </div>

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
              <path d="M5.5 1L1 6h9L5.5 1Z" fill={sortByDate ? 'currentColor' : 'currentColor'} opacity={sortByDate ? '1' : '0.4'} />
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
              <span className="main">FIFA World Cup</span>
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
              <span className="stat-num" style={{ color: '#E8001E' }}>{matchesData.length}</span>
              <span className="stat-label">Partidos</span>
            </div>
            <div className="stat-pill">
              <span className="stat-num" style={{ color: '#FFD400' }}>48</span>
              <span className="stat-label">Selecciones</span>
            </div>
            <div className="stat-pill">
              <span className="stat-num" style={{ color: '#2DC84D' }}>{totalGroups}</span>
              <span className="stat-label">Grupos</span>
            </div>
            <div className="stat-pill">
              <span className="stat-num" style={{ color: '#00B8CC' }}>16</span>
              <span className="stat-label">Estadios</span>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="main-content">
        {view === 'today' ? <TodaySection /> : <AllMatchesSection />}
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="rainbow-stripe footer-rainbow" />
        <div className="footer-inner">
          <p>
            Fixture <span>FIFA World Cup 2026</span> · USA · Canada · Mexico ·
            Horarios en <span>hora Argentina (UTC-3)</span>
          </p>
        </div>
      </footer>
    </div>
  )
}
