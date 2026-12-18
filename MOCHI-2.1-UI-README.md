# Mochi Library 2.1 — Cozy Fantasy UI

## Bản này làm gì?
Nâng cấp trực tiếp từ bản Mochi Library 2.0. Không đổi schema cơ sở dữ liệu, API, thuật toán GPA, cơ chế XP, quy tắc Owner/User hoặc quyền quản lý lịch thi. Không cần migration mới ngoài các migration của 2.0.

- Desktop (>= 1024px): sidebar nhóm Không gian học và Công cụ & Cá nhân, header tìm kiếm, nút sáng/tối nhanh, vùng nội dung rộng hơn.
- Mobile/tablet: thanh điều hướng một hàng 6 nút, năm tab chính (Trang chủ, Môn học, Ôn tập, Lịch thi, Thế giới) và Thêm. Mục Thêm chứa các tab còn lại, đóng bằng nút X, Escape hoặc chạm ngoài. Giữ badge Owner ở mục Thêm.
- Hệ màu sáng/tối đồng bộ, bề mặt và thẻ rõ phân cấp, hero, icon, lịch thi, biểu đồ, form, trang môn học và màn đăng nhập được nâng cấp. Cài đặt Theo máy vẫn nằm trong Cá nhân.
- 7 hình nền pixel WebP tự tạo, sử dụng chung bố cục phong cảnh nhưng bảng màu khác nhau cho từng vùng và habitat. 4 hình vật phẩm SVG và một thumbnail linh thú WebP. Không thêm thư viện npm hay CDN ảnh. Các linh thú cũ và các tùy chỉnh môi trường được giữ nguyên.
- Có nhãn truy cập, focus bàn phím và hỗ trợ prefers-reduced-motion. Không tuyên bố đạt chuẩn WCAG đầy đủ (chưa audit toàn bộ).

## Cập nhật
1. Nếu đã dùng bản 2.0, giải nén `Mochi-Library-2.1-UI-Update.zip` vào thư mục gốc repo, ghi đè đúng file và giữ cấu hình môi trường. Nếu chưa dùng 2.0, dùng `Mochi-Library-2.1-Full.zip` làm nguồn và áp dụng các migration chưa chạy theo hướng dẫn 2.0. Không xóa file thiết lập riêng trong repo.
2. Tạo nhánh `mochi-ui-2.1`, sao lưu dữ liệu và commit.
3. `npm ci`, `npm run test:mochi`, `npm run typecheck`, `npm run dev`. Với môi trường thử nghiệm có DATABASE_URL đúng, chạy migration nếu chưa chạy từ 2.0.
4. Kiểm tra Vercel Preview trước khi merge main. Kiểm tra đăng nhập, tìm kiếm, từng tab, bài thi toàn màn hình, menu Thêm, phân quyền lịch thi, XP, GPA, giao diện sáng/tối, tài liệu cũ.
5. Bản `Mochi-2.1-Preview.html` ngoài repo là minh họa tĩnh, mở được offline và có dữ liệu mẫu. Không có API, đăng nhập hoặc giao dịch thật. Dùng để xem thiết kế, không thay thế app.

## Xác nhận đã thực hiện
- 8/8 bài test logic 2.0 hiện có đạt.
- Kiểm tra cú pháp 7 file TS/TSX sửa đổi bằng TypeScript, kiểm tra parse CSS bằng PostCSS và đường dẫn ảnh cục bộ.
- Render minh họa tĩnh dùng cùng CSS/art, kiểm tra 4 màn hình tại 320/390/768/1024/1440 px: 20/20 lượt không tràn ngang hoặc ảnh lỗi. Menu minh họa mở/đóng được. Đây không phải E2E app thật.
- Không cài được đầy đủ dependencies project trong môi trường hiện tại, chưa xác nhận typecheck/build Vite, API/PostgreSQL và Vercel production. Các vấn đề bảo mật hoặc chấm điểm của phiên bản 2.0 không được sửa trong bản visual này.
