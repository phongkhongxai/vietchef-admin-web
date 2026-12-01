# VietChef Admin

Tạo cấu hình local từ `.env.example` và đặt `REACT_APP_API_ORIGIN` bằng địa chỉ gốc của backend. Chạy từ thư mục này.

```powershell
Copy-Item .env.example .env.local
npm ci
npm start
```

CRA mở trang web trên cổng `3000`. Trang đăng nhập admin ở `/auth/sign-in`. Chạy `npm run build` để tạo bản production.

Các biến `REACT_APP_*` đi vào bundle tải xuống trình duyệt. Nếu bật bản đồ, dùng key trình duyệt ở `REACT_APP_MAPS_API_KEY` và giới hạn theo website và API trong Google Cloud. Giữ thông tin xác thực backend trong cấu hình riêng của backend.


## Phiên bản gốc do `@vantien0106` và `@khoabase` phát triển. Phiên bản này do `@phongkhongxai` chỉnh sửa và duy trì.
