// K1 – Bảng giá: GET /services?keyword= (tìm dịch vụ) + POST /orders/estimate (tổng tạm tính)
// Dịch vụ khách chọn lưu vào "giỏ" trong localStorage → trang Đặt lịch đọc lại.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { getErrorMessage } from '../api'
import { useAuth } from '../AuthContext'
import { IconSearch } from '../components/Icons'
import { changeCart, formatMoney, formatNumber, getCart, saveCart, stepOf } from '../utils'

export default function Services() {
  const [keyword, setKeyword] = useState('')
  const [category, setCategory] = useState('') // '' = Tất cả nhóm
  const [categories, setCategories] = useState([]) // tên các nhóm, để vẽ nút lọc
  const [services, setServices] = useState([])
  const [cart, setCart] = useState(getCart) // [{ serviceId, quantity }]
  const [estimate, setEstimate] = useState(null) // { items, total } server trả về
  const [message, setMessage] = useState('')
  const { user } = useAuth()

  // Lấy danh sách tên nhóm 1 lần (từ toàn bộ dịch vụ, không trùng)
  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await api.get('/services')
        const names = []
        for (const s of res.data) {
          if (s.category && !names.includes(s.category)) names.push(s.category)
        }
        setCategories(names)
      } catch (error) {
        console.log(error)
      }
    }
    loadCategories()
  }, [])

  // Tải bảng giá mỗi khi ô tìm kiếm hoặc nhóm thay đổi (server lọc)
  useEffect(() => {
    async function loadServices() {
      try {
        const res = await api.get('/services', { params: { keyword: keyword, category: category } })
        setServices(res.data)
      } catch (error) {
        setMessage(getErrorMessage(error))
      }
    }
    loadServices()
  }, [keyword, category])

  // Tính tiền tạm mỗi khi giỏ thay đổi. Tiền do SERVER tính, FE không tự cộng.
  useEffect(() => {
    async function loadEstimate() {
      if (cart.length === 0) {
        setEstimate(null)
        return
      }
      try {
        const res = await api.post('/orders/estimate', { items: cart })
        setEstimate(res.data)
        setMessage('')
      } catch (error) {
        setMessage(getErrorMessage(error))
      }
    }
    loadEstimate()
  }, [cart])

  // Số lượng hiện tại của 1 dịch vụ trong giỏ (chưa chọn = 0)
  function getQty(serviceId) {
    const item = cart.find((i) => i.serviceId === serviceId)
    return item ? item.quantity : 0
  }

  // Bấm + / − : đổi số lượng, lưu giỏ vào state + localStorage
  function updateQty(serviceId, quantity) {
    const newCart = changeCart(cart, serviceId, quantity)
    setCart(newCart)
    saveCart(newCart)
  }

  function clearCart() {
    setCart([])
    saveCart([])
  }

  return (
    <>
      <header style={{ background: 'var(--White)', borderBottom: '2px solid var(--Navy)' }}>
        <div className="container" style={{ paddingBottom: 40 }}>
          <div className="page-head" style={{ marginBottom: 0 }}>
            <span className="ff-tag">Dịch vụ &amp; bảng giá</span>
            <h1 className="display-l">Chọn đồ cần giặt, phần tính giá để chúng tôi lo.</h1>
            <p className="body-l muted">Thêm dịch vụ và số lượng để xem tổng tạm tính.</p>
          </div>
        </div>
      </header>

      <main className="container row">
        <div className="col-main">
          <div className="ff-toolbar" style={{ alignItems: 'center' }}>
            {/* Ô tìm kiếm có kính lúp bên trái */}
            <label style={{ flex: '1 1 240px', minWidth: 0, position: 'relative' }}>
              <span className="search-icon"><IconSearch /></span>
              <input
                className="ff-input"
                type="search"
                placeholder="Tìm: giặt, chăn, là…"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                style={{ borderRadius: 999, paddingLeft: 46 }}
              />
            </label>
            {/* Nút lọc theo nhóm */}
            <button className="ff-chip" aria-pressed={category === ''} onClick={() => setCategory('')}>Tất cả</button>
            {categories.map((c) => (
              <button key={c} className="ff-chip" aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>
            ))}
          </div>

          <div className="ff-tablewrap" style={{ overflowX: 'auto' }}>
            <table className="ff-table" style={{ minWidth: 600 }}>
              <thead>
                <tr>
                  <th>Dịch vụ</th>
                  <th>Đơn vị</th>
                  <th>Thời gian</th>
                  <th className="num">Đơn giá</th>
                  <th style={{ textAlign: 'center' }}>Số lượng</th>
                </tr>
              </thead>
              <tbody>
                {services.map((s) => {
                  const qty = getQty(s.id)
                  const step = stepOf(s.unit)
                  return (
                    <tr key={s.id}>
                      <td>{s.name}<small>{s.code}{s.category ? ' · ' + s.category : ''}</small></td>
                      <td>{s.unit}</td>
                      <td>{s.processingHours} giờ</td>
                      <td className="num">{formatMoney(s.unitPrice)} / {s.unit}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                          <button className="qty" disabled={qty === 0} onClick={() => updateQty(s.id, qty - step)} aria-label={'Bớt ' + s.name}>−</button>
                          <span className="number-m" style={{ fontSize: 20, minWidth: 48, textAlign: 'center' }}>{formatNumber(qty)}</span>
                          <button className="qty qty--plus" onClick={() => updateQty(s.id, qty + step)} aria-label={'Thêm ' + s.name}>+</button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {services.length === 0 && (
              <p className="center muted" style={{ padding: 32 }}>Không có dịch vụ nào khớp với “{keyword}”.</p>
            )}
          </div>
          <p className="caption muted">Dịch vụ tính theo kg tăng/giảm mỗi lần 0,5 kg.</p>
        </div>

        {/* Ô tạm tính bên phải */}
        <aside className="col-side ff-card ff-card--pink">
          <div className="ff-card__eyebrow">Tạm tính của bạn</div>
          <h2 className="ff-card__title" style={{ fontSize: 28 }}>
            {cart.length === 0 ? 'Chưa chọn dịch vụ nào' : cart.length + ' dịch vụ'}
          </h2>

          {estimate && estimate.items.map((item) => (
            <div key={item.serviceId} className="body-s between muted">
              <span>{item.serviceName}, {formatNumber(item.quantity)} {item.unit}</span>
              <span>{formatMoney(item.lineTotal)}</span>
            </div>
          ))}
          {cart.length === 0 && <p className="body-s muted">Bấm + cạnh dịch vụ để thêm.</p>}

          {message && <div className="ff-alert ff-alert--error">{message}</div>}

          <div className="between" style={{ borderTop: '2px solid var(--Navy)', paddingTop: 12 }}>
            <span>Tổng tạm tính</span>
            <span className="number-l" style={{ fontSize: 32 }}>{formatMoney(estimate ? estimate.total : 0)}</span>
          </div>

          {/* Nhân viên không đặt lịch được → ẩn nút */}
          {(!user || user.role === 'CUSTOMER') && (
            cart.length > 0
              ? <Link className="ff-btn ff-btn--primary" to="/booking">Tiếp tục đặt lịch</Link>
              : <button className="ff-btn ff-btn--primary" disabled>Tiếp tục đặt lịch</button>
          )}
          {cart.length > 0 && <button className="link-btn body-s" onClick={clearCart}>Bỏ chọn tất cả</button>}
          <p className="caption muted">Giá được chốt tại thời điểm bạn đặt lịch.</p>
        </aside>
      </main>
    </>
  )
}
