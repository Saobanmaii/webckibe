// Lưu "ai đang đăng nhập" để MỌI trang dùng chung, không phải truyền props.
// Token + user cũng được lưu trong localStorage → F5 tải lại trang vẫn còn đăng nhập.
import { createContext, useContext, useState } from 'react'
import api from './api'

const AuthContext = createContext(null)

// Đọc user đã lưu (localStorage chỉ lưu được chuỗi → phải JSON.parse)
function loadUser() {
  const saved = localStorage.getItem('user')
  const token = localStorage.getItem('token')
  if (!saved || !token) return null
  try {
    const user = JSON.parse(saved)
    if (user && user.fullName && user.role) return user
  } catch (error) {
    console.log(error)
  }
  // Dữ liệu lạ/hỏng (VD do web khác cũng chạy ở localhost:5173 để lại) → xóa, coi như chưa đăng nhập
  localStorage.removeItem('user')
  localStorage.removeItem('token')
  return null
}

export function AuthProvider({ children }) {
  // user = { id, phone, fullName, address, role } hoặc null nếu chưa đăng nhập
  const [user, setUser] = useState(loadUser)

  // Gọi sau khi POST /auth/login thành công
  function login(token, userData) {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
  }

  // Báo server hủy token (server tăng token_version), rồi xóa ở trình duyệt
  async function logout() {
    try {
      await api.post('/auth/logout')
    } catch (error) {
      // Lỗi cũng không sao: vẫn xóa token phía trình duyệt
      console.log(error)
    }
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('cart')
    setUser(null)
  }

  // Gọi sau khi sửa hồ sơ, để Header hiện tên mới
  function updateUser(userData) {
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

// Trong trang nào cần:  const { user, login, logout } = useAuth()
export function useAuth() {
  return useContext(AuthContext)
}
