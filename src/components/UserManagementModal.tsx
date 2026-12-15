import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  UserCheck, 
  Lock, 
  Unlock, 
  UserPlus, 
  Trash2, 
  Edit2, 
  AlertTriangle, 
  CheckCircle2, 
  Users, 
  Search,
  KeyRound,
  Building2,
  Briefcase,
  AlertCircle
} from 'lucide-react';
import { UserAccount, UserRole, ROLE_LABELS, SYSTEM_ADMIN_INFO } from '../types/auth';

interface UserManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount;
  accounts: UserAccount[];
  onUpdateAccounts: (updated: UserAccount[]) => void;
  onShowToast: (msg: string) => void;
}

export const UserManagementModal: React.FC<UserManagementModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  accounts,
  onUpdateAccounts,
  onShowToast
}) => {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Fast inline delete confirmation state (0ms latency, no blocking window.confirm)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Dedicated instant Edit Modal state (0ms popup, centered with auto-focus)
  const [editingAccount, setEditingAccount] = useState<UserAccount | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form fields state
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('123');
  const [fullName, setFullName] = useState('');
  const [department, setDepartment] = useState('Văn phòng HĐND và UBND xã');
  const [position, setPosition] = useState('Chuyên viên');
  const [role, setRole] = useState<UserRole>('editor');
  const [formError, setFormError] = useState('');

  // Fast Lock modal state
  const [lockingAccount, setLockingAccount] = useState<UserAccount | null>(null);
  const [lockReason, setLockReason] = useState('Tạm khóa phân quyền theo quyết định của Quản trị viên');

  // Inline action notice (replaces window.alert)
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const showNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => {
      setActionNotice(prev => (prev === msg ? null : prev));
    }, 3000);
  };

  const filteredAccounts = accounts.filter(acc => {
    const matchSearch = 
      !search ||
      acc.fullName.toLowerCase().includes(search.toLowerCase()) ||
      acc.username.toLowerCase().includes(search.toLowerCase()) ||
      acc.department.toLowerCase().includes(search.toLowerCase()) ||
      acc.position.toLowerCase().includes(search.toLowerCase());

    const matchRole = roleFilter === 'all' || acc.role === roleFilter;
    const matchStatus = statusFilter === 'all' || acc.status === statusFilter;

    return matchSearch && matchRole && matchStatus;
  });

  const totalCount = accounts.length;
  const activeCount = accounts.filter(a => a.status === 'active').length;
  const lockedCount = accounts.filter(a => a.status === 'locked').length;
  const adminCount = accounts.filter(a => a.role === 'admin').length;

  // 1. OPEN ADD MODAL INSTANTLY
  const handleOpenAdd = () => {
    setEditingAccount(null);
    setUsername('');
    setPassword('123');
    setFullName('');
    setDepartment('Văn phòng HĐND và UBND xã');
    setPosition('Chuyên viên');
    setRole('editor');
    setFormError('');
    setIsAddModalOpen(true);
  };

  // 2. OPEN EDIT MODAL INSTANTLY
  const handleOpenEdit = (acc: UserAccount) => {
    setEditingAccount(acc);
    setUsername(acc.username);
    setPassword(acc.password || '123');
    setFullName(acc.fullName);
    setDepartment(acc.department);
    setPosition(acc.position);
    setRole(acc.role);
    setFormError('');
  };

  // 3. FAST SAVE ACCOUNT (0ms latency)
  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = username.trim().toLowerCase();
    const cleanName = fullName.trim();

    if (!cleanUser || !cleanName) {
      setFormError('Vui lòng điền đầy đủ tên đăng nhập và họ tên cán bộ.');
      return;
    }

    // Duplicate check
    const duplicate = accounts.find(
      a => a.username.toLowerCase() === cleanUser && a.id !== editingAccount?.id
    );
    if (duplicate) {
      setFormError(`Tên đăng nhập "${cleanUser}" đã tồn tại trên hệ thống.`);
      return;
    }

    if (editingAccount) {
      // Instant update existing
      const updated = accounts.map(a => {
        if (a.id === editingAccount.id) {
          return {
            ...a,
            username: cleanUser,
            password: password.trim() || a.password || '123',
            fullName: cleanName,
            department: department.trim(),
            position: position.trim(),
            role: role
          };
        }
        return a;
      });
      onUpdateAccounts(updated);
      onShowToast(`Đã cập nhật thông tin cán bộ: ${cleanName}`);
      setEditingAccount(null);
    } else {
      // Instant create new
      const newAcc: UserAccount = {
        id: `user-${Date.now()}`,
        username: cleanUser,
        password: password.trim() || '123',
        fullName: cleanName,
        department: department.trim(),
        position: position.trim(),
        role: role,
        status: 'active',
        createdAt: new Date().toISOString()
      };
      onUpdateAccounts([...accounts, newAcc]);
      onShowToast(`Đã tạo mới và phân quyền cho cán bộ: ${cleanName}`);
      setIsAddModalOpen(false);
    }
  };

  // 4. FAST INLINE DELETE (0ms latency, zero browser blocking)
  const handleExecuteDelete = (acc: UserAccount) => {
    if (acc.isSuperAdmin) {
      showNotice('Không thể xóa tài khoản Quản trị viên tối cao (Nguyễn Đình Nghĩa)!');
      setConfirmDeleteId(null);
      return;
    }
    if (acc.id === currentUser.id) {
      showNotice('Bạn đang đăng nhập bằng tài khoản này, không thể tự xóa!');
      setConfirmDeleteId(null);
      return;
    }

    const updated = accounts.filter(a => a.id !== acc.id);
    onUpdateAccounts(updated);
    setConfirmDeleteId(null);
    onShowToast(`Đã xóa thành công tài khoản: ${acc.fullName} (${acc.username})`);
  };

  // 5. FAST LOCK / UNLOCK
  const handleConfirmLock = () => {
    if (!lockingAccount) return;

    if (lockingAccount.isSuperAdmin) {
      showNotice('Không thể khóa tài khoản Quản trị viên tối cao!');
      setLockingAccount(null);
      return;
    }

    const updated = accounts.map(a => {
      if (a.id === lockingAccount.id) {
        return {
          ...a,
          status: 'locked' as const,
          lockedReason: lockReason.trim() || 'Tạm khóa theo quyết định của Quản trị viên',
          lockedAt: new Date().toISOString()
        };
      }
      return a;
    });

    onUpdateAccounts(updated);
    onShowToast(`Đã KHÓA tài khoản ${lockingAccount.fullName}`);
    setLockingAccount(null);
  };

  const handleUnlock = (acc: UserAccount) => {
    const updated = accounts.map(a => {
      if (a.id === acc.id) {
        return {
          ...a,
          status: 'active' as const,
          lockedReason: undefined,
          lockedAt: undefined
        };
      }
      return a;
    });

    onUpdateAccounts(updated);
    onShowToast(`Đã MỞ KHÓA thành công cho tài khoản ${acc.fullName}`);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full overflow-hidden border border-gray-200 animate-in fade-in zoom-in-95 duration-100 flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-red-700 via-red-800 to-red-900 text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-yellow-400 text-red-950 rounded-xl shadow-xs font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-snug">
                Phân quyền & Khóa Tài khoản Người dùng
              </h3>
              <p className="text-red-200 text-xs">
                Quản trị viên hệ thống: <strong>{SYSTEM_ADMIN_INFO.fullName}</strong> — Hotline: <strong>{SYSTEM_ADMIN_INFO.phone}</strong>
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

        {/* Temporary Notice Banner (if any) */}
        {actionNotice && (
          <div className="bg-red-50 border-b border-red-200 px-6 py-2.5 text-xs text-red-800 font-bold flex items-center gap-2 animate-in fade-in duration-100 shrink-0">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{actionNotice}</span>
          </div>
        )}

        {/* Overview Stats */}
        <div className="bg-gray-50 px-6 py-3 border-b border-gray-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs shrink-0">
          <div className="bg-white p-2.5 rounded-xl border border-gray-200 shadow-2xs">
            <div className="text-gray-500 font-medium">Tổng tài khoản</div>
            <div className="text-lg font-bold text-gray-900 mt-0.5">{totalCount}</div>
          </div>
          <div className="bg-white p-2.5 rounded-xl border border-gray-200 shadow-2xs">
            <div className="text-gray-500 font-medium">Quản trị viên (Admin)</div>
            <div className="text-lg font-bold text-red-700 mt-0.5">{adminCount}</div>
          </div>
          <div className="bg-white p-2.5 rounded-xl border border-gray-200 shadow-2xs">
            <div className="text-gray-500 font-medium">Đang hoạt động</div>
            <div className="text-lg font-bold text-emerald-600 mt-0.5">{activeCount}</div>
          </div>
          <div className="bg-white p-2.5 rounded-xl border border-red-200 shadow-2xs bg-red-50/30">
            <div className="text-red-700 font-bold flex items-center gap-1">
              <Lock className="w-3.5 h-3.5" />
              <span>Đã bị khóa</span>
            </div>
            <div className="text-lg font-bold text-red-800 mt-0.5">{lockedCount}</div>
          </div>
        </div>

        {/* Toolbar: Search, Filters, Add Button */}
        <div className="px-6 py-3 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0 bg-white">
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[260px]">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm họ tên, tên đăng nhập, phòng ban..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-gray-300 focus:ring-1 focus:ring-red-600 focus:border-red-600"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white"
            >
              <option value="all">-- Mọi quyền hạn --</option>
              <option value="admin">Quản trị viên (Admin)</option>
              <option value="editor">Biên tập viên (Editor)</option>
              <option value="viewer">Người xem (Viewer)</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white"
            >
              <option value="all">-- Mọi trạng thái --</option>
              <option value="active">Đang hoạt động</option>
              <option value="locked">Đã bị khóa</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-red-700 hover:bg-red-800 text-white font-bold shadow-xs transition-colors shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>Thêm tài khoản mới</span>
          </button>
        </div>

        {/* Main Table Content */}
        <div className="overflow-y-auto p-6 flex-1 space-y-4">
          <div className="border border-gray-200 rounded-xl overflow-hidden shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-100 text-gray-700 font-bold border-b border-gray-200">
                <tr>
                  <th className="px-4 py-2.5">Cán bộ & Đơn vị</th>
                  <th className="px-3 py-2.5">Tên đăng nhập</th>
                  <th className="px-3 py-2.5">Phân quyền</th>
                  <th className="px-3 py-2.5">Trạng thái</th>
                  <th className="px-4 py-2.5 text-right min-w-[200px]">Thao tác (Sửa / Xóa / Khóa)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {filteredAccounts.map((acc) => {
                  const isCurrent = acc.id === currentUser.id;
                  const isLocked = acc.status === 'locked';
                  const isDeleting = confirmDeleteId === acc.id;

                  return (
                    <tr 
                      key={acc.id} 
                      className={`hover:bg-gray-50/80 transition-colors ${
                        isLocked ? 'bg-red-50/30' : ''
                      }`}
                    >
                      {/* Name & Position */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                            acc.role === 'admin' 
                              ? 'bg-red-700 text-white' 
                              : acc.role === 'editor' 
                                ? 'bg-blue-600 text-white' 
                                : 'bg-gray-200 text-gray-700'
                          }`}>
                            {acc.fullName.slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-gray-900 flex items-center gap-1.5">
                              <span>{acc.fullName}</span>
                              {acc.isSuperAdmin && (
                                <span className="px-1.5 py-0.2 rounded text-[10px] bg-red-100 text-red-800 font-bold border border-red-200">
                                  Tối cao
                                </span>
                              )}
                              {isCurrent && (
                                <span className="px-1.5 py-0.2 rounded text-[10px] bg-green-100 text-green-800 font-bold border border-green-200">
                                  Bạn
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-gray-500 flex items-center gap-1">
                              <span>{acc.position}</span>
                              <span>•</span>
                              <span>{acc.department}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Username */}
                      <td className="px-3 py-3 font-mono font-medium text-gray-800">
                        {acc.username}
                      </td>

                      {/* Role badge */}
                      <td className="px-3 py-3">
                        <span className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold border ${ROLE_LABELS[acc.role].badgeBg}`}>
                          {ROLE_LABELS[acc.role].title}
                        </span>
                      </td>

                      {/* Status badge */}
                      <td className="px-3 py-3">
                        {isLocked ? (
                          <div className="space-y-0.5">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-800 border border-red-300">
                              <Lock className="w-3 h-3 text-red-700" />
                              <span>ĐÃ BỊ KHÓA</span>
                            </span>
                            {acc.lockedReason && (
                              <div className="text-[10px] text-red-600 italic max-w-[160px] truncate" title={acc.lockedReason}>
                                Lý do: {acc.lockedReason}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Hoạt động</span>
                          </span>
                        )}
                      </td>

                      {/* Action buttons: Fast Edit, Fast Inline Delete, Lock / Unlock */}
                      <td className="px-4 py-3 text-right">
                        {isDeleting ? (
                          /* Inline Fast Delete Confirmation (0ms delay) */
                          <div className="inline-flex items-center gap-1.5 p-1 bg-red-100/90 border border-red-300 rounded-lg animate-in zoom-in-95 duration-75">
                            <span className="text-[11px] font-bold text-red-900 px-1">Xóa {acc.username}?</span>
                            <button
                              type="button"
                              onClick={() => handleExecuteDelete(acc)}
                              className="px-2.5 py-1 rounded bg-red-700 text-white font-bold text-[11px] hover:bg-red-800 shadow-2xs transition-colors"
                            >
                              Xác nhận xóa
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded bg-white text-gray-700 text-[11px] font-medium border border-gray-300 hover:bg-gray-100 transition-colors"
                            >
                              Hủy
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            {/* FAST EDIT BUTTON (Opens modal in 0ms) */}
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(acc)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-gray-300 bg-white hover:bg-red-50 hover:border-red-300 hover:text-red-700 text-gray-700 text-[11px] font-semibold transition-colors shadow-2xs"
                              title="Sửa nhanh thông tin và phân quyền"
                            >
                              <Edit2 className="w-3.5 h-3.5 text-blue-600" />
                              <span>Sửa</span>
                            </button>

                            {/* LOCK / UNLOCK BUTTON */}
                            {isLocked ? (
                              <button
                                type="button"
                                onClick={() => handleUnlock(acc)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-2xs transition-colors"
                                title="Mở khóa tài khoản này"
                              >
                                <Unlock className="w-3.5 h-3.5" />
                                <span>Mở khóa</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={acc.isSuperAdmin}
                                onClick={() => {
                                  if (acc.isSuperAdmin) {
                                    showNotice('Không thể khóa tài khoản Quản trị viên tối cao (Nguyễn Đình Nghĩa)!');
                                    return;
                                  }
                                  setLockingAccount(acc);
                                  setLockReason('Tạm khóa phân quyền theo quyết định của Quản trị viên');
                                }}
                                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                                  acc.isSuperAdmin
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                                    : 'bg-white text-red-700 border border-red-200 hover:bg-red-600 hover:text-white shadow-2xs'
                                }`}
                                title={acc.isSuperAdmin ? 'Không thể khóa tài khoản Quản trị viên tối cao' : 'Khóa tài khoản này'}
                              >
                                <Lock className="w-3.5 h-3.5" />
                                <span>Khóa</span>
                              </button>
                            )}

                            {/* FAST DELETE BUTTON (Triggers inline confirmation in 0ms) */}
                            {!acc.isSuperAdmin && !isCurrent ? (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(acc.id)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-gray-300 hover:border-red-400 hover:bg-red-50 text-gray-600 hover:text-red-700 text-[11px] font-medium transition-colors shadow-2xs"
                                title="Xóa tài khoản này"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-red-600" />
                                <span>Xóa</span>
                              </button>
                            ) : null}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {filteredAccounts.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-gray-400 italic">
                      Không tìm thấy tài khoản nào phù hợp với bộ lọc tìm kiếm
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Confirm Lock Account */}
        {lockingAccount && (
          <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-2xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-red-200 space-y-4 animate-in zoom-in-95 duration-100">
              <div className="flex items-center gap-3 text-red-700">
                <div className="p-2.5 bg-red-100 rounded-full">
                  <Lock className="w-6 h-6 text-red-700" />
                </div>
                <div>
                  <h4 className="font-bold text-base text-gray-900">
                    Xác nhận Khóa tài khoản
                  </h4>
                  <p className="text-xs text-red-700 font-medium">
                    Tài khoản sẽ bị dừng quyền truy cập vào hệ thống
                  </p>
                </div>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs space-y-1">
                <div>Cán bộ: <strong className="text-gray-900">{lockingAccount.fullName}</strong></div>
                <div>Tên đăng nhập: <strong className="font-mono text-gray-900">{lockingAccount.username}</strong></div>
                <div>Quyền hiện tại: <span className="font-semibold text-red-700">{ROLE_LABELS[lockingAccount.role].title}</span></div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Lý do khóa tài khoản:
                </label>
                <textarea
                  rows={2}
                  value={lockReason}
                  onChange={(e) => setLockReason(e.target.value)}
                  placeholder="Nhập lý do khóa tài khoản..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-gray-300 focus:ring-1 focus:ring-red-600 focus:border-red-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setLockingAccount(null)}
                  className="px-4 py-2 text-xs font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg"
                >
                  Hủy bỏ
                </button>
                <button
                  type="button"
                  onClick={handleConfirmLock}
                  className="px-5 py-2 text-xs font-bold text-white bg-red-700 hover:bg-red-800 rounded-lg shadow-xs flex items-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Xác nhận KHÓA TÀI KHOẢN</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dedicated Fast Add / Edit Dialog Modal (0ms popup, centered with auto-focus) */}
        {(editingAccount || isAddModalOpen) && (
          <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-2xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-gray-200 overflow-hidden animate-in zoom-in-95 duration-100">
              <div className="bg-gradient-to-r from-red-700 to-red-800 text-white px-5 py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <UserCheck className="w-4 h-4 text-yellow-300" />
                  <span>{editingAccount ? `Chỉnh sửa tài khoản: ${editingAccount.fullName}` : 'Thêm tài khoản mới'}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingAccount(null);
                    setIsAddModalOpen(false);
                  }}
                  className="text-red-200 hover:text-white p-1 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveForm} className="p-5 space-y-3.5 text-xs">
                {formError && (
                  <div className="p-2.5 bg-red-50 border border-red-300 text-red-800 rounded-xl flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-gray-700 mb-1">
                      Họ và tên cán bộ <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      autoFocus
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="VD: Đ/c Trần Văn An"
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-600 focus:border-red-600"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">
                      Tên đăng nhập <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="VD: vanan_ubnd"
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-600 focus:border-red-600 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">
                      Chức vụ / Chức danh
                    </label>
                    <input
                      type="text"
                      value={position}
                      onChange={(e) => setPosition(e.target.value)}
                      placeholder="VD: Chuyên viên tổng hợp"
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-600 focus:border-red-600"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">
                      Phòng ban / Đơn vị
                    </label>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="VD: Văn phòng HĐND & UBND"
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-600 focus:border-red-600"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">
                      Mật khẩu đăng nhập
                    </label>
                    <input
                      type="text"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="VD: 123"
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-red-600 focus:border-red-600 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-gray-700 mb-1">
                      Phân quyền vai trò <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as UserRole)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 font-bold text-red-900 focus:ring-2 focus:ring-red-600"
                    >
                      <option value="admin">Quản trị viên (Admin - Toàn quyền)</option>
                      <option value="editor">Biên tập viên (Editor - Thêm sửa lịch)</option>
                      <option value="viewer">Người xem (Viewer - Chỉ xem và in TV)</option>
                    </select>
                  </div>
                </div>

                <div className="p-2.5 bg-gray-50 rounded-xl border border-gray-200 text-[11px] text-gray-600">
                  <strong className="text-gray-900">{ROLE_LABELS[role].title}:</strong> {ROLE_LABELS[role].desc}
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAccount(null);
                      setIsAddModalOpen(false);
                    }}
                    className="px-4 py-2 text-xs text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                  >
                    Hủy bỏ
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-xs font-bold text-white bg-red-700 hover:bg-red-800 rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{editingAccount ? 'Lưu cập nhật ngay' : 'Tạo tài khoản ngay'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500 shrink-0">
          <span>* Mọi thay đổi về phân quyền và xóa tài khoản được lưu tức thì (0ms)</span>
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
