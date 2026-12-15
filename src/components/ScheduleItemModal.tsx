import React, { useState, useEffect } from 'react';
import { 
  X, 
  Clock, 
  MapPin, 
  User, 
  Building2, 
  Users, 
  CheckCircle2, 
  Calendar,
  AlertCircle,
  Sparkles,
  Loader2,
  FileText
} from 'lucide-react';
import { ScheduleItem, WeekSchedule } from '../types/schedule';
import { DEFAULT_LEADERS, DEFAULT_LOCATIONS, DEFAULT_DEPARTMENTS } from '../data/initialData';
import { getWeekDates } from '../utils/dateUtils';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: ScheduleItem) => void;
  itemToEdit?: ScheduleItem | null;
  initialItem?: ScheduleItem | null;
  schedule?: WeekSchedule;
  weekStartDate?: string;
  weekEndDate?: string;
}

export const ScheduleItemModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSave,
  itemToEdit,
  initialItem,
  schedule,
  weekStartDate = '27/10/2026',
  weekEndDate = '02/11/2026'
}) => {
  const activeInitial = itemToEdit || initialItem;

  // Compute exact 7 days of this active week dynamically from calendar
  const weekInfo = React.useMemo(() => {
    const year = schedule?.year || 2026;
    const weekNum = schedule?.weekNumber || 44;
    return getWeekDates(year, weekNum);
  }, [schedule?.year, schedule?.weekNumber]);

  const dateOptions = weekInfo.days.map(d => d.fullLabel);

  const [date, setDate] = useState(dateOptions[0] || 'Thứ Hai, 27/10/2026');
  const [session, setSession] = useState<'Sáng' | 'Chiều'>('Sáng');
  const [time, setTime] = useState('08h00');
  const [content, setContent] = useState('');
  const [leader, setLeader] = useState('Đ/c Đinh Trọng Thành, CT. UBND xã');
  const [location, setLocation] = useState('Phòng họp số 02 UBND xã Ba Tơ');
  const [preparingDepartment, setPreparingDepartment] = useState('Văn phòng HĐND và UBND xã');
  const [attendees, setAttendees] = useState('- Đ/c Đinh Trọng Thành, CT. UBND xã\n- Theo Giấy mời');
  const [note, setNote] = useState('');
  
  // 2-second direct loading progress feedback state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (activeInitial) {
      setDate(activeInitial.date || dateOptions[0]);
      setSession(activeInitial.session || 'Sáng');
      setTime(activeInitial.time || '08h00');
      setContent(activeInitial.content || '');
      setLeader(activeInitial.leader || activeInitial.host || DEFAULT_LEADERS[0].name + ', ' + DEFAULT_LEADERS[0].role);
      setLocation(activeInitial.location || DEFAULT_LOCATIONS[0].name);
      setPreparingDepartment(activeInitial.preparingDepartment || activeInitial.unit || DEFAULT_DEPARTMENTS[0].name);
      setAttendees(activeInitial.attendees || activeInitial.components || '');
      setNote(activeInitial.note || '');
    } else {
      setDate(dateOptions[0] || 'Thứ Hai');
      setSession('Sáng');
      setTime('08h00');
      setContent('');
      setLeader(DEFAULT_LEADERS[0].name + ', ' + DEFAULT_LEADERS[0].role);
      setLocation(DEFAULT_LOCATIONS[0].name);
      setPreparingDepartment(DEFAULT_DEPARTMENTS[0].name);
      setAttendees('- Đ/c Đinh Trọng Thành, CT. UBND xã\n- Theo Giấy mời');
      setNote('');
    }
    setValidationError('');
    setIsSubmitting(false);
    setLoadingProgress(0);
  }, [activeInitial, isOpen, weekInfo]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!content.trim()) {
      setValidationError('Vui lòng nhập nội dung công việc');
      return;
    }

    if (!leader.trim()) {
      setValidationError('Vui lòng chọn hoặc nhập người chủ trì / chỉ đạo');
      return;
    }

    if (!location.trim()) {
      setValidationError('Vui lòng chọn hoặc nhập địa điểm làm việc');
      return;
    }

    setValidationError('');
    setIsSubmitting(true);
    setLoadingProgress(10);
    setLoadingMessage('Đang kiểm tra và chuẩn hóa dữ liệu biểu mẫu...');

    // Progress step 1 at 600ms
    const t1 = setTimeout(() => {
      setLoadingProgress(55);
      setLoadingMessage('Đang nạp trực tiếp vào lịch công tác điện tử...');
    }, 600);

    // Progress step 2 at 1400ms
    const t2 = setTimeout(() => {
      setLoadingProgress(92);
      setLoadingMessage('Hoàn tất lưu trữ! Đang cập nhật hệ thống...');
    }, 1400);

    // Complete exactly around 2 seconds (2000ms)
    const t3 = setTimeout(() => {
      setLoadingProgress(100);
      const newItem: ScheduleItem = {
        id: activeInitial?.id || `item-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        date,
        session,
        time: time.trim() || '08h00',
        content: content.trim(),
        leader: leader.trim(),
        host: leader.trim(),
        location: location.trim(),
        preparingDepartment: preparingDepartment.trim(),
        unit: preparingDepartment.trim(),
        attendees: attendees.trim(),
        components: attendees.trim(),
        note: note.trim()
      };

      onSave(newItem);
    }, 2000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-gray-200 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-red-700 via-red-800 to-red-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <Calendar className="w-5 h-5 text-yellow-300" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-snug">
                {activeInitial ? 'Chỉnh sửa lịch công tác' : `Thêm mới lịch công tác Tuần ${schedule?.weekNumber || ''}`}
              </h3>
              <p className="text-red-200 text-xs">
                Ngày tự động theo lịch: {weekInfo.startDate} - {weekInfo.endDate}
              </p>
            </div>
          </div>
          {!isSubmitting && (
            <button
              onClick={onClose}
              type="button"
              className="text-red-200 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* 2-Second Loading Overlay */}
        {isSubmitting && (
          <div className="p-8 text-center bg-white space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-red-50 flex items-center justify-center border-4 border-red-100">
              <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
            </div>
            <div>
              <h4 className="text-base font-bold text-gray-800 mb-1">
                Đang nạp trực tiếp dữ liệu lên hệ thống...
              </h4>
              <p className="text-xs text-gray-500 font-medium">
                {loadingMessage}
              </p>
            </div>

            {/* Progress bar (2s total) */}
            <div className="w-full max-w-md mx-auto bg-gray-100 h-2.5 rounded-full overflow-hidden border border-gray-200">
              <div 
                className="bg-gradient-to-r from-red-600 to-emerald-500 h-full transition-all duration-500 ease-out rounded-full"
                style={{ width: `${loadingProgress}%` }}
              />
            </div>
            <div className="text-[11px] text-gray-400 font-mono">
              Tiến trình: {loadingProgress}% (Chuẩn hóa tự động)
            </div>
          </div>
        )}

        {/* Main Form */}
        {!isSubmitting && (
          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 max-h-[82vh] overflow-y-auto">
            
            {validationError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            {/* Row 1: Ngày (Tự động theo lịch tuần) & Buổi & Giờ */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  1. Thứ / ngày (Tự động theo tuần) <span className="text-red-500">*</span>
                </label>
                <select
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full text-xs px-2.5 py-2 rounded-lg border border-gray-300 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-white font-medium text-gray-800"
                >
                  {weekInfo.days.map(d => (
                    <option key={d.dateStr} value={d.fullLabel}>
                      {d.fullLabel}
                    </option>
                  ))}
                </select>
                
                {/* Quick day button chips */}
                <div className="mt-1 flex flex-wrap gap-1">
                  {weekInfo.days.map(d => (
                    <button
                      key={d.dateStr}
                      type="button"
                      onClick={() => setDate(d.fullLabel)}
                      className={`text-[10px] px-1.5 py-0.5 rounded transition-colors ${
                        date === d.fullLabel
                          ? 'bg-red-700 text-white font-bold'
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                      }`}
                    >
                      {d.dayName} ({d.dateStr.slice(0, 5)})
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  2. Buổi <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSession('Sáng');
                      if (time === '14h00') setTime('08h00');
                    }}
                    className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                      session === 'Sáng'
                        ? 'bg-red-700 text-white border-red-700 shadow-xs'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    Sáng
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSession('Chiều');
                      if (time === '08h00') setTime('14h00');
                    }}
                    className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                      session === 'Chiều'
                        ? 'bg-red-700 text-white border-red-700 shadow-xs'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    Chiều
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  3. Giờ làm việc <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Clock className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    placeholder="08h00 hoặc 14h00"
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-gray-300 focus:ring-1 focus:ring-red-600 focus:border-red-600"
                  />
                </div>
                <div className="mt-1 flex gap-1">
                  {['08h00', '08h30', '14h00', '15h00'].map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTime(t)}
                      className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 hover:bg-gray-200 text-gray-700"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Row 2: Nội dung công việc */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                4. Nội dung công việc <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={2}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Nhập nội dung hội nghị, cuộc họp, buổi kiểm tra hoặc đi cơ sở..."
                className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:ring-1 focus:ring-red-600 focus:border-red-600"
                required
              />
            </div>

            {/* Row 3: Chủ trì / Chỉ đạo */}
            <div className="bg-red-50/50 p-3 rounded-xl border border-red-100">
              <label className="block text-xs font-bold text-gray-800 mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-red-600" />
                  5. Chủ trì / Chỉ đạo:
                </span>
                <span className="text-[11px] text-gray-500 font-normal">Kích chọn nhanh hoặc tự điền</span>
              </label>

              {/* Quick leader selection chips */}
              <div className="flex flex-wrap gap-1.5 mb-2">
                {DEFAULT_LEADERS.map((ld) => {
                  const fullStr = `${ld.name}, ${ld.role}`;
                  const isSelected = leader === fullStr || leader.includes(ld.name);
                  return (
                    <button
                      key={ld.id}
                      type="button"
                      onClick={() => setLeader(fullStr)}
                      className={`text-xs px-2.5 py-1 rounded-lg border transition-all flex items-center gap-1 ${
                        isSelected
                          ? 'bg-red-700 text-white border-red-700 font-bold shadow-2xs'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-red-400 hover:text-red-700'
                      }`}
                    >
                      <span>{ld.name} ({ld.role})</span>
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                value={leader}
                onChange={(e) => setLeader(e.target.value)}
                placeholder="Nhập hoặc chỉnh sửa tên lãnh đạo chủ trì..."
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-gray-300 focus:ring-1 focus:ring-red-600 focus:border-red-600 bg-white"
              />
            </div>

            {/* Row 4: Địa điểm */}
            <div className="bg-blue-50/40 p-3 rounded-xl border border-blue-100">
              <label className="block text-xs font-bold text-gray-800 mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-blue-600" />
                  6. Địa điểm làm việc:
                </span>
                <span className="text-[11px] text-gray-500 font-normal">Kích chọn nhanh hoặc tự sửa</span>
              </label>

              {/* Quick location chips */}
              <div className="flex flex-wrap gap-1.5 mb-2">
                {DEFAULT_LOCATIONS.map((loc) => {
                  const isSelected = location === loc.name;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => setLocation(loc.name)}
                      className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                        isSelected
                          ? 'bg-blue-700 text-white border-blue-700 font-bold shadow-2xs'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400 hover:text-blue-700'
                      }`}
                    >
                      {loc.name}
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Nhập hoặc chỉnh sửa địa điểm..."
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-gray-300 focus:ring-1 focus:ring-blue-600 focus:border-blue-600 bg-white"
              />
            </div>

            {/* Row 5: Cơ quan chuẩn bị */}
            <div className="bg-emerald-50/40 p-3 rounded-xl border border-emerald-100">
              <label className="block text-xs font-bold text-gray-800 mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                  7. Cơ quan chuẩn bị:
                </span>
                <span className="text-[11px] text-gray-500 font-normal">Kích chọn nhanh hoặc tự sửa</span>
              </label>

              {/* Quick department chips */}
              <div className="flex flex-wrap gap-1.5 mb-2">
                {DEFAULT_DEPARTMENTS.map((dept) => {
                  const isSelected = preparingDepartment === dept.name;
                  return (
                    <button
                      key={dept.id}
                      type="button"
                      onClick={() => setPreparingDepartment(dept.name)}
                      className={`text-xs px-2 py-1 rounded-lg border transition-all ${
                        isSelected
                          ? 'bg-emerald-700 text-white border-emerald-700 font-bold shadow-2xs'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-emerald-400 hover:text-emerald-700'
                      }`}
                    >
                      {dept.name}
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                value={preparingDepartment}
                onChange={(e) => setPreparingDepartment(e.target.value)}
                placeholder="Nhập tên cơ quan chuẩn bị tài liệu..."
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-gray-300 focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 bg-white"
              />
            </div>

            {/* Row 6: Thành phần tham dự */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-gray-500" />
                8. Thành phần tham dự:
              </label>
              <textarea
                rows={2}
                value={attendees}
                onChange={(e) => setAttendees(e.target.value)}
                placeholder="- Đ/c Đinh Trọng Thành, CT. UBND xã&#10;- Theo Giấy mời..."
                className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:ring-1 focus:ring-red-600 focus:border-red-600"
              />
            </div>

            {/* Row 7: Ghi chú công tác */}
            <div className="bg-amber-50/40 p-3 rounded-xl border border-amber-200/80">
              <label className="block text-xs font-bold text-gray-800 mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-amber-600" />
                  9. Ghi chú (cột Ghi chú trong biểu mẫu):
                </span>
                <span className="text-[11px] text-gray-500 font-normal">Tùy chọn</span>
              </label>

              {/* Quick suggestion chips */}
              <div className="flex flex-wrap gap-1.5 mb-2">
                {[
                  'Chuẩn bị tài liệu báo cáo',
                  'Mời các đơn vị liên quan',
                  'Xe ô tô cơ quan',
                  'Trang phục chỉnh tề',
                  'Họp trực tuyến',
                  'Đi cơ sở'
                ].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setNote(prev => prev ? `${prev}; ${chip}` : chip)}
                    className="text-[11px] px-2 py-0.5 rounded bg-white hover:bg-amber-100 text-amber-900 border border-amber-200 transition-colors"
                  >
                    + {chip}
                  </button>
                ))}
              </div>

              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Nhập ghi chú (VD: Chuẩn bị máy chiếu, xe đưa đón, thành phần mang theo tài liệu...)"
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-gray-300 focus:ring-1 focus:ring-amber-600 focus:border-amber-600 bg-white"
              />
            </div>

            {/* Submit buttons */}
            <div className="pt-3 border-t border-gray-200 flex items-center justify-between">
              <span className="text-[11px] text-gray-400 italic">
                * Tải lên trực tiếp sau 2 giây chuẩn hóa
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-red-700 hover:bg-red-800 rounded-xl transition-colors shadow-xs flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                  <span>{activeInitial ? 'Cập nhật lịch (2 giây)' : 'Tải lên trực tiếp (2 giây)'}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
