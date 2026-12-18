import { useState } from 'react'
import { errorMessage } from '../api/errors'
import { useAddSession, useEndPair, usePairs } from '../features/mentoring/queries'
import { Alert, Button, Card, CardMeta, CardTitle, DurationInput, Empty, Loading, PageHeader, Row, SessionList, Stack, Text } from '../components/ui'

export default function PairsPage() {
  const pairs = usePairs()
  const endPair = useEndPair()
  const addSession = useAddSession()
  const [form, setForm] = useState<Record<string, { date: string; duration: number; notes: string }>>({})
  const error = endPair.error ?? addSession.error ?? pairs.error

  const today = new Date().toISOString().slice(0, 10)
  const f = (id: string) => form[id] ?? { date: today, duration: 60, notes: '' }

  return (
    <div>
      <PageHeader title="Mes binômes" />
      {error && <Alert variant="error">{errorMessage(error)}</Alert>}
      {!pairs.data ? (
        pairs.isError ? null : <Loading />
      ) : pairs.data.length === 0 ? (
        <Empty message="Aucun binôme pour l'instant." />
      ) : (
        <Stack>
          {pairs.data.map((p) => (
            <Card key={p.id} layout="stackSmall" ended={p.status === 'ENDED'}>
              <Row justify="between">
                <div>
                  <CardTitle>{p.skillName} — {p.myRole === 'MENTOR' ? `vous accompagnez ${p.learnerName}` : `avec ${p.mentorName}`}</CardTitle>
                  <CardMeta>{p.sessions.length} séance(s) · {Math.round(p.totalMinutes / 6) / 10} h {p.status === 'ENDED' && '· terminé'}</CardMeta>
                </div>
                {p.status === 'ACTIVE' && <Button variant="ghost" size="small" onClick={() => endPair.mutate(p.id)}>Terminer</Button>}
              </Row>
              <SessionList>
                {p.sessions.map((s) => (
                  <li key={s.id}><strong>{new Date(`${s.date}T12:00:00`).toLocaleDateString('fr-FR')}</strong> · {s.durationMinutes} min · {s.notes ?? '—'} <Text muted small>({s.authorName})</Text></li>
                ))}
              </SessionList>
              {p.status === 'ACTIVE' && (
                <Row>
                  <input type="date" value={f(p.id).date} max={today} onChange={(e) => setForm({ ...form, [p.id]: { ...f(p.id), date: e.target.value } })} />
                  <DurationInput><input type="number" min={15} max={480} step={15} value={f(p.id).duration} onChange={(e) => setForm({ ...form, [p.id]: { ...f(p.id), duration: Number(e.target.value) } })} aria-label="Durée en minutes" /></DurationInput>
                  <input placeholder="Notes" value={f(p.id).notes} onChange={(e) => setForm({ ...form, [p.id]: { ...f(p.id), notes: e.target.value } })} />
                  <Button size="small" onClick={() => addSession.mutate({ pairId: p.id, date: f(p.id).date, durationMinutes: f(p.id).duration, notes: f(p.id).notes })}>Ajouter la séance</Button>
                </Row>
              )}
            </Card>
          ))}
        </Stack>
      )}
    </div>
  )
}
