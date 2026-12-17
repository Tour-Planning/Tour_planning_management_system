import { Outlet } from 'react-router-dom'
import { useLocation } from 'react-router-dom'
import Navbar from '../components/common/Navbar'
import Footer from '../components/common/Footer'

export default function PublicLayout() {
  const { pathname } = useLocation()
  const isRegisterPage = pathname === '/register'

  return (
    <div className="flex min-h-screen flex-col">
      {!isRegisterPage && <Navbar />}
      <main className="flex-1"><Outlet /></main>
      {!isRegisterPage && <Footer />}
    </div>
  )
}