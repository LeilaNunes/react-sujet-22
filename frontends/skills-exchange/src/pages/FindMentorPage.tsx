import { useEffect, useState } from 'react'
import { mockApi, type ApiError, type SkillDto, type SuggestionDto } from '../mocks/api'

export default function FindMentorPage() {
  const [catalog, setCatalog] = useState<SkillDto[]>([])
  const [skillId, setSkillId] = useState('')
  const [mentors, setMentors] = useState<SuggestionDto[] | null>(null)
  const [message, setMessage] = useState('')
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([mockApi.listCatalog(), mockApi.myProfile()])
      .then(([c, p]) => {
        setCatalog(c)
        setSkillId(p.wants[0]?.id ?? c[0]?.id ?? '')
      })
      .catch((e: ApiError) => setError(e.message))
  }, [])

  useEffect(() => {
    if (!skillId) return
    setMentors(null)
    mockApi.suggestions(skillId).then(setMentors).catch((e: ApiError) => setError(e.message))
  }, [skillId])

  async function ask(m: SuggestionDto) {
    setError(null)
    setNotice(null)
    try {
      await mockApi.ask(m.mentorId, skillId, message)
      setNotice(`Demande envoyée à ${m.mentorName}.`)
      setMessage('')
    } catch (e) {
      const err = e as ApiError
      setError(err.fields ? Object.values(err.fields).join(' · ') : err.message)
    }
  }

  return (
    <div className="narrow-page">
      <div className="page-header">
        <div>
          <h1>Trouver un mentor</h1>
          <p>Mentors de niveau confirmé ou expert qui ont encore de la place.</p>
        </div>
      </div>
      <label className="field">
        <span>Compétence à apprendre</span>
        <select value={skillId} onChange={(e) => setSkillId(e.target.value)}>
          {catalog.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </label>
      <label className="field section">
        <span>Message au mentor (facultatif)</span>
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={500} />
      </label>
      {notice && <div className="alert alert--success section">{notice}</div>}
      {error && <div className="alert alert--error section">{error}</div>}
      <div className="section">
        {!mentors ? (
          <div className="loading">Chargement…</div>
        ) : mentors.length === 0 ? (
          <div className="empty">Aucun mentor disponible pour cette compétence.</div>
        ) : (
          <div className="stack">
            {mentors.map((m) => (
              <div key={m.mentorId} className="card row row--between">
                <div>
                  <div className="card__title">{m.mentorName}</div>
                  <div className="card__meta">
                    Niveau <span className="level">{'★'.repeat(m.level)}{'☆'.repeat(4 - m.level)}</span> · {m.remainingPlaces} place(s) disponible(s)
                  </div>
                </div>
                <button className="btn btn--primary btn--small" onClick={() => ask(m)}>Demander</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
