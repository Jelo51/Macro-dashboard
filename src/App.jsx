import React, { useState, useMemo, useEffect } from 'react'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Tooltip, Legend, Filler
} from 'chart.js'
import { Line, Bar } from 'react-chartjs-2'
import { DATA, COUNTRIES, COUNTRY_LABELS, COLORS, DASHES, YEARS } from './data.js'
import s from './App.module.css'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, Filler)

const TABS = [
  { key: 'pib', label: 'PIB / habitant' },
  { key: 'inflation', label: 'Inflation' },
  { key: 'chomage', label: 'Chômage' },
]

const FINDINGS = [
  {
    icon: <TrendUpIcon />,
    title: 'Divergence Nord-Sud',
    body: 'Le PIB/hab. des États-Unis a progressé de +120% entre 2000 et 2023, contre +93% pour la France. L\'Inde et la Chine affichent les croissances les plus spectaculaires (+516% et +1 270%), illustrant le rattrapage économique des pays émergents.'
  },
  {
    icon: <AlertIcon />,
    title: 'Choc inflationniste 2021-2022',
    body: 'La reprise post-Covid combinée aux tensions sur les chaînes d\'approvisionnement a généré un pic d\'inflation historique : 9,1% au Royaume-Uni, 8,7% en Allemagne, 8,0% aux États-Unis. La France a été relativement épargnée (5,9%) grâce au bouclier tarifaire.'
  },
  {
    icon: <TrendDownIcon />,
    title: 'Chômage : le modèle allemand',
    body: 'L\'Allemagne est le seul grand pays à avoir réduit son chômage de façon continue depuis 2005 (11,2% → 3,0%), grâce aux réformes Hartz. La France stagne autour de 7-10%, tandis que le Brésil reste le plus volatile (de 4,8% en 2014 à 13,4% en 2020).'
  },
  {
    icon: <GlobeIcon />,
    title: 'La décennie chinoise',
    body: 'Entre 2000 et 2023, la Chine est passée de 959 $/hab. à 13 136 $/hab., soit ×13,7 en valeur nominale. Ce rattrapage sans précédent s\'est accompagné d\'une maîtrise de l\'inflation remarquable, jamais supérieure à 6% sur la période.'
  }
]

function getVal(key, country, year) {
  const arr = DATA[key][country]
  return arr ? arr[year - 2000] : null
}

function useTheme() {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('macro-theme')
    return saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  })
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('macro-theme', theme)
  }, [theme])
  return [theme, () => setTheme(t => t === 'dark' ? 'light' : 'dark')]
}

function ThemeToggle({ theme, toggle }) {
  return (
    <button className={s.themeBtn} onClick={toggle} aria-label="Changer de thème">
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
    </button>
  )
}

function KpiCard({ label, value, delta, unit, highlight }) {
  const isPos = delta >= 0
  const sign = isPos ? '+' : ''
  const deltaFmt = unit === 'USD'
    ? '$' + Math.abs(Math.round(delta)).toLocaleString('fr-FR')
    : Math.abs(delta).toFixed(1) + '%'
  return (
    <div className={`${s.kpiCard} ${highlight ? s.kpiCardHL : ''}`}>
      <p className={s.kpiLabel}>{label}</p>
      <p className={s.kpiValue}>{value}</p>
      <span className={`${s.kpiDelta} ${isPos ? s.pos : s.neg}`}>
        {sign}{deltaFmt}
        <span className={s.kpiDeltaLabel}> vs année préc.</span>
      </span>
    </div>
  )
}

export default function App() {
  const [theme, toggleTheme] = useTheme()
  const [activeTab, setActiveTab] = useState('pib')
  const [selYear, setSelYear] = useState(2023)
  const [selCountries, setSelCountries] = useState(['France', 'United States', 'China', 'Germany'])

  const tabData = DATA[activeTab]

  const chartColors = {
    grid: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)',
    tick: theme === 'dark' ? '#666680' : '#8888a0',
    tooltipBg: theme === 'dark' ? '#1c1c26' : '#ffffff',
    tooltipBorder: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
    tooltipTitle: theme === 'dark' ? '#f0f0f8' : '#0a0a14',
    tooltipBody: theme === 'dark' ? '#8888a8' : '#555570',
  }

  const toggleCountry = (c) => {
    setSelCountries(prev =>
      prev.includes(c)
        ? prev.length > 1 ? prev.filter(x => x !== c) : prev
        : [...prev, c]
    )
  }

  const kpis = useMemo(() => {
    const fr_pib = getVal('pib', 'France', selYear)
    const fr_pib_p = getVal('pib', 'France', selYear - 1)
    const fr_inf = getVal('inflation', 'France', selYear)
    const fr_inf_p = getVal('inflation', 'France', selYear - 1)
    const fr_cho = getVal('chomage', 'France', selYear)
    const fr_cho_p = getVal('chomage', 'France', selYear - 1)
    const avg = COUNTRIES.reduce((a, c) => a + (getVal('pib', c, selYear) || 0), 0) / COUNTRIES.length
    const avg_p = COUNTRIES.reduce((a, c) => a + (getVal('pib', c, selYear - 1) || 0), 0) / COUNTRIES.length
    return [
      { label: 'PIB / hab. France', value: '$' + Math.round(fr_pib).toLocaleString('fr-FR'), delta: fr_pib - fr_pib_p, unit: 'USD', highlight: true },
      { label: 'PIB / hab. moyen (8 pays)', value: '$' + Math.round(avg).toLocaleString('fr-FR'), delta: avg - avg_p, unit: 'USD' },
      { label: 'Inflation France', value: fr_inf.toFixed(1) + '%', delta: fr_inf - fr_inf_p, unit: '%' },
      { label: 'Chômage France', value: fr_cho.toFixed(1) + '%', delta: fr_cho - fr_cho_p, unit: '%' },
    ]
  }, [selYear])

  const lineDataset = useMemo(() => ({
    labels: YEARS,
    datasets: selCountries.map(c => {
      const idx = COUNTRIES.indexOf(c)
      return {
        label: COUNTRY_LABELS[c],
        data: YEARS.map((_, j) => tabData[c]?.[j] ?? null),
        borderColor: COLORS[idx % COLORS.length],
        borderDash: DASHES[idx % DASHES.length],
        backgroundColor: 'transparent',
        borderWidth: 2,
        pointRadius: 2.5,
        pointHoverRadius: 5,
        tension: 0.35,
        spanGaps: true,
      }
    })
  }), [selCountries, activeTab])

  const lineOptions = useMemo(() => ({
    responsive: true, maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: chartColors.tooltipBg,
        borderColor: chartColors.tooltipBorder,
        borderWidth: 1,
        titleColor: chartColors.tooltipTitle,
        bodyColor: chartColors.tooltipBody,
        padding: 12,
        cornerRadius: 8,
        callbacks: { label: ctx => `  ${ctx.dataset.label}: ${tabData.format(ctx.parsed.y)}` }
      }
    },
    scales: {
      x: {
        ticks: { color: chartColors.tick, font: { size: 11, family: 'Inter' }, maxTicksLimit: 12 },
        grid: { color: chartColors.grid },
        border: { display: false }
      },
      y: {
        ticks: { color: chartColors.tick, font: { size: 11, family: 'Inter' }, callback: tabData.formatAxis },
        grid: { color: chartColors.grid },
        border: { display: false }
      }
    }
  }), [activeTab, theme])

  const barDataset = useMemo(() => ({
    labels: COUNTRIES.map(c => COUNTRY_LABELS[c]),
    datasets: [{
      label: tabData.label,
      data: COUNTRIES.map(c => tabData[c]?.[selYear - 2000] ?? 0),
      backgroundColor: COUNTRIES.map((_, i) => COLORS[i % COLORS.length] + 'cc'),
      hoverBackgroundColor: COUNTRIES.map((_, i) => COLORS[i % COLORS.length]),
      borderRadius: 5,
      borderSkipped: false,
    }]
  }), [activeTab, selYear])

  const barOptions = useMemo(() => ({
    indexAxis: 'y', responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: chartColors.tooltipBg,
        borderColor: chartColors.tooltipBorder,
        borderWidth: 1,
        titleColor: chartColors.tooltipTitle,
        bodyColor: chartColors.tooltipBody,
        padding: 12,
        cornerRadius: 8,
        callbacks: { label: ctx => `  ${tabData.format(ctx.parsed.x)}` }
      }
    },
    scales: {
      x: {
        ticks: { color: chartColors.tick, font: { size: 11, family: 'Inter' }, callback: tabData.formatAxis },
        grid: { color: chartColors.grid },
        border: { display: false }
      },
      y: {
        ticks: { color: theme === 'dark' ? '#c0c0d8' : '#333348', font: { size: 12, family: 'Inter' } },
        grid: { display: false },
        border: { display: false }
      }
    }
  }), [activeTab, theme])

  return (
    <div className={s.root}>
      <header className={s.topbar}>
        <div className={s.topbarLeft}>
          <span className={s.pill}>Analyse personnelle · ESGI 2024</span>
          <h1 className={s.mainTitle}>Indicateurs Macroéconomiques</h1>
          <p className={s.mainSub}>8 pays · 2000–2023 · PIB · Inflation · Chômage</p>
        </div>
        <div className={s.topbarRight}>
          <ThemeToggle theme={theme} toggle={toggleTheme} />
          <a href="https://github.com/LoisJeremieMounkala" target="_blank" rel="noopener noreferrer" className={s.ghBtn}>
            <GithubIcon /> Code source
          </a>
          <a href="https://databank.worldbank.org/source/world-development-indicators" target="_blank" rel="noopener noreferrer" className={s.dataBtn}>
            <DataIcon /> Jeu de données
          </a>
        </div>
      </header>

      <section className={s.contextBanner}>
        <div className={s.contextIcon}><PinIcon /></div>
        <div>
          <p className={s.contextTitle}>Contexte de l'étude</p>
          <p className={s.contextBody}>
            Dans le cadre de mon cours de macroéconomie à l'ESGI (2024), j'ai voulu dépasser les supports théoriques en construisant une analyse comparative sur données réelles.
            L'objectif : visualiser comment les grandes crises — bulle internet (2001), crise des subprimes (2008), pandémie Covid (2020) — se sont répercutées différemment selon les pays,
            et identifier les trajectoires structurelles qui en résultent. Les données proviennent du <strong>World Development Indicators</strong> (Banque Mondiale) et du <strong>FMI</strong>.
          </p>
        </div>
      </section>

      <div className={s.yearRow}>
        <p className={s.yearLabel}>Année de référence pour les KPIs et la comparaison</p>
        <div className={s.yearSliderWrap}>
          <span className={s.yearMin}>2000</span>
          <input
            type="range" min="2001" max="2023" value={selYear}
            className={s.yearSlider}
            onChange={e => setSelYear(+e.target.value)}
          />
          <span className={s.yearMax}>2023</span>
          <span className={s.yearCurrent}>{selYear}</span>
        </div>
      </div>

      <div className={s.kpiGrid}>
        {kpis.map((k, i) => <KpiCard key={i} {...k} />)}
      </div>

      <div className={s.panel}>
        <div className={s.panelHead}>
          <div className={s.tabs}>
            {TABS.map(t => (
              <button
                key={t.key}
                className={`${s.tab} ${activeTab === t.key ? s.tabActive : ''}`}
                onClick={() => setActiveTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <p className={s.panelNote}>Sélectionner les pays à afficher</p>
        </div>
        <div className={s.countryRow}>
          {COUNTRIES.map((c, i) => (
            <button
              key={c}
              className={`${s.cBtn} ${selCountries.includes(c) ? s.cBtnOn : ''}`}
              style={selCountries.includes(c) ? { borderColor: COLORS[i], color: COLORS[i], background: COLORS[i] + '15' } : {}}
              onClick={() => toggleCountry(c)}
            >
              <span className={s.cDot} style={{ background: selCountries.includes(c) ? COLORS[i] : 'var(--text-muted)' }} />
              {COUNTRY_LABELS[c]}
            </button>
          ))}
        </div>
        <div style={{ position: 'relative', height: 320 }}>
          <Line data={lineDataset} options={lineOptions} key={`line-${theme}`} />
        </div>
      </div>

      <div className={s.panel}>
        <div className={s.panelHead}>
          <div>
            <p className={s.panelTitle}>Comparaison par pays</p>
            <p className={s.panelSub}>{tabData.label} · {selYear}</p>
          </div>
        </div>
        <div style={{ position: 'relative', height: COUNTRIES.length * 46 + 40 }}>
          <Bar data={barDataset} options={barOptions} key={`bar-${theme}`} />
        </div>
      </div>

      <section className={s.findingsSection}>
        <div className={s.findingsHeader}>
          <h2 className={s.findingsTitle}>Conclusions de l'analyse</h2>
          <p className={s.findingsSub}>4 enseignements clés tirés de l'étude comparative 2000–2023</p>
        </div>
        <div className={s.findingsGrid}>
          {FINDINGS.map((f, i) => (
            <div key={i} className={s.findingCard}>
              <span className={s.findingIcon}>{f.icon}</span>
              <div>
                <p className={s.findingTitle}>{f.title}</p>
                <p className={s.findingBody}>{f.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className={s.footer}>
        <div className={s.footerLeft}>
          <p>Données : <a href="https://databank.worldbank.org" target="_blank" rel="noopener noreferrer">World Bank WDI</a> · <a href="https://www.imf.org/en/Data" target="_blank" rel="noopener noreferrer">FMI</a></p>
          <p>Valeurs nominales en USD courants · Certaines données 2023 sont des estimations préliminaires</p>
        </div>
        <div className={s.footerRight}>
          <p>Projet portfolio · <a href="https://online-cv-lois.vercel.app" target="_blank" rel="noopener noreferrer">Loïs-Jérémie Mounkala</a></p>
        </div>
      </footer>
    </div>
  )
}

function GithubIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>
}

function DataIcon() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
}

function SunIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
}

function MoonIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
}

function TrendUpIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
}

function TrendDownIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></svg>
}

function AlertIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
}

function GlobeIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
}

function PinIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
}