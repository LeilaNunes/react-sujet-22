import type { Meta, StoryObj } from '@storybook/react-vite'
import Button from './Button'
import Card, { CardMeta, CardTitle } from './Card'
import { Grid, PageContainer, PageHeader, Row, Section, Stack, Text } from './Layout'

const meta = {
  title: 'UI/Layout',
  component: PageHeader,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof PageHeader>
export default meta
type Story = StoryObj<typeof meta>

export const PageComposition: Story = {
  args: { title: 'Exemple de mise en page' },
  render: () => (
    <PageContainer narrow>
      <PageHeader title="Trouver un mentor" description="Mentors disponibles pour vous accompagner.">
        <Button variant="primary">Nouvelle demande</Button>
      </PageHeader>
      <Section title="Suggestions">
        <Stack>
          <Card layout="between">
            <div>
              <CardTitle>Mona Mentor</CardTitle>
              <CardMeta>React · une place disponible</CardMeta>
            </div>
            <Button size="small">Demander</Button>
          </Card>
          <Card layout="between">
            <div>
              <CardTitle>Max Martin</CardTitle>
              <CardMeta>SQL et Java · deux places disponibles</CardMeta>
            </div>
            <Button size="small">Demander</Button>
          </Card>
        </Stack>
      </Section>
    </PageContainer>
  ),
}

export const RowsAndGrid: Story = {
  args: { title: 'Exemple de rangées et grille' },
  render: () => (
    <PageContainer>
      <Grid columns={2}>
        <Card layout="stackSmall">
          <CardTitle>Binômes actifs</CardTitle>
          <Row justify="between"><Text muted>React</Text><Text strong>1</Text></Row>
        </Card>
        <Card layout="stackSmall">
          <CardTitle>Demandes reçues</CardTitle>
          <Row justify="between"><Text muted>En attente</Text><Text strong>2</Text></Row>
        </Card>
      </Grid>
    </PageContainer>
  ),
}