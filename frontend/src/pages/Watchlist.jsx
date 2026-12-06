import { Film, Star } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { api, STATUSES } from '@/lib/api'

const SORTS = [
  { value: 'newest', label: 'Recently added' },
  { value: 'name', label: 'Name' },
  { value: 'rating', label: 'Rating' },
  { value: 'year', label: 'Release year' },
  { value: 'length', label: 'Length' },
]

function StatusBadge({ status }) {
  const { label, badge } = STATUSES.find((s) => s.value === status)
  return <Badge variant={badge}>{label}</Badge>
}

export default function Watchlist() {
  const [movies, setMovies] = useState([])
  const [genres, setGenres] = useState([])
  const [status, setStatus] = useState('all')
  const [genreId, setGenreId] = useState('all')
  const [sort, setSort] = useState('newest')
  const [search, setSearch] = useState('')

  useEffect(() => {
    api('/genres').then(setGenres)
  }, [])

  // Reload the movies whenever a filter changes
  useEffect(() => {
    const params = new URLSearchParams({ sort })
    if (status !== 'all') params.set('status', status)
    if (genreId !== 'all') params.set('genre_id', genreId)
    if (search) params.set('search', search)
    api(`/movies?${params}`).then(setMovies)
  }, [status, genreId, sort, search])

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Watchlist</h1>
        <Button asChild>
          <Link to="/movies/new">Add movie</Link>
        </Button>
      </div>

      <Tabs value={status} onValueChange={setStatus}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          {STATUSES.map((s) => (
            <TabsTrigger key={s.value} value={s.value}>
              {s.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex flex-wrap gap-2">
        <Input placeholder="Search by name..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-60" />
        <Select value={genreId} onValueChange={setGenreId}>
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All genres</SelectItem>
            {genres.map((g) => (
              <SelectItem key={g.genre_id} value={String(g.genre_id)}>
                {g.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger className="w-52">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORTS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                Sort: {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {movies.length === 0 && <p className="text-muted-foreground">No movies found.</p>}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {movies.map((movie) => (
          <Link key={movie.movie_id} to={`/movies/${movie.movie_id}`}>
            <Card className="h-full gap-0 overflow-hidden py-0 transition-shadow hover:shadow-md">
              {movie.image ? (
                <img src={movie.image} alt={movie.name} className="aspect-2/3 w-full object-cover" />
              ) : (
                <div className="flex aspect-2/3 items-center justify-center bg-muted">
                  <Film className="size-10 text-muted-foreground" />
                </div>
              )}
              <CardContent className="grid gap-1 p-3">
                <p className="font-medium leading-tight">{movie.name}</p>
                <p className="text-sm text-muted-foreground">
                  {movie.release_year} · {movie.length} min · {movie.genre}
                </p>
                <div className="flex items-center justify-between">
                  <StatusBadge status={movie.status} />
                  {movie.user_rating && (
                    <span className="flex items-center gap-1 text-sm">
                      <Star className="size-4" /> {movie.user_rating}/10
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
