// Các hàm nhỏ dùng chung: định dạng tiền, ngày + giỏ dịch vụ đã chọn

// Thông tin cửa hàng (bản thiết kế để trống [SỐ ĐIỆN THOẠI], [ĐỊA CHỈ] → điền số mẫu, sửa ở đây là đổi toàn web)
export const SHOP_PHONE = '0900 000 001'
export const SHOP_ADDRESS = '12 Lê Lợi, Quận 1, TP. Hồ Chí Minh'
export const SHOP_HOURS = '07:00 – 21:00 mỗi ngày'

// "Nguyễn Minh Anh" → "MA" (2 chữ cái đầu của 2 từ cuối, dùng cho ô avatar tròn)
export function initials(fullName) {
  const words = fullName.trim().split(' ').filter((w) => w !== '')
  if (words.length === 1) return words[0].charAt(0).toUpperCase()
  return (words[words.length - 2].charAt(0) + words[words.length - 1].charAt(0)).toUpperCase()
}

// Tải file CSV (mở được bằng Excel). rows = mảng các dòng, mỗi dòng là mảng ô.
// VD downloadCsv('don-hang.csv', [['Mã', 'Tổng'], ['DH000001', 62500]])
export function downloadCsv(fileName, rows) {
  // Mỗi ô bọc trong "..." để dấu phẩy trong nội dung không làm lệch cột
  const lines = rows.map((row) => row.map((cell) => '"' + String(cell).replaceAll('"', '""') + '"').join(','))
  // '﻿' ở đầu để Excel nhận đúng tiếng Việt (UTF-8)
  const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = fileName
  link.click()
  URL.revokeObjectURL(link.href)
}

// 25000 → "25.000₫"
export function formatMoney(n) {
  return Number(n).toLocaleString('vi-VN') + '₫'
}

// 2.5 → "2,5"
export function formatNumber(n) {
  return Number(n).toLocaleString('vi-VN')
}

// "2026-12-15" (hoặc "2026-12-15T20:15:30") → "15/12/2026"
export function formatDate(text) {
  if (!text) return ''
  const parts = text.slice(0, 10).split('-') // ["2026", "12", "15"]
  return parts[2] + '/' + parts[1] + '/' + parts[0]
}

// "2026-12-14T20:15:30" → "14/12/2026 20:15"
export function formatDateTime(text) {
  if (!text) return ''
  return formatDate(text) + ' ' + text.slice(11, 16)
}

// "08:00:00" → "08:00"
export function formatTime(text) {
  if (!text) return ''
  return text.slice(0, 5)
}

// Đối tượng Date → "2026-12-15" (định dạng của <input type="date"> và của API)
export function toInputDate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return y + '-' + m + '-' + d
}

// 6 trạng thái đơn (khớp enum OrderStatus ở BE)
export const STATUSES = [
  { value: 'PENDING', label: 'Chờ nhận đồ' },
  { value: 'RECEIVED', label: 'Đã nhận đồ' },
  { value: 'PROCESSING', label: 'Đang xử lý' },
  { value: 'READY', label: 'Sẵn sàng trả' },
  { value: 'COMPLETED', label: 'Hoàn thành' },
  { value: 'CANCELLED', label: 'Đã hủy' },
]

// ===== Giỏ dịch vụ: [{ serviceId: 1, quantity: 2.5 }, ...] lưu trong localStorage =====
// Dạng này trùng với "items" mà API estimate / đặt đơn cần → gửi thẳng lên được.

export function getCart() {
  try {
    const cart = JSON.parse(localStorage.getItem('cart'))
    if (Array.isArray(cart)) return cart // phải là mảng mới đúng là giỏ của mình
  } catch (error) {
    console.log(error)
  }
  return []
}

export function saveCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart))
}

// Đổi số lượng 1 dịch vụ, trả về giỏ MỚI (quantity <= 0 thì bỏ khỏi giỏ)
export function changeCart(cart, serviceId, quantity) {
  if (quantity <= 0) {
    return cart.filter((item) => item.serviceId !== serviceId)
  }
  const exists = cart.some((item) => item.serviceId === serviceId)
  if (exists) {
    return cart.map((item) => (item.serviceId === serviceId ? { serviceId, quantity } : item))
  }
  return [...cart, { serviceId, quantity }]
}

// Bước tăng/giảm: kg cho phép số lẻ 0.5, đơn vị khác tăng 1
export function stepOf(unit) {
  return unit === 'kg' ? 0.5 : 1
}
