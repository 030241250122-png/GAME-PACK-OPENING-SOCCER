# ⚽ FC Online – Pack Opening & Nâng Cấp Cầu Thủ

## 🚀 Cách chạy
Cần server local để load file JSON. Cách nhanh nhất:

```bash
# Trong thư mục fc-pack-opening:
npx serve .
# Mở http://localhost:3000
```
Hoặc dùng VS Code → chuột phải index.html → **Open with Live Server**

---

## 📁 Cấu trúc
```
fc-pack-opening/
├── index.html          ← File chính
├── css/
│   └── main.css        ← Toàn bộ styles
├── js/
│   ├── state.js        ← Shared game state + localStorage
│   ├── effects.js      ← Confetti, Fireworks, Stage renderer
│   ├── packOpening.js  ← Tunnel animation canvas
│   ├── shop.js         ← Shop screen (mở gói)
│   ├── reveal.js       ← Reveal screen (hiện thẻ)
│   ├── upgrade.js      ← Upgrade screen (nâng cấp)
│   └── main.js         ← Controller chính
└── data/
    └── gamedata.json   ← Dữ liệu cầu thủ & gói
```

## 🎮 Tính năng
- **Mở gói**: Chọn gói → chờ → ấn mở → hiệu ứng hầm → reveal cầu thủ
- **Nâng cấp**: Chọn cầu thủ từ đội hình → chọn phôi → nâng cấp
- **Lưu trữ**: Cầu thủ mở được tự động lưu vào localStorage
- **Liên kết**: Cầu thủ từ mở gói hiển thị ở màn nâng cấp
