// Bọc quanh trang cần đăng nhập.  VD: <ProtectedRoute role="STAFF"><StaffStats /></ProtectedRoute>
// Chỉ để giao diện gọn: server vẫn tự kiểm tra quyền ở mọi API.
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../AuthContext'

export default function ProtectedRoute({ role, children }) {
  const { user } = useAuth()
  const location = useLocation()

  // Chưa đăng nhập → về trang đăng nhập, kèm "from" = trang đang định vào
  // để đăng nhập xong quay lại đúng trang đó
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  // Có yêu cầu vai trò mà sai vai trò → về trang chủ (trang chủ tự chuyển theo vai trò)
  if (role && user.role !== role) {
    return <Navigate to="/" replace />
  }

  return children
}
