# Hệ thống Thanh toán Học phí qua VNPay

## Mô tả
Hệ thống thanh toán học phí tích hợp VNPay cho phép sinh viên thanh toán học phí trực tuyến và tự động cập nhật trạng thái hóa đơn.

## Tính năng chính

### Frontend (React)
- ✅ Giao diện tìm kiếm sinh viên
- ✅ Hiển thị thông tin sinh viên và số tiền nợ
- ✅ Chọn khoản phí cần thanh toán
- ✅ Tích hợp thanh toán VNPay
- ✅ Hiển thị QR code cho QRPay
- ✅ Lịch sử giao dịch
- ✅ Trang xác nhận thanh toán thành công
- ✅ Responsive design

### Backend (C# Web API)
- ✅ API tạo URL thanh toán VNPay
- ✅ API xác thực thanh toán
- ✅ API cập nhật trạng thái hóa đơn
- ✅ API lấy lịch sử giao dịch
- ✅ Tích hợp với database SQL Server

## Cài đặt

### 1. Frontend (React)

```bash
cd payment-portal
npm install
npm start
```

### 2. Backend (C# Web API)

1. Thêm file `VNPayController.cs` vào project API
2. Chạy script SQL `DatabaseScripts.sql` để tạo bảng và stored procedures
3. Cập nhật cấu hình VNPay trong `VNPayController.cs`:
   - `VNP_TMN_CODE`: Mã website tại VNPAY
   - `VNP_HASH_SECRET`: Chuỗi bí mật
   - `VNP_URL`: URL thanh toán VNPay (sandbox/production)
   - `VNP_RETURN_URL`: URL callback

### 3. Cấu hình VNPay

#### Sandbox (Test)
```csharp
private readonly string VNP_TMN_CODE = "2QXUI4J4";
private readonly string VNP_HASH_SECRET = "SKCSXGQKQKQKQKQKQKQKQKQKQKQKQKQK";
private readonly string VNP_URL = "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
```

#### Production
```csharp
private readonly string VNP_TMN_CODE = "YOUR_TMN_CODE";
private readonly string VNP_HASH_SECRET = "YOUR_HASH_SECRET";
private readonly string VNP_URL = "https://pay.vnpay.vn/vpcpay.html";
```

## Cấu trúc Database

### Bảng TransactionLog
```sql
CREATE TABLE TransactionLog (
    ID INT IDENTITY(1,1) PRIMARY KEY,
    TransactionRef NVARCHAR(50) NOT NULL,
    StudentID NVARCHAR(20) NOT NULL,
    Amount DECIMAL(18,2) NOT NULL,
    Status NVARCHAR(20) NOT NULL,
    InvoiceIDs NVARCHAR(MAX),
    CreatedDate DATETIME NOT NULL,
    CompletedDate DATETIME NULL,
    PaymentDate DATETIME NULL
);
```

### Stored Procedures
- `SP_InsertTransactionLog`: Lưu thông tin giao dịch
- `SP_UpdateTransactionStatus`: Cập nhật trạng thái giao dịch
- `SP_UpdateInvoicesAfterPayment`: Cập nhật hóa đơn sau thanh toán
- `SP_GetTransactionHistory`: Lấy lịch sử giao dịch

## API Endpoints

### VNPay Controller
- `POST /api/VNPay/CreatePaymentUrl`: Tạo URL thanh toán VNPay
- `POST /api/VNPay/VerifyPayment`: Xác thực thanh toán
- `GET /api/VNPay/GetTransactionHistory`: Lấy lịch sử giao dịch

### Invoice Controller
- `GET /api/Invoice/GetInvoiceByStudentID`: Lấy hóa đơn theo mã sinh viên
- `POST /api/Invoice/UpdateInvoice`: Cập nhật hóa đơn

## Luồng thanh toán

1. **Tìm kiếm sinh viên**: Nhập mã sinh viên để xem thông tin và số tiền nợ
2. **Chọn khoản phí**: Click vào số tiền nợ để chọn các khoản phí cần thanh toán
3. **Chọn phương thức**: Chọn VNPay hoặc QRPay
4. **Thanh toán VNPay**:
   - Click "Thanh toán" → Redirect đến trang VNPay
   - Hoàn tất thanh toán → Redirect về `/payment-success`
   - Hệ thống tự động cập nhật trạng thái hóa đơn
5. **Xem lịch sử**: Click "Lịch sử giao dịch" để xem các giao dịch đã thực hiện

## Tính năng bảo mật

- ✅ Mã hóa MD5 cho chữ ký VNPay
- ✅ Xác thực response từ VNPay
- ✅ Transaction rollback khi có lỗi
- ✅ Logging giao dịch đầy đủ

## Troubleshooting

### Lỗi thường gặp

1. **"Không thể tạo URL thanh toán"**
   - Kiểm tra cấu hình VNPay (TMN_CODE, HASH_SECRET)
   - Kiểm tra kết nối database

2. **"Thanh toán thành công nhưng không cập nhật hóa đơn"**
   - Kiểm tra stored procedure `SP_UpdateInvoicesAfterPayment`
   - Kiểm tra quyền truy cập database

3. **"Lỗi CORS"**
   - Thêm `[EnableCors]` attribute vào controller
   - Cấu hình CORS policy trong Web.config

### Debug

1. Kiểm tra log trong Console của browser
2. Kiểm tra log trong Visual Studio Output window
3. Kiểm tra database transaction log

## Tùy chỉnh

### Thay đổi giao diện
- CSS files trong `/src/components/`
- Assets trong `/src/assets/`

### Thêm phương thức thanh toán
- Tạo component mới trong `/src/components/`
- Cập nhật `PaymentMethod.js`
- Thêm API endpoint tương ứng

### Tùy chỉnh email thông báo
- Thêm service gửi email trong backend
- Gọi service sau khi thanh toán thành công

## Liên hệ

Nếu có vấn đề hoặc cần hỗ trợ, vui lòng liên hệ:
- Email: support@example.com
- Phone: 0123-456-789
