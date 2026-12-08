import { useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatVND } from '../../utils/formatters';
import { ModalWrapper } from './ModalWrapper';

interface DebtModalProps {
  initialCustId?: string;
}

export function DebtModal({ initialCustId = 'CUS-01' }: DebtModalProps) {
  const { customers, orders, closeModal, submitDebtPayment } = useApp();

  const mechList = customers.filter((c) => c.type === 'Mechanic');
  const [custId, setCustId] = useState(initialCustId);
  const [amountVal, setAmountVal] = useState(5000000);
  const [bankRef, setBankRef] = useState('VCB-9910482');

  const cust = mechList.find((c) => c.id === custId) || mechList[0];
  const unpaid = orders
    .filter((o) => !o.isCancelled && o.customerId === cust.id && o.debtAmount > 0)
    .slice()
    .reverse();

  let rem = Math.max(0, Number(amountVal) || 0);
  const preview = unpaid.map((o) => {
    const alloc = Math.min(o.debtAmount, rem);
    rem -= alloc;
    const left = o.debtAmount - alloc;
    return {
      o,
      alloc,
      left,
      status: left === 0 ? 'Thanh toán đủ' : alloc > 0 ? 'Một phần' : 'Còn nợ',
    };
  });

  return (
    <ModalWrapper maxWidth="max-w-2xl">
      <div className="px-6 py-4 border-b border-[#EDE6DD] flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-[#2C221E]">Thu công nợ gộp B2B (Phân bổ FIFO)</h3>
          <p className="text-xs text-[#78675B]">Tự động gạch nợ từ phiếu cũ nhất trước &amp; đối chiếu sao kê</p>
        </div>
        <button onClick={closeModal} className="text-[#8A786B] hover:text-[#2C221E] p-1">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Tiệm thợ mối thanh toán</label>
            <select
              value={cust.id}
              onChange={(e) => setCustId(e.target.value)}
              className="w-full px-3 py-2.5 bg-white border border-[#E0D7CD] rounded-xl text-sm outline-none"
            >
              {mechList.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} (Nợ {formatVND(c.totalDebt)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Số tiền thực nhận (VNĐ)</label>
            <input
              type="number"
              step={50000}
              value={amountVal}
              onChange={(e) => setAmountVal(Number(e.target.value) || 0)}
              className="w-full px-3 py-2.5 bg-[#F7ECE6]/50 border border-[#B85D38] rounded-xl text-sm font-bold tabular-nums text-[#2C221E] outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#5C4B40] mb-1">Mã giao dịch ngân hàng / Ghi chú</label>
          <input
            type="text"
            value={bankRef}
            onChange={(e) => setBankRef(e.target.value)}
            className="w-full px-3 py-2.5 bg-white border border-[#E0D7CD] rounded-xl text-sm outline-none focus:border-[#B85D38]"
          />
        </div>

        <div className="border border-[#EAE3DA] rounded-xl overflow-hidden">
          <div className="bg-[#FAF8F5] px-3.5 py-2 border-b border-[#EAE3DA] flex justify-between text-xs font-semibold text-[#5C4B40]">
            <span>Xem trước phân bổ FIFO (Cũ nhất trước)</span>
            <span className="tabular-nums">Tổng nợ: {formatVND(cust.totalDebt)}</span>
          </div>
          <table className="w-full text-xs">
            <thead className="text-[#78675B] border-b border-[#EFE9E1]">
              <tr>
                <th className="py-2 px-3 text-left">Mã đơn</th>
                <th className="py-2 px-3 text-right">Nợ gốc</th>
                <th className="py-2 px-3 text-right">Gạch nợ</th>
                <th className="py-2 px-3 text-center">Trạng thái mới</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE9E1] tabular-nums">
              {preview.length ? (
                preview.map((p) => (
                  <tr key={p.o.id} className={p.alloc > 0 ? 'bg-[#F7ECE6]/40' : ''}>
                    <td className="py-2 px-3 font-semibold text-[#2C221E]">
                      {p.o.orderCode}{' '}
                      <span className="text-xs font-normal text-[#8A786B]">
                        ({p.o.orderDate.split(' ')[0]})
                      </span>
                    </td>
                    <td className="py-2 px-3 text-right">{formatVND(p.o.debtAmount)}</td>
                    <td className="py-2 px-3 text-right font-bold text-[#9A6324]">−{formatVND(p.alloc)}</td>
                    <td className="py-2 px-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-md text-xs font-semibold ${
                          p.left === 0 ? 'bg-[#F5EFE6] text-[#9A6324]' : 'bg-[#FBF3E4] text-[#9A6B2F]'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="py-4 text-center text-[#8A786B]">
                    Không còn phiếu nợ chi tiết nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end gap-2.5 pt-1">
          <button
            onClick={closeModal}
            className="px-4 py-2.5 rounded-[10px] border border-[#E0D7CD] text-sm font-semibold text-[#5C4B40]"
          >
            Đóng
          </button>
          <button
            onClick={() => submitDebtPayment(cust.id, amountVal, bankRef)}
            className="px-5 py-2.5 rounded-[10px] bg-[#B85D38] hover:bg-[#9D4C2B] text-white text-sm font-semibold"
          >
            Xác nhận thu &amp; gạch nợ
          </button>
        </div>
      </div>
    </ModalWrapper>
  );
}
