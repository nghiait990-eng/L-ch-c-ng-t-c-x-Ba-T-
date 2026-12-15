import React, { useRef, useState, useEffect } from 'react';
import { X, Printer, Download, Eye, FileText, CheckCircle2, Zap, HelpCircle, Laptop, Sliders, ChevronDown, ChevronUp, FileDown, Loader2 } from 'lucide-react';
import { WeekSchedule, ScheduleItem } from '../types/schedule';
import { exportToWordDoc } from '../utils/googleSheets';
import { exportScheduleToPdf } from '../utils/pdfExport';
import { getWeekDates } from '../utils/dateUtils';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  schedule: WeekSchedule;
  items?: ScheduleItem[];
  autoPrint?: boolean;
}

export const PrintA4Modal: React.FC<Props> = ({
  isOpen,
  onClose,
  schedule,
  items: propsItems,
  autoPrint = false
}) => {
  const printAreaRef = useRef<HTMLDivElement>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [pdfProgress, setPdfProgress] = useState('');
  const [showPrinterGuide, setShowPrinterGuide] = useState(true);

  const items = propsItems || schedule.items;

  // Compute exact 7 calendar days of this week dynamically
  const weekInfo = React.useMemo(() => {
    return getWeekDates(schedule.year, schedule.weekNumber);
  }, [schedule.year, schedule.weekNumber]);

  // Dedicated A4 Landscape Print Command - executes immediately in under 1 second (< 100ms)
  const handlePrint = () => {
    setIsPrinting(true);
    try {
      window.focus();
      window.print();
    } catch (err) {
      console.error('Error invoking print:', err);
    } finally {
      setTimeout(() => setIsPrinting(false), 1200);
    }
  };

  // Direct PDF export
  const handleExportPdf = async () => {
    setIsExportingPdf(true);
    try {
      await exportScheduleToPdf(schedule, items, (status) => {
        setPdfProgress(status);
      });
    } catch (err) {
      console.error('Lỗi khi xuất PDF:', err);
    } finally {
      setIsExportingPdf(false);
      setPdfProgress('');
    }
  };

  // Keyboard shortcut listener: Ctrl + P / Cmd + P
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        handlePrint();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Immediate auto-print on open if requested
  useEffect(() => {
    if (isOpen && autoPrint) {
      const timer = setTimeout(() => {
        window.focus();
        window.print();
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen, autoPrint]);

  if (!isOpen) return null;

  const handleExportWord = () => {
    exportToWordDoc(schedule);
  };

  return (
    <div className="print-modal-container fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 print:p-0 print:bg-white print:static print:block">
      <div className="print-modal-box bg-white rounded-2xl shadow-2xl max-w-6xl w-full overflow-hidden border border-gray-200 flex flex-col max-h-[95vh] print:max-h-none print:shadow-none print:border-none print:w-full print:rounded-none">
        
        {/* Modal Toolbar (hidden in print) */}
        <div className="bg-gray-900 text-white px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 print:hidden shrink-0">
          <div className="flex items-center space-x-2">
            <Eye className="w-5 h-5 text-yellow-400" />
            <div>
              <span className="font-bold text-sm block">
                Xem trước và In biểu mẫu theo chuẩn khổ giấy A4 ngang
              </span>
              <span className="text-[11px] text-gray-300">
                Mẫu chuẩn 9 cột gồm cột Ghi chú theo thể thức văn bản Nghị định 30/2020/NĐ-CP
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowPrinterGuide(!showPrinterGuide)}
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-700 bg-gray-800 hover:bg-gray-700 text-xs font-semibold text-yellow-300 transition-colors"
              title="Xem hướng dẫn kết nối máy in Canon, HP, Brother, Epson..."
            >
              <HelpCircle className="w-4 h-4 text-yellow-400" />
              <span>Hướng dẫn chọn máy in</span>
              {showPrinterGuide ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            
            {/* Xuất file PDF Button */}
            <button
              onClick={handleExportPdf}
              disabled={isExportingPdf}
              type="button"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 active:scale-95 text-xs font-bold text-white transition-all shadow-xs cursor-pointer disabled:opacity-60"
              title="Xuất và tải về trực tiếp tệp PDF khổ A4 ngang chuẩn"
            >
              {isExportingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>{pdfProgress || 'Đang tạo PDF...'}</span>
                </>
              ) : (
                <>
                  <FileDown className="w-4 h-4 text-white" />
                  <span>Xuất file PDF</span>
                </>
              )}
            </button>

            {/* Tải file Word Button */}
            <button
              onClick={handleExportWord}
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white transition-colors"
              title="Tải về file Microsoft Word chuẩn khổ A4"
            >
              <Download className="w-4 h-4" />
              <span>Tải file Word</span>
            </button>
            <button
              onClick={handlePrint}
              type="button"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 active:scale-95 text-xs font-extrabold text-white shadow-md transition-all ring-2 ring-yellow-400 cursor-pointer"
              title="Thực thi lệnh in biểu mẫu khổ giấy A4 ngang ngay trong 1 giây"
            >
              <Printer className="w-4 h-4 text-yellow-300 animate-pulse" />
              <span>{isPrinting ? 'ĐANG KÍCH HOẠT LỆNH IN...' : 'THỰC THI LỆNH IN A4 (IN NGAY TRONG 1 GIÂY)'}</span>
            </button>
            <button
              onClick={onClose}
              type="button"
              className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Visual Printer Connection Guide (hidden in print) */}
        {showPrinterGuide && (
          <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-amber-50 border-b border-blue-200 px-6 py-3.5 text-xs text-gray-800 print:hidden shrink-0">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 font-bold text-blue-950 text-sm">
                <Laptop className="w-4 h-4 text-blue-700" />
                <span>CÁCH KẾT NỐI VÀ CHỌN MÁY IN ĐÃ CÀI ĐẶT TRÊN MÁY TÍNH CỦA BẠN:</span>
              </div>
              <span className="text-[11px] font-semibold text-red-700 bg-red-100 px-2.5 py-0.5 rounded-full border border-red-200">
                Phím tắt nhanh: Nhấn Ctrl + P
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-[11.5px] mt-2">
              <div className="bg-white p-2.5 rounded-xl border border-blue-200 shadow-2xs">
                <div className="font-bold text-blue-900 flex items-center gap-1.5 mb-1">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">1</span>
                  <span>Bấm thực thi lệnh in</span>
                </div>
                <p className="text-gray-600 leading-snug">
                  Nhấn nút đỏ <strong>"THỰC THI LỆNH IN A4"</strong> hoặc bấm tổ hợp phím <strong>Ctrl + P</strong> trên bàn phím.
                </p>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-indigo-200 shadow-2xs">
                <div className="font-bold text-indigo-900 flex items-center gap-1.5 mb-1">
                  <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">2</span>
                  <span>Chọn Máy in đích (Destination)</span>
                </div>
                <p className="text-gray-600 leading-snug">
                  Tại hộp thoại trình duyệt, nhấp vào ô <strong>Máy in đích</strong>: Chọn đúng tên máy in của bạn (<em>Canon, HP, Brother, Epson...</em>) hoặc <em>Lưu dạng PDF</em>.
                </p>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-amber-200 shadow-2xs">
                <div className="font-bold text-amber-900 flex items-center gap-1.5 mb-1">
                  <span className="w-5 h-5 rounded-full bg-amber-600 text-white flex items-center justify-center text-[10px] font-bold">3</span>
                  <span>Kiểm tra khổ A4 Ngang</span>
                </div>
                <p className="text-gray-600 leading-snug">
                  Khổ giấy: <strong>A4</strong> • Hướng giấy: <strong>Ngang (Landscape)</strong>. Tích chọn ô <strong>"Đồ họa nền" (Background graphics)</strong> để bảng biểu đậm nét.
                </p>
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-emerald-200 shadow-2xs">
                <div className="font-bold text-emerald-900 flex items-center gap-1.5 mb-1">
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold">4</span>
                  <span>Nhấn nút In (Print)</span>
                </div>
                <p className="text-gray-600 leading-snug">
                  Nhấn nút màu xanh <strong>In (Print)</strong> ở góc dưới hộp thoại. Máy in vật lý sẽ nhận lệnh và kéo giấy in ngay lập tức!
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Printable Sheet View */}
        <div className="overflow-y-auto p-4 sm:p-8 bg-gray-100 print:bg-white print:p-0 print:overflow-visible flex-1">
          <div 
            ref={printAreaRef}
            id="official-a4-print-sheet"
            className="a4-landscape-page mx-auto bg-white p-6 sm:p-8 shadow-lg rounded-sm print:shadow-none print:p-0 print:m-0 print:w-full"
            style={{ minHeight: '200mm', width: '100%', maxWidth: '280mm' }}
          >
            {/* National Header Block */}
            <div className="grid grid-cols-2 gap-4 items-start mb-4 text-gray-900 font-serif">
              <div className="text-center">
                <div className="text-xs sm:text-sm font-bold uppercase">
                  {schedule.agencyName || 'UBND XÃ BA TƠ'}
                </div>
                <div className="text-xs sm:text-sm font-bold">
                  {schedule.subAgencyName || 'VĂN PHÒNG HĐND VÀ UBND'}
                </div>
                <div className="w-24 h-[1.5px] bg-black mx-auto mt-1"></div>
              </div>

              <div className="text-center">
                <div className="text-xs sm:text-sm font-bold whitespace-nowrap">
                  CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
                </div>
                <div className="text-xs sm:text-sm font-bold">
                  Độc lập - Tự do - Hạnh phúc
                </div>
                <div className="w-36 h-[1.5px] bg-black mx-auto mt-1"></div>
              </div>
            </div>

            {/* Document Title */}
            <div className="text-center mb-4 font-serif">
              <h1 className="text-lg sm:text-xl font-bold uppercase text-gray-900">
                CHƯƠNG TRÌNH CÔNG TÁC
              </h1>
              <p className="text-xs sm:text-sm italic mt-0.5 text-gray-800">
                Lãnh đạo Thường trực HĐND và UBND xã Ba Tơ tuần thứ {schedule.weekNumber} (từ ngày {schedule.startDate} đến ngày {schedule.endDate})
              </p>
            </div>

            {/* Official 9-Column Administrative Table (with Ghi chú) */}
            <table className="w-full border-collapse border border-black text-[11px] sm:text-[11.5px] font-serif leading-snug">
              <thead>
                <tr className="bg-gray-100 print:bg-gray-100/50">
                  <th className="border border-black px-1.5 py-2 w-[12%] text-center font-bold">Thứ/ngày</th>
                  <th className="border border-black px-1 py-2 w-[5%] text-center font-bold">Buổi</th>
                  <th className="border border-black px-1 py-2 w-[6%] text-center font-bold">Giờ</th>
                  <th className="border border-black px-2 py-2 w-[24%] text-center font-bold">Nội dung</th>
                  <th className="border border-black px-2 py-2 w-[13%] text-center font-bold">Chủ trì</th>
                  <th className="border border-black px-2 py-2 w-[13%] text-center font-bold">Địa điểm</th>
                  <th className="border border-black px-1.5 py-2 w-[10%] text-center font-bold">Cơ quan chuẩn bị</th>
                  <th className="border border-black px-1.5 py-2 w-[9%] text-center font-bold">Thành phần</th>
                  <th className="border border-black px-1.5 py-2 w-[8%] text-center font-bold">Ghi chú</th>
                </tr>
              </thead>
              <tbody>
                {weekInfo.days.map((day) => {
                  const dayItems = items.filter(item => {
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
                      {/* Morning session */}
                      {morningItems.length > 0 ? (
                        morningItems.map((item, mIdx) => (
                          <tr key={item.id} className="align-top">
                            {mIdx === 0 && (
                              <td 
                                rowSpan={totalRows} 
                                className="border border-black px-1.5 py-1.5 font-bold text-center align-middle bg-gray-50/30 print:bg-transparent"
                              >
                                <div className="font-bold text-gray-900">{day.dayName}</div>
                                <div className="text-[10px] font-normal text-gray-700 mt-0.5">ngày {day.dateStr}</div>
                              </td>
                            )}
                            {mIdx === 0 && (
                              <td 
                                rowSpan={morningItems.length} 
                                className="border border-black px-1 py-1.5 text-center align-middle font-medium"
                              >
                                Sáng
                              </td>
                            )}
                            <td className="border border-black px-1 py-1.5 text-center font-semibold">
                              {item.time}
                            </td>
                            <td className="border border-black px-2 py-1.5">
                              {item.content}
                            </td>
                            <td className="border border-black px-2 py-1.5 font-medium">
                              {item.leader}
                            </td>
                            <td className="border border-black px-2 py-1.5">
                              {item.location}
                            </td>
                            <td className="border border-black px-1.5 py-1.5 text-center">
                              {item.preparingDepartment}
                            </td>
                            <td className="border border-black px-1.5 py-1.5 whitespace-pre-line text-[10.5px]">
                              {item.attendees}
                            </td>
                            <td className="border border-black px-1.5 py-1.5 text-[10px] italic text-gray-700">
                              {item.note || ''}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr className="align-top">
                          <td 
                            rowSpan={totalRows} 
                            className="border border-black px-1.5 py-1.5 font-bold text-center align-middle bg-gray-50/30 print:bg-transparent"
                          >
                            <div className="font-bold text-gray-900">{day.dayName}</div>
                            <div className="text-[10px] font-normal text-gray-700 mt-0.5">ngày {day.dateStr}</div>
                          </td>
                          <td className="border border-black px-1 py-1.5 text-center align-middle font-medium">
                            Sáng
                          </td>
                          <td className="border border-black px-1 py-1.5 text-center"></td>
                          <td className="border border-black px-2 py-1.5"></td>
                          <td className="border border-black px-2 py-1.5"></td>
                          <td className="border border-black px-2 py-1.5"></td>
                          <td className="border border-black px-1.5 py-1.5"></td>
                          <td className="border border-black px-1.5 py-1.5"></td>
                          <td className="border border-black px-1.5 py-1.5"></td>
                        </tr>
                      )}

                      {/* Afternoon session */}
                      {afternoonItems.length > 0 ? (
                        afternoonItems.map((item, aIdx) => (
                          <tr key={item.id} className="align-top">
                            {aIdx === 0 && (
                              <td 
                                rowSpan={afternoonItems.length} 
                                className="border border-black px-1 py-1.5 text-center align-middle font-medium"
                              >
                                Chiều
                              </td>
                            )}
                            <td className="border border-black px-1 py-1.5 text-center font-semibold">
                              {item.time}
                            </td>
                            <td className="border border-black px-2 py-1.5">
                              {item.content}
                            </td>
                            <td className="border border-black px-2 py-1.5 font-medium">
                              {item.leader}
                            </td>
                            <td className="border border-black px-2 py-1.5">
                              {item.location}
                            </td>
                            <td className="border border-black px-1.5 py-1.5 text-center">
                              {item.preparingDepartment}
                            </td>
                            <td className="border border-black px-1.5 py-1.5 whitespace-pre-line text-[10.5px]">
                              {item.attendees}
                            </td>
                            <td className="border border-black px-1.5 py-1.5 text-[10px] italic text-gray-700">
                              {item.note || ''}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr className="align-top">
                          <td className="border border-black px-1 py-1.5 text-center align-middle font-medium">
                            Chiều
                          </td>
                          <td className="border border-black px-1 py-1.5 text-center"></td>
                          <td className="border border-black px-2 py-1.5"></td>
                          <td className="border border-black px-2 py-1.5"></td>
                          <td className="border border-black px-2 py-1.5"></td>
                          <td className="border border-black px-1.5 py-1.5"></td>
                          <td className="border border-black px-1.5 py-1.5"></td>
                          <td className="border border-black px-1.5 py-1.5"></td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>

            {/* Note Block */}
            <div className="mt-3 text-xs italic font-serif leading-relaxed text-gray-800">
              {schedule.note || '* Ghi chú: Các nhiệm vụ đột xuất, phát sinh các phòng, cơ quan, đơn vị báo cáo (thông qua Văn phòng HĐND và UBND xã) xin ý kiến chỉ đạo của Thường trực HĐND xã, Chủ tịch UBND xã để điều chỉnh, bổ sung./.'}
            </div>

            {/* Sign block */}
            <div className="grid grid-cols-2 gap-4 mt-6 font-serif text-center items-start break-inside-avoid">
              <div></div>
              <div className="space-y-14">
                <div>
                  <div className="text-xs italic text-gray-700">Ba Tơ, ngày ..... tháng ..... năm {schedule.year || 2026}</div>
                  <div className="text-sm font-bold uppercase text-gray-900 mt-0.5">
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

        {/* Footer controls */}
        <div className="bg-gray-100 px-6 py-3 border-t border-gray-200 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600 print:hidden shrink-0">
          <div className="flex items-center gap-2 text-emerald-800 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Định dạng chuẩn: Khổ A4 Ngang (Landscape), 9 cột (Thứ/ngày, Buổi, Giờ, Nội dung, Chủ trì, Địa điểm, Cơ quan chuẩn bị, Thành phần, Ghi chú)</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportPdf}
              disabled={isExportingPdf}
              type="button"
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-bold text-xs transition-all shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {isExportingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>{pdfProgress || 'Đang tạo PDF...'}</span>
                </>
              ) : (
                <>
                  <FileDown className="w-4 h-4 text-white" />
                  <span>Xuất file PDF (.pdf)</span>
                </>
              )}
            </button>
            <button
              onClick={handlePrint}
              type="button"
              className="px-5 py-2 rounded-xl bg-red-700 hover:bg-red-800 active:scale-95 text-white font-extrabold text-xs transition-all shadow-md flex items-center gap-2 ring-2 ring-yellow-400 cursor-pointer"
              title="Thực thi lệnh in A4 ngay trong 1 giây"
            >
              <Printer className="w-4 h-4 text-yellow-300" />
              <span>{isPrinting ? 'Đang gửi lệnh in...' : 'Thực thi lệnh in A4 ngay (1 giây)'}</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-semibold transition-colors"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
