// N2 – Khung nhận đồ (nhân viên) – theo StaffSlots.dc.html
// GET /slots?from=&to= · POST /slots (tạo) · PUT /slots/{id} (sửa, ±, đóng/mở) · DELETE /slots/{id} (xóa)
import { useEffect, useState } from 'react'
import api, { getErrorMessage, getFieldErrors } from '../api'
import Field from '../components/Field'
import { formatDate, formatTime, toInputDate } from '../utils'

const DAY_NAMES = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']
const SHORT_NAMES = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']

// 14 ngày tính từ hôm nay, dạng "2026-12-16"
const days = []
for (let i = 0; i < 14; i++) {
  const d = new Date()
  d.setDate(d.getDate() + i)
  days.push(toInputDate(d))
}
const today = days[0]

function dayIndex(dateText) {
  return new Date(dateText + 'T00:00:00').getDay() // 0 = Chủ Nhật
}

// Form trống (id = null nghĩa là đang TẠO mới, có id nghĩa là đang SỬA)
function emptyForm(date) {
  return { id: null, date: date, startTime: '08:00', endTime: '10:00', maxOrders: 5 }
}

export default function StaffSlots() {
  const [slots, setSlots] = useState([])
  const [selectedDate, setSelectedDate] = useState(today)
  const [form, setForm] = useState(emptyForm(today))
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('') // lỗi của form
  const [listMessage, setListMessage] = useState('') // lỗi ở danh sách (VD xóa không được)
  const [success, setSuccess] = useState('')

  // Tải khung của cả 14 ngày 1 lần, chọn ngày nào thì lọc ở FE
  async function loadSlots() {
    try {
      const res = await api.get('/slots', { params: { from: days[0], to: days[13] } })
      setSlots(res.data)
    } catch (error) {
      setListMessage(getErrorMessage(error))
    }
  }

  useEffect(() => {
    loadSlots()
  }, [])

  function pickDay(date) {
    setSelectedDate(date)
    setForm(emptyForm(date))
    setErrors({})
    setMessage('')
    setSuccess('')
    setListMessage('')
  }

  function handleChange(name, value) {
    setForm({ ...form, [name]: value })
  }

  // Bấm "Sửa" 1 khung → đổ dữ liệu khung đó vào form
  function startEdit(slot) {
    setForm({
      id: slot.id,
      date: slot.date,
      startTime: formatTime(slot.startTime), // "08:00:00" → "08:00" cho <input type="time">
      endTime: formatTime(slot.endTime),
      maxOrders: slot.maxOrders,
    })
    setErrors({})
    setMessage('')
    setSuccess('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    setSuccess('')

    // 1. Kiểm tra trước khi gửi
    const newErrors = {}
    if (!form.date) newErrors.date = 'Vui lòng chọn ngày'
    if (!form.startTime) newErrors.startTime = 'Vui lòng nhập giờ bắt đầu'
    if (!form.endTime) newErrors.endTime = 'Vui lòng nhập giờ kết thúc'
    if (form.startTime && form.endTime && form.endTime <= form.startTime) newErrors.endTime = 'Giờ kết thúc phải sau giờ bắt đầu'
    if (!(Number(form.maxOrders) >= 1)) newErrors.maxOrders = 'Số đơn tối đa phải từ 1 trở lên'
    // Trùng giờ với khung khác cùng ngày? (so chuỗi "08:00" < "10:00" được vì cùng định dạng HH:mm). Server cũng kiểm tra lại.
    const clash = slots.find((s) =>
      s.id !== form.id &&
      s.date === form.date &&
      formatTime(s.startTime) < form.endTime &&
      form.startTime < formatTime(s.endTime),
    )
    if (clash) newErrors.startTime = 'Trùng với khung ' + formatTime(clash.startTime) + ' – ' + formatTime(clash.endTime)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    // 2. Gửi lên server: chưa có id → POST (tạo), có id → PUT (sửa)
    const body = { date: form.date, startTime: form.startTime, endTime: form.endTime, maxOrders: Number(form.maxOrders) }
    try {
      if (form.id === null) {
        await api.post('/slots', body)
        setSuccess('Đã tạo khung ' + form.startTime + ' – ' + form.endTime + ', ' + formatDate(form.date) + '.')
      } else {
        await api.put('/slots/' + form.id, body)
        setSuccess('Đã lưu khung.')
      }
      setSelectedDate(form.date) // chuyển sang xem đúng ngày vừa tạo
      setForm(emptyForm(form.date))
      loadSlots()
    } catch (error) {
      // VD 409 "Trùng giờ với khung ..." / "Số đơn tối đa không được nhỏ hơn số đơn đã đặt (2)"
      setMessage(getErrorMessage(error))
      setErrors(getFieldErrors(error))
    }
  }

  // Gửi PUT giữ nguyên ngày giờ, chỉ đổi số đơn tối đa (nút ±) hoặc đóng/mở (active)
  async function quickUpdate(slot, maxOrders, active) {
    try {
      await api.put('/slots/' + slot.id, {
        date: slot.date,
        startTime: formatTime(slot.startTime),
        endTime: formatTime(slot.endTime),
        maxOrders: maxOrders,
        active: active,
      })
      setListMessage('')
      loadSlots()
    } catch (error) {
      setListMessage(getErrorMessage(error))
    }
  }

  async function handleDelete(slot) {
    // Hộp xác nhận có sẵn của trình duyệt
    if (!window.confirm('Xóa khung ' + formatTime(slot.startTime) + ' ngày ' + formatDate(slot.date) + '?')) return
    try {
      await api.delete('/slots/' + slot.id)
      loadSlots()
    } catch (error) {
      // VD 409 "Khung đã có đơn đặt, không thể xóa"
      setListMessage(getErrorMessage(error))
    }
  }

  // Tổng đã đặt / tổng chỗ (chỉ khung đang mở) của 1 ngày
  function daySummary(date) {
    let booked = 0
    let capacity = 0
    for (const s of slots) {
      if (s.date === date) {
        booked += s.bookedCount
        if (s.active) capacity += s.maxOrders
      }
    }
    return { booked, capacity }
  }

  const daySlots = slots.filter((s) => s.date === selectedDate)
  const summary = daySummary(selectedDate)

  return (
    <div className="stack" style={{ gap: 22 }}>
      <header className="between" style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div>
          <div className="ff-card__eyebrow">Quản lý</div>
          <h1 className="display-m" style={{ fontSize: 36 }}>Khung giờ lấy đồ</h1>
        </div>
        <p className="body-s muted" style={{ maxWidth: 380 }}>Khách thấy số chỗ còn lại theo thời gian thực. Không thể giảm sức chứa xuống dưới số đơn đã đặt.</p>
      </header>

      {/* Hàng nút 14 ngày (cuộn ngang), mỗi nút ghi đã đặt/tổng chỗ */}
      <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 6 }}>
        {days.map((d) => {
          const sum = daySummary(d)
          return (
            <button key={d} className="day" aria-pressed={d === selectedDate} onClick={() => pickDay(d)} style={{ minWidth: 72, padding: '8px 12px' }}>
              <span className="caption">{d === today ? 'Hôm nay' : SHORT_NAMES[dayIndex(d)]}</span>
              <span className="number-m" style={{ fontSize: 22 }}>{d.slice(8, 10)}</span>
              <span className="caption">{sum.booked}/{sum.capacity}</span>
            </button>
          )
        })}
      </div>

      <div className="between">
        <h2 className="title">{DAY_NAMES[dayIndex(selectedDate)]}, {formatDate(selectedDate)}</h2>
        <span className="body-s muted">{daySlots.length} khung · đã đặt {summary.booked}/{summary.capacity} chỗ</span>
      </div>

      <div className="row" style={{ gap: 20 }}>
        {/* Danh sách khung của ngày đang chọn */}
        <section className="col-main" style={{ gap: 12 }}>
          {listMessage && <div className="ff-alert ff-alert--error">{listMessage}</div>}

          {daySlots.map((s) => {
            const full = s.bookedCount >= s.maxOrders
            const almostFull = !full && s.maxOrders - s.bookedCount <= 2
            // Dòng ghi chú nhỏ dưới giờ + màu của nó
            let note = 'Đang mở'
            let noteColor = 'var(--Success)'
            if (!s.active) { note = 'Khách không đặt được khung này'; noteColor = 'var(--Ink-muted)' }
            else if (full) { note = 'Đã đầy, khách không đặt thêm được'; noteColor = 'var(--Navy)' }
            else if (almostFull) { note = 'Sắp đầy'; noteColor = 'var(--Danger)' }

            return (
              <div key={s.id} className={s.active ? 'slot-card' : 'slot-card closed'}>
                <div style={{ flex: '0 0 150px' }}>
                  <div className="number-m" style={{ fontSize: 20 }}>{formatTime(s.startTime)} – {formatTime(s.endTime)}</div>
                  <div className="caption" style={{ color: noteColor }}>{note}</div>
                </div>

                <div style={{ flex: '1 1 180px', minWidth: 0 }}>
                  <div className="body-s between" style={{ marginBottom: 6 }}>
                    <span>Đã đặt {s.bookedCount}/{s.maxOrders}</span>
                    <span className="muted">{!s.active ? 'Đã đóng' : full ? 'Đầy' : 'Còn ' + s.remaining + ' chỗ'}</span>
                  </div>
                  <div className="bar">
                    <div className={full ? 'bar__fill full' : 'bar__fill'} style={{ width: (s.bookedCount / s.maxOrders) * 100 + '%' }}></div>
                  </div>
                </div>

                {/* Nút ± sức chứa: không giảm được xuống dưới số đã đặt (server cũng chặn) */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button className="qty" disabled={s.maxOrders <= Math.max(1, s.bookedCount)} onClick={() => quickUpdate(s, s.maxOrders - 1, s.active)} aria-label="Giảm sức chứa">−</button>
                  <span className="number-m" style={{ fontSize: 18, minWidth: 28, textAlign: 'center' }}>{s.maxOrders}</span>
                  <button className="qty qty--plus" disabled={s.maxOrders >= 100} onClick={() => quickUpdate(s, s.maxOrders + 1, s.active)} aria-label="Tăng sức chứa">+</button>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {/* Đóng / mở khung: gửi active ngược lại */}
                  <button className={s.active ? 'ff-btn ff-btn--secondary ff-btn--sm' : 'ff-btn ff-btn--primary ff-btn--sm'} style={{ minWidth: 104 }} onClick={() => quickUpdate(s, s.maxOrders, !s.active)}>
                    {s.active ? 'Đóng khung' : 'Mở lại'}
                  </button>
                  <button className="ff-btn ff-btn--secondary ff-btn--sm" onClick={() => startEdit(s)}>Sửa</button>
                  <button className="ff-btn ff-btn--danger ff-btn--sm" onClick={() => handleDelete(s)}>Xóa</button>
                </div>
              </div>
            )
          })}
          {daySlots.length === 0 && <div className="ff-card ff-card--flat center muted">Ngày này chưa có khung nào. Tạo khung ở bên phải.</div>}
        </section>

        {/* Form tạo / sửa */}
        <form className="col-side ff-card ff-card--flat" onSubmit={handleSubmit} noValidate style={{ flex: '1 1 300px' }}>
          <div className="between">
            <h2 className="title">{form.id === null ? 'Tạo khung giờ' : 'Sửa khung'}</h2>
            {form.id !== null && <button type="button" className="link-btn body-s" onClick={() => setForm(emptyForm(selectedDate))}>Hủy sửa</button>}
          </div>
          <Field label="Ngày" error={errors.date}>
            <input className="ff-input" type="date" value={form.date} min={today} onChange={(e) => handleChange('date', e.target.value)} />
          </Field>
          <div className="grid-2" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <Field label="Bắt đầu" error={errors.startTime}>
              <input className="ff-input" type="time" value={form.startTime} onChange={(e) => handleChange('startTime', e.target.value)} />
            </Field>
            <Field label="Kết thúc" error={errors.endTime}>
              <input className="ff-input" type="time" value={form.endTime} onChange={(e) => handleChange('endTime', e.target.value)} />
            </Field>
          </div>
          <Field label="Số đơn tối đa" error={errors.maxOrders} help="Thường 5–10 đơn cho 1 khung 2 tiếng.">
            <input className="ff-input" type="number" min="1" max="100" value={form.maxOrders} onChange={(e) => handleChange('maxOrders', e.target.value)} />
          </Field>

          {message && <div className="ff-alert ff-alert--error">{message}</div>}
          {success && <div className="ff-alert ff-alert--success">{success}</div>}

          <button className="ff-btn ff-btn--primary" type="submit">
            {form.id === null ? 'Tạo khung giờ' : 'Lưu thay đổi'}
          </button>
        </form>
      </div>
    </div>
  )
}
