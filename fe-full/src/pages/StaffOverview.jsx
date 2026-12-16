// Tổng quan (nhân viên) – theo Staff.dc.html, dùng dữ liệu thật:
// GET /staff/stats (doanh thu tháng, top 5) · GET /staff/orders (đơn cần xử lý) · GET /slots (khung hôm nay)
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import api, { getErrorMessage } from '../api'
import { useAuth } from '../AuthContext'
import StatusBadge from '../components/StatusBadge'
import { formatDate, formatMoney, formatNumber, formatTime, toInputDate } from '../utils'

const now = new Date()
const today = toInputDate(now)
const thisMonth = now.getMonth() + 1 // getMonth() đếm từ 0 → +1

// Đơn còn phải xử lý = chưa Hoàn thành, chưa Hủy
function isOpen(order) {
  return order.status !== 'COMPLETED' && order.status !== 'CANCELLED'
}

// Lời chào theo giờ
function greeting() {
  const hour = new Date().getHours()
  if (hour < 11) return 'Chào buổi sáng'
  if (hour < 14) return 'Chào buổi trưa'
  if (hour < 18) return 'Chào buổi chiều'
  return 'Chào buổi tối'
}

export default function StaffOverview() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [todaySlots, setTodaySlots] = useState([])
  const [stats, setStats] = useState(null)
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    async function loadData() {
      try {
        const res1 = await api.get('/staff/orders')
        setOrders(res1.data)
        const res2 = await api.get('/slots', { params: { from: today, to: today } })
        setTodaySlots(res2.data)
        const res3 = await api.get('/staff/stats')
        setStats(res3.data)
      } catch (error) {
        setMessage(getErrorMessage(error))
      }
    }
    loadData()
  }, [])

  // Chuyển đơn sang bước kế tiếp (giống trang Đơn hàng)
  async function changeStatus(order) {
    setMessage('')
    setSuccess('')
    try {
      const res = await api.put('/staff/orders/' + order.id + '/status', { status: order.nextStatus, note: '' })
      setOrders(orders.map((o) => (o.id === order.id ? res.data : o)))
      setSuccess('Đơn ' + order.code + ' đã chuyển sang "' + res.data.statusLabel + '"')
    } catch (error) {
      setMessage(getErrorMessage(error))
    }
  }

  const openOrders = orders.filter(isOpen)
  // Đơn cần xử lý: sắp theo ngày nhận đồ gần nhất trước, lấy 6 đơn
  const queue = [...openOrders]
    .sort((a, b) => (a.slot.date + a.slot.startTime).localeCompare(b.slot.date + b.slot.startTime))
    .slice(0, 6)

  function countStatus(status) {
    return orders.filter((o) => o.status === status).length
  }

  // ----- Số liệu tháng này & tháng trước (từ mảng monthly 12 tháng) -----
  let revenueThis = 0
  let revenueLast = 0
  let ordersThis = 0
  if (stats) {
    revenueThis = Number(stats.monthly[thisMonth - 1].revenue)
    ordersThis = stats.monthly[thisMonth - 1].completedOrders
    if (thisMonth > 1) revenueLast = Number(stats.monthly[thisMonth - 2].revenue)
  }
  // % thay đổi so với tháng trước (tháng trước = 0 thì không tính được)
  let deltaText = 'Chưa có số liệu tháng trước'
  if (revenueLast > 0) {
    const percent = Math.round(((revenueThis - revenueLast) / revenueLast) * 100)
    deltaText = (percent >= 0 ? '▲ +' : '▼ ') + percent + '% so với tháng ' + (thisMonth - 1)
  }
  const kgYear = stats && stats.quantityByUnit.kg ? stats.quantityByUnit.kg : 0

  const chartData = stats ? stats.monthly.map((m) => ({ name: 'T' + m.month, month: m.month, revenue: Number(m.revenue) })) : []
  const topMax = stats && stats.topServices.length > 0 ? stats.topServices[0].orderCount : 1

  return (
    <div className="stack" style={{ gap: 28 }}>
      <header className="between" style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div>
          <div className="ff-card__eyebrow">Hôm nay {formatDate(today)}</div>
          <h1 className="display-m" style={{ fontSize: 36 }}>{greeting()}, {user.fullName}</h1>
        </div>
        <Link className="ff-btn ff-btn--secondary" to="/staff/stats" style={{ minHeight: 44 }}>Xem thống kê năm</Link>
      </header>

      {message && <div className="ff-alert ff-alert--error">{message}</div>}
      {success && <div className="ff-alert ff-alert--success">{success}</div>}

      {/* 4 thẻ số */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 16 }}>
        <div className="ff-stat ff-stat--dark">
          <span className="ff-stat__label">Doanh thu tháng {thisMonth}</span>
          <span className="ff-stat__value" style={{ fontSize: 30 }}>{formatMoney(revenueThis)}</span>
          <span className="ff-stat__delta">{deltaText}</span>
        </div>
        <div className="ff-stat ff-stat--sun">
          <span className="ff-stat__label">Đơn hoàn thành</span>
          <span className="ff-stat__value">{ordersThis}</span>
          <span className="ff-stat__delta">từ 01/{String(thisMonth).padStart(2, '0')} đến nay</span>
        </div>
        <div className="ff-stat">
          <span className="ff-stat__label">Khối lượng đã xử lý</span>
          <span className="ff-stat__value">{formatNumber(kgYear)} kg</span>
          <span className="ff-stat__delta muted">trong năm {now.getFullYear()}</span>
        </div>
        <Link className="ff-stat" to="/staff/orders" style={{ textDecoration: 'none', color: 'var(--Navy)' }}>
          <span className="ff-stat__label">Đơn đang mở</span>
          <span className="ff-stat__value">{openOrders.length}</span>
          <span className="ff-stat__delta muted">{countStatus('READY')} sẵn sàng trả · {countStatus('PENDING')} chờ nhận →</span>
        </Link>
      </section>

      <div className="row" style={{ gap: 20, alignItems: 'stretch' }}>
        {/* Biểu đồ doanh thu 12 tháng (tháng hiện tại tô hồng) */}
        <section className="panel" style={{ flex: '2 1 520px' }}>
          <div className="between">
            <h2 className="title">Doanh thu theo tháng</h2>
            <span className="body-s muted">Năm {now.getFullYear()} · đơn hoàn thành</span>
          </div>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <BarChart data={chartData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                <XAxis dataKey="name" tickLine={false} axisLine={{ stroke: '#1b2a6b' }} tick={{ fill: '#4b5384', fontSize: 12 }} />
                <Tooltip cursor={{ fill: '#fff3b8' }} formatter={(value) => [formatMoney(value), 'Doanh thu']} />
                <Bar dataKey="revenue" radius={[4, 4, 0, 0]} maxBarSize={34} isAnimationActive={false}>
                  {/* Cell: tô màu riêng từng cột */}
                  {chartData.map((d) => (
                    <Cell key={d.month} fill={d.month === thisMonth ? '#ff6fae' : '#1b2a6b'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="caption muted" style={{ display: 'flex', gap: 18 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span className="legend-dot" style={{ background: 'var(--Navy)' }}></span>Các tháng</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span className="legend-dot" style={{ background: 'var(--Pink)' }}></span>Tháng này</span>
          </div>
        </section>

        {/* Top 5 dịch vụ dạng thanh ngang */}
        <section className="panel" style={{ flex: '1 1 300px' }}>
          <div>
            <h2 className="title">Top 5 dịch vụ</h2>
            <div className="body-s muted">Số đơn có dịch vụ, năm {now.getFullYear()}</div>
          </div>
          <ol className="stack" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {stats && stats.topServices.map((s, index) => (
              <li key={s.serviceId}>
                <div className="body-s between" style={{ marginBottom: 6 }}>
                  <span><span className="number-m" style={{ fontSize: 15, marginRight: 6 }}>{index + 1}</span>{s.serviceName}</span>
                  <span>{s.orderCount} đơn</span>
                </div>
                <div style={{ height: 12, borderRadius: 999, background: 'var(--Line)' }}>
                  <div style={{ height: '100%', width: (s.orderCount / topMax) * 100 + '%', borderRadius: 999, background: 'var(--Navy)' }}></div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <div className="row" style={{ gap: 20, alignItems: 'stretch' }}>
        {/* Khung nhận đồ hôm nay */}
        <section className="panel" style={{ flex: '1 1 300px' }}>
          <div className="between">
            <h2 className="title">Khung giờ hôm nay</h2>
            <Link className="body-s" to="/staff/slots">Quản lý</Link>
          </div>
          {todaySlots.map((s) => {
            const full = s.bookedCount >= s.maxOrders
            return (
              <div key={s.id}>
                <div className="body-s between" style={{ marginBottom: 6 }}>
                  <span>{formatTime(s.startTime)} – {formatTime(s.endTime)}</span>
                  <span className="muted">{!s.active ? 'Đã đóng · ' : full ? 'Đầy ' : ''}{s.bookedCount}/{s.maxOrders} đơn</span>
                </div>
                {/* Thanh tiến độ: độ rộng = đã đặt / tối đa */}
                <div className="bar">
                  <div className={full ? 'bar__fill full' : 'bar__fill'} style={{ width: (s.bookedCount / s.maxOrders) * 100 + '%' }}></div>
                </div>
              </div>
            )
          })}
          {todaySlots.length === 0 && <p className="muted">Hôm nay không có khung nào.</p>}
        </section>

        {/* Đơn cần xử lý */}
        <section className="panel" style={{ flex: '2 1 520px' }}>
          <div className="between">
            <h2 className="title">Đơn cần xử lý</h2>
            <Link className="body-s" to="/staff/orders">Xem tất cả đơn</Link>
          </div>
          <div className="ff-tablewrap" style={{ overflowX: 'auto' }}>
            <table className="ff-table" style={{ minWidth: 560 }}>
              <thead><tr><th>Đơn</th><th>Khách</th><th>Hẹn</th><th>Trạng thái</th><th style={{ textAlign: 'right' }}>Bước tiếp</th></tr></thead>
              <tbody>
                {queue.map((o) => (
                  <tr key={o.id}>
                    <td><code>{o.code}</code></td>
                    {/* Dịch vụ đầu tiên + "+2" nếu còn dịch vụ khác, để cột không quá dài */}
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {o.customer.fullName}
                      <small>{o.items[0].serviceName}{o.items.length > 1 ? ' +' + (o.items.length - 1) : ''}</small>
                    </td>
                    <td>{formatDate(o.slot.date)}<small>{formatTime(o.slot.startTime)} – {formatTime(o.slot.endTime)}</small></td>
                    <td><StatusBadge status={o.status} label={o.statusLabel} /></td>
                    <td style={{ textAlign: 'right' }}>
                      {o.nextStatus && (
                        <button className="ff-btn ff-btn--secondary ff-btn--sm" onClick={() => changeStatus(o)}>→ {o.nextStatusLabel}</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {queue.length === 0 && <p className="center muted" style={{ padding: 32 }}>Không có đơn nào cần xử lý.</p>}
          </div>
        </section>
      </div>
    </div>
  )
}
