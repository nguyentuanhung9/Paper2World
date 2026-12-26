# Paper2World · Phòng thí nghiệm vật lý

11 thí nghiệm tương tác bằng tiếng Việt trong một ứng dụng React + TypeScript + Vite. Các mô phỏng, đồ thị, sổ tay và nhận diện ảnh đều hoạt động trên trình duyệt. Trang đầu mở bài **Ném xiên**. Chọn **Tất cả thí nghiệm** để xem thư viện hoặc mở menu trên điện thoại.

| Chủ đề | Thí nghiệm | Gợi ý quan sát |
| --- | --- | --- |
| Cơ học | Ném xiên, ném ngang, rơi tự do | So sánh hai góc ném, thay đổi trọng trường, đo thời gian bay |
| Cơ học | Mặt phẳng nghiêng, va chạm 1D | Đọc hình vẽ trên giấy, kiểm tra bảo toàn động lượng |
| Dao động và sóng | Con lắc đơn, con lắc lò xo, sóng dừng | Đo chu kỳ, đổi khối lượng, đếm nút và bụng sóng |
| Điện học | Mạch RC | Nạp và xả tụ, đo điện áp tại một hằng số thời gian |
| Quang học | Khúc xạ ánh sáng, thấu kính hội tụ | Phản xạ toàn phần, ảnh thật và ảnh ảo |

## Chạy nhanh

Mở bản HTML đã dựng hoặc dùng Node.js 24 và npm trong thư mục dự án.

```sh
npm ci
npm run dev
```

Mở địa chỉ localhost mà Vite hiển thị. Dùng `npm test` để kiểm thử. Chạy `npm run build` để kiểm tra kiểu và tạo tệp ngoại tuyến `dist/index.html` có sẵn WebAssembly và phông chữ.

## Thử ngay trong trình duyệt

- **Ném xiên**. Bấm **Thử ngay** để so sánh 30° với 60° ở 20 m/s, từ mặt đất và g = 9,8 m/s². Tầm xa của cả hai là 35,35 m. Độ cao cực đại lần lượt là 5,10 m và 15,31 m. Muốn so sánh bộ giá trị khác, chọn **Bỏ ghim**, đổi thông số, rồi **Ghim quỹ đạo**.
- **Ném ngang**. Tăng gấp đôi vận tốc đầu và xem thời gian bay khi giữ nguyên độ cao. Kéo trực tiếp trên cảnh để tua. Ném xiên và ném ngang dùng vị trí ngang, rơi tự do dùng độ cao. Các trục có thể khác tỉ lệ để hiển thị trọn đường bay, cả hai quỹ đạo dùng chung hệ trục. Góc hiển thị bằng số là góc vật lý thực.
- **Điều khiển**. Bài động mở ở một thời điểm minh hoạ. Chọn nút mũi tên xoay cạnh nút phát để về đầu. Kéo thanh trượt hoặc nhập số rồi nhấn Enter. Khi điều chỉnh tham số, mô phỏng dừng và giữ cùng tỉ lệ tiến trình. Hai bài quang học dùng góc tới hoặc khoảng vật làm biến độc lập.
- **Đồ thị**. Chọn đại lượng rồi kéo con trỏ trên đường biểu diễn. Nút tải xuống xuất bảng CSV có đơn vị. **Sổ tay** lưu thông số và vị trí hiện tại theo từng bài mới trong localStorage. Nếu trình duyệt chặn lưu trữ, các lần lưu chỉ tồn tại khi còn mở bài. Dùng localhost nếu muốn địa chỉ lưu trữ ổn định.
- **Khúc xạ**. Thử truyền sáng từ thuỷ tinh ra không khí, tăng góc tới vượt 41,81°. Khi phản xạ toàn phần, góc khúc xạ không xác định và được hiển thị bằng dấu gạch.
- **Thấu kính**. Đưa vật về đúng tiêu điểm. Hai tia ló song song, ảnh ở vô cực. Dấu âm ở khoảng ảnh biểu thị ảnh ảo, dấu âm ở độ phóng đại biểu thị ảnh ngược chiều.

## Kiến trúc

- Mỗi nhóm trong `src/experiments` tách mô hình số và bộ vẽ Canvas. Các mô hình mới trả về khoảng khảo sát và hàm lấy trạng thái theo biến độc lập. Đăng ký bài trong `src/lab/catalog.ts`, ánh xạ bộ vẽ trong `src/lab/render.ts` và thêm biểu tượng ở `src/lab/Shell.tsx`. Mỗi bài có đường dẫn theo hash như `#nem-xien`, `#nem-ngang` hoặc `#mat-phang-nghieng`.
- `src/lab` dùng chung bộ điều khiển, đồng hồ phát, đồ thị và sổ tay. Các bài mới dùng mô hình lý tưởng, bỏ qua lực cản và hao hụt ngoài phần va chạm được quy định bởi hệ số đàn hồi. Con lắc đơn dùng phương trình phi tuyến, tích phân Runge–Kutta bậc 4 với bước 1/240 s. Mạch RC nhập kΩ và µF. Thấu kính mỏng dùng cm.
- Camera và OpenCV.js chỉ dùng ở bài mặt phẳng nghiêng. Các bài còn lại thay đổi thông số trực tiếp. Không gửi ảnh đến máy chủ.

## Mặt phẳng nghiêng

1. Khi mở bài Mặt phẳng nghiêng, kiểm tra góc 25°, g = 9.8 m/s² và t = 0.40 s. Gia tốc phải bằng **4.14 m/s²**, quãng đường **0.33 m**.
2. Bấm **Thử vật cản**. Ứng dụng vẽ một ảnh mới rồi chạy nhận diện trên chính ảnh đó. Bấm **Chạy** và kéo thanh thời gian về trước lúc va chạm.
3. Chọn **Chỉnh hình**, kéo đỉnh hoặc đổi loại vật cản. Bấm **Áp dụng**. Chọn **Dùng hình mẫu** để trở về thí nghiệm ban đầu.
4. Muốn dùng hình của mình, vẽ một tam giác vuông có đáy ngang, một quả bóng ở đầu cao, vài vật cản và một mũi tên chỉ trọng lực nếu cần. Dùng bút đậm trên giấy sáng. Chụp gần song song, để thấy bốn góc giấy trên nền tương phản.
5. Chọn **Tải ảnh** hoặc **Chụp ảnh**. Nếu trình duyệt chặn camera, dùng HTTPS hoặc localhost, cấp quyền camera hoặc chọn ảnh từ máy. Camera tắt sau khi chụp, khi đóng cửa sổ hoặc khi chuyển sang trang khác.

### Quy ước và giới hạn

- OpenCV.js chạy trong Web Worker. Khi tìm được biên giấy, ứng dụng hiệu chỉnh phối cảnh. Sau đó dùng ngưỡng thích nghi, lọc dòng kẻ, tìm HoughCircles, xoá bóng, nối nét, xét đường bao và đoạn thẳng. Ảnh quá tối, nhòe, nhiều chữ, nét đứt lớn hoặc hình chồng lấn có thể làm sai kết quả. Hãy kiểm tra đường viền trước khi chạy.
- Mỗi cảnh hỗ trợ một bóng, một dốc và tối đa một hướng trọng lực. Chấm 1 và 2 của dốc đánh dấu đỉnh cao và chân dốc. Chiều dài cạnh nghiêng quy ước 4 m. Góc mô phỏng giới hạn từ 10° đến 45°.
- Bóng trượt không ma sát. Với bóng ở đỉnh, trọng lực hướng xuống và không có vật cản, dùng `a = g sin θ` và `s = min(½at², 4)`. Nếu bắt đầu giữa dốc, quãng đường dừng ở phần dốc còn lại. Mũi tên khác hướng sẽ thay đổi hình chiếu của trọng lực.
- Với vật cản, Planck.js tính theo mét với bước 1/120 s trong 2 s. Lưu 241 trạng thái kể cả ban đầu. Nội suy hai trạng thái lân cận khi tua. Thẻ quãng đường cộng dồn dọc quỹ đạo, kể cả sau khi rời dốc. Thẻ gia tốc biểu thị thành phần trọng trường dọc dốc, không bao gồm lực va chạm.
- Các mô-đun trong `src/vision` đọc ảnh và chỉnh hình. `src/experiments/incline` chứa mô hình, hình học, mô phỏng và đồ thị. `src/canvas` và `src/components` dùng chung cho các thí nghiệm khác. Các kiểm thử trong `tests` chạy trực tiếp với Node.js, gồm ảnh tổng hợp và va chạm.
