// K2 – Đặt lịch (3 bước): ① dịch vụ + số lượng  ② chọn khung nhận đồ  ③ địa chỉ, ghi chú → Xác nhận
// API: POST /orders/estimate (tạm tính), GET /slots (khung), POST /orders (đặt đơn)
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api, { getErrorMessage, getFieldErrors } from '../api'
import { useAuth } from '../AuthContext'
import Field from '../components/Field'
import { IconPin } from '../components/Icons'
import { changeCart, formatDate, formatMoney, formatNumber, formatTime, getCart, saveCart, stepOf, toInputDate } from '../utils'

// "2026-12-17" → "T5" (hôm nay thì ghi "Hôm nay")
function dayOfWeek(dateText) {
  if (dateText === toInputDate(new Date())) return 'Hôm nay'
  const names = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
  return names[new Date(dateText + 'T00:00:00').getDay()]
}

// Dòng chữ nhỏ dưới giờ của 1 khung
function slotText(slot) {
  if (!slot.active) return 'Đã đóng · trống ' + slot.remaining + '/' + slot.maxOrders
  if (slot.available && slot.remaining <= 2) return 'Chỉ còn ' + slot.remaining + ' chỗ'
  if (slot.available) return 'Còn ' + slot.remaining + '/' + slot.maxOrders + ' chỗ'
  if (slot.remaining === 0) return 'Hết chỗ'
  return 'Đã qua giờ'
}

export default function Booking() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [cart, setCart] = useState(getCart)
  const [estimate, setEstimate] = useState(null)
  const [slots, setSlots] = useState([])
  const [services, setServices] = useState([]) // để biết thời gian xử lý của từng dịch vụ
  const [selectedDate, setSelectedDate] = useState('') // ngày đang xem
  const [slotId, setSlotId] = useState(null) // khung đã chọn
  const [pickupAddress, setPickupAddress] = useState(user.address || '') // điền sẵn từ hồ sơ
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  // Tải danh sách khung (mặc định server trả hôm nay → 7 ngày tới)
  async function loadSlots() {
    try {
      const res = await api.get('/slots')
      setSlots(res.data)
    } catch (error) {
      setMessage(getErrorMessage(error))
    }
  }

  useEffect(() => {
    loadSlots()
    async function loadServices() {
      try {
        const res = await api.get('/services')
        setServices(res.data)
      } catch (error) {
        console.log(error)
      }
    }
    loadServices()
  }, [])

  // Tạm tính lại mỗi khi giỏ thay đổi
  useEffect(() => {
    async function loadEstimate() {
      if (cart.length === 0) {
        setEstimate(null)
        return
      }
      try {
        const res = await api.post('/orders/estimate', { items: cart })
        setEstimate(res.data)
        setMessage('') // tính được rồi → xóa lỗi cũ (nếu có)
      } catch (error) {
        // VD 409 "Dịch vụ ... hiện đã ngừng cung cấp" → hiện lý do, bỏ tổng tiền cũ
        setEstimate(null)
        setMessage(getErrorMessage(error))
      }
    }
    loadEstimate()
  }, [cart])

  function updateQty(serviceId, quantity) {
    const newCart = changeCart(cart, serviceId, quantity)
    setCart(newCart)
    saveCart(newCart)
  }

  // Danh sách ngày (không trùng) có khung
  const dates = []
  for (const s of slots) {
    if (!dates.includes(s.date)) dates.push(s.date)
  }
  const currentDate = selectedDate || dates[0] // chưa bấm ngày nào thì xem ngày đầu tiên
  const daySlots = slots.filter((s) => s.date === currentDate)
  const selectedSlot = slots.find((s) => s.id === slotId)

  // Dự kiến xong = giờ kết thúc khung + thời gian xử lý LÂU NHẤT trong các dịch vụ đã chọn
  let doneText = '—'
  if (selectedSlot) {
    let maxHours = 0
    for (const item of cart) {
      const service = services.find((s) => s.id === item.serviceId)
      if (service && service.processingHours > maxHours) maxHours = service.processingHours
    }
    const done = new Date(selectedSlot.date + 'T' + selectedSlot.endTime)
    done.setHours(done.getHours() + maxHours)
    doneText = formatDate(toInputDate(done)) + ', ' + String(done.getHours()).padStart(2, '0') + ':' + String(done.getMinutes()).padStart(2, '0')
  }

  // Bước đang làm (tô vàng nút bước): chưa chọn khung → 2, chưa nhập địa chỉ → 3, đủ rồi → 4
  let step = 4
  if (!slotId) step = 2
  else if (pickupAddress.trim() === '') step = 3

  async function handleSubmit() {
    setMessage('')

    // 1. Kiểm tra trước khi gửi
    const newErrors = {}
    if (!slotId) newErrors.slotId = 'Vui lòng chọn khung nhận đồ'
    if (pickupAddress.trim() === '') newErrors.pickupAddress = 'Vui lòng nhập địa chỉ nhận đồ'
    if (pickupAddress.length > 255) newErrors.pickupAddress = 'Địa chỉ tối đa 255 ký tự'
    if (note.length > 500) newErrors.note = 'Ghi chú tối đa 500 ký tự'
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    // 2. Gửi lên server
    setLoading(true)
    try {
      const res = await api.post('/orders', { slotId, pickupAddress, note, items: cart })
      saveCart([]) // đặt xong → xóa giỏ
      navigate('/booking/success/' + res.data.id)
    } catch (error) {
      // VD 409 "Khung giờ này đã đủ số đơn, vui lòng chọn khung khác"
      setMessage(getErrorMessage(error))
      setErrors(getFieldErrors(error))
      loadSlots() // tải lại số chỗ còn lại mới nhất
    } finally {
      setLoading(false)
    }
  }

  // Giỏ trống → không có gì để đặt
  if (cart.length === 0) {
    return (
      <main className="container" style={{ maxWidth: 640 }}>
        <div className="ff-card stack center">
          <h1 className="display-m">Bạn chưa chọn dịch vụ nào</h1>
          <p className="muted">Hãy chọn dịch vụ và số lượng ở Bảng giá trước.</p>
          <Link className="ff-btn ff-btn--primary" to="/services">Đến Bảng giá</Link>
        </div>
      </main>
    )
  }

  return (
    <main className="container">
      <div className="page-head">
        <span className="ff-tag">Đặt lịch nhận đồ</span>
        <h1 className="display-l">Khi nào chúng tôi ghé lấy đồ?</h1>
      </div>

      {/* Hàng nút bước: bấm để cuộn tới phần tương ứng (href="#id") */}
      <nav aria-label="Các bước đặt lịch" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 28 }}>
        <a href="#b-dich-vu" className={step === 1 ? 'ff-chip step-chip current' : 'ff-chip step-chip'}><span className="number-m">1</span> Dịch vụ</a>
        <a href="#b-khung" className={step === 2 ? 'ff-chip step-chip current' : 'ff-chip step-chip'}><span className="number-m">2</span> Ngày &amp; khung giờ</a>
        <a href="#b-dia-chi" className={step === 3 ? 'ff-chip step-chip current' : 'ff-chip step-chip'}><span className="number-m">3</span> Địa chỉ</a>
        <a href="#b-tom-tat" className={step === 4 ? 'ff-chip step-chip current' : 'ff-chip step-chip'}>Xem tóm tắt &amp; xác nhận</a>
      </nav>

      <div className="row">
        <div className="col-main" style={{ gap: 28 }}>
          {/* ① Dịch vụ */}
          <section id="b-dich-vu" className="ff-card stack">
            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              <span className="stepno">1</span>
              <h2 className="title">Dịch vụ đã chọn</h2>
            </div>
            {/* Danh sách lấy từ GIỎ + bảng giá (không lấy từ tạm tính), để dịch vụ lỗi vẫn hiện và bỏ ra được */}
            {services.length > 0 && cart.map((item) => {
              const service = services.find((s) => s.id === item.serviceId) // bảng giá chỉ có dịch vụ đang cung cấp
              if (!service) {
                return (
                  <div key={item.serviceId} className="ff-alert ff-alert--error between" style={{ alignItems: 'center' }}>
                    <span>Có 1 dịch vụ trong giỏ đã ngừng cung cấp.</span>
                    <button className="ff-btn ff-btn--danger ff-btn--sm" onClick={() => updateQty(item.serviceId, 0)}>Bỏ khỏi đơn</button>
                  </div>
                )
              }
              const step = stepOf(service.unit)
              return (
                <div key={item.serviceId} className="between" style={{ alignItems: 'center', flexWrap: 'wrap', padding: '12px 16px', border: '2px solid var(--Navy)', borderRadius: 16, background: 'var(--Sun-100)' }}>
                  <span>
                    {service.name}
                    <span className="body-s muted" style={{ display: 'block' }}>{formatMoney(service.unitPrice)} / {service.unit}</span>
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <button className="qty" onClick={() => updateQty(item.serviceId, item.quantity - step)} aria-label="Bớt">−</button>
                    <span className="number-m" style={{ fontSize: 20, minWidth: 64, textAlign: 'center' }}>{formatNumber(item.quantity)} {service.unit}</span>
                    <button className="qty qty--plus" onClick={() => updateQty(item.serviceId, item.quantity + step)} aria-label="Thêm">+</button>
                  </div>
                </div>
              )
            })}
            <Link className="body-s" to="/services">+ Thêm dịch vụ khác</Link>
          </section>

          {/* ② Khung nhận đồ */}
          <section id="b-khung" className="ff-card stack">
            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              <span className="stepno">2</span>
              <h2 className="title">Ngày và khung giờ nhận đồ</h2>
            </div>

            {dates.length === 0 && <p className="muted">Chưa có khung nhận đồ nào trong 7 ngày tới.</p>}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {dates.map((d) => (
                <button key={d} className="day" aria-pressed={d === currentDate} onClick={() => setSelectedDate(d)}>
                  <span className="caption">{dayOfWeek(d)}</span>
                  <span className="number-m" style={{ fontSize: 20 }}>{d.slice(8, 10)}/{d.slice(5, 7)}</span>
                </button>
              ))}
            </div>
            <p className="caption muted">Số chỗ còn lại cập nhật theo thời gian thực. Khung đầy, đã qua giờ hoặc đã đóng sẽ bị làm mờ.</p>

            <div className="ff-slots">
              {daySlots.map((s) => (
                <button
                  key={s.id}
                  className={s.available && s.remaining <= 2 ? 'ff-slot ff-slot--low' : 'ff-slot'}
                  aria-pressed={s.id === slotId}
                  disabled={!s.available} // khung đầy / đã qua giờ → làm mờ, không bấm được
                  onClick={() => setSlotId(s.id)}
                >
                  <span className="ff-slot__time">{formatTime(s.startTime)} – {formatTime(s.endTime)}</span>
                  <span className="ff-slot__left">{slotText(s)}</span>
                </button>
              ))}
            </div>
            {errors.slotId && <div className="ff-alert ff-alert--error">{errors.slotId}</div>}
          </section>

          {/* ③ Địa chỉ + ghi chú */}
          <section id="b-dia-chi" className="ff-card stack">
            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              <span className="stepno">3</span>
              <h2 className="title">Địa chỉ và ghi chú</h2>
            </div>
            <Field label="Địa chỉ nhận đồ * (điền sẵn từ hồ sơ, sửa được)" error={errors.pickupAddress}>
              <span style={{ position: 'relative', display: 'block' }}>
                <span className="search-icon"><IconPin /></span>
                <input className="ff-input" value={pickupAddress} onChange={(e) => setPickupAddress(e.target.value)} style={{ paddingLeft: 46 }} />
              </span>
            </Field>
            <Field label="Ghi chú (không bắt buộc)" error={errors.note} help={note.length + '/500 ký tự'}>
              <textarea className="ff-input ff-textarea" value={note} onChange={(e) => setNote(e.target.value)} placeholder="VD: gọi trước 15 phút" />
            </Field>
          </section>
        </div>

        {/* Tóm tắt bên phải */}
        <aside id="b-tom-tat" className="col-side ff-card ff-card--pink">
          <div className="ff-card__eyebrow">Tóm tắt đơn đặt</div>
          <h2 className="ff-card__title" style={{ fontSize: 26 }}>
            {selectedSlot ? dayOfWeek(selectedSlot.date) + ', ' + formatDate(selectedSlot.date) : 'Chưa chọn khung'}
          </h2>
          <div className="body-s muted stack" style={{ gap: 4 }}>
            <span>Nhận đồ: {selectedSlot ? formatTime(selectedSlot.startTime) + ' – ' + formatTime(selectedSlot.endTime) : '—'}</span>
            <span>Địa chỉ: {pickupAddress || '—'}</span>
            <span>Dự kiến xong: {doneText}</span>
          </div>
          <hr className="ff-divider ff-divider--dashed" style={{ margin: 0 }} />
          {estimate && estimate.items.map((item) => (
            <div key={item.serviceId} className="body-s between muted">
              <span>{item.serviceName}, {formatNumber(item.quantity)} {item.unit} × {formatMoney(item.unitPrice)}</span>
              <span>{formatMoney(item.lineTotal)}</span>
            </div>
          ))}
          <div className="between" style={{ borderTop: '2px solid var(--Navy)', paddingTop: 12 }}>
            <span>Tổng tạm tính</span>
            <span className="number-l" style={{ fontSize: 32 }}>{formatMoney(estimate ? estimate.total : 0)}</span>
          </div>

          {/* Lỗi server (khung đầy / đã qua / dịch vụ ngừng...) hiện ngay trên nút */}
          {message && <div className="ff-alert ff-alert--error">{message}</div>}
          {!slotId && !message && <div className="ff-alert ff-alert--info">Chọn khung giờ để tiếp tục.</div>}

          {/* Chưa chọn khung, hoặc giỏ đang lỗi (chưa tính được tiền) thì khóa nút */}
          <button className="ff-btn ff-btn--primary" onClick={handleSubmit} disabled={loading || !slotId || !estimate}>
            {loading ? 'Đang đặt...' : 'Xác nhận đặt lịch'}
          </button>
          <p className="caption muted">Trả tiền khi nhận đồ. Hủy miễn phí khi đơn còn ở trạng thái Chờ nhận đồ.</p>
        </aside>
      </div>
    </main>
  )
}
