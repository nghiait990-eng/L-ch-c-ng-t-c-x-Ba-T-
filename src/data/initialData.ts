import { WeekSchedule, LeaderPreset, LocationPreset, DepartmentPreset, ZaloReminderConfig } from '../types/schedule';

export const DEFAULT_LEADERS: LeaderPreset[] = [
  { id: 'leader-1', name: 'Đ/c Đinh Trọng Thành', role: 'CT. UBND xã', phone: '0981981456', department: 'Thường trực UBND xã' },
  { id: 'leader-2', name: 'Đ/c Nguyễn Anh Khoa', role: 'PCT UBND xã', phone: '0988654321', department: 'UBND xã Ba Tơ' },
  { id: 'leader-3', name: 'Đ/c Trần Thanh Hoài', role: 'PCT UBND xã', phone: '0913897654', department: 'UBND xã Ba Tơ' },
  { id: 'leader-4', name: 'Đ/c Nguyễn Đình Nghĩa', role: 'Quản trị hệ thống & Kỹ thuật', phone: '0981981456', department: 'Văn phòng HĐND và UBND xã' }
];

export const DEFAULT_ZALO_CONFIG: ZaloReminderConfig = {
  enabled: true,
  leadTimeHours: 3, // Nhắc trước 3h đồng hồ
  autoSend: false,
  soundAlert: true,
  browserNotification: true,
  zaloOaId: 'UBND-BATO-OA',
  webhookUrl: ''
};

export const DEFAULT_LOCATIONS: LocationPreset[] = [
  { id: 'loc-1', name: 'Phòng họp số 02 UBND xã Ba Tơ' },
  { id: 'loc-2', name: 'Phòng họp số 03 UBND xã' },
  { id: 'loc-3', name: 'Hội trường lớn UBND xã Ba Tơ' },
  { id: 'loc-4', name: 'Phòng Tiếp công dân UBND xã' },
  { id: 'loc-5', name: 'Hiện trường cơ sở' }
];

export const DEFAULT_DEPARTMENTS: DepartmentPreset[] = [
  { id: 'dept-1', name: 'Văn phòng HĐND và UBND xã' },
  { id: 'dept-2', name: 'Phòng Văn hóa - Xã hội' },
  { id: 'dept-3', name: 'Phòng Kinh tế' },
  { id: 'dept-4', name: 'Trung tâm Phục vụ Hành chính công' },
  { id: 'dept-5', name: 'Trung tâm Cung ứng Dịch vụ công' }
];

export const INITIAL_WEEK_SCHEDULE: WeekSchedule = {
  weekNumber: 44,
  year: 2026,
  startDate: '27/10/2026',
  endDate: '02/11/2026',
  agencyName: 'UBND XÃ BA TƠ',
  subAgencyName: 'VĂN PHÒNG HĐND VÀ UBND',
  signRole: 'CHỦ TỊCH',
  signLeaderName: 'Đinh Trọng Thành',
  note: '* Ghi chú: Các nhiệm vụ đột xuất, phát sinh các phòng, cơ quan, đơn vị báo cáo (thông qua Văn phòng HĐND và UBND xã) xin ý kiến chỉ đạo của Thường trực HĐND xã, Chủ tịch UBND xã để điều chỉnh, bổ sung./.',
  items: [
    {
      id: 'item-1',
      date: 'Thứ Hai, 27/10/2026',
      session: 'Sáng',
      time: '08h00',
      content: 'Hội nghị giao ban Thường trực Đảng ủy, HĐND và Lãnh đạo UBND xã định kỳ đánh giá tình hình kinh tế - xã hội, quốc phòng - an ninh',
      leader: 'Đ/c Đinh Trọng Thành, CT. UBND xã',
      location: 'Phòng họp số 02 UBND xã Ba Tơ',
      preparingDepartment: 'Văn phòng HĐND và UBND xã',
      attendees: '- Đ/c Đinh Trọng Thành, CT. UBND xã\n- Các PCT UBND xã\n- Trưởng các ngành, đoàn thể theo Giấy mời',
      note: 'Văn phòng chuẩn bị phòng họp số 02, tài liệu số qua máy tính bảng'
    },
    {
      id: 'item-2',
      date: 'Thứ Hai, 27/10/2026',
      session: 'Chiều',
      time: '14h00',
      content: 'Làm việc với Phòng Kinh tế về tiến độ giải ngân vốn đầu tư công các công trình giao thông nông thôn và thủy lợi nội đồng',
      leader: 'Đ/c Nguyễn Anh Khoa, PCT UBND xã',
      location: 'Phòng họp số 03 UBND xã',
      preparingDepartment: 'Phòng Kinh tế',
      attendees: '- Đ/c Nguyễn Anh Khoa, PCT UBND xã\n- Lãnh đạo Phòng Kinh tế, Kế toán ngân sách xã',
      note: 'Phòng Kinh tế chuẩn bị báo cáo chi tiết từng danh mục công trình'
    },
    {
      id: 'item-3',
      date: 'Thứ Ba, 28/10/2026',
      session: 'Sáng',
      time: '08h00',
      content: 'Chủ tịch UBND xã tiếp công dân định kỳ tại Trụ sở Tiếp công dân xã',
      leader: 'Đ/c Đinh Trọng Thành, CT. UBND xã',
      location: 'Phòng Tiếp công dân UBND xã',
      preparingDepartment: 'Văn phòng HĐND và UBND xã',
      attendees: '- Đ/c Đinh Trọng Thành, CT. UBND xã\n- Công chức Tư pháp - Hộ tịch\n- Công chức Địa chính - Xây dựng\n- Văn phòng UBND xã',
      note: 'Bộ phận Tiếp công dân chuẩn bị sổ theo dõi và hồ sơ đơn thư'
    },
    {
      id: 'item-4',
      date: 'Thứ Ba, 28/10/2026',
      session: 'Chiều',
      time: '14h00',
      content: 'Kiểm tra công tác cải cách hành chính và giải quyết thủ tục trực tuyến mức độ toàn trình',
      leader: 'Đ/c Trần Thanh Hoài, PCT UBND xã',
      location: 'Trung tâm Phục vụ Hành chính công',
      preparingDepartment: 'Trung tâm Phục vụ Hành chính công',
      attendees: '- Đ/c Trần Thanh Hoài, PCT UBND xã\n- Cán bộ, công chức bộ phận một cửa',
      note: 'Kiểm tra ngẫu nhiên hồ sơ tiếp nhận trực tuyến trên Cổng DVC'
    },
    {
      id: 'item-5',
      date: 'Thứ Tư, 29/10/2026',
      session: 'Sáng',
      time: '08h00',
      content: 'Họp thẩm tra hồ sơ giao đất, cấp giấy chứng nhận quyền sử dụng đất và giải quyết tồn đọng đất đai',
      leader: 'Đ/c Đinh Trọng Thành, CT. UBND xã',
      location: 'Phòng họp số 02 UBND xã Ba Tơ',
      preparingDepartment: 'Phòng Kinh tế',
      attendees: '- Đ/c Đinh Trọng Thành, CT. UBND xã\n- PCT UBND xã phụ trách\n- Phòng Kinh tế, Công chức Địa chính',
      note: 'Các đơn vị mang theo hồ sơ địa chính gốc để đối chiếu'
    },
    {
      id: 'item-6',
      date: 'Thứ Tư, 29/10/2026',
      session: 'Chiều',
      time: '14h00',
      content: 'Kiểm tra thực địa tiến độ thi công công trình đường liên thôn và công trình nước sạch sinh hoạt',
      leader: 'Đ/c Nguyễn Anh Khoa, PCT UBND xã',
      location: 'Hiện trường cơ sở',
      preparingDepartment: 'Phòng Kinh tế',
      attendees: '- Đ/c Nguyễn Anh Khoa, PCT UBND xã\n- Ban Quản lý dự án xã, Giám sát cộng đồng',
      note: 'Bố trí xe gầm cao đi thực tế tuyến đường núi'
    },
    {
      id: 'item-7',
      date: 'Thứ Năm, 30/10/2026',
      session: 'Sáng',
      time: '08h00',
      content: 'Hội nghị sơ kết công tác văn hóa - xã hội, giảm nghèo bền vững và triển khai chính sách an sinh xã hội quý IV',
      leader: 'Đ/c Trần Thanh Hoài, PCT UBND xã',
      location: 'Hội trường lớn UBND xã Ba Tơ',
      preparingDepartment: 'Phòng Văn hóa - Xã hội',
      attendees: '- Đ/c Trần Thanh Hoài, PCT UBND xã\n- Trưởng các thôn, cán bộ Lao động - TB&XH'
    },
    {
      id: 'item-8',
      date: 'Thứ Năm, 30/10/2026',
      session: 'Chiều',
      time: '14h00',
      content: 'Nghe Trung tâm Cung ứng Dịch vụ công báo cáo kế hoạch duy tu cây xanh, vệ sinh môi trường nông thôn',
      leader: 'Đ/c Nguyễn Anh Khoa, PCT UBND xã',
      location: 'Phòng họp số 03 UBND xã',
      preparingDepartment: 'Trung tâm Cung ứng Dịch vụ công',
      attendees: '- Đ/c Nguyễn Anh Khoa, PCT UBND xã\n- Giám đốc Trung tâm Dịch vụ công, Văn phòng'
    },
    {
      id: 'item-9',
      date: 'Thứ Sáu, 31/10/2026',
      session: 'Sáng',
      time: '08h00',
      content: 'Lãnh đạo UBND xã dự phiên họp Thường trực Đảng ủy mở rộng định kỳ',
      leader: 'Đ/c Đinh Trọng Thành, CT. UBND xã',
      location: 'Phòng họp số 02 UBND xã Ba Tơ',
      preparingDepartment: 'Văn phòng HĐND và UBND xã',
      attendees: '- Thường trực Đảng ủy\n- Thường trực HĐND xã\n- Lãnh đạo UBND xã theo Giấy mời'
    },
    {
      id: 'item-10',
      date: 'Thứ Sáu, 31/10/2026',
      session: 'Chiều',
      time: '15h00',
      content: 'Họp rà soát công việc tuần 44, phân công nhiệm vụ trọng tâm tuần 45 của UBND xã',
      leader: 'Đ/c Đinh Trọng Thành, CT. UBND xã',
      location: 'Phòng họp số 02 UBND xã Ba Tơ',
      preparingDepartment: 'Văn phòng HĐND và UBND xã',
      attendees: '- Đ/c Đinh Trọng Thành, CT. UBND xã\n- Các PCT UBND xã, Chánh Văn phòng HĐND & UBND xã'
    },
    {
      id: 'item-11',
      date: 'Thứ Bảy, 01/11/2026',
      session: 'Sáng',
      time: '08h00',
      content: 'Trực chỉ huy phòng chống thiên tai, tìm kiếm cứu nạn và an ninh trật tự cơ sở',
      leader: 'Đ/c Trần Thanh Hoài, PCT UBND xã',
      location: 'Phòng họp số 02 UBND xã Ba Tơ',
      preparingDepartment: 'Văn phòng HĐND và UBND xã',
      attendees: '- Đ/c Trần Thanh Hoài, PCT UBND xã\n- Ban Chỉ huy Quân sự xã, Công an xã, Cán bộ trực ban'
    },
    {
      id: 'item-12',
      date: 'Chủ Nhật, 02/11/2026',
      session: 'Sáng',
      time: '08h00',
      content: 'Trực lãnh đạo giải quyết các công việc đột xuất phát sinh trong ngày nghỉ cuối tuần',
      leader: 'Đ/c Nguyễn Anh Khoa, PCT UBND xã',
      location: 'Phòng họp số 02 UBND xã Ba Tơ',
      preparingDepartment: 'Văn phòng HĐND và UBND xã',
      attendees: '- Đ/c Nguyễn Anh Khoa, PCT UBND xã\n- Cán bộ trực Văn phòng UBND'
    }
  ],
  lastUpdated: new Date().toISOString()
};

export const NEXT_WEEK_SCHEDULE: WeekSchedule = {
  weekNumber: 45,
  year: 2026,
  startDate: '03/11/2026',
  endDate: '09/11/2026',
  agencyName: 'UBND XÃ BA TƠ',
  subAgencyName: 'VĂN PHÒNG HĐND VÀ UBND',
  signRole: 'CHỦ TỊCH',
  signLeaderName: 'Đinh Trọng Thành',
  note: '* Ghi chú: Các nhiệm vụ đột xuất, phát sinh các phòng, cơ quan, đơn vị báo cáo (thông qua Văn phòng HĐND và UBND xã) xin ý kiến chỉ đạo của Thường trực HĐND xã, Chủ tịch UBND xã để điều chỉnh, bổ sung./.',
  items: [
    {
      id: 'item-w45-1',
      date: 'Thứ Hai, 03/11/2026',
      session: 'Sáng',
      time: '08h00',
      content: 'Chào cờ đầu tháng và họp giao ban công tác tháng 11/2026',
      leader: 'Đ/c Đinh Trọng Thành, CT. UBND xã',
      location: 'Hội trường lớn UBND xã Ba Tơ',
      preparingDepartment: 'Văn phòng HĐND và UBND xã',
      attendees: '- Toàn thể cán bộ, công chức, người hoạt động không chuyên trách UBND xã'
    },
    {
      id: 'item-w45-2',
      date: 'Thứ Hai, 03/11/2026',
      session: 'Chiều',
      time: '14h00',
      content: 'Họp Ban chỉ đạo Chuyển đổi số xã, đánh giá kết quả cài đặt chữ ký số công dân',
      leader: 'Đ/c Nguyễn Anh Khoa, PCT UBND xã',
      location: 'Phòng họp số 02 UBND xã Ba Tơ',
      preparingDepartment: 'Trung tâm Phục vụ Hành chính công',
      attendees: '- Thành viên Ban chỉ đạo CĐS xã, Tổ công nghệ số cộng đồng'
    },
    {
      id: 'item-w45-3',
      date: 'Thứ Ba, 04/11/2026',
      session: 'Sáng',
      time: '08h00',
      content: 'Chủ tịch UBND xã tiếp công dân định kỳ tại Trụ sở Tiếp công dân xã',
      leader: 'Đ/c Đinh Trọng Thành, CT. UBND xã',
      location: 'Phòng Tiếp công dân UBND xã',
      preparingDepartment: 'Văn phòng HĐND và UBND xã',
      attendees: '- Đ/c Đinh Trọng Thành, CT. UBND xã\n- Tư pháp, Địa chính, Văn phòng'
    },
    {
      id: 'item-w45-4',
      date: 'Thứ Tư, 05/11/2026',
      session: 'Sáng',
      time: '08h00',
      content: 'Khảo sát hiện trường quy hoạch cụm tiểu thủ công nghiệp và thương mại nông thôn',
      leader: 'Đ/c Nguyễn Anh Khoa, PCT UBND xã',
      location: 'Hiện trường cơ sở',
      preparingDepartment: 'Phòng Kinh tế',
      attendees: '- Phòng Kinh tế, Đơn vị tư vấn lập quy hoạch'
    },
    {
      id: 'item-w45-5',
      date: 'Thứ Năm, 06/11/2026',
      session: 'Sáng',
      time: '08h00',
      content: 'Tập huấn nâng cao năng lực quản lý nhà nước cho cán bộ các thôn',
      leader: 'Đ/c Trần Thanh Hoài, PCT UBND xã',
      location: 'Hội trường lớn UBND xã Ba Tơ',
      preparingDepartment: 'Phòng Văn hóa - Xã hội',
      attendees: '- Bí thư chi bộ, Trưởng thôn, Trưởng ban công tác Mặt trận'
    },
    {
      id: 'item-w45-6',
      date: 'Thứ Sáu, 07/11/2026',
      session: 'Chiều',
      time: '14h30',
      content: 'Họp Thường trực UBND xã nghe báo cáo tình hình thu ngân sách nhà nước',
      leader: 'Đ/c Đinh Trọng Thành, CT. UBND xã',
      location: 'Phòng họp số 02 UBND xã Ba Tơ',
      preparingDepartment: 'Phòng Kinh tế',
      attendees: '- Lãnh đạo UBND xã, Kế toán xã, Thuế cơ sở'
    }
  ],
  lastUpdated: new Date().toISOString()
};

export const INITIAL_WEEKS_STORE: Record<string, WeekSchedule> = {
  '2026-W44': INITIAL_WEEK_SCHEDULE,
  '2026-W45': NEXT_WEEK_SCHEDULE
};
