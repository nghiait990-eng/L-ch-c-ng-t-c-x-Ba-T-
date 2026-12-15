export interface ScheduleItem {
  id: string;
  dayOfWeek?: string;
  date: string; // e.g., "Thứ Hai, 27/10/2026" or "Thứ Hai\nngày 27/10/2026"
  session: 'Sáng' | 'Chiều';
  time: string; // e.g., "08h00"
  content: string;
  leader: string; // e.g., "Đ/c Đinh Trọng Thành, CT. UBND xã"
  host?: string; // backwards compatibility alias for leader
  location: string; // e.g., "Phòng họp số 02 UBND xã Ba Tơ"
  preparingDepartment: string; // e.g., "Văn phòng HĐND và UBND xã"
  unit?: string; // backwards compatibility alias for preparingDepartment
  attendees: string; // e.g., "- Đ/c Đinh Trọng Thành\n- Theo Giấy mời"
  components?: string; // backwards compatibility alias for attendees
  note?: string; // Ghi chú công tác (VD: Chuẩn bị tài liệu, xe đưa đón, phối hợp...)
}

export interface WeekSchedule {
  id?: string;
  weekNumber: number;
  year: number;
  startDate: string; // "27/10/2026"
  endDate: string;   // "02/11/2026"
  agencyName?: string; // "UBND XÃ BA TƠ"
  subAgencyName?: string; // "VĂN PHÒNG HĐND VÀ UBND"
  signRole?: string; // "CHỦ TỊCH"
  signLeaderName?: string; // "Đinh Trọng Thành"
  signerTitle?: string;
  signerName?: string;
  docNum?: string;
  note?: string;
  notes?: string;
  items: ScheduleItem[];
  lastUpdated?: string;
}

export interface LeaderPreset {
  id: string;
  name: string;
  role: string;
  phone: string; // Số điện thoại đăng ký Zalo
  zaloName?: string;
  department?: string;
}

export interface LocationPreset {
  id: string;
  name: string;
}

export interface DepartmentPreset {
  id: string;
  name: string;
}

export interface GoogleDriveConfig {
  sheetUrl: string;
  lastSyncTime?: string;
  autoSyncInterval: number; // in minutes, 0 = disabled
}

export interface ZaloReminderConfig {
  enabled: boolean;
  leadTimeHours: number; // Mặc định là 3 (Trước 3 giờ đồng hồ)
  autoSend: boolean;
  zaloOaId?: string; // ID Zalo Official Account UBND xã Ba Tơ
  zaloAppId?: string;
  zaloSecretKey?: string;
  webhookUrl?: string; // Webhook gửi tin nhắn tự động (Zalo Bot / ZNS / SMS)
  soundAlert: boolean;
  browserNotification: boolean;
  lastCheckTime?: string;
}

export interface ZaloReminderLog {
  id: string;
  itemId: string;
  itemContent: string;
  leaderName: string;
  leaderPhone: string;
  meetingTime: string;
  meetingDate: string;
  remindTime: string;
  status: 'sent' | 'pending' | 'due_soon';
  note?: string;
}
