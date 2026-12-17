import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// CSS của bản thiết kế FreshFold (màu, font, class ff-...)
import './styles/tokens.css'
import './styles/bundle.css'
// CSS riêng của app (bố cục, màu trạng thái...)
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render( // render có nghĩa là yc react hiển thị giao diê
    // diện cho thằng root
  <StrictMode>
    <App />
  </StrictMode>, // hiểu đơn giản chỗ này là tìm thẻ root rồi hieện thị app vào trong đó
)
