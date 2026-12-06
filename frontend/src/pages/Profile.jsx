import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'

export default function Profile() {
  const { user, setUser, logout } = useAuth()
  const [form, setForm] = useState({
    username: user.username,
    personal_name: user.personal_name,
    email: user.email,
    password: '',
  })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    setError('')
    try {
      // Leaving the password blank keeps the current one
      setUser(await api('/me', { method: 'PUT', body: { ...form, password: form.password || null } }))
      setForm({ ...form, password: '' })
      setMessage('Profile saved.')
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete() {
    if (!confirm('Delete your account and your whole watchlist? This cannot be undone.')) return
    await api('/me', { method: 'DELETE' })
    logout()
  }

  return (
    <div className="mx-auto grid max-w-md gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="username">Username</Label>
              <Input id="username" name="username" value={form.username} onChange={update} required minLength={3} maxLength={30} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="personal_name">Name</Label>
              <Input id="personal_name" name="personal_name" value={form.personal_name} onChange={update} required maxLength={50} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" value={form.email} onChange={update} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">New password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={update}
                minLength={8}
                placeholder="Leave blank to keep your current password"
              />
            </div>
            {message && <p className="text-sm text-muted-foreground">{message}</p>}
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit">Save</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Delete account</CardTitle>
          <CardDescription>Permanently removes your account and every movie on your watchlist.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={handleDelete}>
            Delete my account
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
