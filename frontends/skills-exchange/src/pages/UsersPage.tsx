import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../api'
import { errorMessage, fieldErrors } from '../api/errors'
import type { CreateUserRequest, Role, UpdateUserRequest, UserDto } from '../api/types'
import { Alert, Badge, Button, DataTable, Empty, Field, FormGrid, FormGridFull, Loading, PageHeader, Pagination, Row, Section, Text, Toolbar } from '../components/ui'

const PAGE_SIZE = 10
type SaveUserInput = { id?: string; data: CreateUserRequest | UpdateUserRequest }

export default function UsersPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [formUser, setFormUser] = useState<UserDto | null | undefined>(undefined)
  const [actionError, setActionError] = useState<unknown>(null)
  const usersQuery = useQuery({
    queryKey: ['users', { search, page, size: PAGE_SIZE }],
    queryFn: ({ signal }) => api.users.list({ search, page, size: PAGE_SIZE }, signal),
  })
  const saveUser = useMutation({
    mutationFn: ({ id, data }: SaveUserInput) =>
      id ? api.users.update(id, data as UpdateUserRequest) : api.users.create(data as CreateUserRequest),
    onSuccess: async () => {
      setFormUser(undefined)
      await queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
  const deleteUser = useMutation({
    mutationFn: (id: string) => api.users.remove(id),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: ['users'] }),
    onError: setActionError,
  })

  function openCreateForm() {
    saveUser.reset()
    setFormUser(null)
  }

  function openEditForm(user: UserDto) {
    saveUser.reset()
    setFormUser(user)
  }

  function confirmDelete(user: UserDto) {
    if (!window.confirm(`Supprimer le compte de ${user.displayName} ?`)) return
    setActionError(null)
    deleteUser.mutate(user.id)
  }

  const users = usersQuery.data?.content ?? []

  return (
    <>
      <PageHeader title="Gestion des utilisateurs" description="Créer, modifier et supprimer les comptes de la plateforme.">
        <Button variant="primary" onClick={openCreateForm}>Créer un utilisateur</Button>
      </PageHeader>

      {actionError && <Alert variant="error">{errorMessage(actionError)}</Alert>}

      {formUser !== undefined && (
        <UserForm
          key={formUser?.id ?? 'new'}
          user={formUser}
          loading={saveUser.isPending}
          error={saveUser.error}
          onCancel={() => setFormUser(undefined)}
          onSave={(data) => saveUser.mutate({ id: formUser?.id, data })}
        />
      )}

      <Toolbar>
        <Field label="Rechercher">
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(0)
            }}
            placeholder="Nom ou adresse e-mail"
          />
        </Field>
      </Toolbar>

      {usersQuery.isPending ? (
        <Loading />
      ) : usersQuery.isError ? (
        <div>
          <Alert variant="error">{errorMessage(usersQuery.error)}</Alert>
          <Button onClick={() => void usersQuery.refetch()}>Réessayer</Button>
        </div>
      ) : users.length === 0 ? (
        <Empty message="Aucun utilisateur trouvé." />
      ) : (
        <>
          <DataTable>
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>E-mail</th>
                  <th>Rôle</th>
                  <th>État</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.displayName}</td>
                    <td>{user.email}</td>
                    <td>{user.role === 'ADMIN' ? <Badge variant="accent">Admin</Badge> : 'Utilisateur'}</td>
                    <td><Badge variant={user.enabled ? 'success' : 'warning'}>{user.enabled ? 'Actif' : 'Désactivé'}</Badge></td>
                    <td>
                      <Row>
                        <Button size="small" onClick={() => openEditForm(user)}>Modifier</Button>
                        <Button size="small" variant="danger" onClick={() => confirmDelete(user)} loading={deleteUser.isPending}>
                          Supprimer
                        </Button>
                      </Row>
                    </td>
                  </tr>
                ))}
              </tbody>
          </DataTable>
          <Pagination>
            <Button size="small" disabled={page === 0} onClick={() => setPage((current) => current - 1)}>
              Précédent
            </Button>
            <Text>
              Page {page + 1} sur {Math.max(usersQuery.data.totalPages, 1)} · {usersQuery.data.totalElements} utilisateur(s)
            </Text>
            <Button
              size="small"
              disabled={page + 1 >= usersQuery.data.totalPages}
              onClick={() => setPage((current) => current + 1)}
            >
              Suivant
            </Button>
          </Pagination>
        </>
      )}
    </>
  )
}

interface UserFormProps {
  user: UserDto | null
  loading: boolean
  error: unknown
  onCancel(): void
  onSave(data: CreateUserRequest | UpdateUserRequest): void
}

function UserForm({ user, loading, error, onCancel, onSave }: UserFormProps) {
  const errors = fieldErrors(error)
  const [email, setEmail] = useState(user?.email ?? '')
  const [displayName, setDisplayName] = useState(user?.displayName ?? '')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>(user?.role ?? 'USER')
  const [enabled, setEnabled] = useState(user?.enabled ?? true)
  const hasFieldErrors = Object.keys(errors).length > 0

  function submit(event: FormEvent) {
    event.preventDefault()
    if (user) onSave({ email, displayName, role, enabled })
    else onSave({ email, displayName, password, role })
  }

  return (
    <Section title={user ? 'Modifier un utilisateur' : 'Créer un utilisateur'}>
      <FormGrid onSubmit={submit}>
        {!hasFieldErrors && Boolean(error) && <FormGridFull><Alert variant="error">{errorMessage(error)}</Alert></FormGridFull>}
        <Field label="Nom affiché" error={errors.displayName}>
          <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={100} required />
        </Field>
        <Field label="E-mail" error={errors.email}>
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={255} required />
        </Field>
        {!user && (
          <Field label="Mot de passe" error={errors.password} hint="8 caractères minimum">
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} maxLength={100} required />
          </Field>
        )}
        <Field label="Rôle" error={errors.role}>
          <select value={role} onChange={(event) => setRole(event.target.value as Role)}>
            <option value="USER">Utilisateur</option>
            <option value="ADMIN">Administrateur</option>
          </select>
        </Field>
        {user && (
          <Field label="Compte actif" inline>
            <input type="checkbox" checked={enabled} onChange={(event) => setEnabled(event.target.checked)} />
          </Field>
        )}
        <FormGridFull>
          <Row justify="end">
            <Button type="button" variant="ghost" onClick={onCancel}>Annuler</Button>
            <Button type="submit" variant="primary" loading={loading}>{user ? 'Enregistrer' : 'Créer'}</Button>
          </Row>
        </FormGridFull>
      </FormGrid>
    </Section>
  )
}