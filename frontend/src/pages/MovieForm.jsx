import { Film } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { api, STATUSES } from '@/lib/api'

const EMPTY_MOVIE = {
  name: '',
  image: '',
  release_year: '',
  length: '',
  genre_id: '',
  status: 'planning to watch',
  user_rating: 'none',
  user_comments: '',
}

// Used for both adding a movie (/movies/new) and viewing/editing one (/movies/:id)
export default function MovieForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY_MOVIE)
  const [genres, setGenres] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    api('/genres').then(setGenres)
  }, [])

  useEffect(() => {
    if (!id) {
      setForm(EMPTY_MOVIE)
      return
    }
    api(`/movies/${id}`)
      .then((movie) =>
        // Form inputs work with strings, so convert numbers and nulls
        setForm({
          ...movie,
          image: movie.image ?? '',
          user_comments: movie.user_comments ?? '',
          genre_id: String(movie.genre_id),
          user_rating: movie.user_rating ? String(movie.user_rating) : 'none',
        }),
      )
      .catch((err) => setError(err.message))
  }, [id])

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  function updateStatus(status) {
    // Movies you're planning to watch can't have a rating
    setForm({ ...form, status, user_rating: status === 'planning to watch' ? 'none' : form.user_rating })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.genre_id) return setError('Please pick a genre.')
    const body = {
      name: form.name,
      image: form.image || null,
      release_year: Number(form.release_year),
      length: Number(form.length),
      genre_id: Number(form.genre_id),
      status: form.status,
      user_rating: form.user_rating === 'none' ? null : Number(form.user_rating),
      user_comments: form.user_comments || null,
    }
    try {
      if (id) await api(`/movies/${id}`, { method: 'PUT', body })
      else await api('/movies', { method: 'POST', body })
      navigate('/')
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete() {
    if (!confirm(`Remove "${form.name}" from your watchlist?`)) return
    try {
      await api(`/movies/${id}`, { method: 'DELETE' })
      navigate('/')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Card className="mx-auto max-w-3xl">
      <CardHeader>
        <CardTitle>{id ? 'Movie details' : 'Add a movie'}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6 sm:flex-row">
        <div className="w-40 shrink-0">
          {form.image ? (
            <img src={form.image} alt="Poster" className="aspect-2/3 w-full rounded-md object-cover" />
          ) : (
            <div className="flex aspect-2/3 items-center justify-center rounded-md bg-muted">
              <Film className="size-10 text-muted-foreground" />
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="grid flex-1 gap-4 sm:grid-cols-2">
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" value={form.name} onChange={update} required maxLength={100} />
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="image">Poster image URL</Label>
            <Input id="image" name="image" type="url" value={form.image} onChange={update} placeholder="https://..." />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="release_year">Release year</Label>
            <Input id="release_year" name="release_year" type="number" min={1888} max={2100} value={form.release_year} onChange={update} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="length">Length (minutes)</Label>
            <Input id="length" name="length" type="number" min={1} value={form.length} onChange={update} required />
          </div>
          <div className="grid gap-2">
            <Label>Genre</Label>
            <Select value={form.genre_id} onValueChange={(genre_id) => setForm({ ...form, genre_id })}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Pick a genre" />
              </SelectTrigger>
              <SelectContent>
                {genres.map((g) => (
                  <SelectItem key={g.genre_id} value={String(g.genre_id)}>
                    {g.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Status</Label>
            <Select value={form.status} onValueChange={updateStatus}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Rating</Label>
            <Select
              value={form.user_rating}
              onValueChange={(user_rating) => setForm({ ...form, user_rating })}
              disabled={form.status === 'planning to watch'}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No rating</SelectItem>
                {[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map((n) => (
                  <SelectItem key={n} value={String(n)}>
                    {n} / 10
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="user_comments">Comments</Label>
            <Textarea id="user_comments" name="user_comments" value={form.user_comments} onChange={update} />
          </div>

          {error && <p className="text-sm text-destructive sm:col-span-2">{error}</p>}

          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit">{id ? 'Save changes' : 'Add to watchlist'}</Button>
            <Button type="button" variant="outline" onClick={() => navigate('/')}>
              Cancel
            </Button>
            {id && (
              <Button type="button" variant="destructive" className="ml-auto" onClick={handleDelete}>
                Delete
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
