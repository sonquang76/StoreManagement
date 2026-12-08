# 02 — QUY TẮC NGHIỆP VỤ & TUÂN THỦ PHÁP LUẬT (BUSINESS RULES)

## 1. Tách bạch thuế suất theo Thông tư 40/2021/TT-BTC & NĐ 126/2020/NĐ-CP

Hệ thống phân loại doanh thu thành 3 nhóm thuế suất (đối với Hộ kinh doanh, cá nhân kinh doanh):

| Mã nhóm (`TaxGroup`) | Tên nhóm nghiệp vụ | GTGT | TNCN | Tổng thuế suất |
| :--- | :--- | :---: | :---: | :---: |
| `Goods_1_5` | Bán phụ tùng thuần túy (Phân phối hàng hóa) | $1\%$ | $0.5\%$ | **$1.5\%$** |
| `Service_WithMaterial_4_5` | Gia công, sửa chữa có bao thầu nguyên vật liệu | $3\%$ | $1.5\%$ | **$4.5\%$** |
| `Service_NoMaterial_7` | Công gia công cơ khí thuần túy (Không bao thầu NVL) | $5\%$ | $2\%$ | **$7.0\%$** |

### Quy tắc áp dụng:
- Mỗi mặt hàng/dịch vụ trong `CatalogItems` được gắn sẵn `DefaultTaxGroup`.
- Khi chốt đơn, từng dòng `OrderDetails` lưu cứng giá trị `TaxGroup` tại thời điểm lập đơn.
- Với **đơn hàng hỗn hợp** (vừa bán phụ tùng vừa làm công máy), thu ngân có thể chọn 1 trong 2 chế độ:
  1. **Tách riêng (`SPLIT`)**: Dòng phụ tùng áp $1.5\%$, dòng công máy áp $7\%$.
  2. **Gộp gói bao thầu (`BUNDLE`)**: Toàn bộ đơn áp mức $4.5\%$ (`Service_WithMaterial_4_5`).

## 2. Sổ sách kế toán theo Thông tư 88/2021/TT-BTC & Thông tư 133/2016/TT-BTC
- **Hộ kinh doanh kê khai (TT88):** Xuất Excel 4 mẫu sổ chuẩn:
  - **Mẫu S1-HKD:** Sổ chi tiết doanh thu bán hàng hóa, dịch vụ (tách 3 nhóm thuế, đối chiếu `DebtPayments`).
  - **Mẫu S2-HKD:** Sổ chi tiết vật liệu, dụng cụ, sản phẩm, hàng hóa (truy xuất trực tiếp từ `InventoryTransactions`: Tồn đầu kỳ – Nhập – Xuất – Tồn cuối kỳ).
  - **Mẫu S3-HKD:** Sổ chi phí sản xuất, kinh doanh (điện 3 pha, nước, dao tiện, đá mài, dầu tưới nguội từ `Expenses`).
  - **Mẫu S5-HKD:** Sổ theo dõi tình hình thanh toán tiền lương (từ `PayrollRecords`).
- **Doanh nghiệp / Công ty TNHH (TT133):** Quản lý thêm thông tin hóa đơn đầu vào (`InvoiceNumber`, `InvoiceDate`, mã số thuế NCC) trên `StockImports` để khấu trừ GTGT và tính chi phí hợp lý TNDN.

## 3. Phiếu tính tiền nội bộ (Nghị định 123/2020/NĐ-CP & TT78/2021/TT-BTC)
- Chứng từ PDF xuất gửi Zalo cho khách/thợ mang tiêu đề **PHIẾU GIAO NHẬN / PHIẾU TÍNH TIỀN**, ghi rõ tính chất đối chiếu nội bộ, **không phải hóa đơn GTGT**.
- Hỗ trợ xuất dữ liệu bán hàng ra Excel chuẩn để import hàng loạt lên phần mềm HĐĐT (MISA meInvoice, VNPT Invoice, Viettel S-Invoice).

## 4. Khóa sổ kỳ kế toán & Hủy mềm (Soft-Cancel)
- **Nghiêm cấm xóa cứng (Hard-delete)** đơn hàng hoặc phiếu nhập đã chốt.
- **Hủy mềm:** Chỉ `Admin` được phép hủy đơn trong **kỳ kế toán đang mở** (`AccountingPeriods.IsClosed = false`). Khi hủy: đánh dấu `IsCancelled = true`, lưu `CancelReason`, `CancelledAt`, `CancelledByUserId`, hoàn trả tồn kho (ghi giao dịch `SaleReturn` vào Thẻ kho) và giảm trừ công nợ nếu đơn chưa thanh toán hết.
- **Khóa sổ kỳ:** Khi kế toán/Admin bấm khóa kỳ (`IsClosed = true`), toàn bộ chứng từ thuộc tháng/năm đó chuyển sang chế độ chỉ đọc (Read-Only).

## 5. Thanh toán công nợ gộp B2B (FIFO) & Xuất hủy phôi (`Scrap`)
- **Thu công nợ gộp (`DebtPayments`):** Khi thợ mối chuyển khoản gộp cho nhiều phiếu, hệ thống mặc định phân bổ gạch nợ từ đơn hàng nợ cũ nhất trước (**FIFO**) hoặc cho phép chỉ định phiếu cụ thể, lưu vết vào `DebtPaymentAllocations`.
- **Xuất hủy phôi (`ScrapRecords`):** Thợ đứng máy tạo phiếu báo hỏng phôi (xoáy lố Cos, gãy bạc, nứt sơ-mi) để trừ kho thực tế (`ScrapInternal`) ngay lập tức và chuyển Admin duyệt ghi nhận tổn thất giá vốn.
