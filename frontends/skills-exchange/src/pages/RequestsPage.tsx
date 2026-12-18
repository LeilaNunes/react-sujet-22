import { useState } from 'react'
import type { RequestDto } from '../api/types'
import { errorMessage } from '../api/errors'
import { useAcceptRequest, useDeclineRequest, useRequests } from '../features/mentoring/queries'
import { Alert, Badge, Button, Card, CardMeta, CardTitle, Empty, Loading, PageHeader, Row, Stack } from '../components/ui'

const STATUS: Record<RequestDto['status'], [string, 'warning' | 'success' | 'danger' | 'default']> = {
  PENDING: ['En attente', 'warning'],
  ACCEPTED: ['Acceptée', 'success'],
  DECLINED: ['Refusée', 'danger'],
  EXPIRED: ['Expirée', 'default'],
}

export default function RequestsPage() {
  const [box, setBox] = useState<'received' | 'sent'>('received')
  const requests = useRequests(box)
  const accept = useAcceptRequest()
  const decline = useDeclineRequest()
  const error = accept.error ?? decline.error ?? requests.error
  const list = requests.data

  return (
    <div>
      <PageHeader title="Demandes" description="Une demande sans réponse expire au bout de 14 jours.">
        <Row>
          <Button size="small" variant={box === 'received' ? 'primary' : 'default'} onClick={() => setBox('received')}>Reçues</Button>
          <Button size="small" variant={box === 'sent' ? 'primary' : 'default'} onClick={() => setBox('sent')}>Envoyées</Button>
        </Row>
      </PageHeader>
      {error && <Alert variant="error">{errorMessage(error)}</Alert>}
      {!list ? (
        requests.isError ? null : <Loading />
      ) : list.length === 0 ? (
        <Empty message="Aucune demande." />
      ) : (
        <Stack>
          {list.map((r) => (
            <Card key={r.id} layout="between">
              <div>
                <CardTitle>{box === 'received' ? r.learnerName : r.mentorName} — {r.skillName}</CardTitle>
                <CardMeta>le {new Date(r.createdAt).toLocaleDateString('fr-FR')}{r.message && ` · « ${r.message} »`}</CardMeta>
              </div>
              <Row>
                <Badge variant={STATUS[r.status][1]}>{STATUS[r.status][0]}</Badge>
                {box === 'received' && r.status === 'PENDING' && (
                  <>
                    <Button variant="primary" size="small" onClick={() => accept.mutate(r.id)}>Accepter</Button>
                    <Button variant="ghost" size="small" onClick={() => decline.mutate(r.id)}>Refuser</Button>
                  </>
                )}
              </Row>
            </Card>
          ))}
        </Stack>
      )}
    </div>
  )
}
