import { AlertTriangle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { ToastType } from '../../types';

const TOAST_CFG: Record<ToastType, { bg: string; iconColor: string; Icon: typeof CheckCircle2 }> = {
  success: { bg: 'bg-[#2C221E] border-[#B85D38]', iconColor: 'text-[#D99B43]', Icon: CheckCircle2 },
  warning: { bg: 'bg-[#2C221E] border-[#9A6B2F]', iconColor: 'text-[#F6C873]', Icon: AlertTriangle },
  error: { bg: 'bg-[#2C221E] border-rose-500', iconColor: 'text-rose-400', Icon: ShieldAlert },
  info: { bg: 'bg-[#2C221E] border-[#D99B43]', iconColor: 'text-[#D99B43]', Icon: Info },
};

export function ToastContainer() {
  const { toasts } = useApp();

  return (
    <div className="fixed bottom-24 lg:bottom-5 right-4 sm:right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-2 sm:px-0">
      {toasts.map((t) => {
        const cfg = TOAST_CFG[t.type];
        const Icon = cfg.Icon;
        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border-l-4 text-white shadow-soft transition-all duration-300 ${cfg.bg}`}
          >
            <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${cfg.iconColor}`} />
            <div className="text-xs leading-relaxed flex-1" dangerouslySetInnerHTML={{ __html: t.message }} />
          </div>
        );
      })}
    </div>
  );
}
