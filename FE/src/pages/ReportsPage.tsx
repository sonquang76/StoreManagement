import { Download, Lock, Unlock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatVND } from '../utils/formatters';

export function ReportsPage() {
  const { orders, accountingPeriod, toggleAccountingLock, exportExcelMock } = useApp();

  const isClosed = accountingPeriod.isClosed;

  let g15 = 186400000;
  let s45 = 58200000;
  let s70 = 49100000;
  orders
    .filter((o) => !o.isCancelled)
    .forEach((o) => {
      o.details.forEach((d) => {
        const val = d.unitPrice * d.quantity;
        if (d.taxGroup === 'Goods_1_5') g15 += val;
        else if (d.taxGroup === 'Service_WithMaterial_4_5') s45 += val;
        else s70 += val;
      });
    });

  const totalRev = g15 + s45 + s70;
  const totalTax = g15 * 0.015 + s45 * 0.045 + s70 * 0.07;

  const tt88Books = [
    {
      code: 'S1-HKD',
      title: 'Sổ chi tiết doanh thu',
      desc: 'Tổng hợp doanh thu 3 nhóm thuế suất TT40',
      file: 'So_S1_HKD_TT88',
    },
    {
      code: 'S2-HKD',
      title: 'Sổ chi tiết vật tư (Thẻ kho)',
      desc: 'Tồn đầu kỳ – Nhập – Xuất – Tồn cuối kỳ',
      file: 'So_S2_HKD_TT88',
    },
    {
      code: 'S3-HKD',
      title: 'Sổ chi phí SXKD',
      desc: 'Điện 3 pha, nước, dao tiện, đá mài, dầu giải nhiệt',
      file: 'So_S3_HKD_TT88',
    },
    {
      code: 'S5-HKD',
      title: 'Sổ thanh toán tiền lương',
      desc: 'Lương cơ bản theo ngày công & hoa hồng khoán máy',
      file: 'So_S5_HKD_TT88',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2C221E]">Kế toán &amp; Thuế (TT40 / TT88)</h1>
          <p className="text-sm text-[#78675B] mt-1">
            Phân nhóm doanh thu theo thuế suất Thông tư 40, xuất 4 mẫu sổ Thông tư 88 và Khóa sổ kỳ
          </p>
        </div>
        <button
          onClick={toggleAccountingLock}
          className={`px-4 py-2.5 rounded-[10px] border text-sm font-semibold inline-flex items-center gap-2 self-start sm:self-auto ${
            isClosed
              ? 'bg-[#FBF3E4] border-[#EADBC0] text-[#9A6B2F]'
              : 'bg-white border-[#E0D7CD] text-[#2C221E] hover:bg-[#FAF8F5]'
          }`}
        >
          {isClosed ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
          {isClosed ? 'Kỳ 11/2026: Đã khóa sổ (Mở khóa)' : 'Khóa sổ kỳ 11/2026'}
        </button>
      </div>

      {/* Bảng phân nhóm doanh thu theo thuế suất Thông tư 40 */}
      <div className="bg-white rounded-2xl border border-[#EAE3DA] p-6 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-[16px] font-bold text-[#2C221E]">
              Phân nhóm doanh thu theo Thông tư 40/2021/TT-BTC
            </h2>
            <p className="text-xs text-[#8A786B] mt-0.5">
              Số liệu kỳ 11/2026 (đã loại trừ các chứng từ hủy mềm)
            </p>
          </div>
          <div className="text-xs text-[#6B594D] tabular-nums">
            Tổng thuế tạm tính:{' '}
            <strong className="text-base text-[#B85D38] ml-1">{formatVND(totalTax)}</strong>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FCFAF7] text-[#8A786B] text-xs font-semibold border-b border-[#EFE9E1]">
              <tr>
                <th className="py-3 px-4">Nhóm ngành nghề (TT40)</th>
                <th className="py-3 px-4 text-center">Thuế suất</th>
                <th className="py-3 px-4 text-right">Doanh thu</th>
                <th className="py-3 px-4 text-right">Thuế phải nộp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2ECE4] tabular-nums">
              <tr>
                <td className="py-4 px-4 font-semibold text-[#2C221E]">
                  Bán phụ tùng thuần túy (Goods_1_5)
                </td>
                <td className="py-4 px-4 text-center">
                  <span className="px-2.5 py-0.5 rounded-md font-semibold bg-[#F5EFE6] text-[#9A6324]">
                    1,5%
                  </span>
                </td>
                <td className="py-4 px-4 text-right font-semibold">{formatVND(g15)}</td>
                <td className="py-4 px-4 text-right font-bold text-[#2C221E]">
                  {formatVND(g15 * 0.015)}
                </td>
              </tr>
              <tr>
                <td className="py-4 px-4 font-semibold text-[#2C221E]">
                  Gia công bao thầu vật tư (Service_WithMaterial_4_5)
                </td>
                <td className="py-4 px-4 text-center">
                  <span className="px-2.5 py-0.5 rounded-md font-semibold bg-[#FBF3E4] text-[#9A6B2F]">
                    4,5%
                  </span>
                </td>
                <td className="py-4 px-4 text-right font-semibold">{formatVND(s45)}</td>
                <td className="py-4 px-4 text-right font-bold text-[#9A6B2F]">
                  {formatVND(s45 * 0.045)}
                </td>
              </tr>
              <tr>
                <td className="py-4 px-4 font-semibold text-[#2C221E]">
                  Công gia công cơ khí thuần (Service_NoMaterial_7)
                </td>
                <td className="py-4 px-4 text-center">
                  <span className="px-2.5 py-0.5 rounded-md font-semibold bg-[#F7ECE6] text-[#9B4A28]">
                    7,0%
                  </span>
                </td>
                <td className="py-4 px-4 text-right font-semibold">{formatVND(s70)}</td>
                <td className="py-4 px-4 text-right font-bold text-[#9B4A28]">
                  {formatVND(s70 * 0.07)}
                </td>
              </tr>
            </tbody>
            <tfoot className="bg-[#FAF8F5] border-t border-[#EAE3DA] tabular-nums">
              <tr>
                <td colSpan={2} className="py-3.5 px-4 font-bold text-[#2C221E]">
                  Tổng cộng kỳ 11/2026
                </td>
                <td className="py-3.5 px-4 text-right font-bold text-[#2C221E]">
                  {formatVND(totalRev)}
                </td>
                <td className="py-3.5 px-4 text-right font-bold text-[#B85D38]">
                  {formatVND(totalTax)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* 4 nút xuất mẫu sổ Thông tư 88 */}
      <div className="bg-white rounded-2xl border border-[#EAE3DA] p-6 shadow-card">
        <h2 className="text-[16px] font-bold text-[#2C221E]">
          Xuất 4 mẫu sổ kế toán theo Thông tư 88/2021/TT-BTC
        </h2>
        <p className="text-xs text-[#8A786B] mt-0.5 mb-5">
          Kết xuất trực tiếp file Excel (.xlsx) chuẩn mẫu quy định để lưu trữ và nộp cơ quan thuế
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {tt88Books.map((b) => (
            <div
              key={b.code}
              className="p-4 rounded-xl border border-[#EAE3DA] bg-[#FAF8F5] flex items-center justify-between gap-4"
            >
              <div>
                <div className="text-xs font-bold text-[#B85D38]">{b.code}</div>
                <div className="text-sm font-bold text-[#2C221E] mt-0.5">{b.title}</div>
                <div className="text-xs text-[#78675B] mt-0.5">{b.desc}</div>
              </div>
              <button
                onClick={() => exportExcelMock(b.file)}
                className="px-3.5 py-2 rounded-xl bg-[#B85D38] hover:bg-[#9D4C2B] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
              >
                <Download className="w-3.5 h-3.5" /> Xuất Excel
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
