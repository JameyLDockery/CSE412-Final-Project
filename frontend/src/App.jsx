import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import Layout from '@/components/Layout'
import { AuthProvider } from '@/lib/auth'
import Login from '@/pages/Login'
import MovieForm from '@/pages/MovieForm'
import Profile from '@/pages/Profile'
import Register from '@/pages/Register'
import Stats from '@/pages/Stats'
import Watchlist from '@/pages/Watchlist'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Pages inside Layout require the user to be logged in */}
          <Route element={<Layout />}>
            <Route index element={<Watchlist />} />
            <Route path="movies/new" element={<MovieForm />} />
            <Route path="movies/:id" element={<MovieForm />} />
            <Route path="stats" element={<Stats />} />
            <Route path="profile" element={<Profile />} />
          </Route>

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
