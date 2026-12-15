import React, { useState, useEffect } from 'react';
import { 
  X, 
  Calendar, 
  Sparkles, 
  CheckCircle2, 
  Copy, 
  Layers, 
  ArrowRight,
  Clock
} from 'lucide-react';
import { WeekSchedule, ScheduleItem } from '../types/schedule';
import { getWeekDates, getWeekKey } from '../utils/dateUtils';

interface CreateNewWeekModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSchedule: WeekSchedule;
  existingWeekKeys: string[];
  onCreateWeek: (newWeek: WeekSchedule) => void;
}

export const CreateNewWeekModal: React.FC<CreateNewWeekModalProps> = ({
  isOpen,
  onClose,
  currentSchedule,
  existingWeekKeys,
  onCreateWeek
}) => {
  const [selectedWeekNum, setSelectedWeekNum] = useState<number>(currentSchedule.weekNumber + 1);
  const [selectedYear, setSelectedYear] = useState<number>(currentSchedule.year);
  const [initOption, setInitOption] = useState<'blank' | 'copy_headers' | 'copy_items'>('blank');

  useEffect(() => {
    let nextWeek = currentSchedule.weekNumber + 1;
    let nextYear = currentSchedule.year;
    if (nextWeek > 52) {
      nextWeek = 1;
      nextYear += 1;
    }
    setSelectedWeekNum(nextWeek);
    setSelectedYear(nextYear);
  }, [currentSchedule, isOpen]);

  if (!isOpen) return null;

  // Dynamically calculate the dates for this selected week from calendar
  const weekInfo = getWeekDates(selectedYear, selectedWeekNum);
  const candidateKey = getWeekKey(selectedYear, selectedWeekNum);
  const isAlreadyExists = existingWeekKeys.includes(candidateKey);

  const handleCreate = () => {
    let newItems: ScheduleItem[] = [];
    if (initOption === 'copy_items') {
      // Copy previous items with mapped dates
      newItems = currentSchedule.items.map((it, idx) => {
        const dayIdx = Math.min(idx % 7, 6);
        return {
          ...it,
          id: `item-${Date.now()}-${idx}-${Math.random().toString(36).substring(2, 6)}`,
          date: weekInfo.days[dayIdx].fullLabel
        };
      });
    }

    const newWeek: WeekSchedule = {
      weekNumber: selectedWeekNum,
      year: selectedYear,
      startDate: weekInfo.startDate,
      endDate: weekInfo.endDate,
      agencyName: currentSchedule.agencyName || 'UBND XÃ BA TƠ',
      subAgencyName: currentSchedule.subAgencyName || 'VĂN PHÒNG HĐND VÀ UBND',
      signRole: currentSchedule.signRole || 'CHỦ TỊCH',
      signLeaderName: currentSchedule.signLeaderName || 'Đinh Trọng Thành',
      note: currentSchedule.note || '* Ghi chú: Các nhiệm vụ đột xuất, phát sinh các phòng, cơ quan, đơn vị báo cáo (thông qua Văn phòng HĐND và UBND xã) xin ý kiến chỉ đạo của Thường trực HĐND xã, Chủ tịch UBND xã để điều chỉnh, bổ sung./.',
      items: newItems,
      lastUpdated: new Date().toISOString()
    };

    onCreateWeek(newWeek);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden border border-gray-200 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-red-700 via-red-800 to-red-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <Calendar className="w-5 h-5 text-yellow-300" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-snug">
                Thêm tuần công tác mới
              </h3>
              <p className="text-red-200 text-xs">
                Ngày tháng năm được tự động tính toán theo niên lịch chuẩn
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="text-red-200 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          
          {/* Week & Year selector */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Số tuần công tác:
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={52}
                  value={selectedWeekNum}
                  onChange={(e) => setSelectedWeekNum(Math.max(1, Math.min(52, parseInt(e.target.value) || 1)))}
                  className="w-full text-sm font-bold px-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-red-600 focus:border-red-600 bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Năm làm việc:
              </label>
              <input
                type="number"
                min={2020}
                max={2035}
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value) || 2026)}
                className="w-full text-sm font-bold px-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-red-600 focus:border-red-600 bg-white"
              />
            </div>
          </div>

          {/* Auto calculated dates preview */}
          <div className="bg-red-50/70 border border-red-200 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-red-900 uppercase tracking-wide">
                Thời gian tự động theo lịch:
              </span>
              <span className="text-xs font-bold text-red-700 bg-red-100 px-2.5 py-0.5 rounded-full">
                Tuần thứ {selectedWeekNum} / {selectedYear}
              </span>
            </div>

            <div className="text-sm font-bold text-gray-900">
              Từ ngày <span className="text-red-700">{weekInfo.startDate}</span> đến ngày <span className="text-red-700">{weekInfo.endDate}</span>
            </div>

            {/* Daily date pills preview */}
            <div className="pt-2 border-t border-red-200/60 grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px]">
              {weekInfo.days.map(d => (
                <div key={d.dateStr} className="bg-white/80 px-2 py-1 rounded-md border border-red-100 flex flex-col">
                  <span className="font-bold text-gray-800">{d.dayName}</span>
                  <span className="text-red-600 font-mono text-[10px]">{d.dateStr}</span>
                </div>
              ))}
            </div>
          </div>

          {isAlreadyExists && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                Tuần này đã có sẵn dữ liệu trong hệ thống. Nếu chọn tạo tiếp, hệ thống sẽ mở trực tiếp tuần này để bạn cập nhật tiếp hoặc làm mới.
              </span>
            </div>
          )}

          {/* Initialization choice */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2">
              Khởi tạo dữ liệu cho Tuần {selectedWeekNum}:
            </label>
            <div className="space-y-2">
              <label 
                className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                  initOption === 'blank'
                    ? 'border-red-600 bg-red-50/40'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  name="initOption"
                  checked={initOption === 'blank'}
                  onChange={() => setInitOption('blank')}
                  className="mt-0.5 text-red-700 focus:ring-red-600"
                />
                <div>
                  <div className="text-xs font-bold text-gray-900">
                    Tạo tuần mới tinh (trống việc để nhập từ đầu)
                  </div>
                  <div className="text-[11px] text-gray-500">
                    Khung biểu mẫu chuẩn sẵn sàng, bạn có thể tự thêm việc hoặc nạp file CSV/Google Sheets ngay.
                  </div>
                </div>
              </label>

              <label 
                className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                  initOption === 'copy_items'
                    ? 'border-red-600 bg-red-50/40'
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  name="initOption"
                  checked={initOption === 'copy_items'}
                  onChange={() => setInitOption('copy_items')}
                  className="mt-0.5 text-red-700 focus:ring-red-600"
                />
                <div>
                  <div className="text-xs font-bold text-gray-900">
                    Sao chép các đầu việc từ tuần trước ({currentSchedule.weekNumber}) sang
                  </div>
                  <div className="text-[11px] text-gray-500">
                    Tự động ánh xạ lại ngày tháng mới để dễ dàng chỉnh sửa bổ sung nội dung.
                  </div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-100 rounded-xl transition-colors"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={handleCreate}
            className="px-5 py-2 text-xs font-bold text-white bg-red-700 hover:bg-red-800 rounded-xl transition-colors shadow-xs flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            <span>Mở & Nạp dữ liệu Tuần {selectedWeekNum}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
