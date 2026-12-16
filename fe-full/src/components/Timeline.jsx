// Dòng thời gian lịch sử xử lý đơn, vẽ từ mảng order.histories
// Mỗi phần tử: { status, statusLabel, note, changedBy, changedAt }
import { formatDateTime } from '../utils'

export default function Timeline({ histories }) {
  return (
    <ol className="ff-timeline">
      {histories.map((h, index) => {
        // Bước cuối cùng = trạng thái hiện tại (chấm hồng), các bước trước = đã xong (chấm xanh đậm)
        const isLast = index === histories.length - 1
        return (
          <li key={index} className={isLast ? 'is-current' : 'is-done'}>
            <span className="ff-timeline__dot"></span>
            <span>
              <div className="ff-timeline__title">{h.statusLabel}</div>
              <div className="ff-timeline__meta">
                {h.note ? h.note + ' · ' : ''}bởi {h.changedBy}
              </div>
            </span>
            <span className="ff-timeline__time">{formatDateTime(h.changedAt)}</span>
          </li>
        )
      })}
    </ol>
  )
}
