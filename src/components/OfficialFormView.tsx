import React, { useState, useRef } from 'react';
import { 
  Edit3, 
  Trash2, 
  Plus, 
  Download, 
  Printer, 
  RotateCcw, 
  Check, 
  FileText,
  Calendar,
  Sparkles,
  FileSpreadsheet,
  Eye,
  FileDown,
  Loader2,
  Bell
} from 'lucide-react';
import { WeekSchedule, ScheduleItem } from '../types/schedule';
import { exportToWordDoc } from '../utils/googleSheets';
import { exportScheduleToPdf } from '../utils/pdfExport';
import { getWeekDates } from '../utils/dateUtils';
import { getItemReminderStatus } from '../utils/reminderUtils';

interface OfficialFormViewProps {
  schedule: WeekSchedule;
  displayItems?: ScheduleItem[];
  items?: ScheduleItem[];
  canEdit?: boolean;
  canAdmin?: boolean;
  onEditItem: (item: ScheduleItem) => void;
  onDeleteItem: (itemId: string) => void;
  onUpdateHeaderInfo?: (field: keyof WeekSchedule, value: any) => void;
  onAddItemForDate?: (dateStr: string, session: 'Sáng' | 'Chiều') => void;
  onResetWeek?: () => void;
  onOpenDriveModal?: () => void;
  onOpenAddItemModal?: () => void;
  onOpenPrintModal?: (autoPrint?: boolean) => void;
  onOpenZaloReminder?: (item?: ScheduleItem) => void;
}

export const OfficialFormView: React.FC<OfficialFormViewProps> = ({
  schedule,
  displayItems,
  items: propsItems,
  canEdit = true,
  canAdmin = true,
  onEditItem,
  onDeleteItem,
  onUpdateHeaderInfo,
  onAddItemForDate,
  onResetWeek,
  onOpenDriveModal,
  onOpenAddItemModal,
  onOpenPrintModal,
  onOpenZaloReminder
}) => {
  const [isEditingHeader, setIsEditingHeader] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [signRole, setSignRole] = useState(schedule.signRole || schedule.signerTitle || 'CHỦ TỊCH');
  const [signLeaderName, setSignLeaderName] = useState(schedule.signLeaderName || schedule.signerName || 'Đinh Trọng Thành');
  const [note, setNote] = useState(schedule.note || '* Ghi chú: Các nhiệm vụ đột xuất, phát sinh các phòng, cơ quan, đơn vị báo cáo (thông qua Văn phòng HĐND và UBND xã) xin ý kiến chỉ đạo của Thường trực HĐND xã, Chủ tịch UBND xã để điều chỉnh, bổ sung./.');

  const sheetRef = useRef<HTMLDivElement>(null);
  const effectiveItems = displayItems || propsItems || schedule.items;

  // Compute exact 7 days of this week dynamically based on calendar
  const weekInfo = React.useMemo(() => {
    return getWeekDates(schedule.year, schedule.weekNumber);
  }, [schedule.year, schedule.weekNumber]);

  const handleSaveHeader = () => {
    if (onUpdateHeaderInfo) {
      onUpdateHeaderInfo('signRole', signRole);
      onUpdateHeaderInfo('signLeaderName', signLeaderName);
      onUpdateHeaderInfo('note', note);
    }
    setIsEditingHeader(false);
  };

  const handleExportWord = () => {
    exportToWordDoc(schedule);
  };

  const handleExportPdf = async () => {
    setIsExportingPdf(true);
    try {
      await exportScheduleToPdf(schedule, effectiveItems);
    } catch (err) {
      console.error('Lỗi xuất PDF:', err);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleConfirmReset = () => {
    if (window.confirm(`Bạn có chắc chắn muốn LÀM MỚI TỪ ĐẦU cho Tuần thứ ${schedule.weekNumber}? Toàn bộ lịch của tuần này sẽ được xóa trống để bạn nhập lại hoặc nạp dữ liệu mới.`)) {
      if (onResetWeek) onResetWeek();
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      
      {/* Top Banner Toolbar */}
      <div className="bg-gray-50 px-6 py-3 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-gray-700 font-semibold">
          <FileText className="w-4 h-4 text-red-700" />
          <span>Biểu mẫu lịch công tác chính thức (Mẫu 8 cột theo Nghị định 30/2020/NĐ-CP)</span>
        </div>

        {/* Action buttons: Reset week to start fresh, Add item, Sync drive, Export word */}
        <div className="flex flex-wrap items-center gap-2">
          {!canEdit && (
            <span className="px-2.5 py-1 rounded-lg bg-gray-200 text-gray-700 font-medium text-[11px]">
              Chế độ chỉ xem (Không có quyền sửa lịch)
            </span>
          )}

          {/* Reset week from scratch button (Admin only or Editor) */}
          {canAdmin && (
            <button
              type="button"
              onClick={handleConfirmReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-semibold transition-colors"
              title="Xóa trắng để cập nhật lại từ đầu đối với tuần này (Chỉ Quản trị viên)"
            >
              <RotateCcw className="w-3.5 h-3.5 text-red-600" />
              <span>Làm mới tuần này từ đầu</span>
            </button>
          )}

          {/* Quick add item into this week */}
          {canEdit && onOpenAddItemModal && (
            <button
              type="button"
              onClick={onOpenAddItemModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-700 hover:bg-red-800 text-white font-bold transition-colors shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm việc vào tuần này</span>
            </button>
          )}

          {/* Nạp dữ liệu vào tuần này */}
          {canEdit && onOpenDriveModal && (
            <button
              type="button"
              onClick={onOpenDriveModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-medium transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>Nạp thêm dữ liệu</span>
            </button>
          )}

          {/* Nhắc Zalo trước 3h */}
          {onOpenZaloReminder && (
            <button
              type="button"
              onClick={() => onOpenZaloReminder()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-300 bg-blue-50 hover:bg-blue-100 text-blue-900 font-bold transition-all shadow-2xs cursor-pointer"
              title="Nhắc nhở Người chủ trì qua Zalo điện thoại trước 3 giờ đồng hồ"
            >
              <Bell className="w-3.5 h-3.5 text-blue-600" />
              <span>Nhắc Zalo (Trước 3h)</span>
            </button>
          )}

          {/* In file A4 (In ngay trong 1s) */}
          {onOpenPrintModal && (
            <button
              type="button"
              onClick={() => onOpenPrintModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-700 bg-red-700 hover:bg-red-800 text-white font-bold transition-all shadow-xs hover:shadow-md cursor-pointer active:scale-95"
              title="Thực thi lệnh in biểu mẫu khổ giấy A4 ngang ngay trong 1 giây"
            >
              <Printer className="w-3.5 h-3.5 text-yellow-300" />
              <span>In file A4 (In ngay 1s)</span>
            </button>
          )}

          {/* Xem trước bản in A4 */}
          {onOpenPrintModal && (
            <button
              type="button"
              onClick={() => onOpenPrintModal(false)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-100 text-gray-700 font-semibold transition-colors shadow-2xs cursor-pointer"
              title="Xem trước biểu mẫu khổ giấy A4 ngang trước khi in"
            >
              <Eye className="w-3.5 h-3.5 text-gray-600" />
              <span>Xem trước bản in</span>
            </button>
          )}

          {/* Xuất file PDF */}
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={isExportingPdf}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold transition-all shadow-2xs cursor-pointer disabled:opacity-60"
            title="Xuất và tải về trực tiếp tệp PDF khổ A4 ngang"
          >
            {isExportingPdf ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-700" />
                <span>Đang tạo PDF...</span>
              </>
            ) : (
              <>
                <FileDown className="w-3.5 h-3.5 text-rose-700" />
                <span>Xuất file PDF</span>
              </>
            )}
          </button>

          {/* Export word */}
          <button
            type="button"
            onClick={handleExportWord}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-medium transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            <span>Xuất file Word</span>
          </button>

          {/* Sửa người ký & ghi chú (Admin only) */}
          {canAdmin && (
            <button
              type="button"
              onClick={() => setIsEditingHeader(!isEditingHeader)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-medium transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5 text-gray-500" />
              <span>{isEditingHeader ? 'Đóng' : 'Sửa người ký'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Editor drawer for signer & note if open */}
      {isEditingHeader && (
        <div className="p-4 bg-red-50/40 border-b border-red-100 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block font-bold text-gray-700 mb-1">Chức vụ người ký:</label>
            <input
              type="text"
              value={signRole}
              onChange={(e) => setSignRole(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white"
            />
          </div>
          <div>
            <label className="block font-bold text-gray-700 mb-1">Họ tên người ký:</label>
            <input
              type="text"
              value={signLeaderName}
              onChange={(e) => setSignLeaderName(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white"
            />
          </div>
          <div className="flex items-end">
            <button
              type="button"
              onClick={handleSaveHeader}
              className="w-full px-4 py-1.5 bg-red-700 hover:bg-red-800 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-2xs"
            >
              <Check className="w-4 h-4" />
              <span>Lưu thông tin</span>
            </button>
          </div>
          <div className="md:col-span-3">
            <label className="block font-bold text-gray-700 mb-1">Ghi chú chân trang:</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white"
            />
          </div>
        </div>
      )}

      {/* Paper Container */}
      <div ref={sheetRef} className="p-6 sm:p-10 font-serif bg-white">
        
        {/* National Header (CRITICAL: CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM must NOT line-wrap) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start mb-6 text-gray-900">
          <div className="text-center font-serif">
            <div className="text-xs sm:text-sm font-bold uppercase">
              {schedule.agencyName || 'UBND XÃ BA TƠ'}
            </div>
            <div className="text-xs sm:text-sm font-bold">
              {schedule.subAgencyName || 'VĂN PHÒNG HĐND VÀ UBND'}
            </div>
            <div className="w-20 h-[1.5px] bg-black mx-auto mt-1"></div>
          </div>

          <div className="text-center font-serif">
            <div className="text-xs sm:text-sm font-bold whitespace-nowrap">
              CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
            </div>
            <div className="text-xs sm:text-sm font-bold">
              Độc lập - Tự do - Hạnh phúc
            </div>
            <div className="w-32 h-[1.5px] bg-black mx-auto mt-1"></div>
          </div>
        </div>

        {/* Document Title (CRITICAL: Omit "/{year}" from week title) */}
        <div className="text-center mb-6 font-serif">
          <h2 className="text-lg sm:text-xl font-bold uppercase text-gray-900">
            CHƯƠNG TRÌNH CÔNG TÁC
          </h2>
          <p className="text-xs sm:text-sm italic mt-1 text-gray-800">
            Lãnh đạo Thường trực HĐND và UBND xã Ba Tơ tuần thứ {schedule.weekNumber} (từ ngày {schedule.startDate} đến ngày {schedule.endDate})
          </p>
        </div>

        {/* 9-Column Administrative Table (Standard A4 Landscape) */}
        <div className="overflow-x-auto border border-black">
          <table className="w-full border-collapse text-[12px] font-serif leading-snug">
            <thead>
              <tr className="bg-gray-100 text-gray-900">
                <th className="border border-black px-2 py-2.5 w-[12%] text-center font-bold">Thứ/ngày</th>
                <th className="border border-black px-1 py-2.5 w-[5%] text-center font-bold">Buổi</th>
                <th className="border border-black px-1.5 py-2.5 w-[6%] text-center font-bold">Giờ</th>
                <th className="border border-black px-3 py-2.5 w-[24%] text-center font-bold">Nội dung</th>
                <th className="border border-black px-2 py-2.5 w-[13%] text-center font-bold">Chủ trì</th>
                <th className="border border-black px-2 py-2.5 w-[13%] text-center font-bold">Địa điểm</th>
                <th className="border border-black px-2 py-2.5 w-[10%] text-center font-bold">Cơ quan chuẩn bị</th>
                <th className="border border-black px-2 py-2.5 w-[9%] text-center font-bold">Thành phần</th>
                <th className="border border-black px-2 py-2.5 w-[8%] text-center font-bold">Ghi chú</th>
              </tr>
            </thead>
            <tbody>
              {weekInfo.days.map((day) => {
                // Match items by day name or date string
                const dayItems = effectiveItems.filter(item => {
                  const itemDateLower = item.date.toLowerCase();
                  return (
                    itemDateLower.includes(day.dayName.toLowerCase()) ||
                    itemDateLower.includes(day.dateStr.toLowerCase()) ||
                    (item.dayOfWeek && item.dayOfWeek.toLowerCase().includes(day.dayName.toLowerCase()))
                  );
                });

                const morningItems = dayItems.filter(i => i.session === 'Sáng');
                const afternoonItems = dayItems.filter(i => i.session === 'Chiều');

                const totalRows = Math.max(1, (morningItems.length || 1) + (afternoonItems.length || 1));

                return (
                  <React.Fragment key={day.dateStr}>
                    {/* Morning Rows */}
                    {morningItems.length > 0 ? (
                      morningItems.map((item, mIdx) => (
                        <tr key={item.id} className="group hover:bg-red-50/20 transition-colors align-top">
                          {mIdx === 0 && (
                            <td 
                              rowSpan={totalRows} 
                              className="border border-black px-2 py-2.5 font-bold text-center align-middle bg-gray-50/50"
                            >
                              <div className="font-bold text-gray-900">{day.dayName}</div>
                              <div className="text-[11px] font-normal text-gray-600 mt-0.5">ngày {day.dateStr}</div>
                              {canEdit && onAddItemForDate && (
                                <button
                                  type="button"
                                  onClick={() => onAddItemForDate(day.fullLabel, 'Sáng')}
                                  className="mt-1 opacity-0 group-hover:opacity-100 text-[10px] text-red-700 hover:text-red-900 font-sans block mx-auto underline transition-opacity"
                                >
                                  + Thêm việc
                                </button>
                              )}
                            </td>
                          )}
                          {mIdx === 0 && (
                            <td 
                              rowSpan={morningItems.length} 
                              className="border border-black px-1 py-2 text-center align-middle font-medium"
                            >
                              Sáng
                            </td>
                          )}
                          <td className="border border-black px-1.5 py-2 text-center font-semibold">
                            {item.time}
                          </td>
                          <td className="border border-black px-2.5 py-2 relative group/cell">
                            <div>{item.content}</div>
                            {/* Action overlay buttons on hover */}
                            {canEdit && (
                              <div className="hidden group-hover/cell:flex items-center gap-1 absolute right-1 top-1 bg-white/95 px-1 py-0.5 rounded shadow-xs border border-gray-200">
                                <button
                                  type="button"
                                  onClick={() => onEditItem(item)}
                                  className="p-1 hover:text-red-700 text-gray-500 rounded"
                                  title="Chỉnh sửa"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteItem(item.id)}
                                  className="p-1 hover:text-red-700 text-gray-500 rounded"
                                  title="Xóa"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </td>
                          <td className="border border-black px-2 py-2 font-medium">
                            <div>{item.leader}</div>
                            {(() => {
                              const rStatus = getItemReminderStatus(item, new Date(), 3, schedule.year);
                              if (rStatus.isDueForReminder && onOpenZaloReminder) {
                                return (
                                  <button
                                    type="button"
                                    onClick={() => onOpenZaloReminder(item)}
                                    className="mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-2xs transition-colors cursor-pointer print:hidden animate-pulse"
                                    title="Gần đến giờ họp! Bấm để gửi thông báo nhắc Zalo điện thoại ngay"
                                  >
                                    <Bell className="w-2.5 h-2.5 text-yellow-300" />
                                    <span>Nhắc Zalo ({rStatus.timeLabel})</span>
                                  </button>
                                );
                              }
                              return null;
                            })()}
                          </td>
                          <td className="border border-black px-2 py-2">
                            {item.location}
                          </td>
                          <td className="border border-black px-2 py-2 text-center">
                            {item.preparingDepartment}
                          </td>
                          <td className="border border-black px-2 py-2 whitespace-pre-line text-[11px]">
                            {item.attendees}
                          </td>
                          <td className="border border-black px-2 py-2 text-[11px] italic text-gray-700">
                            {item.note || ''}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr className="group hover:bg-red-50/20 align-top">
                        <td 
                          rowSpan={totalRows} 
                          className="border border-black px-2 py-2.5 font-bold text-center align-middle bg-gray-50/50"
                        >
                          <div className="font-bold text-gray-900">{day.dayName}</div>
                          <div className="text-[11px] font-normal text-gray-600 mt-0.5">ngày {day.dateStr}</div>
                          {canEdit && onAddItemForDate && (
                            <button
                              type="button"
                              onClick={() => onAddItemForDate(day.fullLabel, 'Sáng')}
                              className="mt-1 opacity-0 group-hover:opacity-100 text-[10px] text-red-700 hover:text-red-900 font-sans block mx-auto underline transition-opacity"
                            >
                              + Thêm việc
                            </button>
                          )}
                        </td>
                        <td className="border border-black px-1 py-2 text-center align-middle font-medium">
                          Sáng
                        </td>
                        <td className="border border-black px-1.5 py-2 text-center"></td>
                        <td className="border border-black px-2.5 py-2 text-gray-400 italic"></td>
                        <td className="border border-black px-2 py-2"></td>
                        <td className="border border-black px-2 py-2"></td>
                        <td className="border border-black px-2 py-2"></td>
                        <td className="border border-black px-2 py-2"></td>
                        <td className="border border-black px-2 py-2"></td>
                      </tr>
                    )}

                    {/* Afternoon Rows */}
                    {afternoonItems.length > 0 ? (
                      afternoonItems.map((item, aIdx) => (
                        <tr key={item.id} className="group hover:bg-red-50/20 transition-colors align-top">
                          {aIdx === 0 && (
                            <td 
                              rowSpan={afternoonItems.length} 
                              className="border border-black px-1 py-2 text-center align-middle font-medium"
                            >
                              Chiều
                            </td>
                          )}
                          <td className="border border-black px-1.5 py-2 text-center font-semibold">
                            {item.time}
                          </td>
                          <td className="border border-black px-2.5 py-2 relative group/cell">
                            <div>{item.content}</div>
                            {/* Action overlay buttons on hover */}
                            {canEdit && (
                              <div className="hidden group-hover/cell:flex items-center gap-1 absolute right-1 top-1 bg-white/95 px-1 py-0.5 rounded shadow-xs border border-gray-200">
                                <button
                                  type="button"
                                  onClick={() => onEditItem(item)}
                                  className="p-1 hover:text-red-700 text-gray-500 rounded"
                                  title="Chỉnh sửa"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteItem(item.id)}
                                  className="p-1 hover:text-red-700 text-gray-500 rounded"
                                  title="Xóa"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </td>
                          <td className="border border-black px-2 py-2 font-medium">
                            <div>{item.leader}</div>
                            {(() => {
                              const rStatus = getItemReminderStatus(item, new Date(), 3, schedule.year);
                              if (rStatus.isDueForReminder && onOpenZaloReminder) {
                                return (
                                  <button
                                    type="button"
                                    onClick={() => onOpenZaloReminder(item)}
                                    className="mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-2xs transition-colors cursor-pointer print:hidden animate-pulse"
                                    title="Gần đến giờ họp! Bấm để gửi thông báo nhắc Zalo điện thoại ngay"
                                  >
                                    <Bell className="w-2.5 h-2.5 text-yellow-300" />
                                    <span>Nhắc Zalo ({rStatus.timeLabel})</span>
                                  </button>
                                );
                              }
                              return null;
                            })()}
                          </td>
                          <td className="border border-black px-2 py-2">
                            {item.location}
                          </td>
                          <td className="border border-black px-2 py-2 text-center">
                            {item.preparingDepartment}
                          </td>
                          <td className="border border-black px-2 py-2 whitespace-pre-line text-[11px]">
                            {item.attendees}
                          </td>
                          <td className="border border-black px-2 py-2 text-[11px] italic text-gray-700">
                            {item.note || ''}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr className="align-top">
                        <td className="border border-black px-1 py-2 text-center align-middle font-medium">
                          Chiều
                        </td>
                        <td className="border border-black px-1.5 py-2 text-center"></td>
                        <td className="border border-black px-2.5 py-2 text-gray-400 italic"></td>
                        <td className="border border-black px-2 py-2"></td>
                        <td className="border border-black px-2 py-2"></td>
                        <td className="border border-black px-2 py-2"></td>
                        <td className="border border-black px-2 py-2"></td>
                        <td className="border border-black px-2 py-2"></td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Note Block */}
        <div className="mt-4 text-xs italic font-serif leading-relaxed text-gray-800">
          {schedule.note || '* Ghi chú: Các nhiệm vụ đột xuất, phát sinh các phòng, cơ quan, đơn vị báo cáo (thông qua Văn phòng HĐND và UBND xã) xin ý kiến chỉ đạo của Thường trực HĐND xã, Chủ tịch UBND xã để điều chỉnh, bổ sung./.'}
        </div>

        {/* Sign Block */}
        <div className="grid grid-cols-2 gap-4 mt-8 font-serif text-center items-start">
          <div></div>
          <div className="space-y-16">
            <div>
              <div className="text-xs italic text-gray-700">Ba Tơ, ngày ..... tháng ..... năm {schedule.year || 2026}</div>
              <div className="text-sm font-bold uppercase text-gray-900 mt-1">
                {schedule.signRole || schedule.signerTitle || 'CHỦ TỊCH'}
              </div>
            </div>
            <div className="text-sm font-bold text-gray-900">
              {schedule.signLeaderName || schedule.signerName || 'Đinh Trọng Thành'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
