import { ScheduleItem, LeaderPreset } from '../types/schedule';

/**
 * Parses date string (e.g. "Thứ Hai, 27/10/2026", "27/10/2026", or "2026-10-27")
 * and time string (e.g. "08h00", "08:00", "14h30", "15:00") into a JavaScript Date object.
 */
export function parseScheduleItemDateTime(item: ScheduleItem, fallbackYear = 2026): Date | null {
  try {
    if (!item.date || !item.time) return null;

    // 1. Extract day, month, year from item.date
    // Matches DD/MM/YYYY or DD-MM-YYYY
    const dmyMatch = item.date.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
    // Matches DD/MM
    const dmMatch = item.date.match(/(\d{1,2})[\/\-](\d{1,2})/);

    let day = 1;
    let month = 1;
    let year = fallbackYear;

    if (dmyMatch) {
      day = parseInt(dmyMatch[1], 10);
      month = parseInt(dmyMatch[2], 10);
      year = parseInt(dmyMatch[3], 10);
    } else if (dmMatch) {
      day = parseInt(dmMatch[1], 10);
      month = parseInt(dmMatch[2], 10);
    } else {
      return null;
    }

    // 2. Extract hour and minute from item.time (e.g. "08h00", "8h30", "14:00")
    const timeMatch = item.time.match(/(\d{1,2})[hH:](\d{1,2})/);
    let hour = 8;
    let minute = 0;

    if (timeMatch) {
      hour = parseInt(timeMatch[1], 10);
      minute = parseInt(timeMatch[2], 10);
    } else {
      const hourOnly = item.time.match(/(\d{1,2})[hH]/);
      if (hourOnly) {
        hour = parseInt(hourOnly[1], 10);
      }
    }

    // Note: month is 0-indexed in JS Date
    const parsedDate = new Date(year, month - 1, day, hour, minute, 0, 0);
    return isNaN(parsedDate.getTime()) ? null : parsedDate;
  } catch (e) {
    console.error('Error parsing meeting datetime:', e);
    return null;
  }
}

export interface ReminderStatus {
  meetingDate: Date | null;
  hoursUntil: number; // e.g., 2.5 means 2 hours 30 mins until meeting
  minutesUntil: number;
  timeLabel: string;
  isDueForReminder: boolean; // True when within the lead window (e.g., 0 <= hoursUntil <= leadHours)
  isHappening: boolean; // Meeting is starting or in progress (-2h <= hoursUntil <= 0)
  isPast: boolean;
  leadHours: number;
}

/**
 * Calculates whether a schedule item is due for the 3-hour reminder
 */
export function getItemReminderStatus(
  item: ScheduleItem,
  referenceDate = new Date(),
  leadHours = 3,
  fallbackYear = 2026
): ReminderStatus {
  const meetingDate = parseScheduleItemDateTime(item, fallbackYear);

  if (!meetingDate) {
    return {
      meetingDate: null,
      hoursUntil: 999,
      minutesUntil: 9999,
      timeLabel: '',
      isDueForReminder: false,
      isHappening: false,
      isPast: false,
      leadHours
    };
  }

  const diffMs = meetingDate.getTime() - referenceDate.getTime();
  const minutesUntil = Math.round(diffMs / (1000 * 60));
  const hoursUntil = diffMs / (1000 * 60 * 60);

  const isPast = minutesUntil < -120; // 2 hours after start is considered completed
  const isHappening = minutesUntil >= -120 && minutesUntil <= 0;
  // Is due for reminder: between 0 minutes and leadHours * 60 minutes
  const isDueForReminder = minutesUntil > 0 && minutesUntil <= leadHours * 60;

  let timeLabel = '';
  if (isPast) {
    timeLabel = 'Đã diễn ra';
  } else if (isHappening) {
    timeLabel = 'Đang diễn ra';
  } else if (minutesUntil <= 60) {
    timeLabel = `Còn ${minutesUntil} phút`;
  } else {
    const h = Math.floor(minutesUntil / 60);
    const m = minutesUntil % 60;
    timeLabel = m > 0 ? `Còn ${h}h${m < 10 ? '0' + m : m}p` : `Còn ${h} giờ`;
  }

  return {
    meetingDate,
    hoursUntil,
    minutesUntil,
    timeLabel,
    isDueForReminder,
    isHappening,
    isPast,
    leadHours
  };
}

/**
 * Matches leader string in item (e.g. "Đ/c Đinh Trọng Thành, CT. UBND xã") with Leaders directory
 */
export function matchLeaderInfo(leaderText: string, leadersList: LeaderPreset[]): LeaderPreset | undefined {
  if (!leaderText) return undefined;
  const lower = leaderText.toLowerCase();

  // Try exact or partial match
  return leadersList.find((l) => {
    const leaderName = l.name.replace(/Đ\/c\s*/i, '').trim().toLowerCase();
    return lower.includes(leaderName) || (l.role && lower.includes(l.role.toLowerCase()));
  });
}

/**
 * Builds official Vietnamese administrative Zalo reminder template
 */
export function buildZaloReminderText(
  item: ScheduleItem,
  leader?: LeaderPreset,
  leadHours = 3,
  timeRemaining = ''
): string {
  const leaderName = leader ? leader.name : item.leader;
  const leaderRole = leader?.role ? ` (${leader.role})` : '';
  const timeBadge = timeRemaining ? `(Thời gian còn lại: ${timeRemaining})` : `(Trước giờ họp ${leadHours} tiếng)`;

  return `🏛️ UBND XÃ BA TƠ - THÔNG BÁO NHẮC LỊCH CÔNG TÁC
⏰ LỊCH HỌP SẮP DIỄN RA ${timeBadge}

Kính gửi: ${leaderName}${leaderRole}
Văn phòng HĐND và UBND xã Ba Tơ trân trọng gửi thông báo nhắc lịch công tác của Đồng chí:

📋 NỘI DUNG: ${item.content}
⏰ THỜI GIAN: ${item.time}, ${item.date} (${item.session})
📍 ĐỊA ĐIỂM: ${item.location}
🏢 CƠ QUAN CHUẨN BỊ: ${item.preparingDepartment}
👥 THÀNH PHẦN MỜI:
${item.attendees || '- Theo Giấy mời và thành phần triệu tập'}
${item.note ? `📌 GHI CHÚ: ${item.note}` : ''}

Kính đề nghị Đồng chí chủ trì sắp xếp công việc để tham dự đúng thời gian và địa điểm quy định./.
----------------------------
Văn phòng HĐND & UBND xã Ba Tơ • Hệ thống Lịch điện tử`;
}

/**
 * Open Zalo direct chat URL or copy message
 */
export function getZaloChatUrl(phoneNumber: string): string {
  const cleanPhone = phoneNumber.replace(/[^0-9]/g, '');
  return `https://zalo.me/${cleanPhone}`;
}

/**
 * Request browser permission for system notifications
 */
export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }
  return false;
}

/**
 * Show a browser push notification with sound cue
 */
export function triggerDesktopNotification(title: string, body: string, url?: string): void {
  if (!('Notification' in window)) return;
  if (Notification.permission === 'granted') {
    try {
      const notification = new Notification(title, {
        body,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: 'ubnd-bato-zalo-reminder'
      });
      if (url) {
        notification.onclick = () => {
          window.focus();
          notification.close();
        };
      }
    } catch (e) {
      console.error('Error showing notification', e);
    }
  }
}
