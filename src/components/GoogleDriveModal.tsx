import React, { useState } from 'react';
import { 
  X, 
  FileSpreadsheet, 
  Upload, 
  Download, 
  HelpCircle, 
  CheckCircle2, 
  AlertCircle,
  ExternalLink,
  Sparkles,
  Layers,
  ArrowRight
} from 'lucide-react';
import { GoogleDriveConfig, ScheduleItem, WeekSchedule } from '../types/schedule';
import { parseCsvToScheduleItems, generateSampleCsvTemplate, exportToWordDoc } from '../utils/googleSheets';
import { INITIAL_WEEK_SCHEDULE, NEXT_WEEK_SCHEDULE } from '../data/initialData';

interface GoogleDriveModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: GoogleDriveConfig;
  onSaveConfig: (config: GoogleDriveConfig) => void;
  onImportItems: (items: ScheduleItem[], replaceExisting: boolean) => void;
  activeWeekSchedule: WeekSchedule;
  onLoadPresetWeek?: (weekData: WeekSchedule) => void;
}

export const GoogleDriveModal: React.FC<GoogleDriveModalProps> = ({
  isOpen,
  onClose,
  config,
  onSaveConfig,
  onImportItems,
  activeWeekSchedule,
  onLoadPresetWeek
}) => {
  const [sheetUrl, setSheetUrl] = useState(config.sheetUrl || '');
  const [activeTab, setActiveTab] = useState<'drive' | 'upload' | 'preset'>('drive');
  const [importMode, setImportMode] = useState<'replace' | 'append'>('replace');
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [csvRawText, setCsvRawText] = useState('');

  if (!isOpen) return null;

  const handleFetchFromUrl = async () => {
    if (!sheetUrl.trim()) {
      setStatusMessage({ type: 'error', text: 'Vui lòng nhập liên kết Google Sheets hoặc CSV' });
      return;
    }

    setIsLoading(true);
    setStatusMessage(null);

    try {
      let fetchUrl = sheetUrl.trim();
      
      // Auto convert Google Sheets standard edit URL to CSV export format
      if (fetchUrl.includes('docs.google.com/spreadsheets/d/')) {
        const matches = fetchUrl.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
        if (matches && matches[1]) {
          const docId = matches[1];
          let gid = '0';
          const gidMatch = fetchUrl.match(/[#&?]gid=([0-9]+)/);
          if (gidMatch && gidMatch[1]) {
            gid = gidMatch[1];
          }
          fetchUrl = `https://docs.google.com/spreadsheets/d/${docId}/export?format=csv&gid=${gid}`;
        }
      }

      const response = await fetch(fetchUrl);
      if (!response.ok) {
        throw new Error(`Không thể tải dữ liệu (Mã lỗi ${response.status}). Vui lòng kiểm tra quyền chia sẻ file (Bất kỳ ai có liên kết đều có thể xem).`);
      }

      const csvText = await response.text();
      const parsedItems = parseCsvToScheduleItems(csvText);

      if (parsedItems.length === 0) {
        throw new Error('Không tìm thấy dòng lịch công tác hợp lệ nào trong tệp CSV/Google Sheets.');
      }

      onSaveConfig({
        sheetUrl: sheetUrl.trim(),
        lastSyncTime: new Date().toISOString(),
        autoSyncInterval: 0
      });

      onImportItems(parsedItems, importMode === 'replace');
      setStatusMessage({
        type: 'success',
        text: `Đã nạp thành công ${parsedItems.length} mục lịch vào Tuần thứ ${activeWeekSchedule.weekNumber}!`
      });

      setTimeout(() => {
        onClose();
      }, 1500);

    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err.message || 'Lỗi khi nạp dữ liệu. Hãy đảm bảo Google Sheets đã được chia sẻ công khai.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setStatusMessage(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsedItems = parseCsvToScheduleItems(text);

        if (parsedItems.length === 0) {
          throw new Error('Tệp không chứa dữ liệu lịch công tác hợp lệ theo biểu mẫu 8 cột.');
        }

        onImportItems(parsedItems, importMode === 'replace');
        setStatusMessage({
          type: 'success',
          text: `Đã tải lên thành công ${parsedItems.length} mục vào Tuần ${activeWeekSchedule.weekNumber}!`
        });

        setTimeout(() => {
          onClose();
        }, 1200);
      } catch (err: any) {
        setStatusMessage({
          type: 'error',
          text: err.message || 'Lỗi khi đọc file CSV'
        });
      } finally {
        setIsLoading(false);
      }
    };
    reader.onerror = () => {
      setStatusMessage({ type: 'error', text: 'Lỗi khi đọc tập tin từ máy tính' });
      setIsLoading(false);
    };
    reader.readAsText(file);
  };

  const handleDownloadTemplate = () => {
    const csvContent = generateSampleCsvTemplate();
    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Mau_Lich_Cong_Tac_UBND_Xa_Ba_To_Tuan_${activeWeekSchedule.weekNumber}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadWord = () => {
    exportToWordDoc(activeWeekSchedule);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-gray-200 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-red-700 via-red-800 to-red-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <FileSpreadsheet className="w-5 h-5 text-yellow-300" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-snug">
                Nạp dữ liệu & Đồng bộ Lịch công tác
              </h3>
              <p className="text-red-200 text-xs">
                Đang áp dụng cho: <span className="font-semibold text-yellow-300">Tuần thứ {activeWeekSchedule.weekNumber}</span> ({activeWeekSchedule.startDate} - {activeWeekSchedule.endDate})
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

        {/* Tab switcher */}
        <div className="flex border-b border-gray-200 bg-gray-50 px-6 pt-3 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('drive')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'drive'
                ? 'border-red-700 text-red-700 bg-white rounded-t-lg'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Google Sheets / Link CSV
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'upload'
                ? 'border-red-700 text-red-700 bg-white rounded-t-lg'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            Tải file từ máy tính (CSV)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('preset')}
            className={`pb-3 px-4 text-xs font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'preset'
                ? 'border-red-700 text-red-700 bg-white rounded-t-lg'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Dữ liệu mẫu tuần chuẩn
          </button>
        </div>

        {/* Body content */}
        <div className="p-6 space-y-5">
          {/* Status notification */}
          {statusMessage && (
            <div
              className={`p-3.5 rounded-xl text-xs flex items-start gap-2.5 ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 font-medium">{statusMessage.text}</div>
            </div>
          )}

          {/* Import mode selector */}
          <div className="bg-gray-50 rounded-xl p-3 border border-gray-200 flex items-center justify-between text-xs">
            <span className="font-semibold text-gray-700 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-gray-500" />
              Cách xử lý dữ liệu khi nạp:
            </span>
            <div className="flex items-center gap-4">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="importMode"
                  checked={importMode === 'replace'}
                  onChange={() => setImportMode('replace')}
                  className="text-red-700 focus:ring-red-600"
                />
                <span className="text-gray-800 font-medium">Thay thế tuần hiện tại</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="importMode"
                  checked={importMode === 'append'}
                  onChange={() => setImportMode('append')}
                  className="text-red-700 focus:ring-red-600"
                />
                <span className="text-gray-800">Thêm vào cuối</span>
              </label>
            </div>
          </div>

          {/* TAB 1: Google Drive URL */}
          {activeTab === 'drive' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Đường dẫn Google Sheets (Bảng tính chia sẻ công khai)
                </label>
                <div className="relative">
                  <input
                    type="url"
                    placeholder="https://docs.google.com/spreadsheets/d/1.../edit hoặc link CSV"
                    value={sheetUrl}
                    onChange={(e) => setSheetUrl(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-red-600 focus:border-red-600 bg-white"
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-gray-500 leading-relaxed">
                  * Hướng dẫn: Mở bảng tính trên Google Drive &rarr; Nhấn <strong>Chia sẻ</strong> &rarr; Chọn <strong>Bất kỳ ai có đường liên kết đều có thể xem</strong> &rarr; Dán liên kết vào ô trên.
                </p>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="inline-flex items-center gap-1 text-xs text-red-700 hover:text-red-800 font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  Tải mẫu Excel/CSV chuẩn 8 cột
                </button>

                <button
                  type="button"
                  onClick={handleFetchFromUrl}
                  disabled={isLoading || !sheetUrl.trim()}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold bg-red-700 text-white hover:bg-red-800 disabled:opacity-50 transition-colors shadow-xs flex items-center gap-2"
                >
                  {isLoading && <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                  <span>Tải và nạp ngay</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: File Upload */}
          {activeTab === 'upload' && (
            <div className="space-y-4">
              <div className="border-2 border-dashed border-gray-300 rounded-2xl p-6 text-center hover:border-red-500 transition-colors bg-gray-50/50">
                <Upload className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-gray-800 mb-1">
                  Chọn tệp lịch công tác (.CSV) từ máy tính
                </h4>
                <p className="text-xs text-gray-500 mb-4 max-w-sm mx-auto">
                  Tệp đúng theo biểu mẫu quy định 8 cột: Thứ/ngày, Buổi, Giờ, Nội dung, Chủ trì, Địa điểm, Cơ quan chuẩn bị, Thành phần.
                </p>
                <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-700 text-white font-bold text-xs hover:bg-red-800 cursor-pointer shadow-xs transition-colors">
                  <Upload className="w-4 h-4" />
                  <span>Chọn tệp CSV từ máy tính...</span>
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </label>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="inline-flex items-center gap-1 text-xs text-red-700 hover:text-red-800 font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  Tải file CSV mẫu Ba Tơ chuẩn
                </button>
                <button
                  type="button"
                  onClick={handleDownloadWord}
                  className="inline-flex items-center gap-1 text-xs text-blue-700 hover:text-blue-800 font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  Xuất file Word (.doc) tuần này
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: Preset Data */}
          {activeTab === 'preset' && (
            <div className="space-y-3">
              <p className="text-xs text-gray-600">
                Nạp nhanh dữ liệu lịch công tác chuẩn đã cấu hình sẵn cho UBND xã Ba Tơ:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Preset Tuần 44 */}
                <div className="p-4 rounded-xl border border-gray-200 bg-white hover:border-red-400 transition-colors shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-gray-900 text-sm">Tuần 44</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-100 text-green-800 font-bold">
                        Tuần mẫu 1
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mb-2">
                      Lịch tuần mẫu với đầy đủ Đ/c CT. Đinh Trọng Thành, PCT. Nguyễn Anh Khoa, PCT. Trần Thanh Hoài.
                    </p>
                    <span className="text-[11px] text-gray-600 font-medium">
                      {INITIAL_WEEK_SCHEDULE.items.length} nhiệm vụ công tác
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (onLoadPresetWeek) {
                        onLoadPresetWeek(INITIAL_WEEK_SCHEDULE);
                      } else {
                        onImportItems(INITIAL_WEEK_SCHEDULE.items, true);
                      }
                      setStatusMessage({
                        type: 'success',
                        text: 'Đã nạp thành công dữ liệu mẫu Tuần 44!'
                      });
                      setTimeout(() => onClose(), 1000);
                    }}
                    className="mt-3 w-full py-1.5 px-3 rounded-lg bg-red-50 text-red-700 hover:bg-red-700 hover:text-white text-xs font-bold transition-colors flex items-center justify-center gap-1"
                  >
                    <span>Nạp vào lịch</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Preset Tuần 45 */}
                <div className="p-4 rounded-xl border border-gray-200 bg-white hover:border-red-400 transition-colors shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-gray-900 text-sm">Tuần 45</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold">
                        Tuần kế tiếp
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mb-2">
                      Lịch tuần tiếp theo tập trung kiểm tra giải ngân, chuyển đổi số và tiếp công dân định kỳ.
                    </p>
                    <span className="text-[11px] text-gray-600 font-medium">
                      {NEXT_WEEK_SCHEDULE.items.length} nhiệm vụ công tác
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (onLoadPresetWeek) {
                        onLoadPresetWeek(NEXT_WEEK_SCHEDULE);
                      } else {
                        onImportItems(NEXT_WEEK_SCHEDULE.items, true);
                      }
                      setStatusMessage({
                        type: 'success',
                        text: 'Đã nạp thành công dữ liệu mẫu Tuần 45!'
                      });
                      setTimeout(() => onClose(), 1000);
                    }}
                    className="mt-3 w-full py-1.5 px-3 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-700 hover:text-white text-xs font-bold transition-colors flex items-center justify-center gap-1"
                  >
                    <span>Nạp vào lịch</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
          <span>Hỗ trợ liên kết trực tiếp không cần đăng nhập Google OAuth</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 font-medium transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
