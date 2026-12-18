import { useEffect, useState } from 'react'
import { mockApi, type ApiError, type RequestDto } from '../mocks/api'

const STATUS: Record<RequestDto['status'], [string, string]> = {
  PENDING: ['En attente', 'badge--warning'],
  ACCEPTED: ['Acceptée', 'badge--success'],
  DECLINED: ['Refusée', 'badge--danger'],
  EXPIRED: ['Expirée', ''],
}

export default function RequestsPage() {
  const [box, setBox] = useState<'received' | 'sent'>('received')
  const [list, setList] = useState<RequestDto[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  useEffect(() => {
    setList(null)
    mockApi.listRequests(box).then(setList).catch((e: ApiError) => setError(e.message))
  }, [box, reload])

  async function decide(action: () => Promise<unknown>) {
    setError(null)
    try {
      await action()
      setReload((n) => n + 1)
    } catch (e) {
      setError((e as ApiError).message)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Demandes</h1>
          <p>Une demande sans réponse expire au bout de 14 jours.</p>
        </div>
        <div className="row">
          <button className={`btn btn--small${box === 'received' ? ' btn--primary' : ''}`} onClick={() => setBox('received')}>Reçues</button>
          <button className={`btn btn--small${box === 'sent' ? ' btn--primary' : ''}`} onClick={() => setBox('sent')}>Envoyées</button>
        </div>
      </div>
      {error && <div className="alert alert--error">{error}</div>}
      {!list ? (
        <div className="loading">Chargement…</div>
      ) : list.length === 0 ? (
        <div className="empty">Aucune demande.</div>
      ) : (
        <div className="stack">
          {list.map((r) => (
            <div key={r.id} className="card row row--between">
              <div>
                <div className="card__title">{box === 'received' ? r.learnerName : r.mentorName} — {r.skillName}</div>
                <div className="card__meta">le {new Date(r.createdAt).toLocaleDateString('fr-FR')}{r.message && ` · « ${r.message} »`}</div>
              </div>
              <div className="row">
                <span className={`badge ${STATUS[r.status][1]}`}>{STATUS[r.status][0]}</span>
                {box === 'received' && r.status === 'PENDING' && (
                  <>
                    <button className="btn btn--primary btn--small" onClick={() => decide(() => mockApi.accept(r.id))}>Accepter</button>
                    <button className="btn btn--ghost btn--small" onClick={() => decide(() => mockApi.decline(r.id))}>Refuser</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
