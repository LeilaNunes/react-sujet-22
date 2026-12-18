import type { DemoAccount } from './types'

const demoAccounts: DemoAccount[] = [
  { email: 'admin@example.com', password: 'admin123', displayName: 'Admin Démo', role: 'ADMIN' },
  { email: 'mona@example.com', password: 'mona123', displayName: 'Mona Mentor', role: 'USER', note: 'experte React (1 place restante)' },
  { email: 'max@example.com', password: 'max123', displayName: 'Max Martin', role: 'USER', note: 'mentor SQL et Java' },
  { email: 'alice@example.com', password: 'alice123', displayName: 'Alice Martin', role: 'USER', note: 'apprend React avec Mona' },
  { email: 'bob@example.com', password: 'bob123', displayName: 'Bob Durand', role: 'USER', note: 'cherche un mentor' },
]

export function getDemoAccounts(): DemoAccount[] {
  return demoAccounts.map((account) => ({ ...account }))
}