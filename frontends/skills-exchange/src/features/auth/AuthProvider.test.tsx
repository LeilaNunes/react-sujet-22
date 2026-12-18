import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { describe, expect, it, vi } from 'vitest'
import type { Api } from '../../api'
import type { UserDto } from '../../api/types'
import { AuthProvider } from './AuthProvider'
import { useAuth } from './useAuth'

const alice: UserDto = {
  id: '1',
  email: 'alice@example.com',
  displayName: 'Alice',
  role: 'USER',
  enabled: true,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
}

function fakeApi(overrides: Partial<Api['auth']> = {}) {
  let expire: () => void = () => undefined
  const auth: Api['auth'] = {
    login: vi.fn().mockResolvedValue(alice),
    restore: vi.fn().mockResolvedValue(null),
    logout: vi.fn(),
    onSessionExpired: (listener) => {
      expire = listener
      return () => undefined
    },
    demoAccounts: () => [],
    ...overrides,
  }
  return { api: { auth } as Api, expire: () => expire() }
}

function Probe() {
  const { status, user, sessionExpired, login, logout } = useAuth()
  return (
    <div>
      <p>status:{status}</p>
      <p>user:{user?.displayName ?? 'none'}</p>
      <p>expired:{String(sessionExpired)}</p>
      <button onClick={() => login('alice@example.com', 'secret')}>login</button>
      <button onClick={logout}>logout</button>
    </div>
  )
}

function setup(api: Api) {
  const queryClient = new QueryClient()
  render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider api={api}>
        <Probe />
      </AuthProvider>
    </QueryClientProvider>,
  )
  return queryClient
}

describe('AuthProvider', () => {
  it('démarre en chargement puis passe anonyme sans session à restaurer', async () => {
    setup(fakeApi().api)
    expect(screen.getByText('status:loading')).toBeInTheDocument()
    expect(await screen.findByText('status:anonymous')).toBeInTheDocument()
  })

  it('restaure l’utilisateur quand une session existe', async () => {
    setup(fakeApi({ restore: vi.fn().mockResolvedValue(alice) }).api)
    expect(await screen.findByText('user:Alice')).toBeInTheDocument()
    expect(screen.getByText('status:authenticated')).toBeInTheDocument()
  })

  it('passe anonyme si la restauration échoue', async () => {
    setup(fakeApi({ restore: vi.fn().mockRejectedValue(new Error('réseau')) }).api)
    expect(await screen.findByText('status:anonymous')).toBeInTheDocument()
  })

  it('connecte puis déconnecte en vidant le cache de données', async () => {
    const { api } = fakeApi()
    const queryClient = setup(api)
    queryClient.setQueryData(['x'], 1)
    await screen.findByText('status:anonymous')

    await userEvent.click(screen.getByText('login'))
    expect(await screen.findByText('user:Alice')).toBeInTheDocument()

    await userEvent.click(screen.getByText('logout'))
    expect(await screen.findByText('status:anonymous')).toBeInTheDocument()
    expect(api.auth.logout).toHaveBeenCalled()
    expect(queryClient.getQueryData(['x'])).toBeUndefined()
  })

  it('repasse anonyme et signale l’expiration quand la session expire', async () => {
    const { api, expire } = fakeApi({ restore: vi.fn().mockResolvedValue(alice) })
    const queryClient = setup(api)
    queryClient.setQueryData(['x'], 1)
    await screen.findByText('user:Alice')

    act(() => expire())

    await waitFor(() => expect(screen.getByText('status:anonymous')).toBeInTheDocument())
    expect(screen.getByText('expired:true')).toBeInTheDocument()
    expect(queryClient.getQueryData(['x'])).toBeUndefined()
  })
})
