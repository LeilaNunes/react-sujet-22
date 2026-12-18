import type { Meta, StoryObj } from '@storybook/react-vite'
import Alert from './Alert'

const meta = { component: Alert, args: { children: 'La modification a été enregistrée.' } } satisfies Meta<typeof Alert>
export default meta
type Story = StoryObj<typeof meta>

export const Error: Story = { args: { variant: 'error', children: 'Une erreur est survenue.' } }
export const Success: Story = { args: { variant: 'success', children: 'La modification a été enregistrée.' } }
export const Info: Story = { args: { variant: 'info', children: 'Les données sont à jour.' } }
export const Warning: Story = { args: { variant: 'warning', children: 'La session arrive à expiration.' } }