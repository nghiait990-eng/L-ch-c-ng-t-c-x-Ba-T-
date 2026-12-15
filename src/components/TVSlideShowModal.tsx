import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Play, 
  Pause, 
  ChevronLeft, 
  ChevronRight, 
  Maximize, 
  Minimize, 
  Clock, 
  Calendar, 
  MapPin, 
  User, 
  Building2, 
  Users,
  Tv,
  Sparkles,
  FileText
} from 'lucide-react';
import { WeekSchedule, ScheduleItem } from '../types/schedule';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  schedule: WeekSchedule;
  items?: ScheduleItem[];
}

export const TVSlideShowModal: React.FC<Props> = ({
  isOpen,
  onClose,
  schedule,
  items: propsItems
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [slideDuration, setSlideDuration] = useState(12); // 12 seconds moderate speed
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const containerRef = useRef<HTMLDivElement>(null);

  const items = (propsItems || schedule.items);

  // Group items into days for slides
  const daysOfWeek = [
    'Thứ Hai',
    'Thứ Ba',
    'Thứ Tư',
    'Thứ Năm',
    'Thứ Sáu',
    'Thứ Bảy',
    'Chủ Nhật'
  ];

  // Construct slides: 1 slide per day with items, or 2 slides if day has many items
  const slides = React.useMemo(() => {
    const list: { dayTitle: string; items: ScheduleItem[] }[] = [];
    daysOfWeek.forEach(dayName => {
      const dayItems = items.filter(item => 
        item.date.toLowerCase().includes(dayName.toLowerCase()) || 
        (item.dayOfWeek && item.dayOfWeek.toLowerCase().includes(dayName.toLowerCase()))
      );
      if (dayItems.length > 0) {
        list.push({ dayTitle: dayName, items: dayItems });
      }
    });

    // If no items, show an empty week overview slide
    if (list.length === 0) {
      list.push({ dayTitle: 'Tổng quan Tuần ' + schedule.weekNumber, items: [] });
    }
    return list;
  }, [items, schedule.weekNumber]);

  // Real-time clock tick
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Slide cycle & Progress timer
  useEffect(() => {
    if (!isOpen || !isPlaying || slides.length <= 1) return;

    setProgress(0);
    const intervalTime = 100; // ms tick
    const totalSteps = (slideDuration * 1000) / intervalTime;
    let stepCount = 0;

    const interval = setInterval(() => {
      stepCount++;
      const currentPct = (stepCount / totalSteps) * 100;
      setProgress(Math.min(currentPct, 100));

      if (stepCount >= totalSteps) {
        stepCount = 0;
        setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
        setProgress(0);
      }
    }, intervalTime);

    return () => clearInterval(interval);
  }, [isOpen, isPlaying, slideDuration, slides.length, currentSlideIndex]);

  if (!isOpen) return null;

  const currentSlide = slides[currentSlideIndex] || slides[0];

  const handleNext = () => {
    setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
    setProgress(0);
  };

  const handlePrev = () => {
    setCurrentSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
    setProgress(0);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(err => console.log(err));
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(err => console.log(err));
      setIsFullscreen(false);
    }
  };

  const formattedDate = currentTime.toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });

  const formattedClock = currentTime.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col justify-between overflow-hidden select-none font-sans"
    >
      {/* Top TV Bar: Red banner + Real-time Clock */}
      <div className="bg-gradient-to-r from-red-700 via-red-800 to-red-900 px-8 py-3.5 flex items-center justify-between shadow-lg border-b border-red-600/40 shrink-0">
        <div className="flex items-center space-x-4">
          <div className="w-11 h-11 rounded-xl bg-white text-red-700 font-extrabold flex items-center justify-center text-lg shadow-inner border border-yellow-300">
            BT
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xl font-black uppercase text-white drop-shadow-xs">
                ỦY BAN NHÂN DÂN XÃ BA TƠ
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-yellow-400 text-red-950 uppercase">
                Màn hình TV
              </span>
            </div>
            <div className="text-xs text-red-100 flex items-center space-x-2 mt-0.5">
              <span>Lịch công tác Lãnh đạo tuần thứ {schedule.weekNumber}</span>
              <span>•</span>
              <span className="text-yellow-200">Từ ngày {schedule.startDate} đến {schedule.endDate}</span>
            </div>
          </div>
        </div>

        {/* Live Digital Clock */}
        <div className="flex items-center space-x-6">
          <div className="text-right">
            <div className="text-2xl font-mono font-bold text-yellow-300 tracking-wider">
              {formattedClock}
            </div>
            <div className="text-xs text-red-200 capitalize">
              {formattedDate}
            </div>
          </div>

          <div className="flex items-center space-x-2 bg-red-950/40 p-1.5 rounded-xl border border-red-700/50">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
              title={isPlaying ? 'Tạm dừng slide' : 'Tiếp tục chạy'}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
            </button>
            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
              title="Toàn màn hình"
            >
              {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-red-600/80 hover:bg-red-600 text-white transition-colors"
              title="Đóng chế độ TV"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Progress bar of current slide */}
      <div className="w-full bg-slate-800 h-1.5 shrink-0 overflow-hidden">
        <div 
          className="bg-yellow-400 h-full transition-all duration-100 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Main Slide Presentation Stage */}
      <div className="flex-1 p-6 lg:p-10 flex flex-col justify-center overflow-hidden relative max-w-7xl mx-auto w-full">
        
        {/* Slide Day Header */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <span className="w-3.5 h-3.5 rounded-full bg-red-500 animate-ping"></span>
            <h2 className="text-3xl lg:text-4xl font-extrabold text-white">
              {currentSlide.dayTitle}
            </h2>
            <span className="text-base text-slate-400 font-medium">
              (Trang {currentSlideIndex + 1}/{slides.length})
            </span>
          </div>

          <div className="text-sm font-semibold text-slate-400 bg-slate-900/80 px-4 py-1.5 rounded-full border border-slate-800 flex items-center gap-2">
            <span>Thời gian chuyển trang:</span>
            <select
              value={slideDuration}
              onChange={(e) => setSlideDuration(Number(e.target.value))}
              className="bg-slate-800 text-yellow-300 font-bold rounded px-2 py-0.5 border border-slate-700 text-xs"
            >
              <option value={8}>8 giây (Nhanh)</option>
              <option value={12}>12 giây (Vừa phải - Khuyên dùng)</option>
              <option value={18}>18 giây (Chậm rãi)</option>
              <option value={25}>25 giây (Rất chậm)</option>
            </select>
          </div>
        </div>

        {/* Schedule Cards for this slide */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          {currentSlide.items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 text-slate-500">
              <Calendar className="w-16 h-16 mb-4 stroke-1" />
              <p className="text-xl font-medium">Không có lịch công tác nào trong ngày này</p>
              <p className="text-sm mt-1">Các cơ quan, đơn vị làm việc bình thường tại cơ quan</p>
            </div>
          ) : (
            currentSlide.items.map((item, idx) => (
              <div 
                key={item.id}
                className="bg-slate-900/90 border-2 border-slate-800 rounded-2xl p-5 hover:border-red-500/50 transition-all shadow-xl flex flex-col lg:flex-row gap-5 items-start lg:items-center justify-between"
              >
                {/* Time & Session badge */}
                <div className="flex items-center lg:flex-col lg:items-start gap-3 lg:gap-1.5 shrink-0 lg:w-36 border-b lg:border-b-0 lg:border-r border-slate-800 pb-3 lg:pb-0 lg:pr-4 w-full lg:w-auto">
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase ${
                    item.session === 'Sáng' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                  }`}>
                    {item.session}
                  </span>
                  <div className="text-2xl lg:text-3xl font-mono font-black text-yellow-400">
                    {item.time}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 space-y-2">
                  <h3 className="text-lg lg:text-xl font-bold text-white leading-snug">
                    {item.content}
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs lg:text-sm text-slate-300 pt-1">
                    <div className="flex items-center space-x-2 text-red-300">
                      <User className="w-4 h-4 text-red-400 shrink-0" />
                      <span className="font-semibold">{item.leader}</span>
                    </div>

                    <div className="flex items-center space-x-2 text-blue-300">
                      <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
                      <span>{item.location}</span>
                    </div>

                    {item.preparingDepartment && (
                      <div className="flex items-center space-x-2 text-emerald-300">
                        <Building2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>Chuẩn bị: {item.preparingDepartment}</span>
                      </div>
                    )}

                    {item.attendees && (
                      <div className="flex items-start space-x-2 text-slate-300">
                        <Users className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                        <span className="line-clamp-2">{item.attendees}</span>
                      </div>
                    )}

                    {item.note && (
                      <div className="flex items-start space-x-2 text-amber-300 md:col-span-2 bg-amber-950/30 px-3 py-1.5 rounded-lg border border-amber-500/30">
                        <FileText className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <span className="font-medium text-amber-200">Ghi chú: {item.note}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Bottom Nav Controls */}
      <div className="bg-slate-900/90 border-t border-slate-800 px-8 py-3.5 flex items-center justify-between text-xs text-slate-400 shrink-0">
        <div className="flex items-center space-x-4">
          <button
            onClick={handlePrev}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Trang trước</span>
          </button>
          <button
            onClick={handleNext}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium transition-colors"
          >
            <span>Trang tiếp theo</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Slide Indicator Dots */}
        <div className="flex items-center space-x-2">
          {slides.map((_, sIdx) => (
            <button
              key={sIdx}
              onClick={() => {
                setCurrentSlideIndex(sIdx);
                setProgress(0);
              }}
              className={`h-2.5 rounded-full transition-all ${
                sIdx === currentSlideIndex 
                  ? 'w-8 bg-yellow-400' 
                  : 'w-2.5 bg-slate-700 hover:bg-slate-600'
              }`}
            />
          ))}
        </div>

        <div className="text-right text-slate-400 text-[11px]">
          Chế độ chạy liên tục tự động • Nhấn ESC hoặc nút [X] để thoát
        </div>
      </div>
    </div>
  );
};
