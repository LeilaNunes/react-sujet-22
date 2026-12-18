import type { Meta, StoryObj } from '@storybook/react-vite'
import Card, { CardMeta, CardTitle } from './Card'

const meta = { component: Card, args: { children: <><CardTitle>Profil mentor</CardTitle><CardMeta>Enseigne React et TypeScript.</CardMeta></> } } satisfies Meta<typeof Card>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Between: Story = { args: { layout: 'between', children: <><CardTitle>Mona Mentor</CardTitle><CardMeta>1 place restante</CardMeta></> } }
export const Ended: Story = { args: { layout: 'stackSmall', ended: true, children: <><CardTitle>React</CardTitle><CardMeta>Binôme terminé</CardMeta></> } }