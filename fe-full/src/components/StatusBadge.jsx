// Badge trạng thái đơn: icon + chữ. Màu theo class "status-PENDING", "status-COMPLETED"... trong index.css
// Chữ hiển thị lấy luôn statusLabel server trả về (VD "Chờ nhận đồ")
import { StatusIcon } from './Icons'

export default function StatusBadge({ status, label }) {
  return (
    <span className={'ff-status status-' + status}>
      <StatusIcon status={status} />
      {label}
    </span>
  )
}
