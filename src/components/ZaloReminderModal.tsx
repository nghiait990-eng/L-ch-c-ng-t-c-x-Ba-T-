import React, { useState, useEffect } from 'react';
import { 
  X, 
  Bell, 
  Send, 
  Phone, 
  User, 
  Clock, 
  Calendar, 
  MapPin, 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  ExternalLink, 
  Settings, 
  Smartphone, 
  ShieldCheck, 
  Sparkles,
  Volume2,
  VolumeX,
  Edit2,
  Save,
  Plus,
  Trash2,
  MessageSquare
} from 'lucide-react';
import { WeekSchedule, ScheduleItem, LeaderPreset, ZaloReminderConfig, ZaloReminderLog } from '../types/schedule';
import { 
  getItemReminderStatus, 
  matchLeaderInfo, 
  buildZaloReminderText, 
  getZaloChatUrl,
  requestNotificationPermission,
  triggerDesktopNotification
} from '../utils/reminderUtils';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  schedule: WeekSchedule;
  leaders: LeaderPreset[];
  onUpdateLeaders: (leaders: LeaderPreset[]) => void;
  config: ZaloReminderConfig;
  onUpdateConfig: (config: ZaloReminderConfig) => void;
  logs: ZaloReminderLog[];
  onAddLog: (log: ZaloReminderLog) => void;
  onShowToast: (msg: string) => void;
  targetItem?: ScheduleItem | null;
}

export const ZaloReminderModal: React.FC<Props> = ({
  isOpen,
  onClose,
  schedule,
  leaders,
  onUpdateLeaders,
  config,
  onUpdateConfig,
  logs,
  onAddLog,
  onShowToast,
  targetItem
}) => {
  const [activeTab, setActiveTab] = useState<'reminders' | 'contacts' | 'settings' | 'logs'>('reminders');
  const [selectedItem, setSelectedItem] = useState<ScheduleItem | null>(targetItem || null);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [editingLeader, setEditingLeader] = useState<LeaderPreset | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Real-time clock update every 30 seconds
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (targetItem) {
      setSelectedItem(targetItem);
      setActiveTab('reminders');
    }
  }, [targetItem]);

  if (!isOpen) return null;

  // Compute status for all schedule items in the current week
  const itemsWithStatus = schedule.items.map(item => {
    const status = getItemReminderStatus(item, currentTime, config.leadTimeHours, schedule.year);
    const matchedLeader = matchLeaderInfo(item.leader, leaders);
    return {
      item,
      status,
      leader: matchedLeader
    };
  });

  // Filter items that are due for the 3-hour reminder
  const dueItems = itemsWithStatus.filter(i => i.status.isDueForReminder);
  const upcomingItems = itemsWithStatus.filter(i => !i.status.isPast);

  // Send Zalo Reminder Handler
  const handleSendZalo = (item: ScheduleItem, leader?: LeaderPreset) => {
    const phone = leader?.phone || '0981981456';
    const status = getItemReminderStatus(item, currentTime, config.leadTimeHours, schedule.year);
    const message = buildZaloReminderText(item, leader, config.leadTimeHours, status.timeLabel);

    // Copy formatted official reminder to clipboard
    try {
      navigator.clipboard.writeText(message);
      setCopiedMessageId(item.id);
      setTimeout(() => setCopiedMessageId(null), 3000);
    } catch (e) {
      console.error('Clipboard copy error', e);
    }

    // Add to activity logs
    onAddLog({
      id: 'log-' + Date.now(),
      itemId: item.id,
      itemContent: item.content,
      leaderName: leader ? leader.name : item.leader,
      leaderPhone: phone,
      meetingTime: item.time,
      meetingDate: item.date,
      remindTime: new Date().toLocaleTimeString('vi-VN') + ' ' + new Date().toLocaleDateString('vi-VN'),
      status: 'sent',
      note: `Đã kích hoạt gửi Zalo trước giờ họp (${status.timeLabel})`
    });

    onShowToast(`Đã sao chép tin nhắn mẫu và mở Zalo đến SĐT ${phone} của ${leader?.name || item.leader}!`);

    // Open Zalo chat
    const zaloUrl = getZaloChatUrl(phone);
    window.open(zaloUrl, '_blank');
  };

  const handleCopyMessage = (item: ScheduleItem, leader?: LeaderPreset) => {
    const status = getItemReminderStatus(item, currentTime, config.leadTimeHours, schedule.year);
    const message = buildZaloReminderText(item, leader, config.leadTimeHours, status.timeLabel);
    navigator.clipboard.writeText(message);
    setCopiedMessageId(item.id);
    setTimeout(() => setCopiedMessageId(null), 2500);
    onShowToast('Đã sao chép nội dung tin nhắn nhắc lịch vào bộ nhớ tạm!');
  };

  const handleSaveLeader = () => {
    if (!editingLeader) return;
    const updated = leaders.map(l => l.id === editingLeader.id ? editingLeader : l);
    onUpdateLeaders(updated);
    setEditingLeader(null);
    onShowToast(`Đã cập nhật số điện thoại Zalo của ${editingLeader.name}!`);
  };

  const handleRequestPush = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      onUpdateConfig({ ...config, browserNotification: true });
      triggerDesktopNotification(
        '🔔 Đã bật thông báo nhắc lịch công tác Zalo',
        'Hệ thống sẽ tự động nhắc nhở trên màn hình khi gần đến giờ họp trước 3 giờ đồng hồ!'
      );
      onShowToast('Đã kích hoạt quyền nhận thông báo trên trình duyệt thành công!');
    } else {
      onShowToast('Trình duyệt chưa được cấp quyền thông báo. Vui lòng cho phép trong cài đặt trình duyệt.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 print:hidden">
      <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full overflow-hidden border border-gray-200 flex flex-col max-h-[92vh]">
        
        {/* Modal Top Header with Zalo Brand Style */}
        <div className="bg-gradient-to-r from-blue-700 via-blue-800 to-indigo-900 text-white px-6 py-4 flex items-center justify-between shadow-md shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-2xl bg-white text-blue-700 flex items-center justify-center font-black text-xl shadow-inner border-2 border-yellow-300">
              Z
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base sm:text-lg">
                  NHẮC LỊCH CÔNG TÁC QUA ZALO ĐIỆN THOẠI
                </span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-yellow-400 text-blue-950 uppercase shadow-2xs">
                  Trước 3 Giờ
                </span>
              </div>
              <p className="text-xs text-blue-100 mt-0.5">
                Tự động phát hiện và gửi thông báo nhắc nhở Người chủ trì qua Zalo điện thoại trước giờ họp 3h đồng hồ
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-blue-200 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors"
            title="Đóng cửa sổ"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Tabs Bar */}
        <div className="bg-gray-100 px-6 py-2.5 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3 shrink-0 text-xs">
          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => setActiveTab('reminders')}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'reminders'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-gray-700 hover:bg-gray-200 border border-gray-200'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span>Lịch cần nhắc Zalo</span>
              {dueItems.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-red-500 text-white animate-pulse">
                  {dueItems.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('contacts')}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'contacts'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-gray-700 hover:bg-gray-200 border border-gray-200'
              }`}
            >
              <Smartphone className="w-4 h-4" />
              <span>Danh bạ Zalo Lãnh đạo ({leaders.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'settings'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-gray-700 hover:bg-gray-200 border border-gray-200'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>Cài đặt thông báo & Zalo OA</span>
            </button>

            <button
              onClick={() => setActiveTab('logs')}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'logs'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-gray-700 hover:bg-gray-200 border border-gray-200'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Nhật ký đã nhắc ({logs.length})</span>
            </button>
          </div>

          <div className="flex items-center gap-2 text-gray-600 text-[11px] font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span>Hệ thống theo dõi thời gian thực: <strong>Trước {config.leadTimeHours} giờ</strong></span>
          </div>
        </div>

        {/* Modal Main Body Content */}
        <div className="p-6 overflow-y-auto flex-1 bg-gray-50/50 space-y-5">
          
          {/* TAB 1: REMINDERS LIST */}
          {activeTab === 'reminders' && (
            <div className="space-y-4">
              
              {/* Alert banner if items are in the 3h window */}
              {dueItems.length > 0 ? (
                <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-4 text-amber-950 flex flex-wrap items-center justify-between gap-3 shadow-xs animate-in fade-in">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-400 text-amber-950 flex items-center justify-center shrink-0 font-bold shadow-xs">
                      <Bell className="w-5 h-5 text-red-700 animate-bounce" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-red-900">
                        CÓ {dueItems.length} CUỘC HỌP SẮP DIỄN RA TRONG VÒNG {config.leadTimeHours} GIỜ TỚI!
                      </div>
                      <div className="text-xs text-amber-900 mt-0.5">
                        Đã đến thời điểm gửi thông báo nhắc lịch cho các đồng chí Lãnh đạo chủ trì qua Zalo điện thoại.
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        dueItems.forEach(i => handleSendZalo(i.item, i.leader));
                      }}
                      className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-md transition-all flex items-center gap-1.5"
                    >
                      <Send className="w-4 h-4" />
                      <span>Gửi nhắc Zalo cho tất cả</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-3.5 text-xs text-blue-950 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0" />
                    <span>
                      Hệ thống đang chạy nền kiểm tra liên tục. Các cuộc họp khi còn cách <strong>{config.leadTimeHours} giờ đồng hồ</strong> sẽ tự động được cảnh báo và chuẩn bị tin nhắn gửi đến Zalo Lãnh đạo.
                    </span>
                  </div>
                </div>
              )}

              {/* List of Meetings this week */}
              <div className="space-y-3">
                <div className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center justify-between">
                  <span>Danh sách lịch họp tuần thứ {schedule.weekNumber} ({schedule.startDate} - {schedule.endDate})</span>
                  <span className="text-gray-500 font-normal">Tổng số: {schedule.items.length} lịch</span>
                </div>

                {schedule.items.length === 0 ? (
                  <div className="bg-white p-8 rounded-2xl border border-gray-200 text-center text-gray-500 text-xs">
                    Tuần này chưa có lịch công tác nào.
                  </div>
                ) : (
                  schedule.items.map(item => {
                    const status = getItemReminderStatus(item, currentTime, config.leadTimeHours, schedule.year);
                    const leader = matchLeaderInfo(item.leader, leaders);
                    const isDue = status.isDueForReminder;
                    const phone = leader?.phone || '0981981456';

                    return (
                      <div
                        key={item.id}
                        className={`bg-white rounded-2xl p-4 border transition-all shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
                          isDue 
                            ? 'border-2 border-red-500 bg-red-50/20 ring-2 ring-red-400/20' 
                            : 'border-gray-200 hover:border-blue-300'
                        }`}
                      >
                        {/* Time & Session */}
                        <div className="flex items-center md:flex-col md:items-start gap-2.5 md:w-32 shrink-0">
                          <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase ${
                            item.session === 'Sáng' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {item.session} • {item.time}
                          </span>
                          <span className="text-xs font-semibold text-gray-800">
                            {item.date.split('\n')[0]}
                          </span>
                          {/* Countdown badge */}
                          {status.timeLabel && (
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isDue 
                                ? 'bg-red-600 text-white animate-pulse' 
                                : status.isPast 
                                  ? 'bg-gray-100 text-gray-600' 
                                  : 'bg-emerald-100 text-emerald-800'
                            }`}>
                              {isDue && '🔔 '}{status.timeLabel}
                            </span>
                          )}
                        </div>

                        {/* Content & Details */}
                        <div className="flex-1 space-y-1.5 min-w-0">
                          <div className="font-bold text-sm text-gray-900 leading-snug">
                            {item.content}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                            {/* Leader with Zalo Phone */}
                            <div className="flex items-center gap-1.5 text-blue-900 font-semibold bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-200">
                              <User className="w-3.5 h-3.5 text-blue-700" />
                              <span>Chủ trì: {leader?.name || item.leader}</span>
                              <span className="text-gray-400">•</span>
                              <span className="font-mono text-emerald-700 font-bold flex items-center gap-1">
                                <Phone className="w-3 h-3" />
                                {phone}
                              </span>
                            </div>

                            <div className="flex items-center gap-1 text-gray-600">
                              <MapPin className="w-3.5 h-3.5 text-gray-400" />
                              <span>{item.location}</span>
                            </div>
                          </div>

                          {item.note && (
                            <div className="text-[11px] text-amber-800 italic bg-amber-50/60 px-2 py-0.5 rounded border border-amber-200 inline-block">
                              Ghi chú: {item.note}
                            </div>
                          )}
                        </div>

                        {/* Actions for this item */}
                        <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                          {/* Copy Message */}
                          <button
                            type="button"
                            onClick={() => handleCopyMessage(item, leader)}
                            className="px-2.5 py-1.5 text-xs font-semibold rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 transition-colors flex items-center gap-1"
                            title="Sao chép nội dung tin nhắn nhắc lịch"
                          >
                            <Copy className="w-3.5 h-3.5 text-gray-500" />
                            <span>{copiedMessageId === item.id ? 'Đã chép!' : 'Chép tin'}</span>
                          </button>

                          {/* Send Zalo Button */}
                          <button
                            type="button"
                            onClick={() => handleSendZalo(item, leader)}
                            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl text-white transition-all shadow-xs flex items-center gap-1.5 active:scale-95 cursor-pointer ${
                              isDue
                                ? 'bg-red-600 hover:bg-red-700 ring-2 ring-red-400'
                                : 'bg-blue-600 hover:bg-blue-700'
                            }`}
                            title={`Mở Zalo và gửi tin nhắc đến số ${phone} của ${leader?.name || item.leader}`}
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{isDue ? 'Nhắc Zalo ngay (Trước 3h)' : 'Gửi Zalo'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 2: LEADERS DIRECTORY WITH ZALO PHONES */}
          {activeTab === 'contacts' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">
                    DANH BẠ SỐ ĐIỆN THOẠI ZALO CỦA LÃNH ĐẠO CHỦ TRÌ
                  </h3>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Số điện thoại này được dùng để hệ thống tự động kết nối Zalo và gửi tin nhắn nhắc họp trước 3 giờ đồng hồ.
                  </p>
                </div>
              </div>

              {/* Leader Edit Form Drawer */}
              {editingLeader && (
                <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 space-y-3">
                  <div className="text-xs font-bold text-blue-900 uppercase">
                    Chỉnh sửa thông tin Zalo Lãnh đạo
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Họ và tên:</label>
                      <input
                        type="text"
                        value={editingLeader.name}
                        onChange={(e) => setEditingLeader({ ...editingLeader, name: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-gray-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-gray-700 mb-1">Chức vụ / Đơn vị:</label>
                      <input
                        type="text"
                        value={editingLeader.role}
                        onChange={(e) => setEditingLeader({ ...editingLeader, role: e.target.value })}
                        className="w-full px-3 py-1.5 rounded-lg border border-gray-300 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-blue-900 mb-1">Số điện thoại Zalo (*):</label>
                      <input
                        type="text"
                        value={editingLeader.phone}
                        onChange={(e) => setEditingLeader({ ...editingLeader, phone: e.target.value })}
                        placeholder="0981981456"
                        className="w-full px-3 py-1.5 rounded-lg border border-blue-300 bg-white font-mono font-bold text-blue-950"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingLeader(null)}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                    >
                      Hủy bỏ
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveLeader}
                      className="px-4 py-1.5 text-xs font-bold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-1.5"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Lưu số điện thoại</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Leaders Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {leaders.map(l => (
                  <div 
                    key={l.id}
                    className="bg-white rounded-2xl p-4 border border-gray-200 hover:border-blue-300 transition-all shadow-xs flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-800 font-black flex items-center justify-center text-sm shrink-0 border border-blue-200">
                        {l.name.replace(/Đ\/c\s*/i, '').charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-gray-900 truncate">
                          {l.name}
                        </div>
                        <div className="text-xs text-gray-600">
                          {l.role} {l.department ? `• ${l.department}` : ''}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-emerald-700 font-bold font-mono mt-0.5">
                          <Phone className="w-3.5 h-3.5" />
                          <span>Zalo: {l.phone}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1.5 shrink-0">
                      {/* Test Zalo link */}
                      <a
                        href={getZaloChatUrl(l.phone)}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors"
                        title="Mở Zalo của Lãnh đạo này"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </a>
                      <button
                        onClick={() => setEditingLeader(l)}
                        className="p-2 rounded-xl border border-gray-200 text-gray-600 hover:text-blue-700 hover:bg-gray-50 transition-colors"
                        title="Sửa số điện thoại Zalo"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: SETTINGS & AUTOMATION */}
          {activeTab === 'settings' && (
            <div className="space-y-4 text-xs text-gray-800">
              
              {/* Lead Time Config Card */}
              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div className="flex items-center space-x-2">
                    <Clock className="w-5 h-5 text-blue-600" />
                    <div>
                      <span className="font-bold text-sm text-gray-900 block">
                        Cấu hình mốc thời gian nhắc lịch
                      </span>
                      <span className="text-[11px] text-gray-500">
                        Thời gian hệ thống bắt đầu quét và kích hoạt cảnh báo nhắc nhở trước khi cuộc họp diễn ra
                      </span>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-blue-100 text-blue-800 border border-blue-200">
                    Hiện tại: Trước {config.leadTimeHours} giờ
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[1, 2, 3, 5].map(hours => (
                    <button
                      key={hours}
                      type="button"
                      onClick={() => {
                        onUpdateConfig({ ...config, leadTimeHours: hours });
                        onShowToast(`Đã đổi mốc nhắc lịch sang: Trước ${hours} giờ đồng hồ!`);
                      }}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        config.leadTimeHours === hours
                          ? 'border-2 border-blue-600 bg-blue-50 font-bold text-blue-900 shadow-xs'
                          : 'border-gray-200 hover:bg-gray-50 text-gray-700'
                      }`}
                    >
                      <div className="text-base font-black">Trước {hours} giờ</div>
                      <div className="text-[10px] text-gray-500 mt-0.5">
                        {hours === 3 ? '(Khuyên dùng - Chuẩn)' : `Cách ${hours} tiếng`}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Sound & Web Notification */}
              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs space-y-3">
                <div className="font-bold text-sm text-gray-900 flex items-center gap-2">
                  <Bell className="w-4 h-4 text-amber-600" />
                  <span>Chuông báo và Thông báo đẩy trên trình duyệt</span>
                </div>
                
                <div className="space-y-3 pt-1">
                  <label className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-200 cursor-pointer">
                    <div>
                      <div className="font-bold text-gray-900">Bật chuông âm thanh khi đến mốc 3 giờ</div>
                      <div className="text-gray-500 text-[11px]">Phát âm thanh cảnh báo cán bộ văn phòng để gửi Zalo cho Lãnh đạo</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={config.soundAlert}
                      onChange={(e) => onUpdateConfig({ ...config, soundAlert: e.target.checked })}
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                  </label>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-200">
                    <div>
                      <div className="font-bold text-gray-900">Thông báo đẩy trên màn hình máy tính (Web Notification)</div>
                      <div className="text-gray-500 text-[11px]">Nhận thông báo nổi ngay cả khi bạn đang mở tab hoặc cửa sổ làm việc khác</div>
                    </div>
                    <button
                      type="button"
                      onClick={handleRequestPush}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-xs shadow-2xs"
                    >
                      Kích hoạt thông báo
                    </button>
                  </div>
                </div>
              </div>

              {/* Automated Webhook / Zalo OA Setup */}
              <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-xs space-y-3">
                <div className="font-bold text-sm text-gray-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Tích hợp Zalo Official Account (Zalo OA) / Webhook gửi tự động</span>
                </div>
                <p className="text-gray-600 leading-relaxed text-xs">
                  Cơ quan có thể cấu hình tài khoản <strong>Zalo Official Account UBND xã Ba Tơ</strong> (hoặc Zalo ZNS / SMS Brandname) để hệ thống tự động bắn tin nhắn trực tiếp đến Zalo số điện thoại của Lãnh đạo đúng 3 tiếng trước giờ họp:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">ID Zalo Official Account (OA ID):</label>
                    <input
                      type="text"
                      value={config.zaloOaId || ''}
                      onChange={(e) => onUpdateConfig({ ...config, zaloOaId: e.target.value })}
                      placeholder="UBND-BATO-OA-2026"
                      className="w-full px-3 py-1.5 rounded-lg border border-gray-300 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">Webhook URL / API Endpoint gửi tự động:</label>
                    <input
                      type="text"
                      value={config.webhookUrl || ''}
                      onChange={(e) => onUpdateConfig({ ...config, webhookUrl: e.target.value })}
                      placeholder="https://api.zalo.me/v2.0/oa/message/cs..."
                      className="w-full px-3 py-1.5 rounded-lg border border-gray-300 bg-white font-mono text-[11px]"
                    />
                  </div>
                </div>
                <div className="text-[11px] text-gray-500 italic mt-1">
                  * Hỗ trợ chuẩn API Zalo OA, Webhook ZNS, Telegram Bot và SMS Brandname của các nhà mạng viễn thông.
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: LOGS & HISTORY */}
          {activeTab === 'logs' && (
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-800 uppercase">Nhật ký các lần gửi thông báo nhắc lịch</span>
                <span className="text-gray-500">{logs.length} bản ghi</span>
              </div>

              {logs.length === 0 ? (
                <div className="bg-white p-8 rounded-2xl border border-gray-200 text-center text-gray-500">
                  Chưa có lượt gửi thông báo nhắc nhở nào trong phiên làm việc này.
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs divide-y divide-gray-100">
                  {logs.map(log => (
                    <div key={log.id} className="p-3.5 flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="font-bold text-gray-900 text-xs">
                          {log.itemContent}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-600">
                          <span className="text-blue-700 font-semibold">Chủ trì: {log.leaderName}</span>
                          <span>•</span>
                          <span className="font-mono text-emerald-700 font-bold">SĐT: {log.leaderPhone}</span>
                          <span>•</span>
                          <span>Giờ họp: {log.meetingTime}, {log.meetingDate}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Đã gửi Zalo</span>
                        </span>
                        <div className="text-[10px] text-gray-400 mt-1">
                          Lúc: {log.remindTime}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Modal Bottom Bar */}
        <div className="bg-gray-100 px-6 py-3.5 border-t border-gray-200 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-600 shrink-0">
          <div className="flex items-center gap-2 text-blue-900 font-medium">
            <Smartphone className="w-4 h-4 text-blue-700 shrink-0" />
            <span>Hệ thống nhắc Zalo: Liên kết trực tiếp qua SĐT Lãnh đạo hoặc Zalo OA UBND Xã Ba Tơ</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-900 text-white font-bold transition-colors shadow-xs"
            >
              Đóng
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
