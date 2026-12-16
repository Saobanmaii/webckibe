// N5 – Thống kê theo năm (nhân viên): GET /staff/stats?year=2026
// Chỉ tính đơn Hoàn thành. Biểu đồ cột doanh thu 12 tháng vẽ bằng thư viện recharts.
import { useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import api, { getErrorMessage } from '../api'
import { downloadCsv, formatMoney, formatNumber } from '../utils'

const thisYear = new Date().getFullYear()
const years = [thisYear, thisYear - 1, thisYear - 2] // ô chọn năm: năm nay + 2 năm trước

export default function StaffStats() {
  const [year, setYear] = useState(thisYear)
  const [stats, setStats] = useState(null)
  const [message, setMessage] = useState('')

  // Tải lại mỗi khi đổi năm
  useEffect(() => {
    async function loadStats() {
      try {
        const res = await api.get('/staff/stats', { params: { year: year } })
        setStats(res.data)
        setMessage('')
      } catch (error) {
        setMessage(getErrorMessage(error))
      }
    }
    loadStats()
  }, [year])

  // Xuất báo cáo năm ra file CSV (mở bằng Excel): bảng 12 tháng + Top 5
  function exportCsv() {
    const rows = [['BÁO CÁO NĂM ' + year], [], ['Tháng', 'Số đơn hoàn thành', 'Doanh thu']]
    for (const m of stats.monthly) {
      rows.push(['Tháng ' + m.month, m.completedOrders, Number(m.revenue)])
    }
    rows.push(['Tổng', stats.totalCompletedOrders, Number(stats.totalRevenue)])
    rows.push([], ['TOP 5 DỊCH VỤ'], ['Dịch vụ', 'Số đơn', 'Tổng số lượng', 'Doanh thu'])
    for (const s of stats.topServices) {
      rows.push([s.serviceName, s.orderCount, formatNumber(s.totalQuantity) + ' ' + s.unit, Number(s.revenue)])
    }
    downloadCsv('bao-cao-' + year + '.csv', rows)
  }

  // Dữ liệu cho biểu đồ: [{ name: "T1", revenue: 0 }, ..., { name: "T12", revenue: 4250000 }]
  const chartData = stats
    ? stats.monthly.map((m) => ({ name: 'T' + m.month, revenue: Number(m.revenue), orders: m.completedOrders }))
    : []

  // { kg: 42.5, "cái": 31 } → "42,5 kg · 31 cái"
  const quantityText = stats
    ? Object.entries(stats.quantityByUnit).map(([unit, qty]) => formatNumber(qty) + ' ' + unit).join(' · ')
    : ''

  return (
    <div className="stack" style={{ gap: 24 }}>
      <header className="between" style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div>
          <div className="ff-card__eyebrow">Báo cáo</div>
          <h1 className="display-m">Thống kê năm {year}</h1>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <select className="ff-select" style={{ width: 160, height: 44, borderRadius: 999 }} value={year} onChange={(e) => setYear(Number(e.target.value))} aria-label="Chọn năm">
            {years.map((y) => (
              <option key={y} value={y}>Năm {y}</option>
            ))}
          </select>
          <button className="ff-btn ff-btn--secondary" style={{ minHeight: 44 }} onClick={exportCsv} disabled={!stats}>Xuất báo cáo</button>
        </div>
      </header>

      {message && <div className="ff-alert ff-alert--error">{message}</div>}

      {stats && (
        <>
          {/* 3 thẻ số */}
          <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            <div className="ff-stat ff-stat--dark">
              <span className="ff-stat__label">Doanh thu (đơn hoàn thành)</span>
              <span className="ff-stat__value" style={{ fontSize: 32 }}>{formatMoney(stats.totalRevenue)}</span>
            </div>
            <div className="ff-stat ff-stat--sun">
              <span className="ff-stat__label">Đơn hoàn thành</span>
              <span className="ff-stat__value">{stats.totalCompletedOrders}</span>
            </div>
            <div className="ff-stat">
              <span className="ff-stat__label">Tổng số lượng đã xử lý</span>
              <span className="ff-stat__value" style={{ fontSize: 24 }}>{quantityText || '0'}</span>
            </div>
          </section>

          {/* Biểu đồ cột doanh thu 12 tháng */}
          <section className="ff-card ff-card--flat stack">
            <div className="between">
              <h2 className="title">Doanh thu theo tháng</h2>
              <span className="body-s muted">Theo tháng hoàn thành đơn</span>
            </div>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#e4e6f0" />
                  <XAxis dataKey="name" tickLine={false} axisLine={{ stroke: '#1b2a6b' }} tick={{ fill: '#4b5384', fontSize: 12 }} />
                  {/* Trục dọc ghi gọn: 1500000 → "1.500k" */}
                  <YAxis tickFormatter={(v) => formatNumber(v / 1000) + 'k'} tickLine={false} axisLine={false} tick={{ fill: '#4b5384', fontSize: 12 }} width={60} />
                  <Tooltip
                    cursor={{ fill: '#fff3b8' }}
                    formatter={(value) => [formatMoney(value), 'Doanh thu']}
                    labelFormatter={(label) => 'Tháng ' + label.slice(1)}
                  />
                  {/* isAnimationActive={false}: hiện cột ngay, không chạy hiệu ứng mọc dần */}
                  <Bar dataKey="revenue" fill="#1b2a6b" radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Bảng Top 5 dịch vụ */}
          <section className="stack">
            <h2 className="title">Top 5 dịch vụ</h2>
            <div className="ff-tablewrap" style={{ overflowX: 'auto' }}>
              <table className="ff-table" style={{ minWidth: 520 }}>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Dịch vụ</th>
                    <th className="num">Số đơn</th>
                    <th className="num">Tổng số lượng</th>
                    <th className="num">Doanh thu</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.topServices.map((s, index) => (
                    <tr key={s.serviceId}>
                      <td>{index + 1}</td>
                      <td>{s.serviceName}</td>
                      <td className="num">{s.orderCount}</td>
                      <td className="num">{formatNumber(s.totalQuantity)} {s.unit}</td>
                      <td className="num">{formatMoney(s.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {stats.topServices.length === 0 && <p className="center muted" style={{ padding: 32 }}>Năm {year} chưa có đơn hoàn thành.</p>}
            </div>
          </section>
        </>
      )}
    </div>
  )
}
