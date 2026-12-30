import { User } from 'lucide-react';
import type { UserAccount } from '../types/vebex';
import { VebexBrandMark } from './BrandMarks';

interface NavbarProps {
  currentUser: UserAccount | null;
  onLogoClick: () => void;
  onOpenProfile: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Navbar({
  currentUser,
  onLogoClick,
  onOpenProfile,
  onNavigateSection,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#222736] bg-[#0E1016]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <button
          type="button"
          onClick={onLogoClick}
          className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-[#22D3EE]"
          aria-label="vebex ana səhifə"
        >
          <VebexBrandMark />
        </button>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A9B1C6]">
          <button
            type="button"
            onClick={() => onNavigateSection('xidmetler')}
            className="cursor-pointer whitespace-nowrap shrink-0 hover:text-white transition-colors"
          >
            Xidmətlər
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('qiymetler')}
            className="cursor-pointer whitespace-nowrap shrink-0 hover:text-white transition-colors"
          >
            Qiymətlər
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('elaqe')}
            className="cursor-pointer whitespace-nowrap shrink-0 hover:text-white transition-colors"
          >
            Əlaqə
          </button>
        </nav>

        <button
          type="button"
          onClick={onOpenProfile}
          className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg border border-[#2C3346] bg-[#161A24] px-3.5 py-2 text-sm font-medium text-white hover:border-[#22D3EE]/60 hover:bg-[#1C2130] transition-colors"
        >
          <User className="h-4 w-4 text-[#22D3EE] shrink-0" />
          <span className="max-w-[140px] truncate">
            {currentUser ? currentUser.fullName : 'Profil'}
          </span>
        </button>
      </div>
    </header>
  );
}
