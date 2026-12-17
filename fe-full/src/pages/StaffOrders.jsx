// N3 + N4 – Quản lý đơn (nhân viên)
// GET /staff/orders?code=&date=&serviceId=&status= (lọc) · PUT /staff/orders/{id}/status (chuyển bước)
// Bấm mã đơn → chi tiết hiện ở khung bên phải (dữ liệu có sẵn trong danh sách, không gọi thêm API)
import { useEffect, useState } from 'react'
import api, { getErrorMessage, getFieldErrors } from '../api'
import StatusBadge from '../components/StatusBadge'
import Timeline from '../components/Timeline'
import { downloadCsv, formatDate, formatMoney, formatNumber, formatTime, STATUSES } from '../utils'

export default function StaffOrders() {
  // Bộ lọc
  const [code, setCode] = useState('')
  const [date, setDate] = useState('')
  const [serviceId, setServiceId] = useState('')
  const [status, setStatus] = useState('')

  const [orders, setOrders] = useState([])
  const [services, setServices] = useState([]) // cho ô chọn "Dịch vụ"
  const [selectedId, setSelectedId] = useState(null)
  const [editingId, setEditingId] = useState(null) // ID dịch vụ đang sửa trong đơn đã chọn
  const [quantity, setQuantity] = useState('')
  const [savingQuantity, setSavingQuantity] = useState(false)
  const [note, setNote] = useState('') // ghi chú khi chuyển trạng thái
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState('')

  // Tải danh sách dịch vụ 1 lần (gồm cả dịch vụ đã ngừng)
  useEffect(() => {
    async function loadServices() {
      try {
        const res = await api.get('/services', { params: { includeInactive: true } })
        setServices(res.data)
      } catch (error) {
        setMessage(getErrorMessage(error))
      }
    }
    loadServices()
  }, [])

  // Tải lại danh sách đơn mỗi khi bộ lọc (mã, ngày, dịch vụ) thay đổi
  useEffect(() => {
    async function loadOrders() {
      // Chỉ gửi tham số nào có giá trị
      const params = {}
      if (code) params.code = code
      if (date) params.date = date
      if (serviceId) params.serviceId = serviceId
      try {
        const res = await api.get('/staff/orders', { params: params })
        setOrders(res.data)
      } catch (error) {
        setMessage(getErrorMessage(error))
      }
    }
    loadOrders()
  }, [code, date, serviceId])

  // Trạng thái lọc ngay ở FE (BE vẫn hỗ trợ ?status=...) để đếm được số đơn của TỪNG trạng thái trên nút
  const shownOrders = status ? orders.filter((o) => o.status === status) : orders
  function countStatus(value) {
    return orders.filter((o) => o.status === value).length
  }

  const selected = orders.find((o) => o.id === selectedId)

  function selectOrder(id) {
    setSelectedId(id)
    setEditingId(null)
    setNote('')
    setMessage('')
    setSuccess('')
  }

  // Xuất các đơn ĐANG HIỆN (đã lọc) ra file CSV, mở bằng Excel
  function exportCsv() {
    const rows = [['Mã đơn', 'Khách hàng', 'SĐT', 'Ngày nhận', 'Khung giờ', 'Dịch vụ', 'Trạng thái', 'Tổng tiền']]
    for (const o of shownOrders) {
      rows.push([
        o.code,
        o.customer.fullName,
        o.customer.phone,
        formatDate(o.slot.date),
        formatTime(o.slot.startTime) + ' - ' + formatTime(o.slot.endTime),
        o.items.map((i) => i.serviceName + ' ' + formatNumber(i.quantity) + ' ' + i.unit).join('; '),
        o.statusLabel,
        Number(o.totalAmount),
      ])
    }
    downloadCsv('don-hang.csv', rows)
  }

  // Chuyển đơn sang bước kế tiếp (server chỉ cho đi đúng 1 bước)
  async function changeStatus(order, noteText) {
    setMessage('')
    setSuccess('')
    if (noteText.length > 500) {
      setMessage('Ghi chú tối đa 500 ký tự')
      return
    }
    try {
      const res = await api.put('/staff/orders/' + order.id + '/status', {
        status: order.nextStatus,
        note: noteText,
      })
      // Thay đơn cũ bằng đơn mới server trả về
      setOrders(orders.map((o) => (o.id === order.id ? res.data : o)))
      setNote('')
      setSuccess('Đơn ' + order.code + ' đã chuyển sang "' + res.data.statusLabel + '"')
    } catch (error) {
      // VD 409 "Không thể chuyển từ ... sang ..."
      const fieldErrors = getFieldErrors(error)
      setMessage(fieldErrors.note || getErrorMessage(error))
    }
  }

  function startEdit(item) {
    setEditingId(item.serviceId)
    setQuantity(item.quantity)
    setMessage('')
    setSuccess('')
  }

  async function updateQuantity(order, item) {
    setMessage('')
    setSuccess('')
    const newQuantity = Number(quantity)
    if (!Number.isFinite(newQuantity) || newQuantity <= 0) {
      setMessage('Số lượng phải lớn hơn 0')
      return
    }

    setSavingQuantity(true)
    try {
      const res = await api.put('/staff/orders/' + order.id + '/quantity', {
        serviceId: item.serviceId,
        quantity: newQuantity,
      })

      // Thay đúng đơn vừa sửa bằng đơn đã được BE tính lại tiền.
      setOrders((currentOrders) => {
        const danhSachMoi = []
        for (const o of currentOrders) {
          if (o.id === order.id) {
            danhSachMoi.push(res.data)
          } else {
            danhSachMoi.push(o)
          }
        }
        return danhSachMoi
      })
      setEditingId(null)
      setSuccess('Đã cập nhật số lượng ' + item.serviceName + ' cho đơn ' + order.code)
    } catch (error) {
      setMessage(getFieldErrors(error).quantity || getErrorMessage(error))
    } finally {
      setSavingQuantity(false)
    }
  }

  return (
    <div className="stack" style={{ gap: 22 }}>
      <header className="between" style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div>
          <div className="ff-card__eyebrow">Quản lý</div>
          <h1 className="display-m">Đơn hàng</h1>
        </div>
        <button className="ff-btn ff-btn--secondary" style={{ minHeight: 44 }} onClick={exportCsv}>Xuất danh sách</button>
      </header>

      {/* Lọc theo trạng thái */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <button className="ff-chip" aria-pressed={status === ''} onClick={() => setStatus('')}>
          Tất cả <span className="count">{orders.length}</span>
        </button>
        {STATUSES.map((s) => (
          <button key={s.value} className="ff-chip" aria-pressed={status === s.value} onClick={() => setStatus(s.value)}>
            {s.label} <span className="count">{countStatus(s.value)}</span>
          </button>
        ))}
      </div>

      {/* Các bộ lọc khác */}
      <div className="ff-toolbar">
        <label className="ff-field" style={{ flex: '2 1 200px' }}>
          <span className="ff-label">Mã đơn</span>
          <input className="ff-input" type="search" placeholder="VD: DH0000" value={code} onChange={(e) => setCode(e.target.value)} />
        </label>
        <label className="ff-field" style={{ flex: '1 1 170px' }}>
          <span className="ff-label">Ngày nhận đồ</span>
          <input className="ff-input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="ff-field" style={{ flex: '1 1 170px' }}>
          <span className="ff-label">Dịch vụ</span>
          <select className="ff-select" value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
            <option value="">Tất cả dịch vụ</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </label>
      </div>

      {message && <div className="ff-alert ff-alert--error">{message}</div>}
      {success && <div className="ff-alert ff-alert--success">{success}</div>}

      <div className="row" style={{ gap: 20 }}>
        {/* Bảng đơn */}
        <div className="ff-tablewrap col-main" style={{ overflowX: 'auto', display: 'block' }}>
          {/* nowrap: chữ trong ô không xuống dòng; bảng hẹp thì cuộn ngang */}
          <table className="ff-table nowrap">
            <thead>
              <tr>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Nhận đồ</th>
                <th>Trạng thái</th>
                <th className="num">Tổng</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {shownOrders.map((o) => (
                // Bấm vào dòng nào cũng chọn đơn đó
                <tr key={o.id} className={o.id === selectedId ? 'selected' : ''} onClick={() => selectOrder(o.id)} style={{ cursor: 'pointer' }}>
                  <td>
                    <button className="link-btn" onClick={() => selectOrder(o.id)}><code>{o.code}</code></button>
                  </td>
                  <td>{o.customer.fullName}<small>{o.customer.phone}</small></td>
                  <td>{formatDate(o.slot.date)}<small>{formatTime(o.slot.startTime)} – {formatTime(o.slot.endTime)}</small></td>
                  <td><StatusBadge status={o.status} label={o.statusLabel} /></td>
                  <td className="num">{formatMoney(o.totalAmount)}</td>
                  <td>
                    {/* Hết bước (Hoàn thành / Đã hủy) thì nextStatus = null → ẩn nút */}
                    {o.nextStatus && (
                      <button className="ff-btn ff-btn--secondary ff-btn--sm" disabled={savingQuantity} onClick={() => changeStatus(o, '')}>
                        → {o.nextStatusLabel}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {shownOrders.length === 0 && <p className="center muted" style={{ padding: 32 }}>Không có đơn nào khớp bộ lọc.</p>}
        </div>

        {/* Chi tiết đơn đang chọn */}
        <aside className="col-side ff-card ff-card--flat" style={{ flex: '1 1 300px', maxWidth: 360 }}>
          {!selected && <p className="muted">Bấm vào mã đơn để xem chi tiết.</p>}

          {selected && (
            <>
              <div className="between" style={{ alignItems: 'flex-start' }}>
                <div>
                  <div className="ff-card__eyebrow">Chi tiết đơn</div>
                  <h2 className="display-m" style={{ fontSize: 28 }}>{selected.code}</h2>
                </div>
                <StatusBadge status={selected.status} label={selected.statusLabel} />
              </div>

              <div className="body-s muted stack" style={{ gap: 4 }}>
                <span style={{ color: 'var(--Navy)' }}>{selected.customer.fullName} · {selected.customer.phone}</span>
                <span>{selected.pickupAddress}</span>
                <span>Nhận đồ: {formatDate(selected.slot.date)}, {formatTime(selected.slot.startTime)} – {formatTime(selected.slot.endTime)}</span>
                {selected.note && <span>Ghi chú của khách: {selected.note}</span>}
              </div>

              <ul className="ff-pricelist" style={{ margin: 0 }}>
                {selected.items.map((item) => (
                  <li key={item.serviceId} style={{ flexDirection: 'column', gap: 8 }}>
                    <div className="between">
                      <span>{item.serviceName}<small>{formatNumber(item.quantity)} {item.unit} × {formatMoney(item.unitPrice)}</small></span>
                      <span>{formatMoney(item.lineTotal)}</span>
                    </div>

                    {selected.status === 'RECEIVED' && editingId !== item.serviceId && (
                      <button className="link-btn" style={{ alignSelf: 'flex-start' }}
                        disabled={savingQuantity} onClick={() => startEdit(item)}>
                        Sửa số lượng
                      </button>
                    )}

                    {selected.status === 'RECEIVED' && editingId === item.serviceId && (
                      <div className="stack" style={{ gap: 8 }}>
                        <label className="ff-field">
                          <span className="ff-label">Số lượng thực tế ({item.unit})</span>
                          <input className="ff-input" type="number" min="0.01" step="0.01"
                            value={quantity} onChange={(e) => setQuantity(e.target.value)}
                            disabled={savingQuantity} />
                        </label>
                        <div className="between">
                          <button className="ff-btn ff-btn--primary ff-btn--sm"
                            disabled={savingQuantity} onClick={() => updateQuantity(selected, item)}>
                            {savingQuantity ? 'Đang lưu…' : 'Cập nhật'}
                          </button>
                          <button className="link-btn" disabled={savingQuantity}
                            onClick={() => { setEditingId(null); setMessage('') }}>
                            Bỏ qua
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
              <div className="between">
                <span className="body-s">Tổng · giá lưu lúc đặt</span>
                <span className="number-m">{formatMoney(selected.totalAmount)}</span>
              </div>

              <Timeline histories={selected.histories} />

              {/* Chỉ 1 nút: sang bước kế tiếp, kèm ô ghi chú */}
              {selected.nextStatus && (
                <div className="stack" style={{ gap: 10 }}>
                  <input className="ff-input" placeholder="Ghi chú (VD: đã nhận 2 túi đồ)" value={note} onChange={(e) => setNote(e.target.value)} />
                  <button className="ff-btn ff-btn--primary" disabled={savingQuantity} onClick={() => changeStatus(selected, note)}>
                    Chuyển sang “{selected.nextStatusLabel}”
                  </button>
                </div>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  )
}
