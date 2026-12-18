import { useState } from 'react'
import type { ProfileRequest } from '../api/types'
import { errorMessage } from '../api/errors'
import { useCatalog, useMyProfile, useUpdateProfile } from '../features/mentoring/queries'
import { Alert, Button, Card, DataTable, Field, Loading, PageContainer, Section, Text } from '../components/ui'

export default function SkillsProfilePage() {
  const catalog = useCatalog()
  const profile = useMyProfile()
  const update = useUpdateProfile()
  const [draft, setDraft] = useState<ProfileRequest | null>(null)
  const [saved, setSaved] = useState(false)

  const serverForm: ProfileRequest | null = profile.data
    ? { offers: profile.data.offers.map((o) => ({ skillId: o.skillId, level: o.level })), wants: profile.data.wants.map((w) => w.id), capacity: profile.data.capacity }
    : null
  const form = draft ?? serverForm
  const active = profile.data?.activeLearners ?? 0
  const error = update.error ?? catalog.error ?? profile.error

  async function save() {
    if (!form) return
    setSaved(false)
    try {
      await update.mutateAsync(form)
      setDraft(null)
      setSaved(true)
    } catch {
      return
    }
  }

  function edit(next: ProfileRequest) {
    setSaved(false)
    setDraft(next)
  }

  if (!form) return error ? <Alert variant="error">{errorMessage(error)}</Alert> : <Loading />

  const offer = (id: string) => form.offers.find((o) => o.skillId === id)

  return (
    <PageContainer narrow>
      <h1>Mon profil</h1>
      {saved && <Alert variant="success">Profil enregistré.</Alert>}
      {error && <Alert variant="error">{errorMessage(error)}</Alert>}
      <Card>
        <DataTable>
          <thead>
            <tr><th>Compétence</th><th>J'enseigne</th><th>Je veux apprendre</th></tr>
          </thead>
          <tbody>
            {(catalog.data ?? []).map((s) => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>
                  <select
                    value={offer(s.id)?.level ?? 0}
                    onChange={(e) => {
                      const level = Number(e.target.value)
                      const others = form.offers.filter((o) => o.skillId !== s.id)
                      edit({ ...form, offers: level ? [...others, { skillId: s.id, level }] : others })
                    }}
                  >
                    <option value={0}>—</option>
                    <option value={3}>Confirmé (3)</option>
                    <option value={4}>Expert (4)</option>
                  </select>
                </td>
                <td>
                  <input type="checkbox" aria-label={`Apprendre ${s.name}`} checked={form.wants.includes(s.id)} onChange={(e) => edit({ ...form, wants: e.target.checked ? [...form.wants, s.id] : form.wants.filter((w) => w !== s.id) })} />
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </Card>
      <Section>
        <Card layout="between">
          <Field label="Capacité (apprenants simultanés)" inline>
            <input type="number" min={Math.max(1, active)} max={5} value={form.capacity} onChange={(e) => edit({ ...form, capacity: Number(e.target.value) })} />
          </Field>
          <Text muted small>{active} apprenant(s) actif(s)</Text>
          <Button variant="primary" loading={update.isPending} onClick={save}>Enregistrer</Button>
        </Card>
      </Section>
    </PageContainer>
  )
}
