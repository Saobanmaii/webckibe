// Khai báo TẤT CẢ đường dẫn (URL) của web + ai được vào
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './AuthContext'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
// Trang chung
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
// Trang khách hàng
import Home from './pages/Home'
import Services from './pages/Services'
import Booking from './pages/Booking'
import BookingSuccess from './pages/BookingSuccess'
import MyOrders from './pages/MyOrders'
// Trang nhân viên
import StaffOverview from './pages/StaffOverview'
import StaffOrders from './pages/StaffOrders'
import StaffSlots from './pages/StaffSlots'
import StaffServices from './pages/StaffServices'
import StaffStats from './pages/StaffStats'

// Trang "/": nhân viên → Tổng quan nhân viên, còn lại → Trang chủ
function StartPage() {
  const { user } = useAuth()
  if (user && user.role === 'STAFF') {
    return <Navigate to="/staff" replace />
  }
  return <Home />
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Mọi trang nằm trong Layout (Header hoặc menu nhân viên) */}
          <Route element={<Layout />}>
            <Route path="/" element={<StartPage />} />

            {/* ===== Chung ===== */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

            {/* ===== Khách hàng ===== */}
            <Route path="/services" element={<Services />} /> {/* công khai */}
            <Route path="/booking" element={<ProtectedRoute role="CUSTOMER"><Booking /></ProtectedRoute>} />
            <Route path="/booking/success/:id" element={<ProtectedRoute role="CUSTOMER"><BookingSuccess /></ProtectedRoute>} />
            <Route path="/orders" element={<ProtectedRoute role="CUSTOMER"><MyOrders /></ProtectedRoute>} />
            {/* Cùng 1 trang: có :id thì hiện chi tiết đơn đó ở bên phải */}
            <Route path="/orders/:id" element={<ProtectedRoute role="CUSTOMER"><MyOrders /></ProtectedRoute>} />

            {/* ===== Nhân viên ===== */}
            <Route path="/staff" element={<ProtectedRoute role="STAFF"><StaffOverview /></ProtectedRoute>} />
            <Route path="/staff/orders" element={<ProtectedRoute role="STAFF"><StaffOrders /></ProtectedRoute>} />
            <Route path="/staff/slots" element={<ProtectedRoute role="STAFF"><StaffSlots /></ProtectedRoute>} />
            <Route path="/staff/services" element={<ProtectedRoute role="STAFF"><StaffServices /></ProtectedRoute>} />
            <Route path="/staff/stats" element={<ProtectedRoute role="STAFF"><StaffStats /></ProtectedRoute>} />

            {/* Đường dẫn không tồn tại → về trang chủ */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
