import { useEffect, useState } from 'react'
import { mockApi, type ApiError, type PairDto } from '../mocks/api'

export default function PairsPage() {
  const [pairs, setPairs] = useState<PairDto[] | null>(null)
  const [form, setForm] = useState<Record<string, { date: string; duration: number; notes: string }>>({})
  const [error, setError] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    mockApi.myPairs().then(setPairs).catch((e: ApiError) => setError(e.message))
  }, [reload])

  const today = new Date().toISOString().slice(0, 10)
  const f = (id: string) => form[id] ?? { date: today, duration: 60, notes: '' }

  async function run(action: () => Promise<unknown>) {
    setError(null)
    try {
      await action()
      setReload((n) => n + 1)
    } catch (e) {
      const err = e as ApiError
      setError(err.fields ? Object.values(err.fields).join(' · ') : err.message)
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Mes binômes</h1>
      </div>
      {error && <div className="alert alert--error">{error}</div>}
      {!pairs ? (
        <div className="loading">Chargement…</div>
      ) : pairs.length === 0 ? (
        <div className="empty">Aucun binôme pour l'instant.</div>
      ) : (
        <div className="stack">
          {pairs.map((p) => (
            <div key={p.id} className={`card stack stack--small${p.status === 'ENDED' ? ' pair--ended' : ''}`}>
              <div className="row row--between">
                <div>
                  <div className="card__title">{p.skillName} — {p.myRole === 'MENTOR' ? `vous accompagnez ${p.learnerName}` : `avec ${p.mentorName}`}</div>
                  <div className="card__meta">{p.sessions.length} séance(s) · {Math.round(p.totalMinutes / 6) / 10} h {p.status === 'ENDED' && '· terminé'}</div>
                </div>
                {p.status === 'ACTIVE' && <button className="btn btn--ghost btn--small" onClick={() => run(() => mockApi.endPair(p.id))}>Terminer</button>}
              </div>
              <ul className="sessions">
                {p.sessions.map((s) => (
                  <li key={s.id}><strong>{new Date(`${s.date}T12:00:00`).toLocaleDateString('fr-FR')}</strong> · {s.durationMinutes} min · {s.notes ?? '—'} <span className="muted small">({s.authorName})</span></li>
                ))}
              </ul>
              {p.status === 'ACTIVE' && (
                <div className="row">
                  <input type="date" value={f(p.id).date} max={today} onChange={(e) => setForm({ ...form, [p.id]: { ...f(p.id), date: e.target.value } })} />
                  <input className="duration-input" type="number" min={15} max={480} step={15} value={f(p.id).duration} onChange={(e) => setForm({ ...form, [p.id]: { ...f(p.id), duration: Number(e.target.value) } })} aria-label="Durée en minutes" />
                  <input placeholder="Notes" value={f(p.id).notes} onChange={(e) => setForm({ ...form, [p.id]: { ...f(p.id), notes: e.target.value } })} />
                  <button className="btn btn--small" onClick={() => run(() => mockApi.addSession(p.id, f(p.id).date, f(p.id).duration, f(p.id).notes))}>Ajouter la séance</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
