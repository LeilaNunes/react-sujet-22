import type { Meta, StoryObj } from '@storybook/react-vite'
import Field from './Field'

const meta = { component: Field, args: { label: 'Adresse e-mail', children: <input type="email" placeholder="nom@exemple.fr" /> } } satisfies Meta<typeof Field>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const WithHint: Story = { args: { hint: 'Utilisée pour la connexion.' } }
export const WithError: Story = { args: { error: 'Cette adresse est déjà utilisée.' } }
export const Disabled: Story = { args: { children: <input type="email" placeholder="nom@exemple.fr" disabled /> } }
export const Loading: Story = { args: { label: 'Recherche en cours', children: <input type="search" value="Mona" readOnly /> } }