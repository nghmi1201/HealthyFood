# HealthyFood

## 1. Mô tả dự án
Website HealthyFood được xây dựng nhằm giải quyết nhu cầu tìm kiếm, lựa chọn và đặt mua các bữa ăn dinh dưỡng, thực phẩm hữu cơ tươi sạch một cách nhanh chóng và minh bạch. Bên cạnh cửa hàng trực tuyến tích hợp giỏ hàng, bộ lọc danh mục và thanh toán tiện lợi (tiền mặt, chuyển khoản mã QR), trang web còn hỗ trợ người dùng xây dựng lộ trình ăn uống cá nhân hóa phù hợp với thể trạng. Đối tượng chính của dự án là học sinh, sinh viên, nhân viên văn phòng bận rộn và những người quan tâm đến việc duy trì vóc dáng, lối sống lành mạnh. Nhóm lựa chọn chủ đề thực phẩm lành mạnh vì xu hướng ăn sạch (Eat Clean) đang ngày càng phổ biến nhưng người tiêu dùng thường gặp khó khăn trong việc tính toán khẩu phần và tìm nguồn cung cấp uy tín. Mục tiêu của dự án là kết hợp hài hòa giữa trải nghiệm mua sắm trực quan và công cụ tư vấn sức khỏe trên một nền tảng thống nhất.

## 2. Thành viên
Nhóm gồm 5 thành viên:
* Nguyễn Hà My
* Phùng Thị Thu Trà
* Đào Thị Hải My
* Nguyễn Duy Anh
* Đặng Trần Việt Bảo

## 3. Chức năng: 
HealthyFood có 2 chức năng chính là mua đồ ăn trực tuyến và tư vấn về sức khỏe. Trong đó có các trang: 
- Trang chủ có các Banner, giới thiệu HealthyFood, các combo bữa ăn, lợi ích; tự tải và hiển thị tin mới nhất từ News.json (jQuery).
- Trang Sản phẩm hiển thị 76 sản phẩm dạng thẻ; tìm kiếm theo từ khóa, lọc 4 danh mục, sắp xếp giá tăng/ giảm.
- Chi tiết sản phẩm	Thông tin sản phẩm, chọn số lượng (không vượt tồn kho), nút Thêm vào giỏ và Mua ngay.
- Tin tức: Danh sách bài viết theo ngày mới nhất; tìm kiếm, lọc chuyên mục; xem chi tiết và bài liên quan.
- Đăng ký/ Đăng nhập: Nhập họ tên, email, số điện thoại, mật khẩu (từ 8 ký tự); chặn email trùng, mã hóa mật khẩu, tạo phiên đăng nhập; đăng xuất.
- Thông tin cá nhân: Xem và sửa họ tên, ngày sinh, giới tính, ảnh đại diện; menu tài khoản trên thanh điều hướng.
- Giỏ hàng và đặt hàng: Thêm, xóa, đổi số lượng (lưu localStorage); nhập thông tin giao hàng, hóa đơn công ty; thanh toán COD hoặc mã QR đếm ngược 5 phút; máy chủ tính lại giá, kiểm tra tồn kho và lưu đơn.
- Calculator BMI, BMR, TDEE: Nhập giới tính, tuổi, chiều cao, cân nặng, mức vận động; kiểm tra dữ liệu nhập; tính chỉ số và cân nặng khỏe mạnh.
- Lộ trình cá nhân: Biểu mẫu 5 bước; gọi AI tạo thực đơn và lịch tập; đánh dấu buổi tập đã xong; thêm món vào giỏ hàng.
- Khuyến mãi và sự kiện: Siêu sale 12.12 (đồng hồ đếm ngược), Sinh nhật 1 tuổi, Talkshow dinh dưỡng, Thử thách 7 ngày.
- Liên hệ: Nhập họ tên, email, số điện thoại, nội dung; báo lỗi khi bỏ trống, thông báo khi gửi; kèm bản đồ và thông tin cửa hàng.
- Game: Chơi 6 bước: chọn hạt, phối trái cây sấy, canh nhiệt lò sấy, lắc sàng, chọn bao bì, khắc nhãn hũ; tính kcal, gợi ý sản phẩm và tặng mã ưu đãi. 

## 4. Công nghệ sử dụng: 
- HTML:	Dựng 15 trang với các thẻ header, nav, main, section và footer. Các trang liên kết qua thẻ a. Biểu mẫu dùng required, ô email, ô nhập số và danh sách chọn (select).
- CSS: Dùng biến CSS để thống nhất màu giữa các trang. Flexbox căn chỉnh thanh điều hướng, Grid chia cột cho thẻ sản phẩm và chân trang. Media query điều chỉnh bố cục trên điện thoại.
- JavaScript: Tìm kiếm, lọc và sắp xếp sản phẩm. Tính BMI, BMR, TDEE và kiểm tra dữ liệu nhập. Kiểm tra biểu mẫu liên hệ, lưu giỏ hàng bằng localStorage và gửi yêu cầu đăng nhập bằng fetch.
- Node.js / Express: Xử lý API đăng ký, đăng nhập, đăng xuất, cập nhật hồ sơ và tạo đơn hàng. Máy chủ băm mật khẩu bằng bcryptjs và duy trì phiên đăng nhập bằng express-session.
- JSON và AI (Dify): Dữ liệu 76 sản phẩm và tin tức tách khỏi HTML; chatbot và lộ trình cá nhân gọi dịch vụ Dify.

## 5. link demo: 
https://storied-creponne-36d605.netlify.app/ 

## 6. Phân công
6.1. Nguyễn Hà My 
- Xây dựng trang chủ, bộ CSS dùng chung toàn trang, footer, header dùng chung 
- Tạo mini-game mô phỏng xưởng sản xuất đồ khô (HTML, CSS, JS)
- Làm banner supersale (HTML, CSS)
- Tạo trợ lý AI - chuyên gia dinh dưỡng (popup)
- Tạo trang index (HTML, CSS)
- Tạo trang chính sách để link từ footer sang (HTML, CSS)
- Chỉnh giao diện xem được trên điện thoại cho trang Index
- Kiểm thử JS Minigame và chatbot AI 

6.2. Phùng Thị Thu Trà
- Xây dựng trang Healthy-plan (HTML, CSS, JS)
- Xây dựng trang Liên hệ (HTML, CSS, JS)
- Xây dựng banner Challenge (HTML, CSS, JS)
- Chỉnh giao diện cho trang Healthy-plan, Liên hệ, Challenge xem được trên điện thoại.
- Kiểm thử trang Healthy-plan, Liên hệ, Challenge.

6.3. Đào Thị Hải My
- Làm banner talkshow 
- Xây dựng trang talkshow 
- Xây dựng trang product và product-detail (HTML, CSS)
- Chỉnh giao diện xem được trên điện thoại cho trang talkshow, product và product- detail

6.4. Đặng Trần Việt Bảo
- Xây dựng trang cart (HTML, CSS, JS)
- Xây dựng trang news (HTML, CSS, JS)
- Xây dựng trang calculator (HTML, CSS, JS)
- Chỉnh giao diện cho trang cart, news
- Kiểm thử trang cart, calculator.

6.5. Nguyễn Duy Anh 
- Xây dựng trang login (login.html, auth.css, auth.js )
- Xây dựng trang profile (profile.html, profile.js, account-menu.js)
- Xây dưng banner sinh nhật (celebrate.html)
- Làm product.js, product.json, jquery.min.js
- Kiểm thử chức năng đăng nhập và sử dụng AJAX để lấy dữ liệu từ JSON và đưa lên trang web

## 7. Hướng dẫn chạy
- Chạy giao diện trên máy (Local): Giải nén thư mục dự án, mở bằng Visual Studio Code và khởi chạy tệp index.html thông qua tiện ích Live Server.
- Chạy đầy đủ tính năng Backend (Node.js/Express)
  npm install
  node server.js