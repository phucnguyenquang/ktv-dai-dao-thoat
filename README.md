# KTV Đại Đào Thoát 2.1 — Đêm Nay Ai Bao?

[Chơi trên GitHub Pages](https://phucnguyenquang.github.io/ktv-dai-dao-thoat/)

Chọn Phúc, Gà hoặc Bon, chạy lên cửa EXIT trong 90 giây. Dùng WASD hoặc phím mũi tên, Space để tung chiêu, E để tương tác, Esc để tạm dừng. Trên điện thoại dùng cần ảo và các nút bên phải. Các ô cửa STAFF là đường tắt. Điểm và huy hiệu chỉ lưu trên trình duyệt.

Lần đầu bị bắt chỉ mất dép. Lần sau ở lại rửa ly! Theo mũi tên xanh, gom mic và trái cây cách nhau tối đa 8 giây để nhân điểm (đạt chuỗi ×2 sẽ sạc lại chiêu một lần). Cẩn thận đèn pin bảo vệ, pha tăng tốc của quản lý và dải hóa đơn của kế toán trưởng. Chọn quán trực tiếp hoặc thử sức **★ Bill Hôm Nay**, rồi bấm **Lưu hóa đơn** để xuất ảnh hóa đơn trốn thoát sau mỗi ván. Chỉnh nhạc và hiệu ứng trong hướng dẫn hoặc khi tạm dừng. Chọn **Chạy lại** để giữ nguyên nhân vật và bản đồ.

## Phát triển

Dùng Node.js 24 trở lên. Chạy `npm ci`, sau đó `npm run dev`. Chạy `npm test` để kiểm tra mô phỏng. Khi máy chủ chạy ở cổng 5173, chạy `npx playwright test browser.spec.ts` với Google Chrome. Đặt KTV_URL để kiểm thử một địa chỉ khác.

`npm run build` kiểm tra kiểu, dựng phiên bản hoạt hình vào dist và kiểm tra danh sách tệp. GitHub Actions triển khai nhánh main sau khi kiểm thử và build thành công.

`npm run dev:private` dành cho máy đã cấu hình ảnh cục bộ, chỉ dùng trên localhost. Ảnh nằm ngoài dự án và không đi kèm kho mã. Không đưa ảnh cá nhân vào Git.

Phaser 3, Vite, TypeScript. Nhân vật SVG và âm thanh tổng hợp được tạo khi chạy. Phông Bungee và Be Vietnam Pro qua Fontsource.

## Tài liệu dự án

| Bạn muốn làm gì? | Tài liệu |
| --- | --- |
| Giao việc cho Codex hoặc agent khác | [AGENTS.md](AGENTS.md) |
| Hiểu luật chơi, điểm số và kỹ năng | [Thiết kế game](docs/GAMEPLAY.md) |
| Chạy dự án, tìm mã cần sửa và gỡ lỗi | [Hướng dẫn phát triển](docs/DEVELOPMENT.md) |
| Kiểm thử và phát hành lên GitHub Pages | [Kiểm thử và phát hành](docs/QA.md) |
| Chọn việc tiếp theo hoặc ghi nhận lỗi | [Bảng theo dõi](docs/TRACKER.md) |
| Xem thay đổi đã phát hành | [Nhật ký thay đổi](CHANGELOG.md) |
