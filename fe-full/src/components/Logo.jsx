// Logo FreshFold: 2 hình tròn vàng + hồng (lấy từ bản thiết kế)
export default function Logo({ stroke = '#1b2a6b' }) {
  return (
    <svg width="32" height="32" viewBox="0 0 28 28" aria-hidden="true">
      <circle cx="11" cy="16" r="9" fill="#ffe14d" stroke={stroke} strokeWidth="2" />
      <circle cx="21" cy="8" r="5" fill="#ff6fae" stroke={stroke} strokeWidth="2" />
    </svg>
  )
}
