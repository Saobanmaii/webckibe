// KIỂM THỬ API: chạy toàn bộ quy tắc nghiệp vụ R1–R23 + tính năng mở rộng qua API thật.
// Cách chạy (BE phải đang chạy):   node tests/kiem-thu-api.mjs
// Script tạo dữ liệu thử RIÊNG (SĐT 0999xxxxxx, dịch vụ TST/TSU.., khung cách hôm nay 20 ngày)
// rồi ghi file tests/don-du-lieu-thu.sql để xóa chúng:  mysql -u root -p giat_la < tests/don-du-lieu-thu.sql
import { writeFileSync } from 'node:fs'

const B = process.env.API || 'http://localhost:8080/api'
const results = []
function check(rule, name, ok, extra = '') {
  results.push({ rule, name, ok })
  console.log((ok ? '✅' : '❌') + ' ' + rule.padEnd(5) + name + (ok ? '' : '  ← ' + extra))
}
async function req(method, path, body, token) {
  const res = await fetch(B + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await res.text()
  let data = null
  try { data = text ? JSON.parse(text) : null } catch { data = text }
  return { status: res.status, data }
}
const msg = (r) => (r.data && r.data.message) || ''
const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d) }
const rnd = () => String(Math.floor(100000 + Math.random() * 899999))
const created = { phones: [], serviceCodes: [], slotIds: [] }

// ---------- R1, R2, R3: đăng ký ----------
let r = await req('POST', '/auth/register', { phone: '123', password: '1', fullName: '' })
check('R1', 'Đăng ký sai → 400 kèm errors từng ô', r.status === 400 && r.data.errors.phone && r.data.errors.password && r.data.errors.fullName, JSON.stringify(r.data))
const phoneA = '0999' + rnd(), phoneB = '0999' + rnd()
created.phones.push(phoneA, phoneB)
r = await req('POST', '/auth/register', { phone: phoneA, password: '123456', fullName: 'Test A', address: 'Địa chỉ A', role: 'STAFF' })
check('R1', 'Đăng ký hợp lệ → 201', r.status === 201, r.status)
check('R2', 'Gửi role=STAFF vẫn chỉ được CUSTOMER', r.data.role === 'CUSTOMER', r.data.role)
check('NEW', 'Thông tin user có createdAt', !!r.data.createdAt)
r = await req('POST', '/auth/register', { phone: phoneA, password: '123456', fullName: 'Trùng' })
check('R1', 'Đăng ký trùng SĐT → 409', r.status === 409 && msg(r).includes('đã được đăng ký'), msg(r))
await req('POST', '/auth/register', { phone: phoneB, password: '123456', fullName: 'Test B', address: 'Địa chỉ B' })

// ---------- Đăng nhập, R4 đăng xuất ----------
r = await req('POST', '/auth/login', { phone: phoneA, password: 'sai123' })
check('Auth', 'Sai mật khẩu → 401 có lý do', r.status === 401 && msg(r).includes('không đúng'), msg(r))
let tokA = (await req('POST', '/auth/login', { phone: phoneA, password: '123456' })).data.token
const tokOld = tokA
r = await req('POST', '/auth/logout', undefined, tokA)
check('R4', 'Đăng xuất → 200', r.status === 200)
r = await req('GET', '/users/me', undefined, tokOld)
check('R4', 'Token cũ sau đăng xuất → 401', r.status === 401, r.status)
tokA = (await req('POST', '/auth/login', { phone: phoneA, password: '123456' })).data.token
const tokB = (await req('POST', '/auth/login', { phone: phoneB, password: '123456' })).data.token
const tokS = (await req('POST', '/auth/login', { phone: '0900000001', password: '123456' })).data.token
r = await req('GET', '/users/me')
check('Auth', 'Không gửi token → 401', r.status === 401)

// ---------- R5 (đã mở rộng): sửa hồ sơ + đổi SĐT ----------
r = await req('PUT', '/users/me', { fullName: 'Test A2', phone: phoneB, address: 'x' }, tokA)
check('R5', 'Đổi SĐT trùng người khác → 409', r.status === 409, r.status + ' ' + msg(r))
r = await req('PUT', '/users/me', { fullName: '', phone: 'abc' }, tokA)
check('R5', 'Sửa hồ sơ sai → 400 errors.fullName + errors.phone', r.status === 400 && r.data.errors.fullName && r.data.errors.phone, JSON.stringify(r.data))
const phoneA2 = '0999' + rnd(); created.phones.push(phoneA2)
r = await req('PUT', '/users/me', { fullName: 'Test A2', phone: phoneA2, address: 'Địa chỉ mới' }, tokA)
check('R5', 'Đổi SĐT + họ tên + địa chỉ → 200', r.status === 200 && r.data.phone === phoneA2 && r.data.fullName === 'Test A2')
r = await req('GET', '/users/me', undefined, tokA)
check('R5', 'Token đang dùng vẫn hợp lệ sau khi đổi SĐT', r.status === 200)
check('R5', 'Đăng nhập bằng SĐT mới được', (await req('POST', '/auth/login', { phone: phoneA2, password: '123456' })).status === 200)
check('R5', 'Đăng nhập bằng SĐT cũ bị từ chối', (await req('POST', '/auth/login', { phone: phoneA, password: '123456' })).status === 401)

// ---------- R6, R7, R12: dịch vụ ----------
r = await req('POST', '/services', { code: '', name: '', unit: '', unitPrice: 0, processingHours: 0 }, tokS)
check('R6', 'Thêm dịch vụ sai → 400 errors', r.status === 400 && r.data.errors.code && r.data.errors.unitPrice && r.data.errors.processingHours, JSON.stringify(r.data))
const codeX = 'TST' + rnd().slice(0, 4), codeY = 'TSU' + rnd().slice(0, 4)
created.serviceCodes.push(codeX, codeY)
r = await req('POST', '/services', { code: codeX, name: 'Dịch vụ thử X', category: 'Nhóm thử', unit: 'kg', unitPrice: 20000, processingHours: 10 }, tokS)
check('R6', 'Thêm dịch vụ hợp lệ (có nhóm) → 201', r.status === 201 && r.data.category === 'Nhóm thử', r.status)
const svcX = r.data
const svcY = (await req('POST', '/services', { code: codeY, name: 'Dịch vụ thử Y', unit: 'cái', unitPrice: 15000, processingHours: 30 }, tokS)).data
check('R6', 'Không gửi nhóm → category = null', svcY.category === null, svcY.category)
r = await req('POST', '/services', { code: codeX, name: 'Trùng', unit: 'kg', unitPrice: 1, processingHours: 1 }, tokS)
check('R6', 'Trùng mã dịch vụ → 409', r.status === 409, r.status)
check('Quyền', 'Khách thêm dịch vụ → 403', (await req('POST', '/services', { code: 'ZZ', name: 'a', unit: 'kg', unitPrice: 1, processingHours: 1 }, tokA)).status === 403)
check('Quyền', 'Chưa đăng nhập thêm dịch vụ → 401', (await req('POST', '/services', { code: 'ZZ', name: 'a', unit: 'kg', unitPrice: 1, processingHours: 1 })).status === 401)
r = await req('GET', '/services?keyword=' + encodeURIComponent('Dịch vụ thử'))
check('R12', 'Khách (không token) tìm theo tên → chỉ ra dịch vụ khớp', r.status === 200 && r.data.length === 2 && r.data.every((s) => s.name.startsWith('Dịch vụ thử')), JSON.stringify(r.data.map((s) => s.name)))
r = await req('GET', '/services?keyword=giat')
check('R12', 'Tìm không dấu "giat" vẫn ra dịch vụ "Giặt…" (MySQL không phân biệt dấu)', r.data.length > 0 && r.data.every((s) => s.name.toLowerCase().includes('giặt')))
r = await req('GET', '/services?category=' + encodeURIComponent('Nhóm thử'))
check('NEW', 'Lọc theo nhóm chỉ ra dịch vụ đúng nhóm', r.data.length === 1 && r.data[0].code === codeX, JSON.stringify(r.data.map((s) => s.code)))

// ---------- R8–R11: khung ----------
const dayT = addDays(20)
r = await req('POST', '/slots', { date: dayT, startTime: '10:00', endTime: '09:00', maxOrders: 2 }, tokS)
check('R8', 'Giờ kết thúc ≤ bắt đầu → 400', r.status === 400, r.status)
r = await req('POST', '/slots', { date: addDays(-1), startTime: '08:00', endTime: '09:00', maxOrders: 2 }, tokS)
check('R8', 'Ngày đã qua → 400', r.status === 400, r.status)
r = await req('POST', '/slots', { date: dayT, startTime: '08:00', endTime: '09:00', maxOrders: 0 }, tokS)
check('R8', 'Số đơn tối đa 0 → 400 errors.maxOrders', r.status === 400 && r.data.errors && r.data.errors.maxOrders, JSON.stringify(r.data))
r = await req('POST', '/slots', { date: dayT, startTime: '06:00', endTime: '07:00', maxOrders: 2 }, tokS)
check('R8', 'Tạo khung hợp lệ → 201, đang mở', r.status === 201 && r.data.active === true && r.data.available === true, JSON.stringify(r.data))
const slotT = r.data; created.slotIds.push(slotT.id)
r = await req('POST', '/slots', { date: dayT, startTime: '06:30', endTime: '07:30', maxOrders: 2 }, tokS)
check('NEW', 'Khung trùng giờ → 409', r.status === 409, r.status + ' ' + msg(r))
r = await req('POST', '/slots', { date: dayT, startTime: '07:00', endTime: '08:00', maxOrders: 1 }, tokS)
check('NEW', 'Khung nối tiếp (07:00 ngay sau 07:00) không bị coi là trùng', r.status === 201, r.status + ' ' + msg(r))
const slotU = r.data; created.slotIds.push(slotU.id)
r = await req('PUT', '/slots/' + slotT.id, { date: dayT, startTime: '06:00', endTime: '07:00', maxOrders: 3 }, tokS)
check('NEW', 'Sửa chính khung đó (cùng giờ) không bị báo trùng với chính nó', r.status === 200, r.status + ' ' + msg(r))
await req('PUT', '/slots/' + slotT.id, { date: dayT, startTime: '06:00', endTime: '07:00', maxOrders: 2 }, tokS)

// ---------- R13, R14: tạm tính ----------
r = await req('POST', '/orders/estimate', { items: [{ serviceId: svcX.id, quantity: 2.5 }, { serviceId: svcY.id, quantity: 2 }] })
check('R13', 'Tạm tính = Σ số lượng × đơn giá hiện hành (không cần token)', r.status === 200 && Number(r.data.total) === 2.5 * 20000 + 2 * 15000, JSON.stringify(r.data))
r = await req('POST', '/orders/estimate', { items: [{ serviceId: svcX.id, quantity: 0 }] })
check('R13', 'Số lượng 0 → 400', r.status === 400)
r = await req('POST', '/orders', { slotId: slotT.id, pickupAddress: 'a', items: [] }, tokA)
check('R14', 'Đơn không có dịch vụ → 400', r.status === 400)
r = await req('POST', '/orders', { slotId: slotT.id, pickupAddress: 'a', items: [{ serviceId: svcX.id, quantity: 1 }, { serviceId: svcX.id, quantity: 2 }] }, tokA)
check('R14', 'Lặp dịch vụ → 400', r.status === 400 && msg(r).includes('một lần'), msg(r))

// ---------- R15, R16, R17: đặt đơn ----------
r = await req('POST', '/orders', { slotId: slotT.id, pickupAddress: 'Địa chỉ đặt', note: 'ghi chú', items: [{ serviceId: svcX.id, quantity: 2.5 }] }, tokA)
check('R16', 'Đặt đơn → 201, mã DHxxxxxx, Chờ nhận đồ', r.status === 201 && /^DH\d{6}$/.test(r.data.code) && r.data.status === 'PENDING', JSON.stringify(r.data).slice(0, 120))
const order1 = r.data
let slot = (await req('GET', '/slots?from=' + dayT + '&to=' + dayT)).data.find((s) => s.id === slotT.id)
check('R9', 'Còn lại = tối đa − đã đặt (2 − 1 = 1)', slot.remaining === 1 && slot.bookedCount === 1, JSON.stringify(slot))
// Đổi giá dịch vụ sau khi đặt
await req('PUT', '/services/' + svcX.id, { code: codeX, name: 'Dịch vụ thử X', category: 'Nhóm thử', unit: 'kg', unitPrice: 99000, processingHours: 10, active: true }, tokS)
r = await req('GET', '/orders/' + order1.id, undefined, tokA)
check('R17', 'Đổi giá sau khi đặt → đơn cũ giữ giá 20.000', Number(r.data.items[0].unitPrice) === 20000 && Number(r.data.totalAmount) === 50000, JSON.stringify(r.data.items))
await req('PUT', '/services/' + svcX.id, { code: codeX, name: 'Dịch vụ thử X', category: 'Nhóm thử', unit: 'kg', unitPrice: 20000, processingHours: 10, active: true }, tokS)

// R15 – giữ chỗ đồng thời: khung còn 1 chỗ, 5 yêu cầu cùng lúc → chỉ 1 thành công
const many = await Promise.all([1, 2, 3, 4, 5].map(() => req('POST', '/orders', { slotId: slotT.id, pickupAddress: 'x', items: [{ serviceId: svcY.id, quantity: 1 }] }, tokB)))
const okCount = many.filter((x) => x.status === 201).length
check('R15', '5 người đặt cùng lúc chỗ cuối cùng → đúng 1 người được', okCount === 1, 'thành công = ' + okCount)
check('R15', 'Những người còn lại nhận 409 "đã đủ số đơn"', many.filter((x) => x.status === 409 && msg(x).includes('đủ số đơn')).length === 4)
const orderB = many.find((x) => x.status === 201).data
slot = (await req('GET', '/slots?from=' + dayT + '&to=' + dayT)).data.find((s) => s.id === slotT.id)
check('R15', 'Khung đầy → available = false, không vượt tối đa', slot.bookedCount === 2 && slot.available === false)
// Khung đã qua giờ
const todaySlots = (await req('GET', '/slots?from=' + addDays(0) + '&to=' + addDays(0))).data
const started = todaySlots.find((s) => new Date(s.date + 'T' + s.startTime) < new Date() && s.remaining > 0)
if (started) {
  r = await req('POST', '/orders', { slotId: started.id, pickupAddress: 'x', items: [{ serviceId: svcY.id, quantity: 1 }] }, tokA)
  check('R15', 'Khung đã qua giờ → 409', r.status === 409 && msg(r).includes('đã qua'), r.status + ' ' + msg(r))
}
// Khung bị đóng
r = await req('PUT', '/slots/' + slotU.id, { date: dayT, startTime: '07:00', endTime: '08:00', maxOrders: 1, active: false }, tokS)
check('NEW', 'Đóng khung → active=false, available=false', r.data.active === false && r.data.available === false)
r = await req('POST', '/orders', { slotId: slotU.id, pickupAddress: 'x', items: [{ serviceId: svcY.id, quantity: 1 }] }, tokA)
check('NEW', 'Đặt vào khung đã đóng → 409', r.status === 409 && msg(r).includes('đã đóng'), msg(r))
r = await req('PUT', '/slots/' + slotU.id, { date: dayT, startTime: '07:00', endTime: '08:00', maxOrders: 2 }, tokS)
check('NEW', 'Sửa không gửi active → vẫn đóng', r.data.active === false && r.data.maxOrders === 2)
r = await req('PUT', '/slots/' + slotU.id, { date: dayT, startTime: '07:00', endTime: '08:00', maxOrders: 1, active: true }, tokS)
check('NEW', 'Mở lại khung → available = true', r.data.active === true && r.data.available === true)
// R7: ngừng dịch vụ
await req('PUT', '/services/' + svcY.id, { code: codeY, name: 'Dịch vụ thử Y', unit: 'cái', unitPrice: 15000, processingHours: 30, active: false }, tokS)
r = await req('GET', '/services?keyword=' + encodeURIComponent('thử Y'))
check('R7', 'Dịch vụ ngừng không hiện trong bảng giá của khách', r.data.length === 0)
r = await req('GET', '/services?includeInactive=true&keyword=' + encodeURIComponent('thử Y'))
check('R7', 'Nhân viên vẫn thấy (includeInactive=true)', r.data.length === 1 && r.data[0].active === false)
r = await req('POST', '/orders', { slotId: slotU.id, pickupAddress: 'x', items: [{ serviceId: svcY.id, quantity: 1 }] }, tokA)
check('R7', 'Đặt dịch vụ đã ngừng → 409 có tên dịch vụ', r.status === 409 && msg(r).includes('ngừng cung cấp'), msg(r))
r = await req('GET', '/orders/' + orderB.id, undefined, tokB)
check('R7', 'Đơn cũ có dịch vụ đã ngừng vẫn hiển thị đủ', r.status === 200 && r.data.items[0].serviceName === 'Dịch vụ thử Y')

// ---------- R10, R11 ----------
r = await req('PUT', '/slots/' + slotT.id, { date: dayT, startTime: '06:00', endTime: '07:00', maxOrders: 1 }, tokS)
check('R10', 'Giảm tối đa xuống dưới số đã đặt (1 < 2) → 409', r.status === 409 && msg(r).includes('không được nhỏ hơn'), msg(r))
r = await req('DELETE', '/slots/' + slotT.id, undefined, tokS)
check('R11', 'Xóa khung đã có đơn → 409', r.status === 409, r.status)

// ---------- R18–R21: trạng thái, hủy, quyền xem ----------
r = await req('GET', '/orders/' + order1.id, undefined, tokB)
check('R20', 'Khách xem đơn người khác → 403', r.status === 403 && msg(r).includes('không có quyền'), r.status)
r = await req('GET', '/orders/' + order1.id, undefined, tokS)
check('R20', 'Nhân viên xem được mọi đơn', r.status === 200)
r = await req('GET', '/orders/my', undefined, tokA)
check('R20', '/orders/my chỉ trả đơn của chính mình', r.data.length >= 1 && r.data.every((o) => o.customer.fullName === 'Test A2'))
r = await req('POST', '/orders/' + order1.id + '/cancel', { reason: 'x' }, tokB)
check('R19', 'Hủy đơn của người khác → 403', r.status === 403, r.status)
r = await req('PUT', '/staff/orders/' + order1.id + '/status', { status: 'RECEIVED' }, tokA)
check('Quyền', 'Khách gọi API chuyển trạng thái → 403', r.status === 403)
r = await req('PUT', '/staff/orders/' + order1.id + '/status', { status: 'COMPLETED' }, tokS)
check('R18', 'Nhảy bước (Chờ nhận → Hoàn thành) → 409 có gợi ý bước đúng', r.status === 409 && msg(r).includes('Đã nhận đồ'), msg(r))
r = await req('PUT', '/staff/orders/' + order1.id + '/status', { status: 'ABC' }, tokS)
check('R18', 'Trạng thái không tồn tại → 400', r.status === 400)
r = await req('PUT', '/staff/orders/' + order1.id + '/status', { status: 'RECEIVED', note: 'Đã nhận 1 túi' }, tokS)
check('R18', 'Đúng bước → 200, lịch sử thêm 1 dòng có ghi chú + người đổi', r.status === 200 && r.data.histories.length === 2 && r.data.histories[1].note === 'Đã nhận 1 túi' && r.data.histories[1].changedBy === 'Nhân viên cửa hàng', JSON.stringify(r.data.histories))
r = await req('POST', '/orders/' + order1.id + '/cancel', { reason: 'x' }, tokA)
check('R19', 'Hủy khi đã nhận đồ → 409', r.status === 409 && msg(r).includes('Chờ nhận đồ'), msg(r))
for (const s of ['PROCESSING', 'READY']) await req('PUT', '/staff/orders/' + order1.id + '/status', { status: s }, tokS)
r = await req('PUT', '/staff/orders/' + order1.id + '/status', { status: 'COMPLETED' }, tokS)
check('R21', 'Hoàn thành → có completedAt, nextStatus = null', r.status === 200 && r.data.completedAt && r.data.nextStatus === null)
r = await req('PUT', '/staff/orders/' + order1.id + '/status', { status: 'COMPLETED' }, tokS)
check('R18', 'Đơn đã hoàn thành không chuyển tiếp được → 409', r.status === 409)
r = await req('POST', '/orders/' + orderB.id + '/cancel', { reason: 'Bận' }, tokB)
check('R19', 'Hủy đơn Chờ nhận đồ → CANCELLED, lịch sử ghi lý do', r.status === 200 && r.data.status === 'CANCELLED' && r.data.histories.at(-1).note.includes('Bận'))
slot = (await req('GET', '/slots?from=' + dayT + '&to=' + dayT)).data.find((s) => s.id === slotT.id)
check('R19', 'Hủy xong trả lại 1 chỗ (đã đặt 2 → 1)', slot.bookedCount === 1, slot.bookedCount)
r = await req('PUT', '/staff/orders/' + orderB.id + '/status', { status: 'RECEIVED' }, tokS)
check('R18', 'Đơn đã hủy không chuyển trạng thái được → 409', r.status === 409)

// ---------- R22: lọc đơn ----------
r = await req('GET', '/staff/orders?status=COMPLETED&serviceId=' + svcX.id + '&date=' + dayT, undefined, tokS)
check('R22', 'Lọc kết hợp trạng thái + dịch vụ + ngày → đúng đơn', r.data.length === 1 && r.data[0].id === order1.id, JSON.stringify(r.data.map((o) => o.code)))
r = await req('GET', '/staff/orders?code=' + order1.code.slice(2), undefined, tokS)
check('R22', 'Lọc theo mã (một phần) → có đơn đó', r.data.some((o) => o.id === order1.id))
r = await req('GET', '/staff/orders?status=PENDING', undefined, tokS)
check('R22', 'Lọc theo trạng thái → mọi đơn đều đúng trạng thái', r.data.every((o) => o.status === 'PENDING'))
check('Quyền', 'Khách gọi /staff/orders → 403', (await req('GET', '/staff/orders', undefined, tokA)).status === 403)

// ---------- R23: thống kê ----------
r = await req('GET', '/staff/stats?year=' + new Date().getFullYear(), undefined, tokS)
const st = r.data
const sumMonthly = st.monthly.reduce((a, m) => a + m.completedOrders, 0)
const sumRevenue = st.monthly.reduce((a, m) => a + Number(m.revenue), 0)
check('R23', 'Đủ 12 tháng, tổng các tháng = tổng năm', st.monthly.length === 12 && sumMonthly === st.totalCompletedOrders && sumRevenue === Number(st.totalRevenue))
check('R23', 'Top dịch vụ ≤ 5, xếp số đơn giảm dần', st.topServices.length <= 5 && st.topServices.every((s, i, a) => i === 0 || a[i - 1].orderCount >= s.orderCount))
check('R23', 'Đơn vừa hoàn thành được tính vào tháng này', st.monthly[new Date().getMonth()].completedOrders >= 1)
check('Quyền', 'Khách xem thống kê → 403', (await req('GET', '/staff/stats', undefined, tokA)).status === 403)

// ---------- Định dạng lỗi chung ----------
r = await req('GET', '/orders/abc', undefined, tokS)
check('Lỗi', 'Id sai kiểu → 400 có message', r.status === 400 && !!msg(r))
r = await req('GET', '/orders/99999999', undefined, tokS)
check('Lỗi', 'Đơn không tồn tại → 404 "Không tìm thấy đơn"', r.status === 404, r.status)

const fail = results.filter((x) => !x.ok).length
console.log('\nKẾT QUẢ: ' + (results.length - fail) + '/' + results.length + ' đạt')
// File SQL xóa dữ liệu thử vừa tạo
const ph = created.phones.map((x) => "'" + x + "'").join(','), cd = created.serviceCodes.map((x) => "'" + x + "'").join(','), sl = created.slotIds.join(',')
writeFileSync(new URL('./don-du-lieu-thu.sql', import.meta.url), `-- Xóa dữ liệu do tests/kiem-thu-api.mjs tạo ra
START TRANSACTION;
CREATE TEMPORARY TABLE t_orders AS SELECT o.id FROM service_orders o JOIN users u ON u.id = o.customer_id WHERE u.phone IN (${ph})
  UNION SELECT o.id FROM service_orders o WHERE o.slot_id IN (${sl});
DELETE FROM order_histories WHERE order_id IN (SELECT id FROM t_orders);
DELETE FROM order_items WHERE order_id IN (SELECT id FROM t_orders);
DELETE FROM service_orders WHERE id IN (SELECT id FROM t_orders);
DELETE FROM pickup_slots WHERE id IN (${sl});
DELETE FROM laundry_services WHERE code IN (${cd});
DELETE FROM users WHERE phone IN (${ph});
COMMIT;
`)
console.log('Đã ghi tests/don-du-lieu-thu.sql để xóa dữ liệu thử')
