// Menu dọc bên trái cho NHÂN VIÊN (theo StaffNav.dc.html)
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import api from '../api'
import { useAuth } from '../AuthContext'
import { initials } from '../utils'
import { IconExternal, IconLogout, IconMenu } from './Icons'
import Logo from './Logo'

// NavLink cho biết link có đang mở không (isActive) → thêm class "active" (nền vàng)
function linkClass({ isActive }) {
  return isActive ? 'staff-link active' : 'staff-link'
}

export default function StaffNav() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [openCount, setOpenCount] = useState(0) // số đơn chưa xong, hiện cạnh "Đơn hàng"

  // Đếm lại mỗi lần chuyển trang (location.pathname đổi)
  useEffect(() => {
    async function loadCount() {
      try {
        const res = await api.get('/staff/orders')
        const open = res.data.filter((o) => o.status !== 'COMPLETED' && o.status !== 'CANCELLED')
        setOpenCount(open.length)
      } catch (error) {
        console.log(error)
      }
    }
    loadCount()
  }, [location.pathname])

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <>
      <Link className="staff-brand" to="/staff">
        <Logo stroke="#fffbea" />
        FreshFold
        {/* nowrap: chữ "Nhân viên" luôn nằm trên 1 dòng */}
        <span className="ff-badge ff-badge--pink" style={{ fontSize: 11, padding: '0 7px', whiteSpace: 'nowrap' }}>Nhân viên</span>
      </Link>

      <nav aria-label="Menu nhân viên" className="stack" style={{ gap: 6 }}>
        {/* end: chỉ sáng khi đúng /staff, không sáng khi đang ở /staff/orders */}
        <NavLink to="/staff" end className={linkClass}><IconMenu name="overview" /> Tổng quan</NavLink>
        <NavLink to="/staff/orders" className={linkClass}>
          <IconMenu name="orders" /> Đơn hàng {openCount > 0 && <span className="count">{openCount}</span>}
        </NavLink>
        <NavLink to="/staff/slots" className={linkClass}><IconMenu name="slots" /> Khung nhận đồ</NavLink>
        <NavLink to="/staff/services" className={linkClass}><IconMenu name="services" /> Dịch vụ &amp; giá</NavLink>
        <NavLink to="/staff/stats" className={linkClass}><IconMenu name="stats" /> Thống kê</NavLink>
        <NavLink to="/profile" className={linkClass}><IconMenu name="profile" /> Hồ sơ</NavLink>
      </nav>

      <div style={{ borderTop: '1px solid #2c3a7a', paddingTop: 18 }}>
        <Link to="/services" className="body-s" style={{ color: 'var(--Navy-200)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <IconExternal /> Xem bảng giá của khách
        </Link>
      </div>

      <div className="staff-user">
        <span className="avatar" style={{ flex: 'none', width: 40, height: 40, background: 'var(--Sun)', color: 'var(--Navy)', fontFamily: 'var(--font-display)', fontSize: 15 }}>
          {initials(user.fullName)}
        </span>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: 'block', fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.fullName}</span>
          <span style={{ display: 'block', fontSize: 12, color: 'var(--Navy-200)' }}>Nhân viên cửa hàng</span>
        </span>
        <button className="icon-btn" onClick={handleLogout} title="Đăng xuất" aria-label="Đăng xuất"><IconLogout /></button>
      </div>
    </>
  )
}
