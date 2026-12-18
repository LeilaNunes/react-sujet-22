import { useEffect, useState } from 'react'
import { mockApi, type ApiError, type StatsDto } from '../mocks/api'

export default function StatsPage() {
  const [stats, setStats] = useState<StatsDto | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    mockApi.stats().then(setStats).catch((e: ApiError) => setError(e.message))
  }, [])

  if (error) return <div className="alert alert--error">{error}</div>
  if (!stats) return <div className="loading">Chargement…</div>

  const block = (title: string, data: Record<string, number>) => {
    const max = Math.max(1, ...Object.values(data))
    return (
      <div className="card stack stack--small">
        <h2>{title}</h2>
        {Object.entries(data).map(([k, v]) => (
          <div key={k} className="stat-row">
            <span>{k}</span>
            <progress className="progress" value={v} max={max} />
            <strong className="num">{v}</strong>
          </div>
        ))}
        {Object.keys(data).length === 0 && <p className="muted">Pas encore de données.</p>}
      </div>
    )
  }

  return (
    <div>
      <div className="page-header">
        <h1>Statistiques</h1>
      </div>
      <div className="kpis">
        <div className="kpi"><div className="kpi__value">{stats.activePairs}</div><div className="kpi__label">Binômes actifs</div></div>
      </div>
      <div className="grid grid--2">
        {block('Compétences les plus demandées', stats.mostWantedSkills)}
        {block('Mentors les plus sollicités', stats.mostSolicitedMentors)}
      </div>
    </div>
  )
}
