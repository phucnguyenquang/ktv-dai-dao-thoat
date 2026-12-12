# KTV Đại Đào Thoát

[Chơi trên GitHub Pages](https://phucnguyenquang.github.io/ktv-dai-dao-thoat/)

Chọn Phúc, Gà hoặc Bon, chạy lên cửa EXIT trong 90 giây. Dùng WASD hoặc phím mũi tên, Space để tung chiêu, E để tương tác, Esc để tạm dừng. Trên điện thoại dùng cần ảo và các nút bên phải. Các ô cửa STAFF là đường tắt. Điểm và huy hiệu chỉ lưu trên trình duyệt.

## Phát triển

Dùng Node.js 24 trở lên. Chạy `npm ci`, sau đó `npm run dev`. Chạy `npm test` để kiểm tra mô phỏng. Khi máy chủ chạy ở cổng 5173, chạy `npx playwright test browser.spec.ts` với Google Chrome. Đặt KTV_URL để kiểm thử một địa chỉ khác.

`npm run build` kiểm tra kiểu, dựng phiên bản hoạt hình vào dist và kiểm tra danh sách tệp. GitHub Actions triển khai nhánh main sau khi kiểm thử và build thành công.

`npm run dev:private` dành cho máy đã cấu hình ảnh cục bộ, chỉ dùng trên localhost. Ảnh nằm ngoài dự án và không đi kèm kho mã. Không đưa ảnh cá nhân vào Git.

Phaser 3, Vite, TypeScript. Nhân vật SVG và âm thanh tổng hợp được tạo khi chạy. Phông Bungee và Be Vietnam Pro qua Fontsource.
