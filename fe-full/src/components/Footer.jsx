// Chân trang 4 cột (theo Main.dc.html), hiện ở mọi trang của khách
import { Link } from 'react-router-dom'
import { SHOP_ADDRESS, SHOP_HOURS, SHOP_PHONE } from '../utils'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__grid">
        <div className="stack" style={{ gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <svg width="30" height="30" viewBox="0 0 28 28" aria-hidden="true"><circle cx="11" cy="16" r="9" fill="#ffe14d" /><circle cx="21" cy="8" r="5" fill="#ff6fae" /></svg>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--Cream)' }}>FreshFold</span>
            <span className="ff-badge ff-badge--sun" style={{ fontSize: 12 }}>Giặt sấy</span>
          </div>
          <p className="body-s">Giặt là, nhận đồ tận nơi theo khung giờ bạn chọn. {SHOP_ADDRESS}</p>
        </div>

        <div className="site-footer__col">
          <span className="site-footer__title">Giặt sấy</span>
          <Link to="/services">Đặt lịch lấy đồ</Link>
          <Link to="/services">Bảng giá</Link>
          <Link to="/#cach">Cách hoạt động</Link>
        </div>

        <div className="site-footer__col">
          <span className="site-footer__title">Tài khoản</span>
          <Link to="/orders">Theo dõi đơn</Link>
          <Link to="/profile">Hồ sơ &amp; địa chỉ</Link>
          <Link to="/#hoi">Hỏi đáp</Link>
        </div>

        <div className="site-footer__col body-s">
          <span className="site-footer__title">Giờ lấy đồ</span>
          <span>Mỗi ngày, {SHOP_HOURS.replace(' mỗi ngày', '')}</span>
          <span>Theo khung giờ trên lịch</span>
          <a href={'tel:' + SHOP_PHONE}>{SHOP_PHONE}</a>
        </div>
      </div>

      <div className="site-footer__bottom caption">
        <span>© 2026 FreshFold</span>
        {/* Cuộn lên đầu trang */}
        <button className="link-btn" style={{ color: 'inherit', textDecoration: 'none' }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          Về đầu trang
        </button>
      </div>
    </footer>
  )
}
