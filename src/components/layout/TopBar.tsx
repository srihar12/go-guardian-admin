import React, { useState, useRef, useEffect } from 'react';
import { Bell, ChevronDown, LogOut, Menu, Search, Settings } from 'lucide-react';
import {
  AdminNotification,
  Appointment,
  Customer,
  NavSection,
  SalonSettings,
  Service,
} from '../../types/salon';
import { SafeImage } from '../ui/SafeImage';

interface TopBarProps {
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
  onNavigate: (section: NavSection) => void;
  onLogout: () => void;
  settings: SalonSettings;
  notifications: AdminNotification[];
  onMarkNotificationRead: (id: string) => void;
  services: Service[];
  appointments: Appointment[];
  customers: Customer[];
}

const SECTION_LABELS: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  services: 'Services',
  categories: 'Categories',
  offers: 'Offers & Discounts',
  appointments: 'Appointments',
  timeslots: 'Calendar & Time Slots',
  customers: 'Customers',
  payments: 'Payments',
  gallery: 'Gallery',
  reviews: 'Reviews & Feedback',
  content: 'Website Content',
  notifications: 'Notifications',
  settings: 'Settings',
};

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  onOpenMobileMenu,
  onNavigate,
  onLogout,
  settings,
  notifications,
  onMarkNotificationRead,
  services,
  appointments,
  customers,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement | null>(null);
  const profileRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchFocused(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const trimmed = searchQuery.trim().toLowerCase();
  const matchedServices = trimmed
    ? services.filter((s) => s.name.toLowerCase().includes(trimmed)).slice(0, 3)
    : [];
  const matchedAppointments = trimmed
    ? appointments
        .filter(
          (a) =>
            a.customerName.toLowerCase().includes(trimmed) ||
            a.id.toLowerCase().includes(trimmed) ||
            a.serviceName.toLowerCase().includes(trimmed)
        )
        .slice(0, 3)
    : [];
  const matchedCustomers = trimmed
    ? customers
        .filter(
          (c) =>
            c.name.toLowerCase().includes(trimmed) ||
            c.phone.toLowerCase().includes(trimmed)
        )
        .slice(0, 3)
    : [];
  const hasResults =
    matchedServices.length > 0 || matchedAppointments.length > 0 || matchedCustomers.length > 0;

  return (
    <header className="h-16 bg-white border-b border-[#E5DCD2] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
      {/* Left: Mobile drawer trigger + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-lg text-[#5A473E] hover:bg-[#F5EFE9] hover:text-[#2B1D17] transition-colors shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-[#8B766B] whitespace-nowrap">
            {settings.parlourName}
          </span>
          <span className="hidden sm:inline text-[#C9B9AA]" aria-hidden="true">
            /
          </span>
          <span className="font-medium text-[#2B1D17] truncate">
            {SECTION_LABELS[activeSection]}
          </span>
        </div>
      </div>

      {/* Right: Search, Notifications, Admin Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        {/* Global Quick Search */}
        <div ref={searchRef} className="relative hidden md:block w-64 xl:w-72">
          <Search className="w-4 h-4 text-[#8B766B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search bookings, services, clients..."
            aria-label="Global quick search"
            className="w-full pl-9 pr-3 py-1.5 text-sm bg-[#FAF7F4] border border-[#DED3C8] rounded-lg text-[#2B1D17] placeholder:text-[#9D8B81] focus:outline-none focus:bg-white focus:border-[#9B6364] transition-colors"
          />

          {searchFocused && trimmed.length > 0 && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-[#DED3C8] rounded-xl shadow-lg p-2 z-40 max-h-80 overflow-y-auto">
              {!hasResults ? (
                <p className="text-xs text-[#78655B] px-3 py-4 text-center">
                  No matches found for &ldquo;{searchQuery}&rdquo;
                </p>
              ) : (
                <div className="space-y-2">
                  {matchedAppointments.length > 0 && (
                    <div>
                      <p className="text-[11px] font-medium text-[#8B766B] px-2.5 py-1">
                        Appointments
                      </p>
                      {matchedAppointments.map((apt) => (
                        <button
                          key={apt.id}
                          type="button"
                          onClick={() => {
                            onNavigate('appointments');
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#FAF7F4] transition-colors"
                        >
                          <p className="text-xs font-medium text-[#2B1D17] truncate">
                            {apt.customerName} · {apt.id}
                          </p>
                          <p className="text-[11px] text-[#78655B] truncate">
                            {apt.serviceName} · {apt.date}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}

                  {matchedServices.length > 0 && (
                    <div>
                      <p className="text-[11px] font-medium text-[#8B766B] px-2.5 py-1">
                        Services
                      </p>
                      {matchedServices.map((srv) => (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => {
                            onNavigate('services');
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#FAF7F4] transition-colors"
                        >
                          <p className="text-xs font-medium text-[#2B1D17] truncate">{srv.name}</p>
                          <p className="text-[11px] text-[#78655B] truncate">{srv.categoryName}</p>
                        </button>
                      ))}
                    </div>
                  )}

                  {matchedCustomers.length > 0 && (
                    <div>
                      <p className="text-[11px] font-medium text-[#8B766B] px-2.5 py-1">
                        Customers
                      </p>
                      {matchedCustomers.map((cust) => (
                        <button
                          key={cust.id}
                          type="button"
                          onClick={() => {
                            onNavigate('customers');
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#FAF7F4] transition-colors"
                        >
                          <p className="text-xs font-medium text-[#2B1D17] truncate">{cust.name}</p>
                          <p className="text-[11px] text-[#78655B] truncate">{cust.phone}</p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Notifications Dropdown Trigger */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
            className="relative p-2 rounded-lg text-[#5A473E] hover:bg-[#F5EFE9] hover:text-[#2B1D17] transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#9B6364] text-white text-[10px] font-mono tabular-nums flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#DED3C8] rounded-xl shadow-lg overflow-hidden z-40">
              <div className="px-4 py-3 border-b border-[#EFE7DF] bg-[#FAF7F4] flex items-center justify-between">
                <span className="text-sm font-medium text-[#2B1D17]">Notifications</span>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('notifications');
                    setNotifOpen(false);
                  }}
                  className="text-xs font-medium text-[#9B6364] hover:text-[#2B1D17]"
                >
                  View all
                </button>
              </div>
              <div className="divide-y divide-[#EFE7DF] max-h-80 overflow-y-auto">
                {notifications.slice(0, 4).map((notif) => (
                  <button
                    key={notif.id}
                    type="button"
                    onClick={() => {
                      onMarkNotificationRead(notif.id);
                      onNavigate(notif.targetSection);
                      setNotifOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 hover:bg-[#FAF7F4] transition-colors ${
                      !notif.read ? 'bg-[#FDF9F8]' : 'bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-[#2B1D17] truncate">
                        {notif.title}
                      </span>
                      <span className="text-[11px] text-[#8B766B] whitespace-nowrap shrink-0">
                        {notif.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B5B53] mt-1 line-clamp-2">{notif.message}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile Dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-lg hover:bg-[#F5EFE9] transition-colors"
          >
            <div className="w-8 h-8 rounded-lg overflow-hidden border border-[#DED3C8] shrink-0">
              <SafeImage
                src={settings.adminAvatar}
                alt={settings.adminName}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="hidden sm:block text-left min-w-0">
              <p className="text-xs font-medium text-[#2B1D17] truncate max-w-[120px]">
                {settings.adminName}
              </p>
              <p className="text-[11px] text-[#78655B] truncate max-w-[120px]">Studio Owner</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#78655B]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-[#DED3C8] rounded-xl shadow-lg py-1.5 z-40">
              <div className="px-3.5 py-2 border-b border-[#EFE7DF]">
                <p className="text-xs font-medium text-[#2B1D17] truncate">{settings.adminName}</p>
                <p className="text-[11px] text-[#78655B] truncate">{settings.adminEmail}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onNavigate('settings');
                  setProfileOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#5A473E] hover:bg-[#FAF7F4] hover:text-[#2B1D17]"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Account & Salon Settings</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  onLogout();
                }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-[#9E3B42] hover:bg-[#FCF0F1]"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
