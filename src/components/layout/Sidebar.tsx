import React from 'react';
import {
  Bell,
  CalendarDays,
  CalendarClock,
  CreditCard,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  MessageSquareQuote,
  Percent,
  Scissors,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { NavSection } from '../../types/salon';

interface SidebarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  unreadNotifications: number;
  pendingAppointments: number;
  parlourName: string;
}

interface NavItemConfig {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  count?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onNavigate,
  onLogout,
  mobileOpen,
  onCloseMobile,
  unreadNotifications,
  pendingAppointments,
  parlourName,
}) => {
  const navGroups: { title: string; items: NavItemConfig[] }[] = [
    {
      title: 'Overview',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'appointments', label: 'Appointments', icon: CalendarDays, count: pendingAppointments },
        { id: 'timeslots', label: 'Calendar / Time Slots', icon: CalendarClock },
      ],
    },
    {
      title: 'Catalog & Growth',
      items: [
        { id: 'services', label: 'Services', icon: Scissors },
        { id: 'categories', label: 'Categories', icon: FolderKanban },
        { id: 'offers', label: 'Offers', icon: Percent },
      ],
    },
    {
      title: 'Clients & Revenue',
      items: [
        { id: 'customers', label: 'Customers', icon: Users },
        { id: 'payments', label: 'Payments', icon: CreditCard },
      ],
    },
    {
      title: 'Website & Reputation',
      items: [
        { id: 'gallery', label: 'Gallery', icon: ImageIcon },
        { id: 'reviews', label: 'Reviews', icon: MessageSquareQuote },
        { id: 'content', label: 'Website Content', icon: Globe },
      ],
    },
    {
      title: 'System',
      items: [
        { id: 'notifications', label: 'Notifications', icon: Bell, count: unreadNotifications },
        { id: 'settings', label: 'Settings', icon: Settings },
      ],
    },
  ];

  const handleSelect = (id: NavSection) => {
    onNavigate(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#FFFFFF] border-r border-[#E5DCD2]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#EFE7DF] shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="text-left focus-visible:outline-none"
        >
          <span className="text-xl font-semibold font-editorial text-[#2B1D17] whitespace-nowrap block">
            {parlourName}
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 rounded-lg text-[#6B5B53] hover:text-[#2B1D17] hover:bg-[#F5EFE9]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Primary navigation">
        {navGroups.map((group) => (
          <div key={group.title} className="space-y-1">
            <p className="px-3 text-[11px] font-medium text-[#8B766B] mb-1.5">{group.title}</p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#3D2720] text-[#FAF7F4] font-medium'
                      : 'text-[#5A473E] hover:bg-[#F5EFE9] hover:text-[#2B1D17]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-[#EBD5D5]' : 'text-[#8B766B]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.count !== undefined && item.count > 0 && (
                    <span
                      className={`text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded ${
                        active
                          ? 'bg-[#FAF7F4]/15 text-[#FAF7F4]'
                          : 'bg-[#F7ECEC] text-[#9B6364]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-[#EFE7DF] shrink-0">
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#9E3B42] hover:bg-[#FCF0F1] transition-colors whitespace-nowrap"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-[260px] shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#2B1D17]/35 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative w-[270px] max-w-[85vw] h-full z-10">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
};
