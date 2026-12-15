import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  LogIn, 
  User, 
  KeyRound, 
  AlertCircle, 
  ShieldAlert, 
  Eye, 
  EyeOff, 
  LogOut,
  PhoneCall
} from 'lucide-react';
import { UserAccount, ROLE_LABELS, SYSTEM_ADMIN_INFO } from '../types/auth';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount;
  accounts: UserAccount[];
  onSelectUser: (user: UserAccount) => void;
  onLogout?: () => void;
  onShowToast: (msg: string) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  accounts,
  onSelectUser,
  onLogout,
  onShowToast
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const isGuest = currentUser.id === 'guest';

  const handleLoginForm = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanUser = username.trim().toLowerCase();
    const cleanPass = password.trim();

    if (!cleanUser) {
      setError('Vui lòng nhập tên đăng nhập của bạn.');
      return;
    }
    if (!cleanPass) {
      setError('Vui lòng nhập mật khẩu tài khoản.');
      return;
    }

    // 1. Check if account exists & is authorized
    const found = accounts.find(
      a => a.username.toLowerCase() === cleanUser
    );

    if (!found) {
      setError(`Tài khoản "${username.trim()}" không tồn tại hoặc chưa được phân quyền truy cập. Vui lòng liên hệ Quản trị viên hệ thống: Nguyễn Đình Nghĩa (SĐT: 0981981456) để được cấp quyền.`);
      return;
    }

    // 2. Check password
    if (found.password && found.password !== cleanPass) {
      setError('Mật khẩu không chính xác! Vui lòng nhập đúng mật khẩu bảo mật riêng của tài khoản này.');
      return;
    }

    // 3. Check if account is locked
    if (found.status === 'locked') {
      setError(`TÀI KHOẢN ĐÃ BỊ KHÓA! Quản trị viên đã tạm khóa quyền truy cập của tài khoản này (${found.lockedReason || 'Lý do: Rà soát phân công công tác'}). Không thể đăng nhập. Vui lòng liên hệ Quản trị viên Nguyễn Đình Nghĩa (SĐT: 0981981456).`);
      return;
    }

    // Success login
    onSelectUser(found);
    onShowToast(`Đăng nhập thành công với vai trò ${ROLE_LABELS[found.role].title}: ${found.fullName}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-gray-200 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-red-800 via-red-700 to-red-800 text-white px-6 py-4 flex items-center justify-between border-b border-red-900/40">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-yellow-400 text-red-950 rounded-xl shadow-xs font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg leading-snug">
                Đăng nhập Tài khoản Phân quyền
              </h3>
              <p className="text-red-100 text-xs mt-0.5">
                {isGuest ? (
                  <span className="text-yellow-300 font-medium">Chưa đăng nhập • Chế độ xem công cộng</span>
                ) : (
                  <span>Đang đăng nhập: <strong className="text-white">{currentUser.fullName}</strong> ({ROLE_LABELS[currentUser.role]?.title || currentUser.role})</span>
                )}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            className="text-red-200 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          
          {/* Security Notice: Independent login & No auto-switch to admin */}
          <div className="bg-amber-50/80 border border-amber-300/80 rounded-xl p-3.5 text-xs text-amber-950 leading-relaxed flex items-start gap-2.5 shadow-2xs">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold text-amber-900">
                Quy định bảo mật & Đăng nhập độc lập:
              </div>
              <p className="text-amber-900/90 text-[11.5px]">
                Hệ thống <strong>đã loại bỏ hoàn toàn tính năng đổi tài khoản tự do</strong>. Mỗi cán bộ chỉ được đăng nhập riêng biệt bằng <strong>Tên đăng nhập và Mật khẩu</strong> đã được Quản trị viên phê duyệt, <strong>tuyệt đối không được tự động chuyển đổi sang tài khoản Quản trị viên</strong>.
              </p>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3.5 bg-red-50 border border-red-300 rounded-xl text-red-800 text-xs flex items-start gap-2.5 animate-in fade-in duration-150">
              <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
              <div className="font-medium leading-relaxed">{error}</div>
            </div>
          )}

          {/* Form Login */}
          <form onSubmit={handleLoginForm} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Tên đăng nhập (Username):
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  autoFocus
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nhập tên đăng nhập của bạn..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-gray-300 focus:ring-2 focus:ring-red-600 focus:border-red-600 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Mật khẩu tài khoản:
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu..."
                  className="w-full pl-9 pr-9 py-2 text-xs rounded-xl border border-gray-300 focus:ring-2 focus:ring-red-600 focus:border-red-600 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-red-700 hover:bg-red-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 mt-2"
            >
              <LogIn className="w-4 h-4" />
              <span>XÁC NHẬN ĐĂNG NHẬP VÀO HỆ THỐNG</span>
            </button>
          </form>

          {/* Administrator Contact Card */}
          <div className="bg-red-50/60 border border-red-200/80 rounded-xl p-3 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-red-700 text-white flex items-center justify-center shrink-0">
                <PhoneCall className="w-4 h-4 text-yellow-300" />
              </div>
              <div>
                <div className="font-bold text-red-900 text-xs">
                  Quản trị viên Hệ thống: {SYSTEM_ADMIN_INFO.fullName}
                </div>
                <div className="text-[11px] text-gray-600">
                  Hotline / Zalo hỗ trợ kỹ thuật & cấp tài khoản: <strong className="text-red-700 font-mono">{SYSTEM_ADMIN_INFO.phone}</strong>
                </div>
              </div>
            </div>
            <a
              href={`tel:${SYSTEM_ADMIN_INFO.phone}`}
              className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-red-700 text-white hover:bg-red-800 transition-colors shrink-0 shadow-2xs"
            >
              Gọi ngay
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
          {!isGuest && onLogout ? (
            <button
              type="button"
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 text-xs text-red-600 hover:text-red-800 font-bold hover:underline"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Đăng xuất tài khoản ({currentUser.fullName})</span>
            </button>
          ) : (
            <span className="text-[11px] text-gray-500">Phân hệ bảo mật Nghị định 30/2020/NĐ-CP</span>
          )}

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
