# Paper2World

Giai đoạn 1 mô phỏng quả bóng trượt trên mặt phẳng nghiêng từ một bản vẽ mẫu. Ứng dụng dùng React, TypeScript, Vite và Canvas 2D. Mọi phép tính diễn ra trên trình duyệt.

## Chạy thử

Nếu có tệp **Paper2World.html**, mở trực tiếp bằng trình duyệt. Bản này hoạt động ngoại tuyến.

Để chạy mã nguồn, dùng Node.js 24 và npm. Mở Terminal tại thư mục chứa `package.json` rồi chạy lần lượt hai lệnh sau.

```sh
npm ci
npm run dev
```

Mở địa chỉ mà Vite hiển thị. Để kiểm thử và tạo một tệp HTML dùng ngoại tuyến, chạy các lệnh dưới đây. Kết quả nằm ở `dist/index.html`.

```sh
npm test
npm run build
```

## Thử nghiệm

1. Chọn **Đặt lại** để trở về góc 25°, trọng trường 9.8 m/s² và thời điểm 0.40 s. Hai thẻ hiển thị **4.14 m/s²** và **0.33 m**.
2. Tua về 0 s và bấm **Chạy**. Bấm **Tạm dừng** hoặc kéo thanh thời gian để xem từng vị trí. Bấm **Chạy lại** khi đồng hồ đạt 2 s.
3. Giữ thời gian cố định và thay đổi góc hoặc trọng trường để so sánh quãng đường. Bản vẽ bên trái giữ nguyên làm mốc.
4. Đặt góc 45°, trọng trường 20 m/s² và thời gian 2 s. Bóng dừng ở chân dốc, quãng đường giới hạn ở 4.00 m.

## Mô hình và mã nguồn

Chiều dài cạnh nghiêng là 4 m. Lấy độ dài cạnh này trên hình chia cho 4 để tính số pixel trên một mét. Góc ban đầu được tính từ hai đầu dốc mẫu và làm tròn theo bước 1°. Bóng trượt từ trạng thái nghỉ, không lăn và không chịu ma sát.

- `src/experiments/incline/model.ts` tính `a = g · sin θ` và `s = min(½ · a · t², 4)` trực tiếp tại thời điểm đang xem. Thẻ gia tốc biểu diễn thành phần trọng trường dọc dốc, kể cả khi bóng đã tới cuối dốc.
- `geometry.ts`, `paper.ts` và `simulation.ts` trong cùng thư mục xác định hình học và vẽ hai khung. `Metrics.tsx` hiển thị hai đại lượng cùng đồ thị theo thời gian.
- `src/canvas` và `src/components` chứa các phần dùng lại được cho thí nghiệm khác, gồm Canvas, thanh trượt, hộp thoại và đồng hồ.
- `tests/incline.test.mjs` kiểm tra tỉ lệ, kết quả mẫu, giới hạn quãng đường, tua thời gian và tiếp xúc giữa bóng với dốc.

Nhánh giai đoạn này là `feature/ui-simulation`, nhánh nhận thay đổi là `develop`. Các giai đoạn sau sẽ bổ sung nhận diện từ ảnh bằng OpenCV.js, chỉnh sửa vật cản và mô phỏng va chạm bằng Planck.js, rồi mới tích hợp camera.
