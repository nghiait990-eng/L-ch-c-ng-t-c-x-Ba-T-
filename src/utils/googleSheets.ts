import { ScheduleItem, WeekSchedule } from '../types/schedule';

/**
 * Standard CSV parser handling quotes, commas, and multiline cells
 */
export function parseCSV(text: string): string[][] {
  const lines: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let insideQuote = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (insideQuote && nextChar === '"') {
        // Escaped quote
        cell += '"';
        i++;
      } else {
        // Toggle quote mode
        insideQuote = !insideQuote;
      }
    } else if (char === ',' && !insideQuote) {
      row.push(cell.trim());
      cell = '';
    } else if ((char === '\r' || char === '\n') && !insideQuote) {
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
      row.push(cell.trim());
      cell = '';
      if (row.some(c => c.length > 0)) {
        lines.push(row);
      }
      row = [];
    } else {
      cell += char;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some(c => c.length > 0)) {
      lines.push(row);
    }
  }

  return lines;
}

/**
 * Parse parsed CSV table into ScheduleItem[] following Ba Tơ 8-column layout:
 * Thứ/ngày | Buổi | Giờ | Nội dung | Chủ trì | Địa điểm | Cơ quan chuẩn bị | Thành phần
 */
export function parseCsvToScheduleItems(csvText: string): ScheduleItem[] {
  const rows = parseCSV(csvText);
  if (!rows || rows.length === 0) return [];

  const items: ScheduleItem[] = [];
  let headerRowIndex = -1;
  let dateCol = 0;
  let sessionCol = 1;
  let timeCol = 2;
  let contentCol = 3;
  let leaderCol = 4;
  let locationCol = 5;
  let prepDeptCol = 6;
  let attendeesCol = 7;
  let noteCol = -1;

  // Search for the header row containing "Thứ/ngày" or "Nội dung" or "Chủ trì"
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i].map(c => c.toLowerCase());
    const isHeader = row.some(c => c.includes('nội dung') || c.includes('chủ trì') || c.includes('thứ/ngày') || c.includes('thứ'));
    if (isHeader) {
      headerRowIndex = i;
      // map columns dynamically if labels match
      row.forEach((col, idx) => {
        if (col.includes('thứ') || col.includes('ngày')) dateCol = idx;
        else if (col.includes('buổi')) sessionCol = idx;
        else if (col.includes('giờ') || col.includes('thời gian')) timeCol = idx;
        else if (col.includes('nội dung') || col.includes('công việc')) contentCol = idx;
        else if (col.includes('chủ trì') || col.includes('chỉ đạo')) leaderCol = idx;
        else if (col.includes('địa điểm') || col.includes('phòng')) locationCol = idx;
        else if (col.includes('chuẩn bị') || col.includes('cơ quan')) prepDeptCol = idx;
        else if (col.includes('thành phần') || col.includes('tham dự')) attendeesCol = idx;
        else if (col.includes('ghi chú') || col.includes('lưu ý')) noteCol = idx;
      });
      break;
    }
  }

  let currentDate = '';
  let currentSession: 'Sáng' | 'Chiều' = 'Sáng';

  const startIndex = headerRowIndex >= 0 ? headerRowIndex + 1 : 0;

  for (let i = startIndex; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length === 0) continue;

    // Check if it's the footer note row
    const firstCell = (row[0] || '').toLowerCase();
    if (firstCell.includes('* ghi chú') || firstCell.includes('ghi chú:')) {
      continue;
    }

    const rawDate = row[dateCol] || '';
    if (rawDate && rawDate.trim().length > 0) {
      currentDate = rawDate.replace(/\r?\n|\r/g, ' ').replace(/\s+/g, ' ').trim();
    }

    const rawSession = (row[sessionCol] || '').trim();
    if (rawSession.toLowerCase().includes('chiều')) {
      currentSession = 'Chiều';
    } else if (rawSession.toLowerCase().includes('sáng')) {
      currentSession = 'Sáng';
    }

    const time = (row[timeCol] || '').trim();
    const content = (row[contentCol] || '').trim();
    const leader = (row[leaderCol] || '').trim();
    const location = (row[locationCol] || '').trim();
    const preparingDepartment = (row[prepDeptCol] || '').trim();
    const attendees = (row[attendeesCol] || '').trim();
    const note = noteCol >= 0 ? (row[noteCol] || '').trim() : '';

    // Only add if there is actual schedule content or leader/time
    if (content || leader || time) {
      items.push({
        id: `csv-item-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 7)}`,
        date: currentDate || 'Thứ Hai',
        session: currentSession,
        time: time || '08h00',
        content: content || 'Chưa có nội dung',
        leader: leader || 'Đ/c Đinh Trọng Thành, CT. UBND xã',
        location: location || 'Phòng họp số 02 UBND xã Ba Tơ',
        preparingDepartment: preparingDepartment || 'Văn phòng HĐND và UBND xã',
        attendees: attendees || '',
        note: note || undefined
      });
    }
  }

  return items;
}

/**
 * Generate standard CSV template for UBND Xã Ba Tơ matching the exact attached format
 */
export function generateSampleCsvTemplate(): string {
  return `UBND XÃ BA TƠ,,,,,,CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM,,
VĂN PHÒNG HĐND VÀ UBND,,,,,,Độc lập - Tự do - Hạnh phúc,,
,,,,,,,,
CHƯƠNG TRÌNH CÔNG TÁC,,,,,,,,
Lãnh đạo Thường trực HĐND và UBND xã Ba Tơ tuần thứ 44 (từ ngày 27/10/2026 đến ngày 02/11/2026),,,,,,,,
,,,,,,,,
Thứ/ngày,Buổi,Giờ,Nội dung,Chủ trì,Địa điểm,Cơ quan chuẩn bị,Thành phần,Ghi chú
"Thứ Hai
ngày 27/10/2026",Sáng,08h00,Hội nghị giao ban Thường trực Đảng ủy HĐND và UBND xã định kỳ,"Đ/c Đinh Trọng Thành, CT. UBND xã",Phòng họp số 02 UBND xã Ba Tơ,Văn phòng HĐND và UBND xã,"- Thường trực UBND xã
- Theo Giấy mời",Chuẩn bị phòng họp số 02
,Chiều,14h00,Làm việc với Phòng Kinh tế về tiến độ giải ngân vốn đầu tư công,"Đ/c Nguyễn Anh Khoa, PCT UBND xã",Phòng họp số 03 UBND xã,Phòng Kinh tế,"- Đ/c Nguyễn Anh Khoa
- Phòng Kinh tế",Báo cáo danh mục vốn
"Thứ Ba
ngày 28/10/2026",Sáng,08h00,Chủ tịch UBND xã tiếp công dân định kỳ,"Đ/c Đinh Trọng Thành, CT. UBND xã",Phòng Tiếp công dân UBND xã,Văn phòng HĐND và UBND xã,"- Đ/c Đinh Trọng Thành
- Tư pháp, Địa chính",Chuẩn bị sổ theo dõi
,Chiều,14h00,Kiểm tra công tác cải cách hành chính và chuyển đổi số,"Đ/c Trần Thanh Hoài, PCT UBND xã",Trung tâm Phục vụ Hành chính công,Trung tâm Phục vụ Hành chính công,"- Đ/c Trần Thanh Hoài
- Bộ phận Một cửa",Kiểm tra hồ sơ trực tuyến
- Bộ phận Một cửa"
"Thứ Tư
ngày 29/10/2026",Sáng,08h00,Họp thẩm tra hồ sơ giao đất cấp GCNQSD đất nông thôn,"Đ/c Đinh Trọng Thành, CT. UBND xã",Phòng họp số 02 UBND xã Ba Tơ,Phòng Kinh tế,"- Lãnh đạo UBND xã
- Phòng Kinh tế"
,Chiều,14h00,Khảo sát thực địa công trình giao thông nông thôn,"Đ/c Nguyễn Anh Khoa, PCT UBND xã",Hiện trường cơ sở,Phòng Kinh tế,"- Đ/c Nguyễn Anh Khoa
- Ban QLDA xã"
"Thứ Năm
ngày 30/10/2026",Sáng,08h00,Hội nghị sơ kết công tác an sinh xã hội quý IV,"Đ/c Trần Thanh Hoài, PCT UBND xã",Hội trường lớn UBND xã Ba Tơ,Phòng Văn hóa - Xã hội,"- Đ/c Trần Thanh Hoài
- Trưởng các thôn"
,Chiều,14h00,Nghe Trung tâm Cung ứng Dịch vụ công báo cáo duy tu môi trường,"Đ/c Nguyễn Anh Khoa, PCT UBND xã",Phòng họp số 03 UBND xã,Trung tâm Cung ứng Dịch vụ công,"- Đ/c Nguyễn Anh Khoa
- Trung tâm DV công"
"Thứ Sáu
ngày 31/10/2026",Sáng,08h00,Dự phiên họp Thường trực Đảng ủy mở rộng định kỳ,"Đ/c Đinh Trọng Thành, CT. UBND xã",Phòng họp số 02 UBND xã Ba Tơ,Văn phòng HĐND và UBND xã,"- Thường trực Đảng ủy
- Lãnh đạo UBND xã"
,Chiều,15h00,Họp rà soát công tác tuần 44 và triển khai nhiệm vụ tuần 45,"Đ/c Đinh Trọng Thành, CT. UBND xã",Phòng họp số 02 UBND xã Ba Tơ,Văn phòng HĐND và UBND xã,"- Tập thể Lãnh đạo UBND xã
- Chánh Văn phòng"
"Thứ Bảy
ngày 01/11/2026",Sáng,08h00,Trực chỉ huy phòng chống thiên tai và an ninh trật tự,"Đ/c Trần Thanh Hoài, PCT UBND xã",Phòng họp số 02 UBND xã Ba Tơ,Văn phòng HĐND và UBND xã,"- Đ/c Trần Thanh Hoài
- Công an, Quân sự"
,Chiều,,,,,,
"Chủ Nhật
ngày 02/11/2026",Sáng,08h00,Trực chỉ đạo giải quyết công việc đột xuất,"Đ/c Nguyễn Anh Khoa, PCT UBND xã",Phòng họp số 02 UBND xã Ba Tơ,Văn phòng HĐND và UBND xã,"- Đ/c Nguyễn Anh Khoa
- Trực Văn phòng"
,Chiều,,,,,,
"* Ghi chú: Các nhiệm vụ đột xuất, phát sinh các phòng, cơ quan, đơn vị báo cáo (thông qua Văn phòng HĐND và UBND xã) xin ý kiến chỉ đạo của Thường trực HĐND xã, Chủ tịch UBND xã để điều chỉnh, bổ sung./.",,,,,,,`;
}

/**
 * Export current WeekSchedule to MS Word (.doc) formatted table
 */
export function exportToWordDoc(schedule: WeekSchedule): void {
  const content = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset='utf-8'>
      <title>Lịch công tác tuần ${schedule.weekNumber}</title>
      <style>
        @page { size: A4 landscape; margin: 1.5cm 1.5cm 1.5cm 1.5cm; }
        body { font-family: "Times New Roman", Times, serif; font-size: 13pt; line-height: 1.3; }
        table { border-collapse: collapse; width: 100%; margin-top: 15px; }
        th, td { border: 1px solid black; padding: 6px 8px; font-size: 11.5pt; vertical-align: top; }
        th { text-align: center; font-weight: bold; background-color: #f2f2f2; }
        .text-center { text-align: center; }
        .text-bold { font-weight: bold; }
        .text-italic { font-style: italic; }
      </style>
    </head>
    <body>
      <table style="border: none; margin-bottom: 20px;">
        <tr style="border: none;">
          <td style="border: none; width: 45%; text-align: center; vertical-align: top;">
            <div class="text-bold" style="font-size: 12pt;">${schedule.agencyName}</div>
            <div class="text-bold" style="font-size: 12pt;">${schedule.subAgencyName}</div>
            <div style="width: 100px; height: 1px; background: black; margin: 4px auto;"></div>
          </td>
          <td style="border: none; width: 55%; text-align: center; vertical-align: top;">
            <div class="text-bold" style="font-size: 12pt; white-space: nowrap;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
            <div class="text-bold" style="font-size: 12pt;">Độc lập - Tự do - Hạnh phúc</div>
            <div style="width: 150px; height: 1px; background: black; margin: 4px auto;"></div>
          </td>
        </tr>
      </table>

      <div style="text-align: center; margin: 15px 0;">
        <div class="text-bold" style="font-size: 15pt; text-transform: uppercase;">CHƯƠNG TRÌNH CÔNG TÁC</div>
        <div class="text-italic" style="font-size: 13pt; margin-top: 5px;">
          Lãnh đạo Thường trực HĐND và UBND xã Ba Tơ tuần thứ ${schedule.weekNumber} (từ ngày ${schedule.startDate} đến ngày ${schedule.endDate})
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th style="width: 12%;">Thứ/ngày</th>
            <th style="width: 5%;">Buổi</th>
            <th style="width: 6%;">Giờ</th>
            <th style="width: 24%;">Nội dung</th>
            <th style="width: 13%;">Chủ trì</th>
            <th style="width: 13%;">Địa điểm</th>
            <th style="width: 10%;">Cơ quan chuẩn bị</th>
            <th style="width: 9%;">Thành phần</th>
            <th style="width: 8%;">Ghi chú</th>
          </tr>
        </thead>
        <tbody>
          ${schedule.items.map(item => `
            <tr>
              <td class="text-bold">${item.date}</td>
              <td class="text-center">${item.session}</td>
              <td class="text-center">${item.time}</td>
              <td>${item.content}</td>
              <td>${item.leader}</td>
              <td>${item.location}</td>
              <td>${item.preparingDepartment || ''}</td>
              <td style="white-space: pre-line;">${item.attendees}</td>
              <td style="font-style: italic;">${item.note || ''}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <div style="margin-top: 15px; font-size: 11.5pt; font-style: italic;">
        ${schedule.note}
      </div>

      <table style="border: none; margin-top: 30px;">
        <tr style="border: none;">
          <td style="border: none; width: 50%;"></td>
          <td style="border: none; width: 50%; text-align: center;">
            <div class="text-italic" style="font-size: 11.5pt; margin-bottom: 6px;">Ba Tơ, ngày ..... tháng ..... năm ${schedule.year || 2026}</div>
            <div class="text-bold" style="text-transform: uppercase;">${schedule.signRole || 'CHỦ TỊCH'}</div>
            <div style="height: 60px;"></div>
            <div class="text-bold">${schedule.signLeaderName || 'Đinh Trọng Thành'}</div>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', content], {
    type: 'application/msword;charset=utf-8'
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Lich_Cong_Tac_UBND_Xa_Ba_To_Tuan_${schedule.weekNumber}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Export aliases
export const exportToWord = exportToWordDoc;
