# Mochi Library 2.0 – Learning Journey

- Dashboard học tập cá nhân, lịch thi Owner/User, kế hoạch ôn tập.
- Mochi World: XP/xu, cấp độ, kho, cửa hàng, Boss chấm server.
- GPA Studio, quản lý học kỳ, Admin Center và điều hướng responsive.
- Migration cộng thêm 0013; kiểm thử logic `npm run test:mochi`. Xem MOCHI-2.0-README.md trước khi triển khai.

# Các mục đã bổ sung, chỉnh sửa

1. **Lưu kết quả làm đề** — bảng `quiz_results`; `saveQuizResult`; xếp hạng theo tổng điểm cao nhất (%) của từng đề; hiện kỷ lục trên từng đề và thẻ kết quả sau khi làm.
2. **Tìm kiếm tốt hơn** — không phân biệt dấu, lọc theo môn / mục / loại file, nhớ 6 từ khóa gần đây.
3. **Sắp xếp và yêu thích** — bảng `favorites`; ngôi sao ở tài liệu và đề; mục “Đã lưu” ở tab Tôi; sắp xếp 5 kiểu trong từng môn.
5. **Đổi tên, chuyển tài liệu** — nút Sửa cho chủ web (`updateDocument`), cập nhật cả lịch sử thống kê.
6. **Thông báo thành viên** — chấm báo ở tab Môn, số “mới” theo môn, nhãn “Mới” cho file; tự tải lại khi quay lại ứng dụng.
10. **Biệt danh trong bình luận** — cột `profiles.nickname`; chủ web thấy tên thật, người khác chỉ thấy biệt danh (che ở server).
12. **Vuốt để quay lại, giữ vị trí cuộn** — vuốt phải từ nửa trái màn hình; mỗi tab nhớ màn và vị trí cuộn.

## File thay đổi
- migrations/0006_results_favorites_nickname.sql (mới)
- src/lib/library/ids.ts, src/lib/library/api.ts
- src/components/library/library-app.tsx, leaderboard.tsx, ui.tsx
- README.md, CHANGELOG.md

## Pixel Fantasy World — 2026-11-14

- Trang chủ được nâng cấp thành thế giới pixel fantasy có bình minh, ban ngày, hoàng hôn và ban đêm.
- Thêm bảng màu, năm kiểu môi trường sống, năm vật trang trí và tùy chọn bật/tắt hoạt ảnh.
- Bộ sưu tập đạt 34 linh thú; bổ sung T-Rex, Stegosaurus và Rồng phương Tây.
- Mỗi linh thú có hồ sơ tính cách, nguyên tố, môi trường yêu thích và độ hiếm.
- Khu vườn hỗ trợ chọn linh thú, đồng bộ với trang chủ và chăm sóc có bộ đếm lưu cục bộ.
- Tinh chỉnh thanh điều hướng và thay khung tải ban đầu bằng màn mở cổng pixel.
- Chi tiết hướng dẫn nằm trong `UPGRADE-NOTES.md`.

## 2.1 — Cozy Fantasy UI
- New desktop sidebar and six-item mobile navigation with more panel; quick theme toggle.
- Refined light/dark design tokens, dashboard, cards, exam calendar, library and login.
- Local pixel WebP landscapes and SVG inventory art, existing companion collection retained.
- No database, API, authentication, permission or scoring changes. See MOCHI-2.1-UI-README.md for verification and limitations.
