// Gom mọi lần gọi API vào 1 chỗ: các trang chỉ cần  api.get(...) / api.post(...)
import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
})

// 1. TRƯỚC mỗi request: lấy token đã lưu, gắn vào header Authorization
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = 'Bearer ' + token
  }
  return config
})

// 2. SAU mỗi response lỗi: gặp 401 (token hết hạn / đã đăng xuất) → xóa token, về trang đăng nhập
api.interceptors.response.use(
  (response) => response, // thành công: trả nguyên kết quả
  (error) => {
    const status = error.response ? error.response.status : null
    const url = error.config ? error.config.url : ''
    // Đăng nhập sai mật khẩu cũng trả 401 → bỏ qua, để trang Đăng nhập hiện lý do
    if (status === 401 && url !== '/auth/login') {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login' // tải lại trang → AuthContext đọc lại localStorage (đã trống)
    }
    return Promise.reject(error) // để try/catch ở từng trang tự xử lý tiếp
  },
)

// Lấy câu báo lỗi chung "message" server trả về
export function getErrorMessage(error) {
  if (error.response && error.response.data && error.response.data.message) {
    return error.response.data.message
  }
  return 'Không kết nối được tới server, vui lòng thử lại'
}

// Lấy lỗi từng ô "errors" (VD { phone: "Số điện thoại phải..." }), không có thì trả {}
export function getFieldErrors(error) {
  if (error.response && error.response.data && error.response.data.errors) {
    return error.response.data.errors
  }
  return {}
}

export default api
