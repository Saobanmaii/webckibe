// Thanh menu trên cùng cho KHÁCH và người CHƯA đăng nhập – làm đúng theo Header.dc.html
// Dịch vụ → trang chọn dịch vụ · Bảng giá / Cách hoạt động / Giờ lấy đồ / Hỏi đáp → các mục của Trang chủ
// Đơn hàng → Đơn của tôi · ô tròn: đã đăng nhập → Tài khoản (có nút Đăng xuất), chưa → Đăng nhập
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import { initials, SHOP_PHONE } from '../utils'
import { IconPhone, IconUser } from './Icons'
import Logo from './Logo'

export default function Header() {
  const { user } = useAuth()

  return (
    <nav className="site-header" aria-label="Điều hướng chính">
      <div className="site-header__inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Link className="ff-nav__brand" to="/">
            <Logo />
            FreshFold
          </Link>
          <span className="ff-badge ff-badge--sun" style={{ fontSize: 12 }}>Giặt sấy</span>
        </div>

        <div className="ff-nav__links">
          <NavLink to="/services">Dịch vụ</NavLink>
          {/* "/#gia" = Trang chủ, mục có id="gia" */}
          <Link to="/#gia">Bảng giá</Link>
          <Link to="/#cach">Cách hoạt động</Link>
          <Link to="/#gio">Giờ lấy đồ</Link>
          <Link to="/#hoi">Hỏi đáp</Link>
          <NavLink to="/orders">Đơn hàng</NavLink>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <a className="round-btn round-btn--sun" href={'tel:' + SHOP_PHONE} title={'Gọi ' + SHOP_PHONE}>
            <IconPhone />
          </a>
          {user ? (
            <NavLink className="round-btn round-btn--pink" to="/profile" title={'Tài khoản của ' + user.fullName}>
              {initials(user.fullName)}
            </NavLink>
          ) : (
            <NavLink className="round-btn" to="/login" title="Đăng nhập">
              <IconUser />
            </NavLink>
          )}
          <Link className="ff-btn ff-btn--primary" to="/services" style={{ minHeight: 44 }}>Đặt lịch lấy đồ</Link>
        </div>
      </div>
    </nav>
  )
}
