import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6">
          <div className="bg-white rounded-2xl border border-[#EAE3DA] shadow-soft p-8 max-w-md w-full text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F9EAEA] text-[#A83A3A] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-[#2C221E]">Đã xảy ra sự cố hiển thị</h2>
            <p className="text-xs text-[#6B594D] leading-relaxed">
              Giao diện gặp lỗi ngoài ý muốn. Bạn có thể tải lại màn hình để tiếp tục làm việc.
            </p>
            <button
              onClick={() => this.setState({ hasError: false })}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B85D38] hover:bg-[#9D4C2B] text-white text-xs font-semibold transition"
            >
              <RotateCcw className="w-4 h-4" /> Thử lại
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
