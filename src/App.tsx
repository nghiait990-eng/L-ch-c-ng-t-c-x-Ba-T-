import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Calendar, 
  CalendarDays, 
  CheckCircle2, 
  Sparkles, 
  Layers, 
  ChevronRight, 
  ArrowRight,
  Info,
  CalendarPlus,
  RotateCcw,
  LogIn,
  LogOut,
  ShieldAlert
} from 'lucide-react';
import { ScheduleItem, WeekSchedule, GoogleDriveConfig, LeaderPreset, ZaloReminderConfig, ZaloReminderLog } from './types/schedule';
import { 
  INITIAL_WEEK_SCHEDULE, 
  NEXT_WEEK_SCHEDULE, 
  INITIAL_WEEKS_STORE,
  DEFAULT_LEADERS,
  DEFAULT_ZALO_CONFIG 
} from './data/initialData';
import { getWeekNumber, getWeekDates, getWeekKey, getWeekOptions } from './utils/dateUtils';
import { getItemReminderStatus, triggerDesktopNotification } from './utils/reminderUtils';
import { Header } from './components/Header';
import { OfficialFormView } from './components/OfficialFormView';
import { ScheduleItemModal } from './components/ScheduleItemModal';
import { PrintA4Modal } from './components/PrintA4Modal';
import { TVSlideShowModal } from './components/TVSlideShowModal';
import { GoogleDriveModal } from './components/GoogleDriveModal';
import { CreateNewWeekModal } from './components/CreateNewWeekModal';
import { UserManagementModal } from './components/UserManagementModal';
import { LoginModal } from './components/LoginModal';
import { ZaloReminderModal } from './components/ZaloReminderModal';
import { UserAccount, DEFAULT_ACCOUNTS, GUEST_ACCOUNT, SYSTEM_ADMIN_INFO } from './types/auth';

const STORAGE_KEY_STORE = 'ubnd_bato_weeks_store_v5';
const STORAGE_KEY_ACTIVE_WEEK = 'ubnd_bato_active_week_v5';
const STORAGE_KEY_DRIVE_CONFIG = 'ubnd_bato_drive_config_v5';
const STORAGE_KEY_ACCOUNTS = 'ubnd_bato_accounts_v2';
const STORAGE_KEY_CURRENT_USER = 'ubnd_bato_current_user_v2';
const STORAGE_KEY_LEADERS = 'ubnd_bato_leaders_v3';
const STORAGE_KEY_ZALO_CONFIG = 'ubnd_bato_zalo_config_v2';
const STORAGE_KEY_ZALO_LOGS = 'ubnd_bato_zalo_logs_v2';

export function App() {
  // User Authentication & RBAC Account Store
  const [accounts, setAccounts] = useState<UserAccount[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ACCOUNTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Check if admin is updated to Nguyễn Đình Nghĩa
          const hasNghia = parsed.some((a: UserAccount) => a.fullName.includes('Nguyễn Đình Nghĩa'));
          if (hasNghia) return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load accounts from localStorage', e);
    }
    return DEFAULT_ACCOUNTS;
  });

  const [currentUser, setCurrentUser] = useState<UserAccount>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CURRENT_USER);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.id) {
          // If previous admin was logged in, ensure admin object is updated
          if (parsed.role === 'admin' && !parsed.fullName.includes('Nguyễn Đình Nghĩa')) {
            return DEFAULT_ACCOUNTS[0];
          }
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load currentUser from localStorage', e);
    }
    return DEFAULT_ACCOUNTS[0]; // Admin (Nguyễn Đình Nghĩa) by default
  });
  // 1. Initialize Weeks Store (Dictionary of WeekSchedule by weekKey)
  const [weeksStore, setWeeksStore] = useState<Record<string, WeekSchedule>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_STORE);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Object.keys(parsed).length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to load weeksStore from localStorage', e);
    }
    return INITIAL_WEEKS_STORE;
  });

  // 2. Active Week Key (e.g. "2026-W44")
  const [activeWeekKey, setActiveWeekKey] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ACTIVE_WEEK);
      if (saved && typeof saved === 'string') {
        return saved;
      }
    } catch (e) {
      console.error('Failed to load activeWeekKey', e);
    }
    return '2026-W44';
  });

  // 3. Google Drive Config
  const [driveConfig, setDriveConfig] = useState<GoogleDriveConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DRIVE_CONFIG);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to load driveConfig', e);
    }
    return {
      sheetUrl: '',
      autoSyncInterval: 0
    };
  });

  // UI state
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ScheduleItem | null>(null);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [autoPrintOnOpen, setAutoPrintOnOpen] = useState(false);
  const [isTVModalOpen, setIsTVModalOpen] = useState(false);
  const [isDriveModalOpen, setIsDriveModalOpen] = useState(false);
  const [isCreateWeekModalOpen, setIsCreateWeekModalOpen] = useState(false);
  const [isUserManagementOpen, setIsUserManagementOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isZaloModalOpen, setIsZaloModalOpen] = useState(false);
  const [zaloTargetItem, setZaloTargetItem] = useState<ScheduleItem | null>(null);

  // Leaders Directory with registered Zalo Phone Numbers
  const [leaders, setLeaders] = useState<LeaderPreset[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LEADERS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Error loading leaders from storage', e);
    }
    return DEFAULT_LEADERS;
  });

  // Zalo Reminder Configuration
  const [zaloConfig, setZaloConfig] = useState<ZaloReminderConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ZALO_CONFIG);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading zaloConfig from storage', e);
    }
    return DEFAULT_ZALO_CONFIG;
  });

  // Zalo Reminder Logs
  const [zaloLogs, setZaloLogs] = useState<ZaloReminderLog[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ZALO_LOGS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading zaloLogs from storage', e);
    }
    return [];
  });

  const handleOpenPrintModal = (autoPrint = false) => {
    setAutoPrintOnOpen(autoPrint);
    setIsPrintModalOpen(true);
  };

  const handleOpenZaloModal = (item?: ScheduleItem) => {
    setZaloTargetItem(item || null);
    setIsZaloModalOpen(true);
  };
  
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [leaderFilter, setLeaderFilter] = useState('');

  // Live toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(prev => (prev === msg ? null : prev));
    }, 3500);
  };

  // Persist accounts
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ACCOUNTS, JSON.stringify(accounts));
    } catch (e) {
      console.error('Error saving accounts', e);
    }
  }, [accounts]);

  // Persist currentUser
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(currentUser));
    } catch (e) {
      console.error('Error saving currentUser', e);
    }
  }, [currentUser]);

  // Keep currentUser in sync if accounts list updates (e.g. current user was modified or locked)
  const handleUpdateAccounts = (updatedAccounts: UserAccount[]) => {
    setAccounts(updatedAccounts);
    const updatedSelf = updatedAccounts.find(a => a.id === currentUser.id);
    if (updatedSelf) {
      setCurrentUser(updatedSelf);
    }
  };

  const handleSelectUser = (selected: UserAccount) => {
    setCurrentUser(selected);
    showToast(`Đã chuyển sang tài khoản: ${selected.fullName} (${selected.role.toUpperCase()})`);
  };

  const handleLogout = () => {
    setCurrentUser(GUEST_ACCOUNT);
    showToast('Đã đăng xuất khỏi hệ thống. Đang ở chế độ xem công cộng.');
  };

  const isGuest = !currentUser || currentUser.id === 'guest';

  // Permission guards based on active user and account status
  const canEdit = !isGuest && currentUser.status !== 'locked' && currentUser.role !== 'viewer';
  const canAdmin = !isGuest && currentUser.status !== 'locked' && currentUser.role === 'admin';

  // Helper to construct a blank schedule for any week with automated calendar dates
  const createBlankWeekSchedule = (year: number, weekNumber: number): WeekSchedule => {
    const dates = getWeekDates(year, weekNumber);
    return {
      weekNumber,
      year,
      startDate: dates.startDate,
      endDate: dates.endDate,
      agencyName: 'UBND XÃ BA TƠ',
      subAgencyName: 'VĂN PHÒNG HĐND VÀ UBND',
      signRole: 'CHỦ TỊCH',
      signLeaderName: 'Đinh Trọng Thành',
      note: '* Ghi chú: Các nhiệm vụ đột xuất, phát sinh các phòng, cơ quan, đơn vị báo cáo (thông qua Văn phòng HĐND và UBND xã) xin ý kiến chỉ đạo của Thường trực HĐND xã, Chủ tịch UBND xã để điều chỉnh, bổ sung./.',
      items: [],
      lastUpdated: new Date().toISOString()
    };
  };

  // Resolve current active WeekSchedule
  const activeSchedule: WeekSchedule = useMemo(() => {
    if (weeksStore[activeWeekKey]) {
      return weeksStore[activeWeekKey];
    }
    // Parse key e.g. "2026-W44"
    const match = activeWeekKey.match(/^(\d{4})-W(\d{1,2})$/);
    if (match) {
      const year = parseInt(match[1], 10);
      const weekNum = parseInt(match[2], 10);
      return createBlankWeekSchedule(year, weekNum);
    }
    return INITIAL_WEEK_SCHEDULE;
  }, [weeksStore, activeWeekKey]);

  // Persist weeksStore to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_STORE, JSON.stringify(weeksStore));
    } catch (e) {
      console.error('Error saving weeksStore', e);
    }
  }, [weeksStore]);

  // Persist activeWeekKey
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ACTIVE_WEEK, activeWeekKey);
    } catch (e) {
      console.error('Error saving activeWeekKey', e);
    }
  }, [activeWeekKey]);

  // Persist leaders
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LEADERS, JSON.stringify(leaders));
    } catch (e) {
      console.error('Error saving leaders', e);
    }
  }, [leaders]);

  // Persist zaloConfig
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ZALO_CONFIG, JSON.stringify(zaloConfig));
    } catch (e) {
      console.error('Error saving zaloConfig', e);
    }
  }, [zaloConfig]);

  // Persist zaloLogs
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ZALO_LOGS, JSON.stringify(zaloLogs));
    } catch (e) {
      console.error('Error saving zaloLogs', e);
    }
  }, [zaloLogs]);

  // Real-time 3-Hour meeting countdown scanner
  const [notifiedItemIds, setNotifiedItemIds] = useState<Set<string>>(new Set());
  const dueItemsCount = useMemo(() => {
    if (!zaloConfig.enabled) return 0;
    const now = new Date();
    return activeSchedule.items.filter(item => {
      const r = getItemReminderStatus(item, now, zaloConfig.leadTimeHours, activeSchedule.year);
      return r.isDueForReminder;
    }).length;
  }, [activeSchedule.items, zaloConfig.enabled, zaloConfig.leadTimeHours, activeSchedule.year]);

  // Automated Background Reminder Interval: Checks every 60 seconds
  useEffect(() => {
    if (!zaloConfig.enabled) return;

    const checkUpcomingMeetings = () => {
      const now = new Date();
      activeSchedule.items.forEach(item => {
        const status = getItemReminderStatus(item, now, zaloConfig.leadTimeHours, activeSchedule.year);
        if (status.isDueForReminder && !notifiedItemIds.has(item.id)) {
          // Mark as notified to avoid repeating alarm
          setNotifiedItemIds(prev => new Set(prev).add(item.id));

          // 1. Toast Alert
          showToast(`🔔 Cảnh báo trước ${zaloConfig.leadTimeHours}h: Cuộc họp "${item.content.slice(0, 40)}..." sắp diễn ra (${status.timeLabel})!`);

          // 2. Desktop Web Notification (if enabled)
          if (zaloConfig.browserNotification) {
            triggerDesktopNotification(
              `🔔 Nhắc lịch họp Zalo (Trước ${zaloConfig.leadTimeHours}h) - UBND Xã Ba Tơ`,
              `Lãnh đạo chủ trì: ${item.leader} • Bắt đầu: ${item.time}, ${item.date} (${status.timeLabel})`
            );
          }
        }
      });
    };

    checkUpcomingMeetings();
    const interval = setInterval(checkUpcomingMeetings, 60000);
    return () => clearInterval(interval);
  }, [activeSchedule.items, zaloConfig, notifiedItemIds, activeSchedule.year]);

  // Switch to a specific week key (ensure entry exists in store with automated calendar dates)
  const handleSelectWeekKey = (newKey: string) => {
    setWeeksStore(prev => {
      if (!prev[newKey]) {
        const match = newKey.match(/^(\d{4})-W(\d{1,2})$/);
        const year = match ? parseInt(match[1], 10) : 2026;
        const weekNum = match ? parseInt(match[2], 10) : 44;
        return {
          ...prev,
          [newKey]: createBlankWeekSchedule(year, weekNum)
        };
      }
      return prev;
    });

    setActiveWeekKey(newKey);
    const match = newKey.match(/^(\d{4})-W(\d{1,2})$/);
    const weekNum = match ? match[2] : '';
    showToast(`Đã chuyển sang xem dữ liệu Tuần thứ ${weekNum}`);
  };

  // Create new week explicitly with automated dates
  const handleCreateWeek = (newWeek: WeekSchedule) => {
    const key = getWeekKey(newWeek.year, newWeek.weekNumber);
    setWeeksStore(prev => ({
      ...prev,
      [key]: newWeek
    }));
    setActiveWeekKey(key);
    showToast(`Đã tạo Tuần thứ ${newWeek.weekNumber} (${newWeek.startDate} - ${newWeek.endDate}) thành công!`);
  };

  // Reset current week completely to blank for starting fresh from scratch
  const handleResetCurrentWeek = () => {
    setWeeksStore(prev => {
      const current = prev[activeWeekKey] || createBlankWeekSchedule(activeSchedule.year, activeSchedule.weekNumber);
      return {
        ...prev,
        [activeWeekKey]: {
          ...current,
          items: [],
          lastUpdated: new Date().toISOString()
        }
      };
    });
    showToast(`Đã làm mới và xóa trống Tuần thứ ${activeSchedule.weekNumber} để nhập mới từ đầu!`);
  };

  // Stepper handlers
  const handlePrevWeek = () => {
    const curWeek = activeSchedule.weekNumber;
    const curYear = activeSchedule.year;
    let newWeek = curWeek - 1;
    let newYear = curYear;
    if (newWeek < 1) {
      newWeek = 52;
      newYear -= 1;
    }
    handleSelectWeekKey(getWeekKey(newYear, newWeek));
  };

  const handleNextWeek = () => {
    const curWeek = activeSchedule.weekNumber;
    const curYear = activeSchedule.year;
    let newWeek = curWeek + 1;
    let newYear = curYear;
    if (newWeek > 52) {
      newWeek = 1;
      newYear += 1;
    }
    handleSelectWeekKey(getWeekKey(newYear, newWeek));
  };

  const handleCurrentWeek = () => {
    const now = new Date();
    const currentWeekNum = getWeekNumber(now);
    const currentYear = now.getFullYear();
    handleSelectWeekKey(getWeekKey(currentYear, currentWeekNum));
  };

  // Continuous live update: Save item to current active week
  const handleSaveItem = (item: ScheduleItem) => {
    setWeeksStore(prev => {
      const currentWeekData = prev[activeWeekKey] || createBlankWeekSchedule(activeSchedule.year, activeSchedule.weekNumber);
      const existingIndex = currentWeekData.items.findIndex(i => i.id === item.id);
      let updatedItems: ScheduleItem[];

      if (existingIndex >= 0) {
        updatedItems = [...currentWeekData.items];
        updatedItems[existingIndex] = item;
      } else {
        updatedItems = [...currentWeekData.items, item];
      }

      return {
        ...prev,
        [activeWeekKey]: {
          ...currentWeekData,
          items: updatedItems,
          lastUpdated: new Date().toISOString()
        }
      };
    });

    showToast(`Đã lưu và cập nhật trực tiếp vào Tuần thứ ${activeSchedule.weekNumber}`);
    setIsItemModalOpen(false);
    setEditingItem(null);
  };

  // Delete item from current active week
  const handleDeleteItem = (itemId: string) => {
    setWeeksStore(prev => {
      const currentWeekData = prev[activeWeekKey];
      if (!currentWeekData) return prev;
      return {
        ...prev,
        [activeWeekKey]: {
          ...currentWeekData,
          items: currentWeekData.items.filter(i => i.id !== itemId),
          lastUpdated: new Date().toISOString()
        }
      };
    });
    showToast('Đã xóa 1 mục lịch công tác');
  };

  // Update header or note info for current week
  const handleUpdateScheduleInfo = (field: keyof WeekSchedule, value: any) => {
    setWeeksStore(prev => {
      const currentWeekData = prev[activeWeekKey] || createBlankWeekSchedule(activeSchedule.year, activeSchedule.weekNumber);
      return {
        ...prev,
        [activeWeekKey]: {
          ...currentWeekData,
          [field]: value,
          lastUpdated: new Date().toISOString()
        }
      };
    });
    showToast('Đã lưu thông tin biểu mẫu');
  };

  // Import items from CSV / Google Sheets into active week
  const handleImportItems = (newItems: ScheduleItem[], replaceExisting: boolean) => {
    setWeeksStore(prev => {
      const currentWeekData = prev[activeWeekKey] || createBlankWeekSchedule(activeSchedule.year, activeSchedule.weekNumber);
      const updatedItems = replaceExisting
        ? newItems
        : [...currentWeekData.items, ...newItems];

      return {
        ...prev,
        [activeWeekKey]: {
          ...currentWeekData,
          items: updatedItems,
          lastUpdated: new Date().toISOString()
        }
      };
    });
    showToast(`Đã nạp ${newItems.length} mục vào Tuần thứ ${activeSchedule.weekNumber} và hiển thị ngay!`);
  };

  // Load a complete preset week (e.g. Tuần 44, Tuần 45)
  const handleLoadPresetWeek = (presetSchedule: WeekSchedule) => {
    const key = getWeekKey(presetSchedule.year, presetSchedule.weekNumber);
    setWeeksStore(prev => ({
      ...prev,
      [key]: presetSchedule
    }));
    setActiveWeekKey(key);
    showToast(`Đã nạp thành công lịch Tuần thứ ${presetSchedule.weekNumber}`);
  };

  // Open modal to add new item
  const handleOpenAddModal = () => {
    if (!canEdit) {
      showToast('Vui lòng đăng nhập với tài khoản cán bộ có thẩm quyền để thêm lịch!');
      setIsLoginModalOpen(true);
      return;
    }
    setEditingItem(null);
    setIsItemModalOpen(true);
  };

  // Open modal to edit existing item
  const handleOpenEditModal = (item: ScheduleItem) => {
    if (!canEdit) {
      showToast('Vui lòng đăng nhập với tài khoản cán bộ có thẩm quyền để sửa lịch!');
      setIsLoginModalOpen(true);
      return;
    }
    setEditingItem(item);
    setIsItemModalOpen(true);
  };

  // Filter items by search & leader
  const filteredItems = useMemo(() => {
    return activeSchedule.items.filter(item => {
      const matchesSearch = 
        !searchQuery ||
        item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.attendees.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.leader.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.preparingDepartment.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesLeader =
        !leaderFilter ||
        item.leader.toLowerCase().includes(leaderFilter.toLowerCase());

      return matchesSearch && matchesLeader;
    });
  }, [activeSchedule.items, searchQuery, leaderFilter]);

  // Week options list for the quick switcher bar
  const weekOptions = useMemo(() => {
    return getWeekOptions(activeSchedule.year, 10);
  }, [activeSchedule.year]);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans text-gray-900">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-gray-900/95 backdrop-blur-md text-white px-4 py-2.5 rounded-xl shadow-2xl border border-gray-700 text-xs font-semibold flex items-center gap-2 animate-in fade-in slide-in-from-bottom-3 duration-200 print:hidden">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Header with User Profile & Role Info */}
      <Header
        schedule={activeSchedule}
        weeksStore={weeksStore}
        activeWeekKey={activeWeekKey}
        currentUser={currentUser}
        onOpenUserManagementModal={() => setIsUserManagementOpen(true)}
        onOpenLoginModal={() => setIsLoginModalOpen(true)}
        onLogout={handleLogout}
        onSelectWeekKey={handleSelectWeekKey}
        onPrevWeek={handlePrevWeek}
        onNextWeek={handleNextWeek}
        onCurrentWeek={handleCurrentWeek}
        onOpenAddItemModal={handleOpenAddModal}
        onOpenCreateWeekModal={() => setIsCreateWeekModalOpen(true)}
        onOpenPrintModal={handleOpenPrintModal}
        onOpenTVModal={() => setIsTVModalOpen(true)}
        onOpenGoogleDriveModal={() => setIsDriveModalOpen(true)}
        onOpenZaloModal={handleOpenZaloModal}
        dueReminderCount={dueItemsCount}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        leaderFilter={leaderFilter}
        onLeaderFilterChange={setLeaderFilter}
      />

      {/* Quick Week Tabs Strip: Allows 1-click week switching */}
      <div className="bg-white border-b border-gray-200 shadow-2xs print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-between overflow-x-auto gap-2">
          <div className="flex items-center gap-1.5 shrink-0 text-xs font-bold text-gray-500 uppercase tracking-wider mr-2">
            <Calendar className="w-3.5 h-3.5 text-red-600" />
            <span>Chọn nhanh tuần:</span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-thin">
            {weekOptions.map(opt => {
              const isSelected = opt.key === activeWeekKey;
              const storedWeek = weeksStore[opt.key];
              const count = storedWeek?.items?.length ?? 0;

              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handleSelectWeekKey(opt.key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-red-700 text-white shadow-xs ring-2 ring-red-700 ring-offset-1'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <span>Tuần {opt.weekNumber}</span>
                  {count > 0 && (
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                      isSelected ? 'bg-red-900 text-white' : 'bg-gray-200 text-gray-800'
                    }`}>
                      {count}
                    </span>
                  )}
                  {opt.isCurrent && (
                    <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-yellow-300' : 'bg-green-500'}`} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick Add week action button */}
          <div className="shrink-0 pl-2 flex items-center gap-2">
            <button
              onClick={() => {
                if (!canEdit) {
                  showToast('Vui lòng đăng nhập tài khoản có thẩm quyền để tạo tuần mới!');
                  setIsLoginModalOpen(true);
                  return;
                }
                setIsCreateWeekModalOpen(true);
              }}
              type="button"
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 transition-colors shadow-2xs"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              <span>+ Thêm tuần mới</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className={`flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6 ${isPrintModalOpen ? 'print:hidden' : ''}`}>
        
        {/* Banner for Guest / Not Logged In */}
        {isGuest ? (
          <div className="bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 border border-amber-300 rounded-xl px-4 py-3.5 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-yellow-400 text-red-950 flex items-center justify-center shrink-0 font-bold shadow-xs border border-yellow-500">
                <ShieldAlert className="w-5 h-5 text-red-900" />
              </div>
              <div>
                <div className="font-bold text-sm text-gray-900 flex items-center gap-2">
                  <span>Chế độ Xem công cộng (Chưa đăng nhập)</span>
                  <span className="px-2 py-0.2 rounded-full text-[10px] bg-amber-200 text-amber-900 font-semibold border border-amber-300">
                    Chỉ đọc
                  </span>
                </div>
                <div className="text-gray-700 text-xs mt-0.5">
                  Chỉ cán bộ có <strong>tài khoản được phân quyền</strong> và nhập <strong>đúng mật khẩu</strong> mới có thể đăng nhập để thêm mới, chỉnh sửa hoặc nạp dữ liệu.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsLoginModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl bg-red-700 hover:bg-red-800 text-white shadow-xs transition-colors shrink-0"
            >
              <LogIn className="w-4 h-4" />
              <span>ĐĂNG NHẬP HỆ THỐNG NGAY</span>
            </button>
          </div>
        ) : currentUser.role === 'viewer' ? (
          <div className="bg-sky-50 border border-sky-200 rounded-xl px-4 py-3 text-xs text-sky-900 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-sky-100 flex items-center justify-center shrink-0 border border-sky-200">
                <Info className="w-4 h-4 text-sky-700" />
              </div>
              <div>
                <span className="font-bold">Đang xem dưới quyền Người xem (Viewer)</span>: Bạn có quyền xem lịch công tác đầy đủ, xuất in văn bản A4 và chiếu TV. Các thao tác sửa đổi hoặc thêm mới được bảo vệ quyền riêng tư.
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="shrink-0 px-3 py-1.5 text-xs font-bold bg-sky-700 text-white rounded-lg hover:bg-sky-800 transition-colors shadow-2xs inline-flex items-center gap-1.5"
              title="Đăng xuất khỏi phiên làm việc này"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Đăng xuất tài khoản</span>
            </button>
          </div>
        ) : null}

        {/* Active Week Status Info Bar */}
        <div className="bg-amber-50/90 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center shrink-0 border border-amber-300">
              <CalendarDays className="w-4 h-4 text-amber-800" />
            </div>
            <div>
              <div className="font-bold text-sm text-gray-900">
                Tuần thứ {activeSchedule.weekNumber} ({activeSchedule.startDate} — {activeSchedule.endDate})
              </div>
              <div className="text-gray-600 text-[11px] mt-0.5">
                Ngày tháng năm được tự động cập nhật theo niên lịch • Hiện có <strong className="text-red-700">{activeSchedule.items.length} nhiệm vụ</strong>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {canEdit && (
              <button
                type="button"
                onClick={handleResetCurrentWeek}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 transition-colors"
                title="Xóa trắng để cập nhật lại từ đầu cho tuần này"
              >
                <RotateCcw className="w-3 h-3 text-amber-700" />
                <span>Cập nhật mới từ đầu</span>
              </button>
            )}
            {canEdit && (
              <button
                type="button"
                onClick={() => setIsDriveModalOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-lg bg-red-700 text-white hover:bg-red-800 transition-colors shadow-2xs"
              >
                <Plus className="w-3 h-3" />
                <span>Nạp thêm dữ liệu</span>
              </button>
            )}
          </div>
        </div>

        {/* The Official Form View (8-column table conforming to Vietnamese Administrative standard) */}
        <OfficialFormView
          schedule={activeSchedule}
          displayItems={filteredItems}
          canEdit={canEdit}
          canAdmin={canAdmin}
          onEditItem={handleOpenEditModal}
          onDeleteItem={handleDeleteItem}
          onUpdateHeaderInfo={handleUpdateScheduleInfo}
          onResetWeek={handleResetCurrentWeek}
          onOpenDriveModal={() => setIsDriveModalOpen(true)}
          onOpenAddItemModal={handleOpenAddModal}
          onOpenPrintModal={handleOpenPrintModal}
          onOpenZaloReminder={handleOpenZaloModal}
          onAddItemForDate={(dateStr, session) => {
            if (!canEdit) {
              showToast('Vui lòng đăng nhập với tài khoản có thẩm quyền để thêm lịch!');
              setIsLoginModalOpen(true);
              return;
            }
            setEditingItem({
              id: '',
              date: dateStr,
              session: session,
              time: session === 'Sáng' ? '08h00' : '14h00',
              content: '',
              leader: DEFAULT_LEADERS[0].name + ', ' + DEFAULT_LEADERS[0].role,
              location: 'Phòng họp số 02 UBND xã Ba Tơ',
              preparingDepartment: 'Văn phòng HĐND và UBND xã',
              attendees: ''
            });
            setIsItemModalOpen(true);
          }}
        />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-4 text-center text-xs text-gray-500">
        <p className="font-bold text-gray-800">ỦY BAN NHÂN DÂN XÃ BA TƠ — TỈNH QUẢNG NGÃI</p>
        <p className="text-[11px] text-gray-500 mt-1">
          Hệ thống Quản lý và Trình chiếu Lịch công tác điện tử • Mẫu biểu theo Nghị định 30/2020/NĐ-CP
        </p>
        <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-red-50 text-red-800 border border-red-200 rounded-full text-[11px] font-semibold">
          <span>Quản trị hệ thống & Kỹ thuật: <strong>{SYSTEM_ADMIN_INFO.fullName}</strong></span>
          <span>•</span>
          <span>Hotline hỗ trợ: <strong className="font-mono">{SYSTEM_ADMIN_INFO.phone}</strong></span>
        </div>
      </footer>

      {/* Modals */}
      {isItemModalOpen && (
        <ScheduleItemModal
          isOpen={isItemModalOpen}
          onClose={() => {
            setIsItemModalOpen(false);
            setEditingItem(null);
          }}
          onSave={handleSaveItem}
          itemToEdit={editingItem}
          schedule={activeSchedule}
          weekStartDate={activeSchedule.startDate}
          weekEndDate={activeSchedule.endDate}
        />
      )}

      {isCreateWeekModalOpen && (
        <CreateNewWeekModal
          isOpen={isCreateWeekModalOpen}
          onClose={() => setIsCreateWeekModalOpen(false)}
          currentSchedule={activeSchedule}
          existingWeekKeys={Object.keys(weeksStore)}
          onCreateWeek={handleCreateWeek}
        />
      )}

      {isPrintModalOpen && (
        <PrintA4Modal
          isOpen={isPrintModalOpen}
          onClose={() => {
            setIsPrintModalOpen(false);
            setAutoPrintOnOpen(false);
          }}
          schedule={activeSchedule}
          autoPrint={autoPrintOnOpen}
        />
      )}

      {isTVModalOpen && (
        <TVSlideShowModal
          isOpen={isTVModalOpen}
          onClose={() => setIsTVModalOpen(false)}
          schedule={activeSchedule}
        />
      )}

      {isDriveModalOpen && (
        <GoogleDriveModal
          isOpen={isDriveModalOpen}
          onClose={() => setIsDriveModalOpen(false)}
          config={driveConfig}
          onSaveConfig={setDriveConfig}
          onImportItems={handleImportItems}
          activeWeekSchedule={activeSchedule}
          onLoadPresetWeek={handleLoadPresetWeek}
        />
      )}

      {/* User Management & RBAC Modal (Admin only) */}
      {isUserManagementOpen && (
        <UserManagementModal
          isOpen={isUserManagementOpen}
          onClose={() => setIsUserManagementOpen(false)}
          currentUser={currentUser}
          accounts={accounts}
          onUpdateAccounts={handleUpdateAccounts}
          onShowToast={showToast}
        />
      )}

      {/* Login / Switch Account Modal */}
      {isLoginModalOpen && (
        <LoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          currentUser={currentUser}
          accounts={accounts}
          onSelectUser={handleSelectUser}
          onLogout={handleLogout}
          onShowToast={showToast}
        />
      )}
      {/* Zalo 3-Hour Reminder Modal */}
      {isZaloModalOpen && (
        <ZaloReminderModal
          isOpen={isZaloModalOpen}
          onClose={() => {
            setIsZaloModalOpen(false);
            setZaloTargetItem(null);
          }}
          schedule={activeSchedule}
          leaders={leaders}
          onUpdateLeaders={setLeaders}
          config={zaloConfig}
          onUpdateConfig={setZaloConfig}
          logs={zaloLogs}
          onAddLog={(newLog) => setZaloLogs(prev => [newLog, ...prev])}
          onShowToast={showToast}
          targetItem={zaloTargetItem}
        />
      )}
    </div>
  );
}

export default App;
