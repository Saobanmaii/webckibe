// K3 – Đặt thành công: lấy id đơn trên URL (/booking/success/12) rồi GET /orders/12
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api, { getErrorMessage } from '../api'
import StatusBadge from '../components/StatusBadge'
import { formatDate, formatMoney, formatTime } from '../utils'

export default function BookingSuccess() {
  const { id } = useParams() // lấy :id trên URL
  const [order, setOrder] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function loadOrder() {
      try {
        const res = await api.get('/orders/' + id)
        setOrder(res.data)
      } catch (error) {
        setMessage(getErrorMessage(error))
      }
    }
    loadOrder()
  }, [id])

  if (message) {
    return <main className="container"><div className="ff-alert ff-alert--error">{message}</div></main>
  }
  if (!order) {
    return <main className="container"><p>Đang tải...</p></main>
  }

  return (
    <main className="container stack center" style={{ maxWidth: 720, alignItems: 'center', gap: 24 }}>
      <span style={{ width: 88, height: 88, borderRadius: '50%', background: 'var(--Sun)', border: '2px solid var(--Navy)', boxShadow: '5px 5px 0 var(--Pink)', display: 'grid', placeItems: 'center', fontSize: 40 }}>✓</span>
      <h1 className="display-l">Đặt lịch thành công!</h1>
      <p className="body-l muted">
        Chúng tôi sẽ đến nhận đồ ngày {formatDate(order.slot.date)}, lúc {formatTime(order.slot.startTime)} – {formatTime(order.slot.endTime)} tại {order.pickupAddress}.
      </p>

      <div className="ff-card stack" style={{ width: '100%', maxWidth: 440, textAlign: 'left' }}>
        <div className="between" style={{ alignItems: 'center' }}>
          <div>
            <div className="ff-card__eyebrow">Mã đơn</div>
            <div className="number-l">{order.code}</div>
          </div>
          <StatusBadge status={order.status} label={order.statusLabel} />
        </div>
        <div className="between">
          <span>Tổng tạm tính</span>
          <span className="number-m">{formatMoney(order.totalAmount)}</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center' }}>
        <Link className="ff-btn ff-btn--primary" to={'/orders/' + order.id}>Xem đơn</Link>
        <Link className="ff-btn ff-btn--secondary" to="/services">Về bảng giá</Link>
      </div>
    </main>
  )
}
