import { useEffect, useRef } from 'react';
import { Bell, ChevronDown, LogOut, Menu, Search } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatVND, PartThumb } from '../../utils/formatters';

export function TopHeader() {
  const {
    isApiMode,
    currentUser,
    activeTab,
    globalSearch,
    scrapRecords,
    safeOrders,
    safeCatalog,
    setMobileMenuOpen,
    setGlobalSearch,
    setCatalogFilter,
    setTab,
    switchRole,
    showToast,
    openModal,
    logout,
  } = useApp();

  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const pendingScraps = scrapRecords.filter((s) => s.status === 'Pending').length;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setGlobalSearch('');
        searchInputRef.current?.blur();
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setGlobalSearch('');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onMouseDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onMouseDown);
    };
  }, [setGlobalSearch]);

  const kw = globalSearch.trim().toLowerCase();
  const matchOrders = kw
    ? safeOrders
        .filter((o) => o.orderCode.toLowerCase().includes(kw) || o.customerName.toLowerCase().includes(kw))
        .slice(0, 3)
    : [];
  const matchParts = kw
    ? safeCatalog
        .filter(
          (i) =>
            i.name.toLowerCase().includes(kw) ||
            i.sku.toLowerCase().includes(kw) ||
            i.shelfLocation.toLowerCase().includes(kw) ||
            i.brand.toLowerCase().includes(kw) ||
            i.model.toLowerCase().includes(kw) ||
            i.spec.toLowerCase().includes(kw)
        )
        .slice(0, 4)
    : [];

  return (
    <header className="sticky top-0 z-30 h-16 lg:h-[68px] bg-white border-b border-[#EDE6DD] px-3 sm:px-7 flex items-center justify-between gap-2 sm:gap-3">
      <div className="flex items-center gap-2 min-w-0">
        <button
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Mở menu"
          className="lg:hidden p-2 -ml-1 rounded-xl text-[#2C221E] hover:bg-[#F3EEE8] shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 text-sm truncate">
          <span className="text-[#8A786B] hidden md:inline">Không gian làm việc</span>
          <span className="text-[#CFC1B4] hidden md:inline">/</span>
          <span className="font-semibold text-[#2C221E] truncate hidden sm:inline">{currentUser.breadcrumb}</span>
          <span className="font-extrabold text-[#2C221E] tracking-tight sm:hidden">XƯỞNG 360</span>
        </div>
      </div>

      {/* Ô tìm kiếm toàn cục (Ctrl + K) */}
      <div ref={searchBoxRef} className="hidden md:flex items-center flex-1 max-w-md mx-2">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-[#9A877A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            ref={searchInputRef}
            type="text"
            value={globalSearch}
            onChange={(e) => {
              const v = e.target.value;
              setGlobalSearch(v);
              if (v.trim().length > 0 && activeTab === 'dashboard') {
                setCatalogFilter((prev) => ({ ...prev, keyword: v }));
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && globalSearch.trim()) {
                setCatalogFilter((prev) => ({ ...prev, keyword: globalSearch }));
                setTab('catalog');
              }
            }}
            placeholder="Tìm mã đơn, tên xe, phụ tùng, vị trí kệ..."
            className="w-full pl-10 pr-16 py-2 bg-[#F3EEE8] border border-transparent focus:border-[#B85D38]/40 focus:bg-white rounded-xl text-sm text-[#2C221E] placeholder-[#9A877A] outline-none transition"
          />
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded-md bg-white border border-[#E5DDD3] text-xs font-semibold text-[#8A786B]">
            Ctrl + K
          </span>

          {kw && (
            <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[#EAE3DA] rounded-xl shadow-soft overflow-hidden z-40">
              {!matchOrders.length && !matchParts.length ? (
                <div className="p-3 text-xs text-[#8A786B] text-center">
                  Không tìm thấy kết quả cho &ldquo;{globalSearch}&rdquo;
                </div>
              ) : (
                <>
                  {matchOrders.length > 0 && (
                    <>
                      <div className="px-3 py-1.5 bg-[#FAF8F5] text-xs font-bold uppercase text-[#8A786B]">
                        Đơn hàng
                      </div>
                      {matchOrders.map((o) => (
                        <button
                          key={o.id}
                          onClick={() => {
                            setGlobalSearch('');
                            openModal({ type: 'order-slip', orderId: o.id });
                          }}
                          className="w-full px-3 py-2 text-left hover:bg-[#FAF8F5] flex items-center justify-between text-xs border-b border-[#F2ECE4]"
                        >
                          <span>
                            <strong>{o.orderCode}</strong> · {o.customerName}
                          </span>
                          <span className="font-semibold tabular-nums text-[#B85D38]">
                            {formatVND(o.totalAmount)}
                          </span>
                        </button>
                      ))}
                    </>
                  )}
                  {matchParts.length > 0 && (
                    <>
                      <div className="px-3 py-1.5 bg-[#FAF8F5] text-xs font-bold uppercase text-[#8A786B]">
                        Phụ tùng &amp; Kệ kho
                      </div>
                      {matchParts.map((i) => (
                        <button
                          key={i.id}
                          onClick={() => {
                            setGlobalSearch('');
                            setCatalogFilter((prev) => ({ ...prev, keyword: i.sku }));
                            setTab('catalog');
                          }}
                          className="w-full px-3 py-2 text-left hover:bg-[#FAF8F5] flex items-center justify-between gap-2.5 text-xs border-b border-[#F2ECE4]"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <PartThumb iconType={i.iconType} sizeClass="w-8 h-8" />
                            <div className="min-w-0">
                              <div className="font-semibold text-[#2C221E] truncate">{i.name}</div>
                              <div className="text-xs text-[#78675B]">
                                {i.brand} {i.model} ({i.yearRange}) ·{' '}
                                <strong className="text-[#8C4224]">{i.shelfLocation}</strong>
                              </div>
                            </div>
                          </div>
                          <span className="font-bold tabular-nums text-[#9A6324] shrink-0">
                            {formatVND(i.mechanicPrice)}
                          </span>
                        </button>
                      ))}
                    </>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Phải: Nút tìm nhanh mobile + Chuyển vai trò Demo + Chuông + User */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        <button
          onClick={() => setTab('catalog', 'items')}
          title="Tìm phụ tùng"
          className="md:hidden p-2 rounded-xl text-[#5C4B40] hover:bg-[#F3EEE8]"
        >
          <Search className="w-4 h-4" />
        </button>

        <span
          className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
            isApiMode
              ? 'bg-[#EEF6EE] text-[#2E6B3E] border-[#C5DFCA]'
              : 'bg-[#FBF3E4] text-[#9A6B2F] border-[#EED9B7]'
          }`}
          title={
            isApiMode
              ? 'Đang kết nối JWT & dữ liệu PostgreSQL thật từ Backend'
              : 'Đang dùng dữ liệu giả lập trên trình duyệt'
          }
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isApiMode ? 'bg-[#2E6B3E]' : 'bg-[#9A6B2F]'
            }`}
          />
          {isApiMode ? 'API Live' : 'Demo Mock'}
        </span>

        <div className="flex items-center gap-0.5 sm:gap-1 bg-[#F3EEE8] p-1 rounded-full border border-[#EAE3DA]">
          <span className="hidden xl:inline text-xs font-semibold text-[#8A786B] pl-2 pr-1">Mock:</span>
          <button
            onClick={() => switchRole('Admin')}
            className={`px-2 sm:px-2.5 py-1 rounded-full text-xs sm:text-xs font-semibold transition ${
              !isApiMode && currentUser.role === 'Admin'
                ? 'bg-[#2C221E] text-white shadow-xs'
                : 'text-[#6B594D] hover:text-[#2C221E]'
            }`}
          >
            Admin
          </button>
          <button
            onClick={() => switchRole('Staff')}
            className={`px-2 sm:px-2.5 py-1 rounded-full text-xs sm:text-xs font-semibold transition ${
              !isApiMode && currentUser.role === 'Staff'
                ? 'bg-[#2C221E] text-white shadow-xs'
                : 'text-[#6B594D] hover:text-[#2C221E]'
            }`}
          >
            Thợ
          </button>
          <button
            onClick={() => switchRole('Accountant')}
            className={`px-2 sm:px-2.5 py-1 rounded-full text-xs sm:text-xs font-semibold transition ${
              !isApiMode && currentUser.role === 'Accountant'
                ? 'bg-[#2C221E] text-white shadow-xs'
                : 'text-[#6B594D] hover:text-[#2C221E]'
            }`}
          >
            Kế toán
          </button>
        </div>

        <button
          onClick={() => showToast(`Có ${pendingScraps} đề xuất xuất hủy chờ duyệt & 1 đơn gia công trễ hẹn.`, 'info')}
          aria-label="Thông báo"
          className="relative p-2 rounded-xl text-[#6B594D] hover:bg-[#F3EEE8] transition hidden sm:inline-flex"
        >
          <Bell className="w-[18px] h-[18px]" />
          {pendingScraps > 0 && (
            <span className="w-2 h-2 rounded-full bg-[#9A6B2F] absolute top-1.5 right-1.5 ring-2 ring-white" />
          )}
        </button>

        <button
          onClick={() => openModal({ type: 'login' })}
          className="flex items-center gap-2 pl-1.5 sm:pl-2 sm:border-l border-[#EDE6DD] text-left group"
        >
          <div className="w-8 h-8 rounded-full bg-[#F7ECE6] text-[#8C4224] font-bold text-xs flex items-center justify-center sm:hidden">
            {currentUser.fullName.split(' ').pop()?.charAt(0)}
          </div>
          <div className="hidden sm:block">
            <div className="text-sm font-semibold text-[#2C221E] leading-tight group-hover:text-[#B85D38]">
              {currentUser.fullName}
            </div>
            <div className="text-xs text-[#8A786B]">{currentUser.roleTitle}</div>
          </div>
          <ChevronDown className="w-4 h-4 text-[#8A786B] hidden sm:inline" />
        </button>

        <button
          onClick={() => void logout()}
          title="Đăng xuất"
          aria-label="Đăng xuất"
          className="p-2 rounded-xl text-[#6B594D] hover:bg-[#F3EEE8] hover:text-[#A83A3A] transition"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
