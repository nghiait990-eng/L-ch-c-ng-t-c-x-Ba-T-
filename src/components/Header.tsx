import React, { useState, useRef, useEffect } from 'react';
import { 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Printer, 
  Tv, 
  RefreshCw, 
  FileSpreadsheet, 
  Search,
  CheckCircle2,
  CalendarDays,
  ChevronDown,
  CalendarPlus,
  ShieldCheck,
  User,
  LogIn,
  LogOut,
  Lock,
  Bell
} from 'lucide-react';
import { WeekSchedule } from '../types/schedule';
import { getWeekOptions } from '../utils/dateUtils';
import { UserAccount, ROLE_LABELS, SYSTEM_ADMIN_INFO } from '../types/auth';

interface HeaderProps {
  schedule: WeekSchedule;
  weeksStore: Record<string, WeekSchedule>;
  activeWeekKey: string;
  currentUser: UserAccount;
  onOpenUserManagementModal: () => void;
  onOpenLoginModal: () => void;
  onLogout?: () => void;
  onSelectWeekKey: (weekKey: string) => void;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onCurrentWeek: () => void;
  onOpenAddItemModal: () => void;
  onOpenCreateWeekModal: () => void;
  onOpenPrintModal: (autoPrint?: boolean) => void;
  onOpenTVModal: () => void;
  onOpenGoogleDriveModal: () => void;
  onOpenZaloModal: () => void;
  dueReminderCount?: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  leaderFilter: string;
  onLeaderFilterChange: (leader: string) => void;
  isSyncing?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  schedule,
  weeksStore,
  activeWeekKey,
  currentUser,
  onOpenUserManagementModal,
  onOpenLoginModal,
  onLogout,
  onSelectWeekKey,
  onPrevWeek,
  onNextWeek,
  onCurrentWeek,
  onOpenAddItemModal,
  onOpenCreateWeekModal,
  onOpenPrintModal,
  onOpenTVModal,
  onOpenGoogleDriveModal,
  onOpenZaloModal,
  dueReminderCount = 0,
  searchQuery,
  onSearchChange,
  leaderFilter,
  onLeaderFilterChange,
  isSyncing = false
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const weekOptions = getWeekOptions(schedule.year, 10);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalItemsThisWeek = schedule.items.length;
  const isGuest = !currentUser || currentUser.id === 'guest';

  return (
    <header className="bg-white border-b border-gray-200 shadow-xs sticky top-0 z-30">
      {/* Top red government banner with User Role & Admin Controls */}
      <div className="bg-gradient-to-r from-red-800 via-red-700 to-red-800 text-white py-1.5 px-4 text-xs font-semibold flex flex-wrap justify-between items-center gap-2 border-b border-red-900/40">
        <div className="flex items-center space-x-2">
          <span className="inline-block w-2 h-2 rounded-full bg-yellow-400 animate-pulse"></span>
          <span>HỆ THỐNG QUẢN LÝ LỊCH CÔNG TÁC ĐIỆN TỬ - UBND XÃ BA TƠ</span>
        </div>

        {/* User Account Info & Admin Management Controls */}
        <div className="flex items-center space-x-2">
          {isGuest ? (
            <>
              <span className="text-red-200 text-xs hidden sm:inline">Chế độ xem công cộng</span>
              <button
                type="button"
                onClick={onOpenLoginModal}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-400 hover:bg-yellow-300 text-red-950 font-bold text-xs shadow-md transition-all transform hover:scale-105 ring-2 ring-yellow-200/60"
                title="Đăng nhập tài khoản cán bộ có thẩm quyền và mật khẩu"
              >
                <LogIn className="w-3.5 h-3.5 text-red-900" />
                <span>ĐĂNG NHẬP HỆ THỐNG</span>
              </button>
            </>
          ) : (
            <>
              {/* User Profile Pill - Independent login */}
              <div 
                className="flex items-center gap-2 bg-black/25 px-2.5 py-0.5 rounded-full border border-white/20"
                title={`Đang đăng nhập: ${currentUser.fullName} - ${ROLE_LABELS[currentUser.role]?.title || currentUser.role}`}
              >
                <div className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] ${
                  currentUser.role === 'admin' ? 'bg-yellow-400 text-red-900' : 'bg-white text-gray-800'
                }`}>
                  {currentUser.role === 'admin' ? '★' : currentUser.fullName.slice(0, 1)}
                </div>
                <div className="flex items-center gap-1.5 text-[11px]">
                  <span className="font-bold text-white">{currentUser.fullName}</span>
                  <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                    currentUser.role === 'admin'
                      ? 'bg-yellow-400 text-red-950'
                      : currentUser.role === 'editor'
                        ? 'bg-blue-200 text-blue-900'
                        : 'bg-gray-200 text-gray-900'
                  }`}>
                    {currentUser.role === 'admin' ? 'Quản trị viên' : currentUser.role === 'editor' ? 'Biên tập' : 'Chỉ xem'}
                  </span>
                </div>
              </div>

              {/* Admin Management Button (ONLY FOR ADMIN) */}
              {currentUser.role === 'admin' && (
                <button
                  type="button"
                  onClick={onOpenUserManagementModal}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-yellow-400 hover:bg-yellow-300 text-red-950 font-bold text-[11px] shadow-2xs transition-colors"
                  title="Quản lý tài khoản, phân quyền và khóa tài khoản cán bộ"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-red-900" />
                  <span>Phân quyền & Khóa TK</span>
                </button>
              )}

              {/* Explicit Logout Button (Required to exit account) */}
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-950 hover:bg-black text-red-100 hover:text-white text-[11px] font-bold border border-red-700/60 transition-colors shadow-2xs"
                  title="Đăng xuất khỏi hệ thống để bảo mật"
                >
                  <LogOut className="w-3 h-3 text-yellow-300" />
                  <span>Đăng xuất</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Running Marquee Banner: Smoothly glides across the form web with Nguyễn Đình Nghĩa and Hotline 0981981456 */}
      <div className="system-marquee-banner bg-gradient-to-r from-amber-100 via-amber-50 to-amber-100 text-red-950 border-b border-amber-300/80 px-3 py-1 text-xs font-semibold overflow-hidden flex items-center shadow-xs">
        <div className="shrink-0 flex items-center gap-1.5 bg-red-700 text-white px-2.5 py-0.5 rounded-full text-[11px] font-bold mr-3 shadow-2xs z-10">
          <span className="w-2 h-2 rounded-full bg-yellow-300 animate-ping"></span>
          <span>QUẢN TRỊ HỆ THỐNG</span>
        </div>
        <div className="overflow-hidden whitespace-nowrap w-full relative">
          <div className="animate-marquee-smooth inline-block text-[11.5px] font-medium text-red-950">
            {SYSTEM_ADMIN_INFO.tickerText} &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {SYSTEM_ADMIN_INFO.tickerText}
          </div>
        </div>
      </div>


      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          
          {/* Left: Emblem, Title & Quick Week Switcher */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-600 to-red-800 text-white flex items-center justify-center shadow-md font-bold text-lg border-2 border-yellow-400 shrink-0">
              BT
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-gray-900 leading-tight">
                  UBND XÃ BA TƠ
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-100 text-red-800 border border-red-200">
                  Lịch tuần
                </span>
              </div>
              
              {/* Interactive Week Selector Dropdown & Badges */}
              <div className="flex items-center gap-2 mt-1">
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    type="button"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold rounded-lg bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors shadow-xs"
                    title="Bấm để chọn tuần công tác khác"
                  >
                    <CalendarDays className="w-3.5 h-3.5 text-red-600" />
                    <span>Tuần thứ {schedule.weekNumber}</span>
                    <span className="text-gray-500 font-normal">({schedule.startDate} - {schedule.endDate})</span>
                    <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] bg-red-600 text-white">
                      {totalItemsThisWeek} việc
                    </span>
                    <ChevronDown className={`w-3.5 h-3.5 text-red-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Dropdown Menu */}
                  {isDropdownOpen && (
                    <div className="absolute left-0 mt-1.5 w-80 bg-white rounded-xl shadow-xl border border-gray-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                      <div className="px-3 py-1.5 border-b border-gray-100 flex items-center justify-between">
                        <span className="text-xs font-bold text-gray-700 uppercase">
                          Chọn tuần làm việc
                        </span>
                        <span className="text-[11px] text-gray-400">Năm {schedule.year}</span>
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-gray-50 py-1">
                        {weekOptions.map((opt) => {
                          const storedWeek = weeksStore[opt.key];
                          const itemCount = storedWeek?.items?.length ?? 0;
                          const isSelected = opt.key === activeWeekKey;
                          
                          return (
                            <button
                              key={opt.key}
                              type="button"
                              onClick={() => {
                                onSelectWeekKey(opt.key);
                                setIsDropdownOpen(false);
                              }}
                              className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition-colors ${
                                isSelected 
                                  ? 'bg-red-50 font-bold text-red-800 border-l-4 border-red-600' 
                                  : 'hover:bg-gray-50 text-gray-700'
                              }`}
                            >
                              <div className="flex flex-col">
                                <div className="flex items-center gap-1.5">
                                  <span>Tuần {opt.weekNumber}</span>
                                  {opt.isCurrent && (
                                    <span className="px-1.5 py-0.2 rounded text-[10px] bg-green-100 text-green-700 font-semibold border border-green-200">
                                      Hiện tại
                                    </span>
                                  )}
                                  {opt.weekNumber === 45 && !opt.isCurrent && (
                                    <span className="px-1.5 py-0.2 rounded text-[10px] bg-blue-100 text-blue-700 font-semibold border border-blue-200">
                                      Tuần tới
                                    </span>
                                  )}
                                </div>
                                <span className="text-[11px] text-gray-500 font-normal">
                                  {opt.startDate} - {opt.endDate}
                                </span>
                              </div>
                              <span className={`px-2 py-0.5 rounded-full text-[11px] ${
                                itemCount > 0 
                                  ? 'bg-gray-100 text-gray-800 font-medium' 
                                  : 'text-gray-400 italic'
                              }`}>
                                {itemCount > 0 ? `${itemCount} lịch` : 'Trống'}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Dropdown footer: Create custom week */}
                      <div className="p-2 border-t border-gray-100 bg-gray-50">
                        <button
                          type="button"
                          onClick={() => {
                            setIsDropdownOpen(false);
                            onOpenCreateWeekModal();
                          }}
                          className="w-full py-1.5 px-3 rounded-lg bg-red-700 text-white text-xs font-bold hover:bg-red-800 transition-colors flex items-center justify-center gap-1.5"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" />
                          <span>+ Thêm / Tạo tuần công tác mới</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Week Stepper Buttons */}
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                  <button
                    onClick={onPrevWeek}
                    type="button"
                    className="p-1 hover:bg-white text-gray-600 hover:text-red-700 transition-colors"
                    title="Tuần trước"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={onCurrentWeek}
                    type="button"
                    className="px-2 py-0.5 text-[11px] font-medium text-gray-700 hover:bg-white transition-colors border-x border-gray-200"
                    title="Trở về tuần hiện tại"
                  >
                    Tuần này
                  </button>
                  <button
                    onClick={onNextWeek}
                    type="button"
                    className="p-1 hover:bg-white text-gray-600 hover:text-red-700 transition-colors"
                    title="Tuần kế tiếp"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Button to open Create Week Modal */}
                <button
                  type="button"
                  onClick={onOpenCreateWeekModal}
                  className="hidden sm:inline-flex items-center gap-1 px-2 py-1 text-xs font-bold rounded-lg bg-white border border-gray-300 hover:border-red-400 hover:text-red-700 text-gray-700 shadow-2xs transition-colors"
                  title="Thêm tuần mới với ngày tháng tự động theo lịch"
                >
                  <CalendarPlus className="w-3.5 h-3.5 text-red-600" />
                  <span>+ Thêm tuần mới</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right: Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Prominent Login button */}
            {isGuest ? (
              <button
                onClick={onOpenLoginModal}
                type="button"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg bg-yellow-400 text-red-950 hover:bg-yellow-300 shadow-xs border border-yellow-500 transition-all transform hover:scale-[1.02]"
                title="Đăng nhập tài khoản cán bộ có thẩm quyền và mật khẩu"
              >
                <LogIn className="w-4 h-4 text-red-900" />
                <span>Đăng nhập hệ thống</span>
              </button>
            ) : (
              <button
                onClick={onLogout}
                type="button"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-red-200 bg-red-50 text-red-800 hover:bg-red-100 shadow-xs transition-colors"
                title="Đăng xuất tài khoản này để bảo mật thông tin"
              >
                <LogOut className="w-4 h-4 text-red-600" />
                <span>Đăng xuất ({currentUser.fullName.split(' ').slice(-1)[0]})</span>
              </button>
            )}

            {/* Zalo 3-Hour Reminder Button */}
            <button
              onClick={onOpenZaloModal}
              type="button"
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg transition-all shadow-xs cursor-pointer ${
                dueReminderCount > 0
                  ? 'bg-blue-600 hover:bg-blue-700 text-white ring-2 ring-yellow-400 animate-pulse'
                  : 'bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-300'
              }`}
              title="Cấu hình và gửi thông báo nhắc lịch cho Người chủ trì qua Zalo điện thoại trước 3 giờ"
            >
              <Bell className={`w-4 h-4 ${dueReminderCount > 0 ? 'text-yellow-300 animate-bounce' : 'text-blue-600'}`} />
              <span>Nhắc Zalo (Trước 3h)</span>
              {dueReminderCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-red-600 text-white font-black">
                  {dueReminderCount}
                </span>
              )}
            </button>

            {/* TV Slide Presentation Button */}
            <button
              onClick={onOpenTVModal}
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 shadow-xs transition-colors"
              title="Trình chiếu lịch công tác trên màn hình TV sảnh / phòng họp"
            >
              <Tv className="w-4 h-4" />
              <span>Chiếu TV sảnh</span>
            </button>

            {/* Print A4 Button */}
            <button
              onClick={() => onOpenPrintModal(true)}
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-lg bg-red-700 text-white hover:bg-red-800 shadow-xs transition-colors cursor-pointer"
              title="Thực thi lệnh in biểu mẫu A4 chuẩn khổ ngang ngay trong 1 giây"
            >
              <Printer className="w-4 h-4 text-yellow-300" />
              <span>In A4 (In ngay 1s)</span>
            </button>

            {/* Google Drive / CSV Sync */}
            <button
              onClick={onOpenGoogleDriveModal}
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 shadow-xs transition-colors"
              title="Đồng bộ từ Google Drive / Google Sheets / File CSV"
            >
              {isSyncing ? (
                <RefreshCw className="w-4 h-4 text-green-600 animate-spin" />
              ) : (
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              )}
              <span>Nạp dữ liệu</span>
            </button>

            {/* Add Schedule Item */}
            <button
              onClick={onOpenAddItemModal}
              type="button"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg bg-red-700 text-white hover:bg-red-800 shadow-xs transition-colors"
              title="Thêm lịch công tác mới vào tuần này (tải lên trực tiếp sau 2 giây)"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Thêm lịch mới</span>
            </button>
          </div>
        </div>

        {/* Filter bar */}
        <div className="mt-3 pt-3 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm nội dung, địa điểm, thành phần..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-gray-200 focus:outline-hidden focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-gray-50/50"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Quick Leader Filter */}
            <select
              value={leaderFilter}
              onChange={(e) => onLeaderFilterChange(e.target.value)}
              className="px-2.5 py-1.5 text-xs rounded-lg border border-gray-200 bg-gray-50/50 text-gray-700 focus:outline-hidden focus:ring-1 focus:ring-red-600"
            >
              <option value="">-- Tất cả Lãnh đạo chủ trì --</option>
              <option value="Đinh Trọng Thành">Đ/c Đinh Trọng Thành (CT UBND)</option>
              <option value="Nguyễn Anh Khoa">Đ/c Nguyễn Anh Khoa (PCT UBND)</option>
              <option value="Trần Thanh Hoài">Đ/c Trần Thanh Hoài (PCT UBND)</option>
            </select>
          </div>

          <div className="flex items-center gap-3 text-gray-500 text-[11px] w-full sm:w-auto justify-between sm:justify-end">
            <span className="flex items-center gap-1 text-emerald-700 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Tự động lưu và cập nhật liên tục
            </span>
            <span className="hidden md:inline text-gray-300">|</span>
            <span className="hidden md:inline">
              Mã tuần: <strong className="text-gray-700">{activeWeekKey}</strong>
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
