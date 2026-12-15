export type UserRole = 'admin' | 'editor' | 'viewer';
export type AccountStatus = 'active' | 'locked';

export interface UserAccount {
  id: string;
  username: string;
  password?: string;
  fullName: string;
  position: string;
  department: string;
  role: UserRole;
  status: AccountStatus;
  lockedReason?: string;
  lockedAt?: string;
  createdAt: string;
  isSuperAdmin?: boolean;
}

export const ROLE_LABELS: Record<UserRole, { title: string; desc: string; color: string; badgeBg: string }> = {
  admin: {
    title: 'Quản trị viên (Admin)',
    desc: 'Toàn quyền quản lý lịch, nạp xuất dữ liệu, phân quyền và khóa tài khoản',
    color: 'text-red-700',
    badgeBg: 'bg-red-100 text-red-800 border-red-200'
  },
  editor: {
    title: 'Biên tập viên (Editor)',
    desc: 'Được thêm, sửa, xóa lịch công tác tuần, nạp dữ liệu từ Google Drive/CSV',
    color: 'text-blue-700',
    badgeBg: 'bg-blue-100 text-blue-800 border-blue-200'
  },
  viewer: {
    title: 'Người xem (Viewer)',
    desc: 'Chỉ được xem lịch tuần, in ấn khổ A4 và trình chiếu slide trên màn hình TV',
    color: 'text-gray-700',
    badgeBg: 'bg-gray-100 text-gray-800 border-gray-200'
  }
};

export const SYSTEM_ADMIN_INFO = {
  fullName: 'Nguyễn Đình Nghĩa',
  phone: '0981981456',
  position: 'Quản trị viên Hệ thống & Vận hành Kỹ thuật',
  department: 'UBND Xã Ba Tơ',
  tickerText: '🏛️ HỆ THỐNG QUẢN LÝ LỊCH CÔNG TÁC ĐIỆN TỬ UBND XÃ BA TƠ • Quản trị hệ thống & Vận hành kỹ thuật: Nguyễn Đình Nghĩa — Hotline: 0981981456 • Hỗ trợ vận hành kỹ thuật và phân quyền tài khoản 24/7'
};

export const DEFAULT_ACCOUNTS: UserAccount[] = [
  {
    id: 'user-admin-nghia',
    username: 'admin',
    password: '123',
    fullName: 'Nguyễn Đình Nghĩa',
    position: 'Quản trị viên Hệ thống (Hotline: 0981981456)',
    department: 'Ban Quản trị Kỹ thuật & Cấp quyền UBND Xã Ba Tơ',
    role: 'admin',
    status: 'active',
    isSuperAdmin: true,
    createdAt: '2026-01-01T00:00:00Z'
  },
  {
    id: 'user-admin-nghia-2',
    username: 'nghiand',
    password: '123',
    fullName: 'Nguyễn Đình Nghĩa',
    position: 'Quản trị viên Hệ thống (SĐT: 0981981456)',
    department: 'Bộ phận Công nghệ thông tin UBND Xã Ba Tơ',
    role: 'admin',
    status: 'active',
    isSuperAdmin: true,
    createdAt: '2026-01-01T00:00:00Z'
  },
  {
    id: 'user-editor-1',
    username: 'thukyxabato',
    password: '123',
    fullName: 'Đ/c Nguyễn Văn Minh',
    position: 'Chuyên viên tổng hợp',
    department: 'Văn phòng HĐND và UBND xã',
    role: 'editor',
    status: 'active',
    createdAt: '2026-01-10T08:00:00Z'
  },
  {
    id: 'user-editor-2',
    username: 'kinhte_bato',
    password: '123',
    fullName: 'Đ/c Trần Văn Cường',
    position: 'Chuyên viên phụ trách giao thông - thủy lợi',
    department: 'Phòng Kinh tế',
    role: 'editor',
    status: 'locked',
    lockedReason: 'Tạm khóa theo quyết định của Quản trị viên Nguyễn Đình Nghĩa để rà soát phân công công tác',
    lockedAt: '2026-10-25T14:30:00Z',
    createdAt: '2026-01-15T09:00:00Z'
  },
  {
    id: 'user-viewer-1',
    username: 'trucban_tivi',
    password: '123',
    fullName: 'Đ/c Lê Hồng Phúc',
    position: 'Cán bộ trực ban sảnh',
    department: 'Bộ phận Trực ban - Trình chiếu TV',
    role: 'viewer',
    status: 'active',
    createdAt: '2026-02-01T08:00:00Z'
  }
];


export const GUEST_ACCOUNT: UserAccount = {
  id: 'guest',
  username: 'khach',
  fullName: 'Khách (Chưa đăng nhập)',
  position: 'Người dùng vãng lai',
  department: 'Truy cập công cộng',
  role: 'viewer',
  status: 'active',
  createdAt: '2026-01-01T00:00:00Z'
};
