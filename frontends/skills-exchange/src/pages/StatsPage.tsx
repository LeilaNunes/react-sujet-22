import { errorMessage } from '../api/errors'
import { useStats } from '../features/mentoring/queries'
import { Alert, Card, Grid, Kpi, KpiGrid, Loading, PageHeader, StatBar, Text } from '../components/ui'

export default function StatsPage() {
  const { data: stats, error } = useStats()

  if (error) return <Alert variant="error">{errorMessage(error)}</Alert>
  if (!stats) return <Loading />

  const block = (title: string, data: Record<string, number>) => {
    const max = Math.max(1, ...Object.values(data))
    return (
      <Card layout="stackSmall">
        <h2>{title}</h2>
        {Object.entries(data).map(([label, value]) => (
          <StatBar key={label} label={label} value={value} max={max} />
        ))}
        {Object.keys(data).length === 0 && <Text as="p" muted>Pas encore de données.</Text>}
      </Card>
    )
  }

  return (
    <div>
      <PageHeader title="Statistiques" />
      <KpiGrid>
        <Kpi label="Binômes actifs" value={stats.activePairs} />
      </KpiGrid>
      <Grid columns={2}>
        {block('Compétences les plus demandées', stats.mostWantedSkills)}
        {block('Mentors les plus sollicités', stats.mostSolicitedMentors)}
      </Grid>
    </div>
  )
}
