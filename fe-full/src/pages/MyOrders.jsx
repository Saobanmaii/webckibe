// K4 + K5 – Đơn của tôi: danh sách bên trái, chi tiết bên phải (giống bản thiết kế)
// URL /orders      → chưa chọn đơn
// URL /orders/12   → hiện chi tiết đơn 12 (GET /orders/12; đơn của người khác → server trả 403)
// API: GET /orders/my (danh sách) · GET /orders/{id} (chi tiết) · POST /orders/{id}/cancel (hủy)
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { getErrorMessage, getFieldErrors } from '../api'
import StatusBadge from '../components/StatusBadge'
import Timeline from '../components/Timeline'
import { formatDate, formatDateTime, formatMoney, formatNumber, formatTime } from '../utils'

// Đơn đã kết thúc = Hoàn thành hoặc Đã hủy
function isFinished(order) {
  return order.status === 'COMPLETED' || order.status === 'CANCELLED'
}

export default function MyOrders() {
  const { id } = useParams() // lấy :id trên URL, không có thì là undefined

  // --- Danh sách ---
  const [orders, setOrders] = useState([])
  const [tab, setTab] = useState('active') // 'active' = Đang thực hiện, 'done' = Đã xong
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)

  // --- Chi tiết đơn đang chọn ---
  const [order, setOrder] = useState(null)
  const [detailMessage, setDetailMessage] = useState('')
  const [askCancel, setAskCancel] = useState(false) // đang hiện hộp xác nhận hủy?
  const [reason, setReason] = useState('')

  // Tải danh sách 1 lần khi mở trang
  useEffect(() => {
    async function loadOrders() {
      try {
        const res = await api.get('/orders/my')
        setOrders(res.data)
      } catch (error) {
        setMessage(getErrorMessage(error))
      } finally {
        setLoading(false)
      }
    }
    loadOrders()
  }, [])

  // Mỗi khi id trên URL đổi → tải chi tiết đơn đó
  useEffect(() => {
    async function loadOrder() {
      setAskCancel(false)
      setReason('')
      setDetailMessage('')
      if (!id) {
        setOrder(null)
        return
      }
      try {
        const res = await api.get('/orders/' + id)
        setOrder(res.data)
      } catch (error) {
        setOrder(null)
        setDetailMessage(getErrorMessage(error)) // VD 403 "Bạn không có quyền xem đơn này"
      }
    }
    loadOrder()
  }, [id])

  async function handleCancel() {
    if (reason.length > 500) {
      setDetailMessage('Lý do tối đa 500 ký tự')
      return
    }
    try {
      const res = await api.post('/orders/' + order.id + '/cancel', { reason })
      setOrder(res.data) // cập nhật khung chi tiết
      setOrders(orders.map((o) => (o.id === res.data.id ? res.data : o))) // cập nhật luôn thẻ bên trái
      setAskCancel(false)
      setDetailMessage('')
    } catch (error) {
      // VD 409 "Chỉ được hủy đơn khi đơn đang ở trạng thái Chờ nhận đồ"
      const fieldErrors = getFieldErrors(error)
      setDetailMessage(fieldErrors.reason || getErrorMessage(error))
    }
  }

  // Lọc theo tab đang chọn (lọc ở FE, không gọi lại API)
  const shownOrders = orders.filter((o) => (tab === 'done' ? isFinished(o) : !isFinished(o)))

  return (
    <main className="container">
      <div className="between" style={{ alignItems: 'flex-end', flexWrap: 'wrap', marginBottom: 28 }}>
        <div className="page-head" style={{ marginBottom: 0 }}>
          <span className="ff-tag">Đơn của tôi</span>
          <h1 className="display-l">Đồ của tôi đang ở đâu?</h1>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="ff-chip" aria-pressed={tab === 'active'} onClick={() => setTab('active')}>Đang thực hiện</button>
          <button className="ff-chip" aria-pressed={tab === 'done'} onClick={() => setTab('done')}>Đã xong</button>
        </div>
      </div>

      {message && <div className="ff-alert ff-alert--error">{message}</div>}

      <div className="row">
        {/* ===== Bên trái: danh sách thẻ đơn ===== */}
        <div className="stack" style={{ flex: '1 1 320px', minWidth: 0, gap: 12 }}>
          {loading && <p>Đang tải...</p>}
          {shownOrders.map((o) => (
            <Link key={o.id} className={String(o.id) === id ? 'orow selected' : 'orow'} to={'/orders/' + o.id}>
              <span className="between" style={{ alignItems: 'center' }}>
                <span className="number-m" style={{ fontSize: 22 }}>{o.code}</span>
                <StatusBadge status={o.status} label={o.statusLabel} />
              </span>
              {/* Tên các dịch vụ trong đơn, cách nhau bởi dấu · */}
              <span className="body-s muted">{o.items.map((i) => i.serviceName).join(' · ')}</span>
              <span className="body-s between">
                <span>{formatDate(o.slot.date)}, {formatTime(o.slot.startTime)}</span>
                <span>{formatMoney(o.totalAmount)}</span>
              </span>
            </Link>
          ))}
          {!loading && shownOrders.length === 0 && (
            <div className="ff-card ff-card--flat center muted">
              Chưa có đơn nào. <Link to="/services">Đặt lịch ngay</Link>
            </div>
          )}
        </div>

        {/* ===== Bên phải: chi tiết đơn đang chọn ===== */}
        <section className="ff-card ff-card--pink stack" style={{ flex: '999 1 560px', minWidth: 0, gap: 20 }}>
          {!id && <p className="muted">Bấm vào một đơn bên trái để xem chi tiết.</p>}
          {detailMessage && <div className="ff-alert ff-alert--error">{detailMessage}</div>}

          {order && (
            <>
              <div className="between" style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <div>
                  <div className="ff-card__eyebrow">Đơn hàng</div>
                  <h2 className="ff-card__title">{order.code}</h2>
                  <div className="body-s muted">Đặt lúc {formatDateTime(order.createdAt)}</div>
                </div>
                <StatusBadge status={order.status} label={order.statusLabel} />
              </div>

              {/* Đơn đã hủy: lấy dòng lịch sử CANCELLED để hiện lúc hủy + lý do */}
              {order.status === 'CANCELLED' && (
                <div className="ff-alert ff-alert--error">
                  Đơn đã hủy lúc {formatDateTime(order.histories.find((h) => h.status === 'CANCELLED').changedAt)}.{' '}
                  {order.histories.find((h) => h.status === 'CANCELLED').note}
                </div>
              )}

              {/* Lịch sử xử lý */}
              <Timeline histories={order.histories} />

              {/* Thông tin chung */}
              <div className="grid-2">
                <div className="info-box">
                  <div className="caption muted">Khung nhận đồ</div>
                  <div className="body-s">{formatDate(order.slot.date)}, {formatTime(order.slot.startTime)} – {formatTime(order.slot.endTime)}</div>
                </div>
                <div className="info-box">
                  <div className="caption muted">Địa chỉ</div>
                  <div className="body-s">{order.pickupAddress}</div>
                </div>
                <div className="info-box">
                  <div className="caption muted">Thanh toán</div>
                  <div className="body-s">{order.status === 'COMPLETED' ? 'Đã thanh toán khi trả đồ' : 'Khi nhận lại đồ'}</div>
                </div>
                {order.note && (
                  <div className="info-box">
                    <div className="caption muted">Ghi chú</div>
                    <div className="body-s">{order.note}</div>
                  </div>
                )}
              </div>

              {/* Bảng dịch vụ: đơn giá lúc đặt × số lượng */}
              <div>
                <div className="ff-card__eyebrow" style={{ marginBottom: 6 }}>Dịch vụ · đơn giá lưu lúc đặt</div>
                <ul className="ff-pricelist" style={{ margin: 0 }}>
                  {order.items.map((item) => (
                    <li key={item.serviceId}>
                      <span>
                        {item.serviceName}
                        <small>{formatNumber(item.quantity)} {item.unit} × {formatMoney(item.unitPrice)}</small>
                      </span>
                      <span>{formatMoney(item.lineTotal)}</span>
                    </li>
                  ))}
                </ul>
                <div className="between" style={{ paddingTop: 12 }}>
                  <span>Tổng cộng</span>
                  <span className="number-l" style={{ fontSize: 32 }}>{formatMoney(order.totalAmount)}</span>
                </div>
              </div>

              {/* Nút Hủy: chỉ hiện khi đơn đang Chờ nhận đồ */}
              {order.status === 'PENDING' && (
                <div className="stack" style={{ borderTop: '1px dashed var(--Line)', paddingTop: 16 }}>
                  {!askCancel && (
                    <div className="between" style={{ alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className="body-s muted">Bạn có thể hủy khi đơn còn ở trạng thái Chờ nhận đồ.</span>
                      <button className="ff-btn ff-btn--danger ff-btn--sm" onClick={() => setAskCancel(true)}>Hủy đơn</button>
                    </div>
                  )}
                  {askCancel && (
                    <>
                      <span className="body-s">Hủy đơn {order.code}? Khung giờ sẽ được nhường cho khách khác.</span>
                      <input className="ff-input" placeholder="Lý do hủy (không bắt buộc)" value={reason} onChange={(e) => setReason(e.target.value)} />
                      <div style={{ display: 'flex', gap: 12 }}>
                        <button className="ff-btn ff-btn--danger ff-btn--sm" onClick={handleCancel}>Có, hủy đơn</button>
                        <button className="ff-btn ff-btn--secondary ff-btn--sm" onClick={() => setAskCancel(false)}>Giữ lại</button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  )
}
