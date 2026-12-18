import type { Meta, StoryObj } from '@storybook/react-vite'
import Empty from './Empty'

const meta = { component: Empty, args: { message: 'Aucun résultat trouvé.' } } satisfies Meta<typeof Empty>
export default meta
type Story = StoryObj<typeof meta>

export const NoResults: Story = {}
export const NoRequests: Story = { args: { message: 'Vous n’avez pas encore de demandes.' } }