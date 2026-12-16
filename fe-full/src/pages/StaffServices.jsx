// N1 – Quản lý dịch vụ (nhân viên)
// GET /services?includeInactive=true · POST /services (thêm) · PUT /services/{id} (sửa, bật/tắt)
import { useEffect, useState } from 'react'
import api, { getErrorMessage, getFieldErrors } from '../api'
import Field from '../components/Field'
import { formatMoney } from '../utils'

// Form trống (id = null → đang THÊM, có id → đang SỬA)
const emptyForm = { id: null, code: '', name: '', category: '', unit: 'kg', unitPrice: '', processingHours: 24, active: true }
const UNITS = ['kg', 'cái', 'bộ', 'đôi', 'túi'] // các đơn vị cho ô chọn

export default function StaffServices() {
  const [keyword, setKeyword] = useState('')
  const [group, setGroup] = useState('') // nhóm đang lọc, '' = tất cả
  const [services, setServices] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [listMessage, setListMessage] = useState('')
  const [success, setSuccess] = useState('')

  async function loadServices() {
    try {
      // includeInactive = true: lấy cả dịch vụ đã ngừng cung cấp
      const res = await api.get('/services', { params: { keyword: keyword, includeInactive: true } })
      setServices(res.data)
    } catch (error) {
      setListMessage(getErrorMessage(error))
    }
  }

  useEffect(() => {
    loadServices()
  }, [keyword])

  function handleChange(name, value) {
    setForm({ ...form, [name]: value })
  }

  function startEdit(service) {
    // service có đủ id, code, name, unit, unitPrice...; nhóm null thì đổi thành '' cho ô nhập
    setForm({ ...service, category: service.category || '' })
    setErrors({})
    setMessage('')
    setSuccess('')
  }

  function cancelEdit() {
    setForm(emptyForm)
    setErrors({})
    setMessage('')
  }

  // Dữ liệu gửi lên server (đúng các trường của ServiceRequest)
  function toBody(data) {
    return {
      code: data.code.trim(),
      name: data.name.trim(),
      category: data.category ? data.category.trim() : '', // để trống → server lưu null
      unit: data.unit.trim(),
      unitPrice: Number(data.unitPrice),
      processingHours: Number(data.processingHours),
      active: data.active,
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')
    setSuccess('')

    // 1. Kiểm tra trước khi gửi
    const newErrors = {}
    if (form.code.trim() === '') newErrors.code = 'Vui lòng nhập mã dịch vụ'
    if (form.name.trim() === '') newErrors.name = 'Vui lòng nhập tên dịch vụ'
    if (form.unit.trim() === '') newErrors.unit = 'Vui lòng nhập đơn vị tính'
    if (!(Number(form.unitPrice) > 0)) newErrors.unitPrice = 'Đơn giá phải lớn hơn 0'
    if (!(Number(form.processingHours) > 0)) newErrors.processingHours = 'Thời gian xử lý phải lớn hơn 0'
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    // 2. Gửi lên server
    try {
      if (form.id === null) {
        await api.post('/services', toBody(form))
        setSuccess('Đã thêm dịch vụ ' + form.name + '.')
      } else {
        await api.put('/services/' + form.id, toBody(form))
        setSuccess('Đã lưu. Giá mới chỉ áp dụng cho đơn đặt từ bây giờ.')
      }
      setForm(emptyForm)
      loadServices()
    } catch (error) {
      // VD 409 "Mã dịch vụ đã tồn tại"
      setMessage(getErrorMessage(error))
      setErrors(getFieldErrors(error))
    }
  }

  // Bật / tắt "Đang cung cấp": gửi PUT với active đảo ngược
  async function toggleActive(service) {
    try {
      await api.put('/services/' + service.id, toBody({ ...service, active: !service.active }))
      setListMessage('')
      loadServices()
    } catch (error) {
      setListMessage(getErrorMessage(error))
    }
  }

  // Tên các nhóm đang có (không trùng) → vẽ nút lọc + gợi ý cho ô "Nhóm"
  const groups = []
  for (const s of services) {
    if (s.category && !groups.includes(s.category)) groups.push(s.category)
  }
  // Lọc theo nhóm ngay ở FE (danh sách đã có đủ)
  const shownServices = group ? services.filter((s) => s.category === group) : services

  return (
    <div className="stack" style={{ gap: 22 }}>
      <header className="between" style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div>
          <div className="ff-card__eyebrow">Quản lý</div>
          <h1 className="display-m">Dịch vụ &amp; giá</h1>
        </div>
        <div className="ff-alert ff-alert--info" style={{ maxWidth: 460 }}>
          Đổi giá chỉ áp dụng cho đơn mới. Đơn đã đặt giữ nguyên giá lúc khách đặt.
        </div>
      </header>

      <div className="ff-toolbar" style={{ alignItems: 'center' }}>
        <input className="ff-input" type="search" placeholder="Tìm theo tên dịch vụ" value={keyword} onChange={(e) => setKeyword(e.target.value)} style={{ borderRadius: 999, height: 44, flex: '1 1 220px', maxWidth: 360 }} />
        <button className="ff-chip" aria-pressed={group === ''} onClick={() => setGroup('')} style={{ height: 40 }}>Tất cả</button>
        {groups.map((g) => (
          <button key={g} className="ff-chip" aria-pressed={group === g} onClick={() => setGroup(g)} style={{ height: 40 }}>{g}</button>
        ))}
      </div>

      <div className="row" style={{ gap: 20 }}>
        <div className="col-main">
          {listMessage && <div className="ff-alert ff-alert--error">{listMessage}</div>}
          <div className="ff-tablewrap" style={{ overflowX: 'auto' }}>
            <table className="ff-table" style={{ minWidth: 640 }}>
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Dịch vụ</th>
                  <th>Đơn vị</th>
                  <th className="num">Đơn giá</th>
                  <th>Thời gian</th>
                  <th>Đang cung cấp</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {shownServices.map((s) => (
                  <tr key={s.id} className={s.id === form.id ? 'selected' : ''} style={{ opacity: s.active ? 1 : 0.6 }}>
                    <td><code>{s.code}</code></td>
                    <td>{s.name}<small>{s.category || 'Chưa có nhóm'}</small></td>
                    <td>{s.unit}</td>
                    <td className="num">{formatMoney(s.unitPrice)}</td>
                    <td>{s.processingHours} giờ</td>
                    <td>
                      {/* Công tắc: class "on" khi đang cung cấp */}
                      <button className={s.active ? 'sw on' : 'sw'} role="switch" aria-checked={s.active} aria-label={'Đang cung cấp ' + s.name} onClick={() => toggleActive(s)}>
                        <span></span>
                      </button>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="ff-btn ff-btn--secondary ff-btn--sm" onClick={() => startEdit(s)}>Sửa</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="caption muted">
            {shownServices.length} / {services.length} dịch vụ · {services.filter((s) => s.active).length} đang cung cấp
          </p>
        </div>

        {/* Form thêm / sửa */}
        <form className="col-side ff-card ff-card--flat" onSubmit={handleSubmit} noValidate>
          <div className="between">
            <h2 className="title">{form.id === null ? 'Thêm dịch vụ' : 'Sửa ' + form.code}</h2>
            {form.id !== null && <button type="button" className="link-btn body-s" onClick={cancelEdit}>Thêm mới</button>}
          </div>
          <div className="grid-2" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <Field label="Mã dịch vụ" error={errors.code}>
              <input className="ff-input" value={form.code} onChange={(e) => handleChange('code', e.target.value.toUpperCase())} placeholder="VD: GK02" />
            </Field>
            {/* list="group-list": gõ tự do hoặc chọn nhóm đã có trong <datalist> */}
            <Field label="Nhóm" error={errors.category}>
              <input className="ff-input" list="group-list" value={form.category} onChange={(e) => handleChange('category', e.target.value)} placeholder="VD: Giặt sấy" />
            </Field>
          </div>
          <datalist id="group-list">
            {groups.map((g) => <option key={g} value={g} />)}
          </datalist>
          <Field label="Tên dịch vụ" error={errors.name}>
            <input className="ff-input" value={form.name} onChange={(e) => handleChange('name', e.target.value)} placeholder="VD: Giặt rèm cửa" />
          </Field>
          <div className="grid-2" style={{ gridTemplateColumns: '1fr 1fr 1fr' }}>
            <Field label="Đơn vị" error={errors.unit}>
              <select className="ff-select" value={form.unit} onChange={(e) => handleChange('unit', e.target.value)}>
                {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                {/* Dịch vụ cũ có đơn vị lạ (không nằm trong UNITS) vẫn hiện đúng */}
                {!UNITS.includes(form.unit) && <option value={form.unit}>{form.unit}</option>}
              </select>
            </Field>
            <Field label="Giá (₫)" error={errors.unitPrice}>
              <input className="ff-input" type="number" min="0" step="1000" value={form.unitPrice} onChange={(e) => handleChange('unitPrice', e.target.value)} />
            </Field>
            <Field label="Giờ xử lý" error={errors.processingHours}>
              <input className="ff-input" type="number" min="1" value={form.processingHours} onChange={(e) => handleChange('processingHours', e.target.value)} />
            </Field>
          </div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input type="checkbox" checked={form.active} onChange={(e) => handleChange('active', e.target.checked)} />
            Đang cung cấp
          </label>

          {message && <div className="ff-alert ff-alert--error">{message}</div>}
          {success && <div className="ff-alert ff-alert--success">{success}</div>}

          <button className="ff-btn ff-btn--primary" type="submit">
            {form.id === null ? 'Thêm dịch vụ' : 'Lưu thay đổi'}
          </button>
        </form>
      </div>
    </div>
  )
}
