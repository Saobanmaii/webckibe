// C1 – Đăng nhập: POST /auth/login
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import api, { getErrorMessage, getFieldErrors } from '../api'
import { useAuth } from '../AuthContext'
import Field from '../components/Field'

export default function Login() {
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({}) // lỗi dưới từng ô
  const [message, setMessage] = useState('') // lỗi chung
  const [loading, setLoading] = useState(false)

  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  // Trang Đăng ký chuyển sang đây kèm câu "Đăng ký thành công..."
  const successText = location.state ? location.state.success : ''
  // ProtectedRoute chuyển sang đây kèm "from" = trang đang định vào (VD "/orders")
  const from = location.state ? location.state.from : ''

  async function handleSubmit(e) {
    e.preventDefault() // chặn trình duyệt tải lại trang khi submit form

    // 1. Kiểm tra trước khi gửi
    const newErrors = {}
    if (!/^0\d{9}$/.test(phone)) newErrors.phone = 'Số điện thoại phải gồm 10 chữ số, bắt đầu bằng 0'
    if (password.length < 6) newErrors.password = 'Mật khẩu phải có ít nhất 6 ký tự'
    setErrors(newErrors)
    setMessage('')
    if (Object.keys(newErrors).length > 0) return

    // 2. Gửi lên server
    setLoading(true)
    try {
      const res = await api.post('/auth/login', { phone, password })
      login(res.data.token, res.data.user)
      // Có trang đang định vào → quay lại trang đó; không có → chuyển theo vai trò
      if (from) {
        navigate(from)
      } else if (res.data.user.role === 'STAFF') {
        navigate('/staff/orders')
      } else {
        navigate('/services')
      }
    } catch (error) {
      // 3. Hiện lý do server từ chối
      setMessage(getErrorMessage(error))
      setErrors(getFieldErrors(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="container" style={{ maxWidth: 480 }}>
      <form className="ff-card stack" onSubmit={handleSubmit} noValidate>
        <span className="ff-tag" style={{ alignSelf: 'flex-start' }}>Chào mừng trở lại</span>
        <h1 className="display-m">Đăng nhập</h1>

        {successText && <div className="ff-alert ff-alert--success">{successText}</div>}

        <Field label="Số điện thoại" error={errors.phone}>
          <input className="ff-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="VD: 0911111111" />
        </Field>

        <Field label="Mật khẩu" error={errors.password}>
          <input className="ff-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>

        {message && <div className="ff-alert ff-alert--error">{message}</div>}

        <button className="ff-btn ff-btn--primary" type="submit" disabled={loading}>
          {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>

        <p className="body-s center">
          Chưa có tài khoản? <Link to="/register">Đăng ký</Link>
        </p>
      </form>
    </main>
  )
}
