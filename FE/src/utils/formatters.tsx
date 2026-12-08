import type { PartIconType } from '../types';

export function formatVND(val: number | null | undefined): string {
  if (val === null || val === undefined || isNaN(val)) return '—';
  return new Intl.NumberFormat('vi-VN').format(Math.round(val)) + ' ₫';
}

interface PartThumbProps {
  iconType: PartIconType;
  sizeClass?: string;
}

export function PartThumb({ iconType, sizeClass = 'w-11 h-11' }: PartThumbProps) {
  switch (iconType) {
    case 'rings':
      return (
        <div
          className={`${sizeClass} rounded-xl bg-[#FBF3E4] border border-[#EADBC0] text-[#9A651A] flex items-center justify-center shrink-0`}
          title="Bộ Bạc Piston"
        >
          <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
            <ellipse cx="18" cy="13" rx="10" ry="4" fill="#FFFFFF" />
            <path d="M8 18c0 2.2 4.5 4 10 4s10-1.8 10-4" />
            <path d="M8 23c0 2.2 4.5 4 10 4s10-1.8 10-4" />
          </svg>
        </div>
      );
    case 'sleeve':
      return (
        <div
          className={`${sizeClass} rounded-xl bg-[#F7ECE6] border border-[#EADAD0] text-[#8C4224] flex items-center justify-center shrink-0`}
          title="Sơ-mi Lòng"
        >
          <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="1.8">
            <ellipse cx="18" cy="9" rx="8" ry="3" fill="#FFFFFF" />
            <path d="M10 9v18c0 1.7 3.6 3 8 3s8-1.3 8-3V9" />
            <ellipse cx="18" cy="9" rx="4.5" ry="1.5" />
          </svg>
        </div>
      );
    case 'valve':
      return (
        <div
          className={`${sizeClass} rounded-xl bg-[#F3EEE8] border border-[#E0D7CD] text-[#2C221E] flex items-center justify-center shrink-0`}
          title="Sú-pắp Xăng/Lửa"
        >
          <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M14 7v16l-5 4h10l-5-4" />
            <path d="M23 9v15l-4 3h8l-4-3" />
            <line x1="12" y1="11" x2="16" y2="11" />
            <line x1="21" y1="13" x2="25" y2="13" />
          </svg>
        </div>
      );
    case 'cylinder':
      return (
        <div
          className={`${sizeClass} rounded-xl bg-[#F7ECE6] border border-[#EADAD0] text-[#8C4224] flex items-center justify-center shrink-0`}
          title="Bộ Lòng Kiếng"
        >
          <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="8" y="8" width="20" height="20" rx="2.5" fill="#FFFFFF" />
            <line x1="6" y1="13" x2="30" y2="13" />
            <line x1="6" y1="18" x2="30" y2="18" />
            <line x1="6" y1="23" x2="30" y2="23" />
            <circle cx="18" cy="18" r="4" fill="#F7ECE6" />
          </svg>
        </div>
      );
    case 'service':
      return (
        <div
          className={`${sizeClass} rounded-xl bg-[#2C221E] text-[#E3B266] flex items-center justify-center shrink-0`}
          title="Dịch vụ Gia công Cơ khí"
        >
          <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22.5 9.5a5.5 5.5 0 0 0-7.4 7.4L9 23a2.1 2.1 0 0 0 3 3l6.1-6.1a5.5 5.5 0 0 0 7.4-7.4l-3.2 3.2-2.5-.5-.5-2.5 3.2-3.2z" />
          </svg>
        </div>
      );
    case 'piston':
    default:
      return (
        <div
          className={`${sizeClass} rounded-xl bg-[#F7ECE6] border border-[#EADAD0] text-[#8C4224] flex items-center justify-center shrink-0`}
          title="Trái Piston"
        >
          <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="6" width="18" height="17" rx="3" fill="#FFFFFF" />
            <line x1="9" y1="10" x2="27" y2="10" />
            <line x1="9" y1="13" x2="27" y2="13" />
            <circle cx="18" cy="18" r="2.6" fill="#F7ECE6" />
            <path d="M18 20.6V29M14 29h8" />
          </svg>
        </div>
      );
  }
}
