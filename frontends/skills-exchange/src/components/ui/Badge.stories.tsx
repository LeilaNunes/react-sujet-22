import type { Meta, StoryObj } from '@storybook/react-vite'
import Badge from './Badge'

const meta = { component: Badge, args: { children: 'Utilisateur' } } satisfies Meta<typeof Badge>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { args: { variant: 'default' } }
export const Accent: Story = { args: { variant: 'accent', children: 'Admin' } }
export const Success: Story = { args: { variant: 'success', children: 'Actif' } }
export const Warning: Story = { args: { variant: 'warning', children: 'En attente' } }
export const Danger: Story = { args: { variant: 'danger', children: 'Désactivé' } }
export const Info: Story = { args: { variant: 'info', children: 'Nouveau' } }