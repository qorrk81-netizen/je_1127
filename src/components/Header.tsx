import { Phone } from 'lucide-react';

interface HeaderProps {
  savedCount: number;
  onOpenSaved: () => void;
}

export function Header({ savedCount, onOpenSaved }: HeaderProps) {
  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        <a
          href="#top"
          className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded-md overflow-hidden"
          aria-label="사회복지법인 중문복지재단 천안시시니어클럽 홈으로"
        >
          <img
            src="/assets/aistudio/cheonan_logo_white.png"
            alt="사회복지법인 중문복지재단 천안시시니어클럽"
            referrerPolicy="no-referrer"
            className="h-9 sm:h-11 w-auto object-contain block"
          />
        </a>

        <nav
          aria-label="주요 메뉴"
          className="hidden lg:flex items-center gap-6 text-base font-medium text-slate-700"
        >
          <a
            href="#diagnosis"
            className="hover:text-teal-800 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded py-1"
          >
            맞춤 진단
          </a>
          <a
            href="#tracks"
            className="hover:text-teal-800 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded py-1"
          >
            일자리 유형
          </a>
          <a
            href="#catalog"
            className="hover:text-teal-800 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded py-1"
          >
            전체 일자리
          </a>
          <button
            type="button"
            onClick={onOpenSaved}
            className="hover:text-teal-800 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded py-1 cursor-pointer tabular-nums"
          >
            관심 목록{savedCount > 0 ? ` (${savedCount})` : ''}
          </button>
          <a
            href="https://www.cascsniorclub.co.kr/cbu"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-teal-800 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 rounded py-1"
          >
            공식 홈페이지
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <a
            href="tel:041-415-2090"
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-teal-700"
          >
            <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="sm:hidden">일자리 상담 전화</span>
            <span className="hidden sm:inline">천안시시니어클럽 일자리 상담</span>
          </a>
        </div>
      </div>
    </header>
  );
}
