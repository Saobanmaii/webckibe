// Khung chung của mọi trang. <Outlet /> = chỗ hiện trang con (khai báo trong App.jsx)
// Nhân viên: menu dọc bên trái. Khách / chưa đăng nhập: Header ở trên.
import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import Footer from './Footer'
import Header from './Header'
import StaffNav from './StaffNav'

export default function Layout() {
  const { user } = useAuth()
  const location = useLocation()

  // Chuyển sang trang khác → cuộn về đầu trang (React Router không tự làm việc này).
  // Link có # (VD "/#hoi") thì để Trang chủ tự cuộn tới đúng mục.
  useEffect(() => {
    if (!location.hash) {
      window.scrollTo(0, 0)
    }
  }, [location.pathname, location.hash])

  if (user && user.role === 'STAFF') {
    return (
      <div className="ff staff-layout">
        <aside className="staff-aside">
          <StaffNav />
        </aside>
        <main className="staff-main">
          <Outlet />
        </main>
      </div>
    )
  }

  return (
    // site-layout: trang ngắn thì phần giữa tự giãn ra → footer luôn nằm sát đáy màn hình
    <div className="ff site-layout">
      <Header />
      <div className="site-content">
        <Outlet />
      </div>
      <Footer />
    </div>
  )
}
