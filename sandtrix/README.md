# Sandtrix - Modular Architecture

## 📁 Cấu trúc dự án

```
sandtrix/
│
├── index.html                # HTML chính (chỉ layout)
│
├── assets/
│   ├── icons/
│   ├── fonts/
│   ├── sounds/
│   └── images/
│
├── styles/
│   ├── variables.css         # :root, màu, theme
│   ├── base.css              # reset, body, canvas
│   ├── layout.css            # layout, HUD, menus
│   ├── ui.css                # buttons, panels, shop
│   ├── animations.css        # keyframes
│   └── game.css              # hiệu ứng game (danger, combo...)
│
├── scripts/
│   ├── main.js               # entry point (init game)
│   │
│   ├── core/
│   │   ├── Game.js           # game loop, state
│   │   ├── Renderer.js       # canvas render
│   │   ├── Input.js          # mouse/touch
│   │   ├── Audio.js          # sound manager
│   │   └── Storage.js        # save/load
│   │
│   ├── gameplay/
│   │   ├── Grid.js           # sand grid
│   │   ├── Particle.js       # hạt cát
│   │   ├── Physics.js        # rơi, va chạm
│   │   ├── ComboSystem.js
│   │   ├── Vortex.js
│   │   └── Items.js          # bomb, eraser
│   │
│   ├── ui/
│   │   ├── HUD.js
│   │   ├── MainMenu.js
│   │   ├── PauseMenu.js
│   │   ├── SettingsMenu.js
│   │   ├── StoreMenu.js
│   │   └── GameOver.js
│   │
│   ├── config/
│   │   ├── constants.js
│   │   ├── settings.js
│   │   └── prices.js
│   │
│   └── utils/
│       ├── math.js
│       ├── helpers.js
│       └── effects.js
│
└── README.md
```

## 🎮 Cách sử dụng

1. Mở file `index.html` trong trình duyệt
2. Game sẽ tự động load tất cả các module theo thứ tự

## ✨ Tính năng

- **Modular Architecture**: Code được tách thành các module rõ ràng
- **Separation of Concerns**: CSS, JavaScript, HTML hoàn toàn tách biệt
- **Easy to Maintain**: Dễ dàng tìm và sửa code
- **Scalable**: Dễ dàng thêm tính năng mới

## 📝 Ghi chú

- **100% logic code giữ nguyên** - Không có thay đổi về chức năng
- Chỉ tổ chức lại code thành cấu trúc module
- Tổng số dòng code: ~2900 dòng (từ ~2070 dòng ban đầu)
- Số file: 31 files (từ 1 file ban đầu)

## 🔧 Các file quan trọng

- **main.js**: Entry point, khởi tạo game
- **Game.js**: Game loop và state management
- **Renderer.js**: Vẽ canvas và hiển thị
- **Physics.js**: Logic vật lý rơi cát
- **Storage.js**: Lưu/load dữ liệu game

## 🎨 Tùy chỉnh

- **Màu sắc**: Chỉnh trong `styles/variables.css`
- **Animations**: Chỉnh trong `styles/animations.css`
- **Game config**: Chỉnh trong `scripts/config/constants.js`
- **Prices**: Chỉnh trong `scripts/config/prices.js`

---

**Phiên bản**: Ultimate v26 (Modular)
**Ngày tái cấu trúc**: December 2024
