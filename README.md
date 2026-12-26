# Paper2World · v1.0

Vẽ một quả bóng trên mặt phẳng nghiêng, chụp ảnh và xem chuyển động ngay trên trình duyệt. Ứng dụng dùng React, TypeScript, Vite, OpenCV.js, Planck.js và Canvas 2D. Ảnh được xử lý cục bộ.

## Chạy nhanh

Mở bản HTML đã dựng hoặc dùng Node.js 24 và npm trong thư mục dự án.

```sh
npm ci
npm run dev
```

Mở địa chỉ localhost mà Vite hiển thị. Dùng `npm test` để kiểm thử. Chạy `npm run build` để kiểm tra kiểu và tạo tệp ngoại tuyến `dist/index.html` có sẵn WebAssembly và phông chữ.

## Thử trong một phút

1. Khi mở ứng dụng, kiểm tra góc 25°, g = 9.8 m/s² và t = 0.40 s. Gia tốc phải bằng **4.14 m/s²**, quãng đường **0.33 m**.
2. Bấm **Thử vật cản**. Ứng dụng vẽ một ảnh mới rồi chạy nhận diện trên chính ảnh đó. Bấm **Chạy** và kéo thanh thời gian về trước lúc va chạm.
3. Chọn **Chỉnh hình**, kéo đỉnh hoặc đổi loại vật cản. Bấm **Áp dụng**. Chọn **Dùng hình mẫu** để trở về thí nghiệm ban đầu.
4. Muốn dùng hình của mình, vẽ một tam giác vuông có đáy ngang, một quả bóng ở đầu cao, vài vật cản và một mũi tên chỉ trọng lực nếu cần. Dùng bút đậm trên giấy sáng. Chụp gần song song, để thấy bốn góc giấy trên nền tương phản.
5. Chọn **Tải ảnh** hoặc **Chụp ảnh**. Nếu trình duyệt chặn camera, dùng HTTPS hoặc localhost, cấp quyền camera hoặc chọn ảnh từ máy. Camera tắt sau khi chụp, khi đóng cửa sổ hoặc khi chuyển sang trang khác.

## Quy ước và giới hạn

- OpenCV.js chạy trong Web Worker. Khi tìm được biên giấy, ứng dụng hiệu chỉnh phối cảnh. Sau đó dùng ngưỡng thích nghi, lọc dòng kẻ, tìm HoughCircles, xoá bóng, nối nét, xét đường bao và đoạn thẳng. Ảnh quá tối, nhòe, nhiều chữ, nét đứt lớn hoặc hình chồng lấn có thể làm sai kết quả. Hãy kiểm tra đường viền trước khi chạy.
- Mỗi cảnh hỗ trợ một bóng, một dốc và tối đa một hướng trọng lực. Chấm 1 và 2 của dốc đánh dấu đỉnh cao và chân dốc. Chiều dài cạnh nghiêng quy ước 4 m. Góc mô phỏng giới hạn từ 10° đến 45°.
- Bóng trượt không ma sát. Với bóng ở đỉnh, trọng lực hướng xuống và không có vật cản, dùng `a = g sin θ` và `s = min(½at², 4)`. Nếu bắt đầu giữa dốc, quãng đường dừng ở phần dốc còn lại. Mũi tên khác hướng sẽ thay đổi hình chiếu của trọng lực.
- Với vật cản, Planck.js tính theo mét với bước 1/120 s trong 2 s. Lưu 241 trạng thái kể cả ban đầu. Nội suy hai trạng thái lân cận khi tua. Thẻ quãng đường cộng dồn dọc quỹ đạo, kể cả sau khi rời dốc. Thẻ gia tốc biểu thị thành phần trọng trường dọc dốc, không bao gồm lực va chạm.
- Các mô-đun trong `src/vision` đọc ảnh và chỉnh hình. `src/experiments/incline` chứa mô hình, hình học, mô phỏng và đồ thị. `src/canvas` và `src/components` dùng chung cho các thí nghiệm khác. Các kiểm thử trong `tests` chạy trực tiếp với Node.js, gồm ảnh tổng hợp và va chạm.
