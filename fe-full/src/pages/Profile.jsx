// C4 – Tài khoản: GET /users/me (xem) · PUT /users/me (sửa họ tên, địa chỉ; SĐT chỉ đọc)
// Khách hàng có thêm: menu bên trái + bảng "Lịch sử dịch vụ" (GET /orders/my)
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api, { getErrorMessage, getFieldErrors } from '../api'
import { useAuth } from '../AuthContext'
import Field from '../components/Field'
import StatusBadge from '../components/StatusBadge'
import { formatDate, formatMoney, initials } from '../utils'

export default function Profile() {
  const [phone, setPhone] = useState('')
  const [createdAt, setCreatedAt] = useState('') // ngày tạo tài khoản
  const [fullName, setFullName] = useState('')
  const [address, setAddress] = useState('')
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState('')
  const [orders, setOrders] = useState([]) // lịch sử dịch vụ (chỉ khách)
  const { user, updateUser, logout } = useAuth()
  const navigate = useNavigate()
  const isCustomer = user.role === 'CUSTOMER'

  // Chạy 1 lần khi mở trang: lấy hồ sơ mới nhất (+ lịch sử đơn nếu là khách)
  useEffect(() => {
    async function loadData() {
      try {
        const res = await api.get('/users/me')
        setPhone(res.data.phone)
        setCreatedAt(res.data.createdAt)
        setFullName(res.data.fullName)
        setAddress(res.data.address || '')
        if (res.data.role === 'CUSTOMER') {
          const res2 = await api.get('/orders/my')
          setOrders(res2.data)
        }
      } catch (error) {
        setMessage(getErrorMessage(error))
      }
    }
    loadData()
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setSuccess('')
    setMessage('')

    // 1. Kiểm tra trước khi gửi
    const newErrors = {}
    if (fullName.trim() === '') newErrors.fullName = 'Vui lòng nhập họ tên'
    if (fullName.length > 100) newErrors.fullName = 'Họ tên tối đa 100 ký tự'
    if (!/^0\d{9}$/.test(phone)) newErrors.phone = 'Số điện thoại phải gồm 10 chữ số, bắt đầu bằng 0'
    if (address.length > 255) newErrors.address = 'Địa chỉ tối đa 255 ký tự'
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    // 2. Gửi lên server
    try {
      const phoneChanged = phone !== user.phone
      const res = await api.put('/users/me', { fullName, phone, address })
      updateUser(res.data) // cập nhật tên trên Header
      setSuccess(phoneChanged ? 'Đã lưu. Lần sau đăng nhập bằng số điện thoại mới.' : 'Đã lưu thay đổi.')
    } catch (error) {
      setMessage(getErrorMessage(error))
      setErrors(getFieldErrors(error))
    }
  }

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  // Form hồ sơ (dùng cho cả khách và nhân viên)
  const profileForm = (
    <form id="profile" className="ff-card stack" onSubmit={handleSubmit} noValidate>
      <h2 className="title">Hồ sơ</h2>
      <div className="grid-2">
        <Field label="Họ và tên" error={errors.fullName}>
          <input className="ff-input" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </Field>
        <Field label="Số điện thoại" error={errors.phone} help="Dùng để đăng nhập. Đổi số thì lần sau đăng nhập bằng số mới">
          <input className="ff-input" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </Field>
      </div>
      <Field label="Địa chỉ" error={errors.address} help={isCustomer ? 'Được điền sẵn khi bạn đặt lịch' : ''}>
        <input className="ff-input" value={address} onChange={(e) => setAddress(e.target.value)} />
      </Field>

      {message && <div className="ff-alert ff-alert--error">{message}</div>}
      {success && <div className="ff-alert ff-alert--success">{success}</div>}

      <button className="ff-btn ff-btn--primary" type="submit" style={{ alignSelf: 'flex-start' }}>Lưu thay đổi</button>
    </form>
  )

  // Nhân viên: chỉ có form (đang nằm trong bố cục có menu nhân viên)
  if (!isCustomer) {
    return (
      <div className="stack" style={{ maxWidth: 720, gap: 22 }}>
        <header>
          <div className="ff-card__eyebrow">Tài khoản</div>
          <h1 className="display-m">Thông tin của bạn</h1>
        </header>
        {profileForm}
      </div>
    )
  }

  // Khách hàng: menu trái + form + lịch sử dịch vụ
  return (
    <main className="container row">
      <aside className="side" style={{ flex: '1 1 220px', minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <span className="avatar number-m" style={{ width: 52, height: 52, fontSize: 20 }}>{initials(user.fullName)}</span>
          <span>
            <span style={{ display: 'block' }}>{user.fullName}</span>
            {/* "2026-03-05T..." → "Khách hàng từ 03/2026" */}
            <span className="caption muted">Khách hàng{createdAt ? ' từ ' + createdAt.slice(5, 7) + '/' + createdAt.slice(0, 4) : ''}</span>
          </span>
        </div>
        <a href="#profile" className="current">Hồ sơ</a>
        <a href="#history">Lịch sử dịch vụ</a>
        <Link to="/orders">Đơn đang thực hiện</Link>
        <button onClick={handleLogout} style={{ color: 'var(--Danger)' }}>Đăng xuất</button>
      </aside>

      <div className="stack" style={{ flex: '999 1 640px', minWidth: 0, gap: 32 }}>
        <div className="page-head" style={{ marginBottom: 0 }}>
          <span className="ff-tag">Tài khoản</span>
          <h1 className="display-l">Thông tin của bạn</h1>
        </div>

        {profileForm}

        {/* Lịch sử dịch vụ = tất cả đơn của tôi, mới nhất trước */}
        <section id="history" className="stack">
          <div className="between">
            <h2 className="title">Lịch sử dịch vụ</h2>
            <Link className="body-s" to="/orders">Xem tất cả đơn</Link>
          </div>
          <div className="ff-tablewrap" style={{ overflowX: 'auto' }}>
            <table className="ff-table" style={{ minWidth: 640 }}>
              <thead>
                <tr><th>Mã đơn</th><th>Ngày nhận</th><th>Dịch vụ</th><th>Trạng thái</th><th className="num">Tổng</th></tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td><Link to={'/orders/' + o.id}><code>{o.code}</code></Link></td>
                    <td>{formatDate(o.slot.date)}</td>
                    <td>
                      {o.items[0].serviceName}
                      {/* Các dịch vụ còn lại ghi nhỏ bên dưới */}
                      {o.items.length > 1 && <small>{o.items.slice(1).map((i) => i.serviceName).join(', ')}</small>}
                    </td>
                    <td><StatusBadge status={o.status} label={o.statusLabel} /></td>
                    <td className="num">{formatMoney(o.totalAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {orders.length === 0 && <p className="center muted" style={{ padding: 32 }}>Bạn chưa dùng dịch vụ nào.</p>}
          </div>
        </section>
      </div>
    </main>
  )
}
