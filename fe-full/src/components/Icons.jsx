// Các icon SVG nhỏ, chép từ bản thiết kế FreshFold. Dùng: <IconPhone />, <StatusIcon status="PENDING" />
// stroke="currentColor": icon tự lấy màu chữ của thẻ cha.

function Svg({ size = 18, children, strokeWidth = 2.2 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

export function IconPhone() {
  return <Svg size={16}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></Svg>
}

export function IconUser() {
  return <Svg><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></Svg>
}

export function IconArrow() {
  return <Svg><path d="M5 12h14M13 6l6 6-6 6" /></Svg>
}

export function IconSearch() {
  return <Svg size={20}><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></Svg>
}

export function IconPin() {
  return <Svg size={20}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></Svg>
}

export function IconCheck() {
  return <Svg size={18} strokeWidth={2.2}><circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.7 2.7L16 9.5" /></Svg>
}

export function IconLogout() {
  return <Svg><path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H4" /></Svg>
}

export function IconExternal() {
  return <Svg size={16}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></Svg>
}

// Icon cho menu nhân viên, chọn theo tên
export function IconMenu({ name }) {
  if (name === 'overview') return <Svg size={20}><path d="M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z" /></Svg>
  if (name === 'orders') return <Svg size={20}><path d="M7 4h10l1 4H6zM6 8h12v11a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1zM9 12h6M9 16h4" /></Svg>
  if (name === 'slots') return <Svg size={20}><path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h3M13 14h3M8 17h3" /></Svg>
  if (name === 'services') return <Svg size={20}><path d="M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10" /></Svg>
  if (name === 'stats') return <Svg size={20}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></Svg>
  return <Svg size={20}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></Svg> // profile
}

// Icon cho từng trạng thái đơn (hiện trong badge)
export function StatusIcon({ status }) {
  if (status === 'PENDING') return <Svg size={14}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>
  if (status === 'RECEIVED') return <Svg size={14}><path d="M3 8l9-5 9 5v8l-9 5-9-5z" /><path d="M3 8l9 5 9-5M12 13v8" /></Svg>
  if (status === 'PROCESSING') return <Svg size={14}><path d="M20 12a8 8 0 1 1-3-6.2" /><path d="M20 4v5h-5" /></Svg>
  if (status === 'READY') return <Svg size={14}><path d="M2 6h11v10H2zM13 10h4l4 4v2h-8" /><circle cx="6" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></Svg>
  if (status === 'COMPLETED') return <Svg size={14} strokeWidth={3}><path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>
  return <Svg size={14} strokeWidth={2.6}><path d="M6 6l12 12M18 6L6 18" /></Svg> // CANCELLED
}
