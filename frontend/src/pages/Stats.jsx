import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'

function formatMinutes(minutes) {
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`
}

function StatCard({ title, value, description }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{title}</CardDescription>
        <CardTitle className="text-2xl">{value}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
    </Card>
  )
}

export default function Stats() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [leaderboard, setLeaderboard] = useState([])

  useEffect(() => {
    api('/stats').then(setStats)
    api('/leaderboard').then(setLeaderboard)
  }, [])

  if (!stats) return null
  const { summary, by_status, by_genre } = stats

  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold">My Stats</h1>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard
          title="Movies watched"
          value={summary.total_movies_watched}
          description={`${by_status['planning to watch'] ?? 0} planned, ${by_status.dropped ?? 0} dropped`}
        />
        <StatCard
          title="Time watched"
          value={formatMinutes(summary.total_minutes_watched)}
          description={`${summary.total_minutes_watched} minutes`}
        />
        <StatCard title="Most viewed genre" value={summary.most_viewed_genre ?? '-'} />
        <StatCard title="Average rating" value={summary.average_rating ? `${summary.average_rating} / 10` : '-'} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>By genre</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Genre</TableHead>
                <TableHead>Movies on list</TableHead>
                <TableHead>Watched</TableHead>
                <TableHead>Time watched</TableHead>
                <TableHead>Average rating</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {by_genre.map((row) => (
                <TableRow key={row.genre}>
                  <TableCell>{row.genre}</TableCell>
                  <TableCell>{row.movies}</TableCell>
                  <TableCell>{row.watched}</TableCell>
                  <TableCell>{formatMinutes(row.minutes_watched)}</TableCell>
                  <TableCell>{row.average_rating ?? '-'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Leaderboard</CardTitle>
          <CardDescription>Everyone's stats, ranked by time watched.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>#</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Movies watched</TableHead>
                <TableHead>Time watched</TableHead>
                <TableHead>Most viewed genre</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leaderboard.map((row, i) => (
                <TableRow key={row.username} className={row.username === user.username ? 'font-semibold' : ''}>
                  <TableCell>{i + 1}</TableCell>
                  <TableCell>
                    {row.personal_name} <span className="text-muted-foreground">@{row.username}</span>
                  </TableCell>
                  <TableCell>{row.total_movies_watched}</TableCell>
                  <TableCell>{formatMinutes(row.total_minutes_watched)}</TableCell>
                  <TableCell>{row.most_viewed_genre ?? '-'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
