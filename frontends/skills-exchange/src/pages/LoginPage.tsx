import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router'
import { api } from '../api'
import { errorMessage } from '../api/errors'
import { useAuth } from '../features/auth/useAuth'
import { Alert, Badge, Button, DataTable, Field, LoginContainer, LoginDemo, LoginPanel, LoginTitle, Loading, Stack, Text } from '../components/ui'

export default function LoginPage() {
  const { status, sessionExpired, login } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const accounts = api.auth.demoAccounts()
  const destination = (location.state as { from?: string } | null)?.from ?? '/'

  if (status === 'loading') return <Loading />
  if (status === 'authenticated') return <Navigate to={destination} replace />

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await login(email, password)
    } catch (e) {
      setError(errorMessage(e))
      setLoading(false)
    }
  }

  return (
    <LoginContainer>
      <LoginPanel>
        <LoginTitle>Bourse aux compétences</LoginTitle>
        <Text as="p" muted>Mise en relation entre mentors et apprenants</Text>

        {sessionExpired && <Alert variant="warning">Votre session a expiré. Veuillez vous reconnecter.</Alert>}
        {error && <Alert variant="error">{error}</Alert>}

        <form onSubmit={onSubmit}>
          <Stack>
            <Field label="Email">
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
            </Field>
            <Field label="Mot de passe">
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </Field>
            <Button variant="primary" type="submit" loading={loading}>
              Se connecter
            </Button>
          </Stack>
        </form>

        {accounts.length > 0 && (
          <LoginDemo>
            <h2>Comptes de démonstration</h2>
            <DataTable compact>
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Email</th>
                  <th>Mot de passe</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {accounts.map((a) => (
                  <tr key={a.email}>
                    <td>
                      {a.displayName}
                      {a.role === 'ADMIN' && <Badge variant="accent">admin</Badge>}
                      {a.note && <Text as="div" muted small>{a.note}</Text>}
                    </td>
                    <td>{a.email}</td>
                    <td>
                      <code>{a.password}</code>
                    </td>
                    <td>
                      <Button
                        type="button"
                        variant="ghost"
                        size="small"
                        onClick={() => {
                          setEmail(a.email)
                          setPassword(a.password)
                        }}
                      >
                        Utiliser
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </DataTable>
            <Text as="p" muted small>Données en mémoire : elles sont réinitialisées à chaque rechargement de la page.</Text>
          </LoginDemo>
        )}
      </LoginPanel>
    </LoginContainer>
  )
}
