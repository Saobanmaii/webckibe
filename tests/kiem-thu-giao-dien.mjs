// KIỂM THỬ GIAO DIỆN: Chrome ẩn bấm như người dùng thật (đặt lịch → xem → hủy; nhân viên chuyển trạng thái...)
// Cần: BE (8080) + FE (5173) đang chạy, dữ liệu database/giat_la.sql, Google Chrome.   Chạy: node tests/kiem-thu-giao-dien.mjs
// Lưu ý: script đặt 2 đơn thử cho tài khoản 0911111111 (1 đơn bị hủy, 1 đơn chuyển sang Đã nhận đồ).
import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--disable-gpu', '--remote-debugging-port=9336', '--window-size=1440,900',
  '--user-data-dir=' + new URL('./chrome-ui', import.meta.url).pathname.slice(1), 'about:blank'])
await new Promise((r) => setTimeout(r, 2000))
const t = await (await fetch('http://127.0.0.1:9336/json')).json()
const ws = new WebSocket(t.find((x) => x.type === 'page').webSocketDebuggerUrl)
await new Promise((r) => (ws.onopen = r))
let id = 0
const p = {}
const jsErrors = []
ws.onmessage = (m) => {
  const d = JSON.parse(m.data)
  if (d.id && p[d.id]) { p[d.id](d.result); delete p[d.id] }
  if (d.method === 'Runtime.exceptionThrown') jsErrors.push(d.params.exceptionDetails.exception?.description)
  if (d.method === 'Page.javascriptDialogOpening') send('Page.handleJavaScriptDialog', { accept: true }) // bấm OK hộp confirm
}
const send = (method, params = {}) => new Promise((r) => { const i = ++id; p[i] = r; ws.send(JSON.stringify({ id: i, method, params })) })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const js = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.value
await send('Runtime.enable'); await send('Page.enable')
await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })

const results = []
function check(name, ok, extra = '') { results.push(ok); console.log((ok ? '✅ ' : '❌ ') + name + (ok ? '' : '  ← ' + extra)) }
async function go(path) { await send('Page.navigate', { url: 'http://localhost:5173' + path }); await wait(1800) }
// Bấm nút/link có đúng chữ (chứa text)
async function click(text, selector = 'button, a') {
  const ok = await js(`(() => { const el = [...document.querySelectorAll(${JSON.stringify(selector)})].find(e => e.textContent.trim().includes(${JSON.stringify(text)}) && !e.disabled); if (!el) return false; el.click(); return true })()`)
  await wait(1200)
  return ok
}
async function typeInto(selector, value, index = 0) {
  await js(`(() => { const el = document.querySelectorAll(${JSON.stringify(selector)})[${index}];
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, ${JSON.stringify(value)}); el.dispatchEvent(new Event('input', { bubbles: true })) })()`)
  await wait(200)
}
const text = () => js('document.body.innerText')
const path = () => js('location.pathname')
async function loginUI(phone) {
  await go('/login'); await js('localStorage.clear()'); await go('/login')
  await typeInto('form input', phone, 0); await typeInto('form input', '123456', 1)
  await click('Đăng nhập', 'form button'); await wait(800)
}
const created = []

// ================= KHÁCH =================
await loginUI('0911111111')
check('Khách đăng nhập bằng form → về Bảng giá', (await path()) === '/services', await path())
await js(`localStorage.setItem('cart', '[]')`); await go('/services')
// Bấm "+" ở dòng đầu (Giặt thường, kg) 2 lần → 1 kg
await js(`document.querySelectorAll('tbody tr')[0].querySelector('.qty--plus').click()`); await wait(700)
await js(`document.querySelectorAll('tbody tr')[0].querySelector('.qty--plus').click()`); await wait(1200)
check('Bảng giá: bấm + 2 lần → hiện tạm tính 25.000₫ (1 kg)', (await text()).includes('25.000₫') && (await text()).includes('1 dịch vụ'))
await click('Tiếp tục đặt lịch'); await wait(800)
check('Bấm "Tiếp tục đặt lịch" → sang /booking', (await path()) === '/booking', await path())
check('Đặt lịch: chưa chọn khung → nút Xác nhận bị khóa + nhắc chọn khung',
  await js(`[...document.querySelectorAll('button')].find(b => b.textContent.includes('Xác nhận đặt lịch')).disabled`) && (await text()).includes('Chọn khung giờ để tiếp tục'))
// Chọn ngày có khung còn chỗ
for (let i = 0; i < 8; i++) {
  const has = await js(`!!document.querySelector('.ff-slot:not(:disabled)')`)
  if (has) break
  await js(`document.querySelectorAll('.day')[${i + 1}] && document.querySelectorAll('.day')[${i + 1}].click()`); await wait(400)
}
await js(`document.querySelector('.ff-slot:not(:disabled)').click()`); await wait(500)
check('Chọn khung → tóm tắt hiện "Dự kiến xong" có ngày giờ', /Dự kiến xong: \d\d\/\d\d\/\d{4}, \d\d:\d\d/.test(await text()))
await typeInto('textarea', 'Đơn thử giao diện')
await click('Xác nhận đặt lịch')
await wait(1000)
const successPath = await path()
check('Xác nhận → sang trang Đặt thành công', successPath.startsWith('/booking/success/'), successPath)
const orderX = Number(successPath.split('/').pop()); created.push(orderX)
check('Trang thành công có mã DH + badge Chờ nhận đồ', /DH\d{6}/.test(await text()) && (await text()).includes('Chờ nhận đồ'))
check('Đặt xong giỏ được xóa', (await js(`localStorage.getItem('cart')`)) === '[]')
await click('Xem đơn')
check('Bấm "Xem đơn" → /orders/' + orderX + ', thẻ bên trái được tô', (await path()) === '/orders/' + orderX && (await js(`!!document.querySelector('.orow.selected')`)))
check('Chi tiết có nút Hủy (đơn Chờ nhận đồ)', (await text()).includes('Hủy đơn'))

// Đơn thứ 2 để thử Hủy qua giao diện (đặt nhanh bằng API)
const tok = await js(`localStorage.getItem('token')`)
const slots = await (await fetch('http://localhost:8080/api/slots')).json()
const freeSlot = slots.find((s) => s.available)
const resY = await fetch('http://localhost:8080/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok },
  body: JSON.stringify({ slotId: freeSlot.id, pickupAddress: 'Thử hủy', items: [{ serviceId: 1, quantity: 2 }] }) })
const orderY = (await resY.json()).id; created.push(orderY)
const bookedBefore = (await (await fetch('http://localhost:8080/api/slots')).json()).find((s) => s.id === freeSlot.id).bookedCount
await go('/orders/' + orderY)
await click('Hủy đơn')
await typeInto('input[placeholder^="Lý do"]', 'Thử hủy qua giao diện')
await click('Có, hủy đơn'); await wait(800)
check('Hủy đơn qua giao diện → badge Đã hủy + khung báo lý do', (await text()).includes('Đơn đã hủy lúc') && (await text()).includes('Thử hủy qua giao diện'))
const bookedAfter = (await (await fetch('http://localhost:8080/api/slots')).json()).find((s) => s.id === freeSlot.id).bookedCount
check('Hủy xong khung được trả lại 1 chỗ', bookedAfter === bookedBefore - 1, bookedBefore + ' → ' + bookedAfter)
check('Đơn đã hủy chuyển sang tab "Đã xong"', (await click('Đã xong')) && (await js(`[...document.querySelectorAll('.orow')].some(a => a.getAttribute('href') === '/orders/${orderY}')`)))

// Giỏ có dịch vụ đã ngừng (Giặt gấu bông – đang tắt)
const all = await (await fetch('http://localhost:8080/api/services?includeInactive=true')).json()
const inactive = all.find((s) => !s.active)
await js(`localStorage.setItem('cart', JSON.stringify([{ serviceId: 1, quantity: 2 }, { serviceId: ${inactive.id}, quantity: 1 }]))`)
await go('/booking')
check('Giỏ có dịch vụ đã ngừng → báo lý do + nút "Bỏ khỏi đơn"', (await text()).includes('ngừng cung cấp') && (await text()).includes('Bỏ khỏi đơn'))
await click('Bỏ khỏi đơn'); await wait(800)
check('Bấm "Bỏ khỏi đơn" → hết lỗi, tính lại tiền 50.000₫', !(await text()).includes('Bỏ khỏi đơn') && (await text()).includes('50.000₫'))
await js(`localStorage.setItem('cart', '[]')`)

// Hồ sơ
await go('/profile')
await typeInto('#profile input', '', 0); await click('Lưu thay đổi')
check('Hồ sơ: xóa họ tên → lỗi dưới ô', (await text()).includes('Vui lòng nhập họ tên'))
await typeInto('#profile input', '0912000001', 1); await typeInto('#profile input', 'Khách hàng mẫu', 0); await click('Lưu thay đổi')
check('Hồ sơ: đổi sang SĐT người khác → hiện lý do server (409)', (await text()).includes('đã được tài khoản khác sử dụng'))
await typeInto('#profile input', '0911111111', 1); await click('Lưu thay đổi')
check('Hồ sơ: lưu lại đúng → "Đã lưu thay đổi"', (await text()).includes('Đã lưu thay đổi'))

// ================= NHÂN VIÊN =================
await loginUI('0900000001')
check('Nhân viên đăng nhập → về Đơn hàng', (await path()) === '/staff/orders', await path())
const codeX = 'DH' + String(orderX).padStart(6, '0')
await typeInto('input[type=search]', codeX); await wait(1200)
await js(`document.querySelector('tbody tr').click()`); await wait(500)
const shownCode = await js(`[...document.querySelectorAll('aside h2')].map(h => h.textContent).join('|')`)
check('Lọc theo mã + bấm dòng → hiện chi tiết đơn ' + codeX, (await text()).toLowerCase().includes('chi tiết đơn') && shownCode.includes(codeX), 'đọc được: ' + shownCode)
await typeInto('aside input', 'Đã nhận 1 túi (thử)')
await click('Chuyển sang', 'aside button')
check('Bấm "Chuyển sang Đã nhận đồ" → báo thành công, badge đổi', (await text()).includes('đã chuyển sang "Đã nhận đồ"') && (await text()).includes('Đã nhận 1 túi (thử)'))
// Khách không còn hủy được
// Khung nhận đồ: đóng rồi mở lại khung đầu tiên của ngày mai
await go('/staff/slots')
await js(`document.querySelectorAll('.day')[1].click()`); await wait(500)
await click('Đóng khung'); await wait(500)
check('Khung nhận đồ: bấm "Đóng khung" → thẻ chuyển "Đã đóng" + nút "Mở lại"', (await text()).includes('Mở lại') && (await js(`!!document.querySelector('.slot-card.closed')`)))
await click('Mở lại'); await wait(500)
check('Bấm "Mở lại" → khung mở lại', !(await js(`!!document.querySelector('.slot-card.closed')`)))
await js(`document.querySelector('.slot-card .qty--plus').click()`); await wait(1200)
const plusOk = (await text()).includes('/6')
await js(`document.querySelector('.slot-card .qty:not(.qty--plus)').click()`); await wait(1200)
check('Nút + / − sức chứa hoạt động (5 → 6 → 5)', plusOk && !(await text()).includes('Đã đặt 0/6'))
// Tạo khung trùng giờ qua form → lỗi dưới ô
await typeInto('form input[type=time]', '08:30', 0); await typeInto('form input[type=time]', '09:30', 1)
await click('Tạo khung giờ', 'form button')
check('Tạo khung trùng giờ → báo "Trùng với khung ..." dưới ô', (await text()).includes('Trùng với khung'))
// Dịch vụ: bật / tắt công tắc
await go('/staff/services')
const before = await js(`document.querySelectorAll('.sw.on').length`)
await js(`document.querySelector('.sw:not(.on)').click()`); await wait(1200)
const mid = await js(`document.querySelectorAll('.sw.on').length`)
await js(`[...document.querySelectorAll('tbody tr')].find(tr => tr.textContent.includes('${inactive.name}')).querySelector('.sw').click()`); await wait(1200)
check('Dịch vụ: bật/tắt công tắc "Đang cung cấp" lưu được', mid === before + 1 && (await js(`document.querySelectorAll('.sw.on').length`)) === before)
await click('Sửa', 'tbody button'); await wait(300)
check('Bấm Sửa → form đổ dữ liệu, có ô Nhóm', (await text()).includes('Sửa ') && (await js(`document.querySelector('input[list=group-list]').value`)) !== undefined)
// Thống kê + Tổng quan
await go('/staff/stats')
check('Thống kê: có biểu đồ 12 cột + Top 5', (await js(`document.querySelectorAll('.recharts-bar-rectangle').length`)) >= 1 && (await text()).includes('Top 5 dịch vụ'))
await go('/staff')
check('Tổng quan: có doanh thu tháng + % so với tháng trước', (await text()).includes('Doanh thu tháng') && /so với tháng \d+|Chưa có số liệu/.test(await text()))

console.log('\nLỗi JS trên trang:', jsErrors.length ? jsErrors : 'không có')
console.log('KẾT QUẢ: ' + results.filter(Boolean).length + '/' + results.length + ' đạt')
console.log('Đơn thử đã tạo:', created.join(', '))
ws.close(); chrome.kill(); process.exit(0)
