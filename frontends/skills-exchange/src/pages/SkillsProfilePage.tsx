import { useEffect, useState } from 'react'
import { mockApi, type ApiError, type ProfileRequest, type SkillDto } from '../mocks/api'

export default function SkillsProfilePage() {
  const [catalog, setCatalog] = useState<SkillDto[]>([])
  const [form, setForm] = useState<ProfileRequest | null>(null)
  const [active, setActive] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    Promise.all([mockApi.listCatalog(), mockApi.myProfile()])
      .then(([c, p]) => {
        setCatalog(c)
        setActive(p.activeLearners)
        setForm({ offers: p.offers.map((o) => ({ skillId: o.skillId, level: o.level })), wants: p.wants.map((w) => w.id), capacity: p.capacity })
      })
      .catch((e: ApiError) => setError(e.message))
  }, [])

  async function save() {
    if (!form) return
    setError(null)
    setSaved(false)
    try {
      const p = await mockApi.updateProfile(form)
      setActive(p.activeLearners)
      setSaved(true)
    } catch (e) {
      const err = e as ApiError
      setError(err.fields ? Object.values(err.fields).join(' · ') : err.message)
    }
  }

  if (!form) return error ? <div className="alert alert--error">{error}</div> : <div className="loading">Chargement…</div>

  const offer = (id: string) => form.offers.find((o) => o.skillId === id)

  return (
    <div className="narrow-page">
      <h1>Mon profil</h1>
      {saved && <div className="alert alert--success">Profil enregistré.</div>}
      {error && <div className="alert alert--error">{error}</div>}
      <div className="card">
        <table className="table">
          <thead>
            <tr><th>Compétence</th><th>J'enseigne</th><th>Je veux apprendre</th></tr>
          </thead>
          <tbody>
            {catalog.map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>
                  <select
                    value={offer(s.id)?.level ?? 0}
                    onChange={(e) => {
                      const level = Number(e.target.value)
                      const others = form.offers.filter((o) => o.skillId !== s.id)
                      setForm({ ...form, offers: level ? [...others, { skillId: s.id, level }] : others })
                    }}
                  >
                    <option value={0}>—</option>
                    <option value={3}>Confirmé (3)</option>
                    <option value={4}>Expert (4)</option>
                  </select>
                </td>
                <td>
                  <input type="checkbox" aria-label={`Apprendre ${s.name}`} checked={form.wants.includes(s.id)} onChange={(e) => setForm({ ...form, wants: e.target.checked ? [...form.wants, s.id] : form.wants.filter((w) => w !== s.id) })} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card section row row--between">
        <label className="field field--inline">
          Capacité (apprenants simultanés)
          <input type="number" min={Math.max(1, active)} max={5} value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} />
        </label>
        <span className="muted small">{active} apprenant(s) actif(s)</span>
        <button className="btn btn--primary" onClick={save}>Enregistrer</button>
      </div>
    </div>
  )
}
