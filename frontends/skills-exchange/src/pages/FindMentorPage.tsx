import { useState } from 'react'
import type { SuggestionDto } from '../api/types'
import { errorMessage } from '../api/errors'
import { useAskMentor, useCatalog, useMyProfile, useSuggestions } from '../features/mentoring/queries'
import { Alert, Button, Card, CardMeta, CardTitle, Empty, Field, Loading, PageContainer, PageHeader, Section, SkillLevel, Stack } from '../components/ui'

export default function FindMentorPage() {
  const catalog = useCatalog()
  const profile = useMyProfile()
  const [chosenSkillId, setChosenSkillId] = useState('')
  const [message, setMessage] = useState('')
  const [notice, setNotice] = useState<string | null>(null)

  const skillId = chosenSkillId || profile.data?.wants[0]?.id || catalog.data?.[0]?.id || ''
  const mentors = useSuggestions(skillId)
  const ask = useAskMentor()
  const error = ask.error ?? catalog.error ?? profile.error ?? mentors.error

  async function sendRequest(m: SuggestionDto) {
    setNotice(null)
    try {
      await ask.mutateAsync({ mentorId: m.mentorId, skillId, message })
      setNotice(`Demande envoyée à ${m.mentorName}.`)
      setMessage('')
    } catch {
      return
    }
  }

  return (
    <PageContainer narrow>
      <PageHeader title="Trouver un mentor" description="Mentors de niveau confirmé ou expert qui ont encore de la place." />
      <Field label="Compétence à apprendre">
        <select value={skillId} onChange={(e) => setChosenSkillId(e.target.value)}>
          {(catalog.data ?? []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </Field>
      <Field label="Message au mentor (facultatif)" hint="Facultatif, 500 caractères max.">
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={500} />
      </Field>
      {notice && <Alert variant="success">{notice}</Alert>}
      {error && <Alert variant="error">{errorMessage(error)}</Alert>}
      <Section>
        {!mentors.data ? (
          mentors.isError ? null : <Loading />
        ) : mentors.data.length === 0 ? (
          <Empty message="Aucun mentor disponible pour cette compétence." />
        ) : (
          <Stack>
            {mentors.data.map((m) => (
              <Card key={m.mentorId} layout="between">
                <div>
                  <CardTitle>{m.mentorName}</CardTitle>
                  <CardMeta>Niveau <SkillLevel>{'★'.repeat(m.level)}{'☆'.repeat(4 - m.level)}</SkillLevel> · {m.remainingPlaces} place(s) disponible(s)</CardMeta>
                </div>
                <Button variant="primary" size="small" loading={ask.isPending && ask.variables?.mentorId === m.mentorId} onClick={() => sendRequest(m)}>Demander</Button>
              </Card>
            ))}
          </Stack>
        )}
      </Section>
    </PageContainer>
  )
}
