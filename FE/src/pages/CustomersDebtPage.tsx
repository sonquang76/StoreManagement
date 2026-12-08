import { useApp } from '../context/AppContext';
import { formatVND } from '../utils/formatters';

interface CustomersDebtPageProps {
  mode: 'customers' | 'debt';
}

export function CustomersDebtPage({ mode }: CustomersDebtPageProps) {
  const {
    currentUser,
    customers,
    debtOverdueOnly,
    accountingPeriod,
    setDebtOverdueOnly,
    openModal,
    showToast,
  } = useApp();

  const role = currentUser.role;
  const baseList =
    mode === 'debt'
      ? customers.filter((c) => c.totalDebt > 0)
      : customers;
  const list =
    mode === 'debt' && debtOverdueOnly
      ? baseList.filter((c) => c.overdueDays > 30)
      : baseList;

  const overdueCount = customers.filter((c) => c.totalDebt > 0 && c.overdueDays > 30).length;

  const handleOpenDebtModal = (custId?: string) => {
    if (accountingPeriod.isClosed) {
      showToast('Kỳ kế toán 11/2026 đã khóa sổ!', 'error');
      return;
    }
    openModal({ type: 'debt-payment', custId });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#2C221E]">
            {mode === 'debt'
              ? 'Công nợ phải thu B2B & Gạch nợ FIFO'
              : 'Danh sách khách hàng & Tiệm thợ mối'}
          </h1>
          <p className="text-sm text-[#78675B] mt-1">
            {mode === 'debt'
              ? 'Chỉ hiển thị khách hàng đang có dư nợ, số ngày quá hạn và lập phiếu thu FIFO'
              : 'Danh bạ toàn bộ tiệm sửa xe đối tác B2B và khách lẻ tại quầy'}
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          {mode === 'debt' && (
            <button
              onClick={() => setDebtOverdueOnly((prev) => !prev)}
              className={`px-3.5 py-2 rounded-[10px] border text-xs font-semibold ${
                debtOverdueOnly
                  ? 'bg-[#A83A3A] text-white border-[#A83A3A]'
                  : 'bg-white text-[#A83A3A] border-[#E5BABA]'
              }`}
            >
              {debtOverdueOnly
                ? 'Đang lọc: Quá hạn >30 ngày (Bỏ lọc)'
                : `Chỉ hiện quá hạn >30 ngày (${overdueCount})`}
            </button>
          )}
          {mode === 'debt' && role !== 'Staff' && (
            <button
              onClick={() => handleOpenDebtModal()}
              className="px-4 py-2 rounded-[10px] bg-[#B85D38] hover:bg-[#9D4C2B] text-white text-sm font-semibold"
            >
              + Lập phiếu thu nợ gộp
            </button>
          )}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#EAE3DA] p-12 text-center text-sm text-[#78675B]">
          Không có khách hàng nào đang còn dư nợ.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {list.map((c) => (
            <div
              key={c.id}
              className={`bg-white rounded-2xl border ${
                c.overdueDays > 30 ? 'border-[#E5BABA]' : 'border-[#EAE3DA]'
              } p-6 shadow-card flex items-center justify-between gap-4`}
            >
              <div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className={`px-2 py-0.5 rounded-md text-xs font-semibold ${
                      c.type === 'Mechanic'
                        ? 'bg-[#F7ECE6] text-[#8C4224]'
                        : 'bg-[#F3EEE8] text-[#6B594D]'
                    }`}
                  >
                    {c.type === 'Mechanic' ? 'Thợ mối B2B' : 'Khách lẻ'}
                  </span>
                  {c.overdueDays > 30 && (
                    <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-[#F9EAEA] text-[#A83A3A]">
                      Quá hạn {c.overdueDays} ngày
                    </span>
                  )}
                </div>
                <div className="text-base font-bold text-[#2C221E] mt-2">{c.name}</div>
                <div className="text-xs text-[#78675B] mt-1">
                  {c.phone} · {c.address}
                </div>
              </div>

              {mode === 'debt' && role !== 'Staff' && (
                <div className="text-right tabular-nums shrink-0">
                  <div className="text-xs text-[#8A786B]">Dư nợ hiện tại</div>
                  <div className="text-lg font-bold text-[#9A6B2F]">{formatVND(c.totalDebt)}</div>
                  <button
                    onClick={() => handleOpenDebtModal(c.id)}
                    className="mt-2 text-xs font-semibold text-[#B85D38] hover:underline"
                  >
                    Thu nợ FIFO →
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
