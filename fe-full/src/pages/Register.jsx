// C2 – Đăng ký: POST /auth/register (server luôn gán vai trò CUSTOMER)
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api, { getErrorMessage, getFieldErrors } from '../api'
import Field from '../components/Field'

export default function Register() {
  // Gom 4 ô vào 1 object cho gọn
  const [form, setForm] = useState({ phone: '', password: '', fullName: '', address: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  // Sửa 1 ô: copy form cũ, thay đúng ô đó.  VD handleChange('phone', '09...')
  function handleChange(name, value) {
    setForm({ ...form, [name]: value })
  }

  async function handleSubmit(e) {
    e.preventDefault()

    // 1. Kiểm tra trước khi gửi (giống quy tắc trong RegisterRequest.java)
    const newErrors = {}
    if (!/^0\d{9}$/.test(form.phone)) newErrors.phone = 'Số điện thoại phải gồm 10 chữ số, bắt đầu bằng 0'
    if (form.password.length < 6 || form.password.length > 50) newErrors.password = 'Mật khẩu phải có từ 6 đến 50 ký tự'
    if (form.fullName.trim() === '') newErrors.fullName = 'Vui lòng nhập họ tên'
    if (form.fullName.length > 100) newErrors.fullName = 'Họ tên tối đa 100 ký tự'
    if (form.address.length > 255) newErrors.address = 'Địa chỉ tối đa 255 ký tự'
    setErrors(newErrors)
    setMessage('')
    if (Object.keys(newErrors).length > 0) return

    // 2. Gửi lên server
    setLoading(true)
    try {
      await api.post('/auth/register', form)
      // Thành công → sang trang Đăng nhập, kèm câu thông báo
      navigate('/login', { state: { success: 'Đăng ký thành công, mời bạn đăng nhập.' } })
    } catch (error) {
      // VD 409 "Số điện thoại đã được đăng ký" hoặc 400 kèm errors từng ô
      setMessage(getErrorMessage(error))
      setErrors(getFieldErrors(error))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="container" style={{ maxWidth: 560 }}>
      <form className="ff-card stack" onSubmit={handleSubmit} noValidate>
        <span className="ff-tag" style={{ alignSelf: 'flex-start' }}>Khách hàng mới</span>
        <h1 className="display-m">Đăng ký tài khoản</h1>

        <Field label="Số điện thoại *" error={errors.phone}>
          <input className="ff-input" value={form.phone} onChange={(e) => handleChange('phone', e.target.value)} placeholder="VD: 0912345678" />
        </Field>

        <Field label="Mật khẩu *" error={errors.password} help="Từ 6 đến 50 ký tự">
          <input className="ff-input" type="password" value={form.password} onChange={(e) => handleChange('password', e.target.value)} />
        </Field>

        <Field label="Họ và tên *" error={errors.fullName}>
          <input className="ff-input" value={form.fullName} onChange={(e) => handleChange('fullName', e.target.value)} />
        </Field>

        <Field label="Địa chỉ" error={errors.address} help="Dùng làm địa chỉ nhận đồ mặc định">
          <input className="ff-input" value={form.address} onChange={(e) => handleChange('address', e.target.value)} />
        </Field>

        {message && <div className="ff-alert ff-alert--error">{message}</div>}

        <button className="ff-btn ff-btn--primary" type="submit" disabled={loading}>
          {loading ? 'Đang gửi...' : 'Đăng ký'}
        </button>

        <p className="body-s center">
          Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
        </p>
      </form>
    </main>
  )
}
