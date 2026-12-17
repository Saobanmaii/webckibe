# Hướng dẫn dùng AI trong JetBrains IDE

Bạn đã đăng ký ChatGPT Plus và muốn dùng trực tiếp trong IDE. Lưu ý quan trọng:
- ChatGPT Plus (trên web chat.openai.com) KHÔNG phải là API và KHÔNG dùng làm API key.
- Để dùng trong IDE, bạn có 2 lựa chọn:

1) Dùng JetBrains AI Assistant (khuyến nghị cho trải nghiệm native)
2) Dùng plugin bên thứ ba kết nối OpenAI API key (cần tài khoản OpenAI có bật billing/API)

---

## 1) JetBrains AI Assistant (cần JetBrains AI subscription)

- Dành cho: Người muốn trải nghiệm tích hợp sâu với IDE (code completion, explain, refactor, inline actions).
- Yêu cầu: JetBrains account + gói JetBrains AI (khác với ChatGPT Plus).

Các bước:
1. Mở IDE → File → Settings (hoặc Preferences trên macOS) → Plugins → tab Marketplace.
2. Tìm “JetBrains AI Assistant” → Install → Restart IDE nếu được yêu cầu.
3. Đăng nhập JetBrains Account (Help → Register hoặc bấm vào banner Sign in).
4. Nếu chưa có gói AI, làm theo hướng dẫn để kích hoạt trial/mua gói.
5. Mở AI Tool Window:
   - View → Tool Windows → AI Assistant, hoặc
   - Bấm vào icon AI Assistant ở góc IDE, hoặc
   - Dùng Alt+Enter trên đoạn code → AI actions (Explain, Suggest fix, Add tests, v.v.)
6. Tùy chỉnh cài đặt: File → Settings → Tools → AI Assistant.

Mẹo dùng nhanh:
- Chọn đoạn code → chuột phải → AI Actions → Explain / Generate tests.
- Trong Diff/Commit: nhờ AI viết mô tả commit, review thay đổi.
- Trong Editor: dùng AI chat ngữ cảnh dựa trên file đang mở.

---

## 2) Plugin bên thứ ba dùng OpenAI API key

- Dành cho: Người đã có OpenAI API key (billing bật), muốn dùng model OpenAI trực tiếp trong IDE.
- Lưu ý: ChatGPT Plus không cung cấp API key. Bạn cần đăng ký OpenAI API và nạp thẻ/bật thanh toán.

Các bước chung (tùy plugin có thể hơi khác):
1. Vào File → Settings → Plugins → Marketplace.
2. Tìm plugin hỗ trợ OpenAI API (ví dụ: “OpenAI Assistant”, “CodeGPT”, …) → Install → Restart IDE.
3. Vào File → Settings → Tools → [Tên plugin], dán API key vào trường “OpenAI API Key”.
4. Chọn model (ví dụ: gpt-4o, gpt-4.1, hoặc model bạn được cấp) và tùy chỉnh temperature, max tokens nếu có.
5. Mở Tool Window của plugin (View → Tool Windows → [Tên plugin]) hoặc dùng menu chuột phải/Alt+Enter.

Bảo mật:
- Không commit API key vào repo. Nếu plugin cho phép, dùng biến môi trường (OPENAI_API_KEY) hoặc IDE Password Safe.
- Kiểm tra quota/rate limit trong trang quản trị OpenAI.

---

## Cách mở/khởi chạy trong IDE

- Tool Window: View → Tool Windows → AI Assistant (hoặc tên plugin).
- Inline actions: Alt+Enter → AI actions (Explain/Suggest Fix/Add docs/Write tests).
- Context menu: Chuột phải trên code/selection → AI/Plugin actions.

---

## Proxy, mạng công ty, và sự cố thường gặp

- 407/Proxy Authentication Required:
  - File → Settings → Appearance & Behavior → System Settings → HTTP Proxy → cấu hình proxy công ty.
- 401/403 từ OpenAI:
  - Sai API key, key hết hạn, hoặc billing chưa bật. Vào platform.openai.com → API keys/quota để kiểm tra.
- Model không xuất hiện:
  - Tài khoản không có quyền model đó; chọn model khác có sẵn hoặc liên hệ admin/tổ chức.
- Chậm/timeout:
  - Kiểm tra mạng/proxy; giảm context hoặc tắt gửi tệp đính kèm lớn; hạ model sang bản nhẹ hơn khi cần.

---

## FAQ nhanh

- “Mình có ChatGPT Plus rồi, sao không dùng được trong IDE?”
  - Vì Plus là gói web. IDE/Plugin cần OpenAI API key hoặc JetBrains AI subscription, đó là dịch vụ tách biệt.

- “Nên chọn JetBrains AI hay plugin OpenAI?”
  - Nếu muốn tích hợp sâu (code completion, intention actions, refactor có ngữ cảnh IDE): chọn JetBrains AI.
  - Nếu đã có OpenAI API key mạnh và muốn kiểm soát model: chọn plugin OpenAI.

---

Nếu bạn muốn, mình có thể hướng dẫn trực tiếp theo hướng bạn chọn (JetBrains AI Assistant hay plugin OpenAI), và hỗ trợ xử lý lỗi ngay trong IDE của bạn.
