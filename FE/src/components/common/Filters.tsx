import { useApp } from '../../context/AppContext';

export function CatalogChipFilters() {
  const { catalogFilter: f, setCatalogFilter } = useApp();

  const chips = [
    {
      key: 'ALL',
      label: 'Tất cả',
      active: f.brand === 'ALL' && f.spec === 'ALL' && !f.lowOnly,
      onClick: () => setCatalogFilter((prev) => ({ keyword: prev.keyword, brand: 'ALL', spec: 'ALL', lowOnly: false })),
    },
    {
      key: 'Honda',
      label: 'Honda',
      active: f.brand === 'Honda',
      onClick: () => setCatalogFilter((prev) => ({ ...prev, brand: prev.brand === 'Honda' ? 'ALL' : 'Honda' })),
    },
    {
      key: 'Yamaha',
      label: 'Yamaha',
      active: f.brand === 'Yamaha',
      onClick: () => setCatalogFilter((prev) => ({ ...prev, brand: prev.brand === 'Yamaha' ? 'ALL' : 'Yamaha' })),
    },
    {
      key: 'Cos 0',
      label: 'Cos 0 / STD',
      active: f.spec === 'Cos 0',
      onClick: () => setCatalogFilter((prev) => ({ ...prev, spec: prev.spec === 'Cos 0' ? 'ALL' : 'Cos 0' })),
    },
    {
      key: 'Cos 1',
      label: 'Cos 1',
      active: f.spec === 'Cos 1',
      onClick: () => setCatalogFilter((prev) => ({ ...prev, spec: prev.spec === 'Cos 1' ? 'ALL' : 'Cos 1' })),
    },
    {
      key: 'Cos 2',
      label: 'Cos 2',
      active: f.spec === 'Cos 2',
      onClick: () => setCatalogFilter((prev) => ({ ...prev, spec: prev.spec === 'Cos 2' ? 'ALL' : 'Cos 2' })),
    },
    {
      key: 'LOW',
      label: 'Sắp hết hàng',
      active: f.lowOnly,
      onClick: () => setCatalogFilter((prev) => ({ ...prev, lowOnly: !prev.lowOnly })),
    },
  ];

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {chips.map((c) => (
        <button
          key={c.key}
          type="button"
          onClick={c.onClick}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition border ${
            c.active
              ? 'bg-[#2C221E] text-white border-[#2C221E]'
              : 'bg-white text-[#5C4B40] border-[#E0D7CD] hover:bg-[#FAF8F5]'
          }`}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}
