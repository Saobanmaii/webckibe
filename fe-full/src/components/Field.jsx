// 1 ô nhập trong form: nhãn + ô nhập (children) + lỗi màu đỏ ngay bên dưới
// VD: <Field label="Số điện thoại" error={errors.phone}><input className="ff-input" ... /></Field>
export default function Field({ label, error, help, children }) {
  return (
    <label className={error ? 'ff-field ff-field--error' : 'ff-field'}>
      <span className="ff-label">{label}</span>
      {children}
      {error && <span className="ff-help">{error}</span>}
      {!error && help && <span className="ff-help">{help}</span>}
    </label>
  )
}
