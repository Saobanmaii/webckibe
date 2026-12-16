// Trang chủ (theo Main.dc.html) – dùng dữ liệu thật:
// GET /services (bảng giá, ô tính giá) · GET /slots (khung gần nhất) · POST /orders/estimate (tổng tiền ô tính giá)
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import api from '../api'
import shopImage from '../assets/shop.svg' // ảnh minh họa cửa hàng (vẽ bằng Codex)
import { IconArrow, IconCheck } from '../components/Icons'
import { formatDate, formatMoney, formatNumber, formatTime, saveCart, SHOP_ADDRESS, SHOP_HOURS, SHOP_PHONE, toInputDate } from '../utils'

// Câu hỏi thường gặp: viết đúng theo quy tắc nghiệp vụ của đề
const FAQS = [
  ['Tôi hủy đơn được đến khi nào?', 'Bạn tự hủy trong trang Đơn của tôi khi đơn còn ở trạng thái "Chờ nhận đồ". Khi nhân viên đã nhận đồ thì không hủy được nữa.'],
  ['Cửa hàng đổi giá thì đơn tôi đã đặt có bị đổi không?', 'Không. Đơn giá được lưu lại ngay lúc bạn đặt, giá mới chỉ áp dụng cho các đơn đặt sau đó.'],
  ['Khung giờ đầy hoặc bị đóng thì sao?', 'Mỗi khung chỉ nhận một số đơn tối đa. Khung đầy, đã qua giờ hoặc cửa hàng đóng sẽ bị làm mờ, bạn chọn khung khác nhé.'],
  ['Tiền được tính thế nào?', 'Đơn giá × số lượng của từng dịch vụ. Đồ tính theo kg được chọn lẻ 0,5 kg. Tổng tạm tính hiện ngay khi bạn chọn dịch vụ.'],
  ['Tôi theo dõi đơn ở đâu?', 'Vào Đơn của tôi: mỗi đơn có dòng thời gian ghi lại từng bước xử lý, ai cập nhật và lúc nào.'],
  ['Thanh toán thế nào?', 'Bạn trả tiền khi nhận lại đồ. Xem giá không cần tài khoản, chỉ khi đặt lịch mới cần đăng ký bằng số điện thoại.'],
]

// "Còn 2 giờ 15 phút" từ số phút
function durationText(minutes) {
  if (minutes < 60) return 'Còn ' + minutes + ' phút'
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return 'Còn ' + hours + ' giờ ' + (minutes % 60) + ' phút'
  return 'Còn ' + Math.floor(hours / 24) + ' ngày ' + (hours % 24) + ' giờ'
}

export default function Home() {
  const [services, setServices] = useState([])
  const [slots, setSlots] = useState([])
  const [now, setNow] = useState(new Date()) // giờ hiện tại, cập nhật mỗi 30 giây cho đồng hồ đếm ngược
  // --- Ô tính giá ---
  const [mainId, setMainId] = useState(null) // dịch vụ tính theo kg đang chọn (null = cái đầu tiên)
  const [kg, setKg] = useState(5)
  const [itemQty, setItemQty] = useState({}) // số lượng đồ tính theo cái. VD { 3: 2 } = dịch vụ id 3 lấy 2 cái
  const [estimate, setEstimate] = useState(null)
  const location = useLocation()
  const navigate = useNavigate()

  // Tải dữ liệu 1 lần khi mở trang. Lỗi thì bỏ qua: trang chủ vẫn hiện phần chữ.
  useEffect(() => {
    async function loadData() {
      try {
        const res1 = await api.get('/services')
        setServices(res1.data)
        const res2 = await api.get('/slots')
        setSlots(res2.data)
      } catch (error) {
        console.log(error)
      }
    }
    loadData()
  }, [])

  // Đồng hồ: cứ 30 giây cập nhật "now" 1 lần. return = dọn dẹp khi rời trang (tắt hẹn giờ)
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(timer)
  }, [])

  // Bấm link "/#cach" ở Header → nhảy thẳng tới mục có id="cach".
  // - location.key: đổi sau MỖI lần bấm link → bấm lại cùng 1 link vẫn nhảy
  // - services.length, slots.length: dữ liệu tải xong làm trang dài ra → nhảy lại cho đúng chỗ
  useEffect(() => {
    if (location.hash) {
      const element = document.getElementById(location.hash.slice(1))
      if (element) element.scrollIntoView({ block: 'start' })
    }
  }, [location.key, location.hash, services.length, slots.length])

  // Ô tính giá có 2 phần:
  // 1) Giặt theo kg: chọn 1 dịch vụ đơn vị "kg" + kéo số kg
  // 2) Đồ tính theo cái / bộ / đôi: mỗi món có nút − số lượng +
  const kgServices = services.filter((s) => s.unit === 'kg')
  const itemServices = services.filter((s) => s.unit !== 'kg').slice(0, 4)
  const mainService = kgServices.find((s) => s.id === mainId) || kgServices[0]
  const cartItems = []
  if (mainService) cartItems.push({ serviceId: mainService.id, quantity: kg })
  for (const s of itemServices) {
    if (itemQty[s.id] > 0) cartItems.push({ serviceId: s.id, quantity: itemQty[s.id] })
  }

  // Tính lại tiền mỗi khi đổi số kg hoặc tick dịch vụ thêm (server tính).
  // cartItems là mảng MỚI sau mỗi lần render → đổi ra chuỗi để useEffect chỉ chạy khi nội dung thật sự đổi.
  const cartText = JSON.stringify(cartItems)
  useEffect(() => {
    async function loadEstimate() {
      const items = JSON.parse(cartText)
      if (items.length === 0) return
      try {
        const res = await api.post('/orders/estimate', { items: items })
        setEstimate(res.data)
      } catch (error) {
        console.log(error)
      }
    }
    loadEstimate()
  }, [cartText])

  // Bấm + / − ở 1 món tính theo cái (không cho âm)
  function changeItem(id, delta) {
    const current = itemQty[id] || 0
    setItemQty({ ...itemQty, [id]: Math.max(0, current + delta) })
  }

  // Bấm "Đặt lịch với lựa chọn này" → lưu vào giỏ rồi sang trang Đặt lịch
  function bookNow() {
    saveCart(cartItems)
    navigate('/booking')
  }

  // Khung còn chỗ gần nhất + đếm ngược tới giờ bắt đầu
  const freeSlots = slots.filter((s) => s.available)
  const nextSlot = freeSlots[0]
  let minutesLeft = 0
  if (nextSlot) {
    const start = new Date(nextSlot.date + 'T' + nextSlot.startTime)
    minutesLeft = Math.max(0, Math.round((start - now) / 60000))
  }

  // Gom dịch vụ theo nhóm: { "Giặt sấy": [...], "Chăn ga gối": [...] }
  const groups = {}
  for (const s of services) {
    // Dịch vụ chưa có nhóm → tự xếp theo đơn vị tính (kg / cái)
    const name = s.category || (s.unit === 'kg' ? 'Giặt theo ký' : 'Đồ tính theo cái')
    if (!groups[name]) groups[name] = []
    groups[name].push(s)
  }
  // Giá rẻ nhất trong các dịch vụ tính theo kg (cho dòng "Từ ... / kg")
  let cheapestKg = 0
  for (const s of services) {
    if (s.unit === 'kg' && (cheapestKg === 0 || s.unitPrice < cheapestKg)) cheapestKg = s.unitPrice
  }

  return (
    <div style={{ background: 'var(--White)' }}>
      {/* ===== 1. Đầu trang (nền vàng) ===== */}
      <section style={{ background: 'var(--Sun)', position: 'relative', overflow: 'hidden' }}>
        <div className="deco" style={{ left: -130, bottom: -170, width: 300, height: 300, background: 'var(--Sun-100)' }}></div>
        <div className="deco" style={{ left: '42%', top: 28, width: 76, height: 76, border: '3px solid #fff' }}></div>
        <div className="deco" style={{ right: -90, top: -150, width: 260, height: 260, border: '3px solid #fff' }}></div>
        <div className="deco" style={{ left: '39%', bottom: 64, width: 28, height: 28, background: 'var(--Pink)' }}></div>
        <div className="home-wrap" style={{ position: 'relative', paddingTop: 72, display: 'flex', flexWrap: 'wrap', gap: 56, alignItems: 'center' }}>
          <div className="stack" style={{ flex: '1 1 500px', minWidth: 0, gap: 26, alignItems: 'flex-start' }}>
            <span className="ff-tag ff-tag--white">Nhận tận nơi, giặt riêng, giá rõ ràng</span>
            <h1 className="display-xl" style={{ fontSize: 'clamp(44px, 5.4vw, 76px)' }}>
              Lấy đồ hôm nay, <span className="ff-hl">thơm tho</span> ngày mai.
            </h1>
            <p className="body-l" style={{ maxWidth: 540 }}>
              Chọn dịch vụ và khung giờ, nhân viên đến nhận đồ tận nhà. Giá được chốt ngay lúc đặt, đơn được cập nhật từng bước đến khi hoàn thành.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
              <Link className="ff-btn ff-btn--primary" to="/services" style={{ minHeight: 54, padding: '0 26px', fontSize: 17 }}>Đặt lịch lấy đồ <IconArrow /></Link>
              <a className="ff-btn ff-btn--secondary" href="#cach" style={{ minHeight: 54, padding: '0 26px', fontSize: 17 }}>Cách hoạt động</a>
            </div>
            <p className="body-s muted">Từ {formatMoney(cheapestKg)} / kg · chọn lẻ 0,5 kg · trả tiền khi nhận đồ</p>
          </div>

          {/* ----- Ô tính giá giặt ----- */}
          <div className="ff-card stack" style={{ flex: '0 1 470px', minWidth: 0, borderRadius: 28, boxShadow: '10px 10px 0 var(--Navy)', gap: 16 }}>
            <div className="between" style={{ alignItems: 'flex-start' }}>
              <div><div className="ff-card__eyebrow">Ước tính giá</div><h2 className="display-m" style={{ fontSize: 30 }}>Tính giá giặt</h2></div>
              <span className="ff-badge ff-badge--pink">{formatDate(toInputDate(now))}</span>
            </div>

            {/* Đếm ngược tới khung gần nhất còn chỗ */}
            {nextSlot && (
              <div style={{ display: 'flex', gap: 16, alignItems: 'center', padding: '14px 16px', background: 'var(--Sun-100)', border: '2px solid var(--Navy)', borderRadius: 16 }}>
                <svg width="52" height="52" viewBox="0 0 56 56" aria-hidden="true" style={{ flex: 'none' }}><circle cx="28" cy="28" r="24" fill="#fff" stroke="#1b2a6b" strokeWidth="2" /><circle cx="28" cy="28" r="18" fill="none" stroke="#ffe3ef" strokeWidth="6" /><circle cx="28" cy="28" r="18" fill="none" stroke="#ff6fae" strokeWidth="6" strokeDasharray="68 113" transform="rotate(-90 28 28)" /><path d="M28 19v9l6 4" fill="none" stroke="#1b2a6b" strokeWidth="2.5" strokeLinecap="round" /></svg>
                <div>
                  <div className="caption muted">Khung gần nhất: {formatDate(nextSlot.date)}, {formatTime(nextSlot.startTime)} – {formatTime(nextSlot.endTime)}</div>
                  <div className="number-m" style={{ fontSize: 24 }}>{durationText(minutesLeft)}</div>
                  <div className="caption muted">Còn {nextSlot.remaining} chỗ. Đặt ngay để giữ chỗ.</div>
                </div>
              </div>
            )}

            {/* ----- Phần 1: giặt theo kg ----- */}
            {mainService && (
              <div className="stack" style={{ gap: 8 }}>
                <div className="between" style={{ alignItems: 'center' }}>
                  {/* Chọn dịch vụ tính theo kg (Giặt thường, Giặt nhanh...) */}
                  <select className="ff-select" value={mainService.id} onChange={(e) => setMainId(Number(e.target.value))} style={{ height: 40, width: 'auto', maxWidth: 260 }} aria-label="Dịch vụ giặt theo kg">
                    {kgServices.map((s) => (
                      <option key={s.id} value={s.id}>{s.name} · {formatMoney(s.unitPrice)}/kg</option>
                    ))}
                  </select>
                  <span className="number-l" style={{ fontSize: 34 }}>{formatNumber(kg)} kg</span>
                </div>
                {/* Thanh kéo 1 → 15 kg, mỗi nấc 0,5 kg */}
                <input className="ff-range" type="range" min="1" max="15" step="0.5" value={kg} onChange={(e) => setKg(Number(e.target.value))} aria-label="Khối lượng ước tính (kg)" />
                <div className="caption muted between"><span>1</span><span>5</span><span>10</span><span>15 kg</span></div>
              </div>
            )}

            {/* ----- Phần 2: đồ tính theo cái / bộ / đôi ----- */}
            {itemServices.length > 0 && (
              <div>
                <div style={{ marginBottom: 8 }}>Thêm đồ tính theo cái <span className="caption muted">(không bắt buộc)</span></div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
                  {itemServices.map((s) => {
                    const qty = itemQty[s.id] || 0
                    return (
                      <div key={s.id} className={qty > 0 ? 'item-pick on' : 'item-pick'}>
                        <div style={{ minWidth: 0 }}>
                          <div className="ff-option__title">{s.name}</div>
                          <div className="ff-option__meta">{formatMoney(s.unitPrice)} / {s.unit}</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <button className="qty qty--sm" disabled={qty === 0} onClick={() => changeItem(s.id, -1)} aria-label={'Bớt ' + s.name}>−</button>
                          <span style={{ minWidth: 16, textAlign: 'center' }}>{qty}</span>
                          <button className="qty qty--sm qty--plus" onClick={() => changeItem(s.id, 1)} aria-label={'Thêm ' + s.name}>+</button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {estimate && (
              <div className="stack" style={{ borderTop: '2px dashed var(--Line)', paddingTop: 12, gap: 6 }}>
                {estimate.items.map((item) => (
                  <div key={item.serviceId} className="body-s between muted">
                    <span>{item.serviceName}, {formatNumber(item.quantity)} {item.unit} × {formatMoney(item.unitPrice)}</span>
                    <span>{formatMoney(item.lineTotal)}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="between" style={{ borderTop: '2px solid var(--Navy)', paddingTop: 12 }}>
              <span>Tổng tạm tính</span>
              <span className="number-l" style={{ fontSize: 38 }}>{formatMoney(estimate ? estimate.total : 0)}</span>
            </div>
            <button className="pill-link" onClick={bookNow}>
              <span>Đặt lịch với lựa chọn này</span><span className="number-m" style={{ fontSize: 20, color: 'var(--Sun)' }}>→</span>
            </button>
          </div>
        </div>
      </section>

      {/* ===== Dải số liệu (nền xanh đậm) – số thật từ API ===== */}
      <section style={{ background: 'var(--Navy)', color: 'var(--White)' }}>
        <div className="home-wrap" style={{ paddingTop: 32, paddingBottom: 32, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 24 }}>
          <div className="home-stat"><div className="number-l">{services.length}</div><div className="body-s">dịch vụ đang nhận, chia {Object.keys(groups).length} nhóm</div></div>
          <div className="home-stat"><div className="number-l">{freeSlots.length}</div><div className="body-s">khung còn chỗ trong 7 ngày tới</div></div>
          <div className="home-stat"><div className="number-l">5 bước</div><div className="body-s">theo dõi đơn đến khi hoàn thành</div></div>
          <div className="home-stat"><div className="number-l">07 – 21h</div><div className="body-s">nhận và trả đồ mỗi ngày</div></div>
        </div>
      </section>

      {/* ===== 2. Bảng giá – mỗi nhóm dịch vụ 1 thẻ ===== */}
      <section id="gia" className="home-wrap stack" style={{ gap: 44 }}>
        <div className="between" style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="stack" style={{ alignItems: 'flex-start', gap: 18 }}>
            <span className="ff-tag">Bảng giá</span>
            <h2 className="display-l" style={{ maxWidth: 600 }}>Giá đơn giản, rõ ràng từng dịch vụ.</h2>
          </div>
          <p className="body-l muted" style={{ maxWidth: 360 }}>Đây là giá hiện hành. Đặt lịch xong, giá của đơn được giữ nguyên dù cửa hàng có đổi giá.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 28, alignItems: 'stretch' }}>
          {Object.entries(groups).map(([groupName, list], index) => (
            <div key={groupName} className={index === 0 ? 'ff-card ff-card--featured stack' : 'ff-card stack'} style={{ gap: 10 }}>
              <span className={index === 0 ? 'ff-icon-circle ff-icon-circle--white' : 'ff-icon-circle'}><IconCheck /></span>
              <h3 className="title" style={{ marginTop: 8 }}>{groupName}</h3>
              {/* Thẻ đầu (nổi bật): giá to của dịch vụ đầu tiên */}
              {index === 0 && (
                <div style={{ whiteSpace: 'nowrap' }}><span className="number-l" style={{ fontSize: 38 }}>{formatMoney(list[0].unitPrice)}</span> <span>/ {list[0].unit}</span></div>
              )}
              {/* Dòng mô tả ngắn như design: nhóm có mấy dịch vụ, tính theo đơn vị nào */}
              <p className="body-s" style={{ margin: 0, color: index === 0 ? undefined : '#4b5384' }}>
                {list.length} dịch vụ · tính theo {[...new Set(list.map((s) => s.unit))].join(', ')}
              </p>
              <ul className="ff-pricelist">
                {list.map((s) => (
                  <li key={s.id}>
                    <span>{s.name}<small>Xong sau ~{s.processingHours} giờ</small></span>
                    <span style={{ whiteSpace: 'nowrap' }}>{formatMoney(s.unitPrice)} / {s.unit}</span>
                  </li>
                ))}
              </ul>
              {index === Object.keys(groups).length - 1 && (
                <p className="body-s" style={{ marginTop: 'auto', paddingTop: 12 }}><Link to="/services">Xem toàn bộ bảng giá</Link></p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ===== 3. Cách hoạt động (nền hồng) ===== */}
      <section id="cach" style={{ background: 'var(--Pink-100)', borderTop: '2px solid var(--Navy)', borderBottom: '2px solid var(--Navy)' }}>
        <div className="home-wrap" style={{ display: 'flex', flexWrap: 'wrap', gap: 64, alignItems: 'center' }}>
          <div className="stack" style={{ flex: '1 1 460px', minWidth: 0, gap: 30, alignItems: 'flex-start' }}>
            <span className="ff-tag ff-tag--white">Cách hoạt động</span>
            <h2 className="display-l">Ba bước, không cần ra tiệm.</h2>
            <div className="home-step"><span className="home-num">1</span><div><h3 className="title">Chọn dịch vụ và khung giờ</h3><p className="body muted">Chọn số lượng ở Bảng giá, xem ngay tổng tạm tính, rồi chọn khung nhận đồ còn chỗ.</p></div></div>
            <div className="home-step"><span className="home-num">2</span><div><h3 className="title">Nhân viên đến nhận đồ</h3><p className="body muted">Đúng khung giờ bạn chọn, tại địa chỉ bạn nhập. Đơn còn "Chờ nhận đồ" thì bạn vẫn hủy được.</p></div></div>
            <div className="home-step"><span className="home-num">3</span><div><h3 className="title">Theo dõi đến khi hoàn thành</h3><p className="body muted">Mỗi lần đơn chuyển bước đều được ghi lại trong Đơn của tôi. Bạn trả tiền khi nhận đồ.</p></div></div>
          </div>

          {/* Thẻ đơn ví dụ: các bước = đúng các trạng thái của hệ thống */}
          <div className="ff-card" style={{ flex: '0 1 470px', minWidth: 0, borderRadius: 28, boxShadow: '10px 10px 0 var(--Pink)' }}>
            <div className="between" style={{ alignItems: 'flex-start' }}>
              <div><h3 className="display-m" style={{ fontSize: 28 }}>Đơn DH000012</h3><div className="body-s muted">Ví dụ · Giặt thường 5,5 kg · Giặt chăn 1 cái</div></div>
              <span className="ff-badge ff-badge--sun">Đang xử lý</span>
            </div>
            <hr className="ff-divider ff-divider--dashed" style={{ margin: '18px 0' }} />
            <ol className="ff-timeline">
              <li className="is-done"><span className="ff-timeline__dot"></span><span><div className="ff-timeline__title">Chờ nhận đồ</div><div className="ff-timeline__meta">Khách đặt lịch online</div></span><span className="ff-timeline__time">20:15</span></li>
              <li className="is-done"><span className="ff-timeline__dot"></span><span><div className="ff-timeline__title">Đã nhận đồ</div><div className="ff-timeline__meta">Nhân viên nhận 2 túi đồ tại nhà</div></span><span className="ff-timeline__time">09:40</span></li>
              <li className="is-current"><span className="ff-timeline__dot"></span><span><div className="ff-timeline__title">Đang xử lý</div><div className="ff-timeline__meta">Giặt riêng một máy</div></span><span className="ff-timeline__time">10:30</span></li>
              <li className="is-todo"><span className="ff-timeline__dot"></span><span><div className="ff-timeline__title">Sẵn sàng trả</div><div className="ff-timeline__meta">Gấp gọn, đóng túi</div></span><span className="ff-timeline__time"></span></li>
              <li className="is-todo"><span className="ff-timeline__dot"></span><span><div className="ff-timeline__title">Hoàn thành</div><div className="ff-timeline__meta">Trả đồ, thanh toán</div></span><span className="ff-timeline__time"></span></li>
            </ol>
            <div className="grid-2" style={{ gridTemplateColumns: '1fr 1fr', marginTop: 6 }}>
              <div className="info-box" style={{ borderRadius: 16 }}><div className="caption muted">Trả khi nhận đồ</div><div className="number-m">217.500₫</div></div>
              <div className="info-box" style={{ borderRadius: 16 }}><div className="caption muted">Giá lưu lúc đặt</div><div className="number-m">Không đổi</div></div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== 4. Giờ nhận đồ & cửa hàng ===== */}
      <section id="gio" style={{ background: 'var(--Cream)' }}>
        <div className="home-wrap" style={{ display: 'flex', flexWrap: 'wrap', gap: 64, alignItems: 'center' }}>
          <div style={{ flex: '1 1 480px', minWidth: 0, position: 'relative', marginRight: 10 }}>
            {/* Ảnh minh họa cửa hàng */}
            <img className="shop-picture" src={shopImage} alt="Cửa hàng giặt là FreshFold" />
            <span className="ff-badge" style={{ position: 'absolute', left: 16, bottom: 16, padding: '6px 14px' }}>Cửa hàng tại {SHOP_ADDRESS}</span>
          </div>
          <div className="stack" style={{ flex: '1 1 420px', minWidth: 0, gap: 20, alignItems: 'flex-start' }}>
            <span className="ff-tag">Giờ lấy đồ &amp; khu vực</span>
            <h2 className="display-l">Sạch sẽ, đúng giờ, lấy đồ mỗi ngày.</h2>
            <p className="body-l muted">Chọn khung giờ còn chỗ, nhân viên đến tận nơi. Khung nào đầy sẽ tự khóa để không nhận quá số đơn.</p>
            <div style={{ width: '100%', borderTop: '2px solid var(--Navy)' }}>
              <div className="info-row"><span className="muted">Giờ nhận &amp; trả đồ</span><span>{SHOP_HOURS}</span></div>
              <div className="info-row"><span className="muted">Khung gần nhất còn chỗ</span><span>{nextSlot ? formatDate(nextSlot.date) + ', ' + formatTime(nextSlot.startTime) : 'Đang cập nhật'}</span></div>
              <div className="info-row"><span className="muted">Khung còn chỗ 7 ngày tới</span><span>{freeSlots.length} khung</span></div>
              <div className="info-row"><span className="muted">Địa chỉ cửa hàng</span><span>{SHOP_ADDRESS}</span></div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 8 }}>
              <a className="ff-btn ff-btn--primary" href={'tel:' + SHOP_PHONE}>Gọi {SHOP_PHONE}</a>
              <button className="ff-btn ff-btn--secondary" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Tính giá giặt</button>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Lời nhận xét khách hàng ===== */}
      <section className="home-wrap" style={{ paddingTop: 80, paddingBottom: 80 }}>
        <figure className="quote-card">
          <span className="quote-mark" aria-hidden="true">“</span>
          <div style={{ flex: '1 1 420px', minWidth: 0 }}>
            <blockquote style={{ margin: 0, fontSize: 'clamp(22px, 2.4vw, 30px)', lineHeight: 1.4 }}>
              “Đặt lịch chưa tới một phút, giá hiện rõ từ đầu. Mở điện thoại là biết đồ của mình đang ở bước nào.”
            </blockquote>
            <figcaption style={{ marginTop: 18, display: 'flex', gap: 10, alignItems: 'baseline', flexWrap: 'wrap' }}>
              <span className="number-m" style={{ fontSize: 20 }}>Khách hàng FreshFold</span>
              <span className="body-s">đặt lịch nhận đồ mỗi tuần</span>
            </figcaption>
          </div>
        </figure>
      </section>

      {/* ===== 5. Hỏi đáp ===== */}
      <section id="hoi" style={{ background: 'var(--Cream)' }}>
        <div className="home-wrap stack" style={{ gap: 40 }}>
          <div className="between" style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div className="stack" style={{ alignItems: 'flex-start', gap: 18 }}>
              <span className="ff-tag">Hỏi đáp</span>
              <h2 className="display-l">Hỏi nhanh, đáp gọn.</h2>
            </div>
            <p className="body muted" style={{ maxWidth: 340 }}>Cần hỏi thêm? Gọi <a href={'tel:' + SHOP_PHONE}>{SHOP_PHONE}</a>.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px 20px', alignItems: 'start' }}>
            {FAQS.map(([question, answer]) => (
              <details key={question} className="ff-acc">
                <summary>{question}</summary>
                <div className="ff-acc__body">{answer}</div>
              </details>
            ))}
          </div>

          {/* Khối kêu gọi đặt lịch */}
          <div className="cta-box">
            <div className="deco" style={{ left: '52%', top: -38, width: 76, height: 76, background: 'var(--Pink)', opacity: 0.45 }}></div>
            <div className="deco" style={{ left: -90, bottom: -150, width: 220, height: 220, border: '2px solid var(--Sun)', opacity: 0.5 }}></div>
            <div style={{ position: 'relative', flex: '1 1 460px', minWidth: 0 }}>
              <h2 className="display-l" style={{ color: 'var(--Sun)' }}>Đồ của bạn, gấp gọn đúng hẹn.</h2>
              <p className="body-l" style={{ marginTop: 14, color: 'var(--Navy-200)', maxWidth: 540 }}>Chọn dịch vụ, chọn khung giờ, nhân viên đến nhận. Theo dõi từng bước ngay trên web.</p>
            </div>
            <div className="ff-on-dark stack" style={{ position: 'relative', minWidth: 200 }}>
              <Link className="ff-btn ff-btn--sun" to="/services">Đặt lịch lấy đồ</Link>
              <a className="ff-btn ff-btn--ghost-dark" href={'tel:' + SHOP_PHONE}>Gọi {SHOP_PHONE}</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
