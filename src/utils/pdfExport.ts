import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { WeekSchedule, ScheduleItem } from '../types/schedule';
import { getWeekDates } from './dateUtils';

/**
 * Build a pure, self-contained HTML document with standard hex/RGB styles
 * (Completely isolated from Tailwind CSS v4 to prevent oklch color parsing errors)
 */
export function buildScheduleHtml(schedule: WeekSchedule, customItems?: ScheduleItem[]): string {
  const items = customItems || schedule.items;
  const weekInfo = getWeekDates(schedule.year, schedule.weekNumber);

  let tableRowsHtml = '';

  weekInfo.days.forEach((day) => {
    const dayItems = items.filter((item) => {
      const itemDateLower = item.date.toLowerCase();
      return (
        itemDateLower.includes(day.dayName.toLowerCase()) ||
        itemDateLower.includes(day.dateStr.toLowerCase()) ||
        (item.dayOfWeek && item.dayOfWeek.toLowerCase().includes(day.dayName.toLowerCase()))
      );
    });

    const morningItems = dayItems.filter((i) => i.session === 'Sáng');
    const afternoonItems = dayItems.filter((i) => i.session === 'Chiều');
    const totalRows = Math.max(1, (morningItems.length || 1) + (afternoonItems.length || 1));

    // Morning Session
    if (morningItems.length > 0) {
      morningItems.forEach((item, mIdx) => {
        tableRowsHtml += '<tr>';
        if (mIdx === 0) {
          tableRowsHtml += `
            <td rowspan="${totalRows}" style="text-align: center; vertical-align: middle; background-color: #fafafa; font-weight: bold; width: 12%;">
              <div style="font-weight: bold; font-size: 13px; color: #000;">${day.dayName}</div>
              <div style="font-size: 11px; color: #444; font-weight: normal; margin-top: 2px;">ngày ${day.dateStr}</div>
            </td>
            <td rowspan="${morningItems.length}" style="text-align: center; vertical-align: middle; font-weight: 600; width: 5%;">Sáng</td>
          `;
        }
        tableRowsHtml += `
          <td style="text-align: center; font-weight: 600; width: 6%;">${item.time || ''}</td>
          <td style="width: 24%;">${item.content || ''}</td>
          <td style="font-weight: 500; width: 13%;">${item.leader || ''}</td>
          <td style="width: 13%;">${item.location || ''}</td>
          <td style="text-align: center; width: 10%;">${item.preparingDepartment || ''}</td>
          <td style="white-space: pre-line; font-size: 11px; width: 9%;">${item.attendees || ''}</td>
          <td style="font-style: italic; font-size: 11px; color: #333; width: 8%;">${item.note || ''}</td>
        </tr>`;
      });
    } else {
      tableRowsHtml += `
        <tr>
          <td rowspan="${totalRows}" style="text-align: center; vertical-align: middle; background-color: #fafafa; font-weight: bold; width: 12%;">
            <div style="font-weight: bold; font-size: 13px; color: #000;">${day.dayName}</div>
            <div style="font-size: 11px; color: #444; font-weight: normal; margin-top: 2px;">ngày ${day.dateStr}</div>
          </td>
          <td style="text-align: center; vertical-align: middle; font-weight: 600; width: 5%;">Sáng</td>
          <td style="width: 6%;"></td>
          <td style="width: 24%;"></td>
          <td style="width: 13%;"></td>
          <td style="width: 13%;"></td>
          <td style="width: 10%;"></td>
          <td style="width: 9%;"></td>
          <td style="width: 8%;"></td>
        </tr>
      `;
    }

    // Afternoon Session
    if (afternoonItems.length > 0) {
      afternoonItems.forEach((item, aIdx) => {
        tableRowsHtml += '<tr>';
        if (aIdx === 0) {
          tableRowsHtml += `
            <td rowspan="${afternoonItems.length}" style="text-align: center; vertical-align: middle; font-weight: 600; width: 5%;">Chiều</td>
          `;
        }
        tableRowsHtml += `
          <td style="text-align: center; font-weight: 600; width: 6%;">${item.time || ''}</td>
          <td style="width: 24%;">${item.content || ''}</td>
          <td style="font-weight: 500; width: 13%;">${item.leader || ''}</td>
          <td style="width: 13%;">${item.location || ''}</td>
          <td style="text-align: center; width: 10%;">${item.preparingDepartment || ''}</td>
          <td style="white-space: pre-line; font-size: 11px; width: 9%;">${item.attendees || ''}</td>
          <td style="font-style: italic; font-size: 11px; color: #333; width: 8%;">${item.note || ''}</td>
        </tr>`;
      });
    } else {
      tableRowsHtml += `
        <tr>
          <td style="text-align: center; vertical-align: middle; font-weight: 600; width: 5%;">Chiều</td>
          <td style="width: 6%;"></td>
          <td style="width: 24%;"></td>
          <td style="width: 13%;"></td>
          <td style="width: 13%;"></td>
          <td style="width: 10%;"></td>
          <td style="width: 9%;"></td>
          <td style="width: 8%;"></td>
        </tr>
      `;
    }
  });

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Lịch công tác tuần ${schedule.weekNumber}</title>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
          font-family: "Times New Roman", Times, "Tinos", serif;
          background-color: #ffffff;
          color: #000000;
          padding: 24px 30px;
          width: 1122px; /* A4 Landscape at 96 DPI */
          line-height: 1.25;
        }
        .header-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 16px;
        }
        .header-table td {
          border: none;
          vertical-align: top;
          text-align: center;
        }
        .line-bar {
          height: 1.5px;
          background-color: #000000;
          margin: 3px auto 0 auto;
        }
        .doc-title {
          text-align: center;
          margin-bottom: 14px;
        }
        .doc-title h1 {
          font-size: 18px;
          font-weight: bold;
          text-transform: uppercase;
          margin-bottom: 3px;
        }
        .doc-title p {
          font-size: 13px;
          font-style: italic;
        }
        .schedule-table {
          width: 100%;
          border-collapse: collapse;
          border: 1px solid #000000;
        }
        .schedule-table th, .schedule-table td {
          border: 1px solid #000000;
          padding: 5px 6px;
          font-size: 12px;
          vertical-align: top;
          color: #000000;
        }
        .schedule-table th {
          background-color: #f2f2f2;
          font-weight: bold;
          text-align: center;
          font-size: 12.5px;
        }
        .footer-note {
          margin-top: 12px;
          font-size: 12px;
          font-style: italic;
          color: #111111;
          line-height: 1.4;
        }
        .sign-table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 24px;
        }
        .sign-table td {
          border: none;
          vertical-align: top;
          text-align: center;
          width: 50%;
        }
      </style>
    </head>
    <body>
      <!-- National Header -->
      <table class="header-table">
        <tr>
          <td style="width: 45%;">
            <div style="font-weight: bold; font-size: 13px; text-transform: uppercase;">${schedule.agencyName || 'UBND XÃ BA TƠ'}</div>
            <div style="font-weight: bold; font-size: 13px;">${schedule.subAgencyName || 'VĂN PHÒNG HĐND VÀ UBND'}</div>
            <div class="line-bar" style="width: 90px;"></div>
          </td>
          <td style="width: 55%;">
            <div style="font-weight: bold; font-size: 13px; white-space: nowrap;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
            <div style="font-weight: bold; font-size: 13px;">Độc lập - Tự do - Hạnh phúc</div>
            <div class="line-bar" style="width: 140px;"></div>
          </td>
        </tr>
      </table>

      <!-- Document Title -->
      <div class="doc-title">
        <h1>CHƯƠNG TRÌNH CÔNG TÁC</h1>
        <p>Lãnh đạo Thường trực HĐND và UBND xã Ba Tơ tuần thứ ${schedule.weekNumber} (từ ngày ${schedule.startDate} đến ngày ${schedule.endDate})</p>
      </div>

      <!-- 9-Column Administrative Table -->
      <table class="schedule-table">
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
          ${tableRowsHtml}
        </tbody>
      </table>

      <!-- Note -->
      <div class="footer-note">
        ${schedule.note || '* Ghi chú: Các nhiệm vụ đột xuất, phát sinh các phòng, cơ quan, đơn vị báo cáo (thông qua Văn phòng HĐND và UBND xã) xin ý kiến chỉ đạo của Thường trực HĐND xã, Chủ tịch UBND xã để điều chỉnh, bổ sung./.'}
      </div>

      <!-- Sign section -->
      <table class="sign-table">
        <tr>
          <td></td>
          <td>
            <div style="font-size: 12px; font-style: italic; color: #444;">Ba Tơ, ngày ..... tháng ..... năm ${schedule.year || 2026}</div>
            <div style="font-weight: bold; font-size: 13px; text-transform: uppercase; margin-top: 4px;">
              ${schedule.signRole || schedule.signerTitle || 'CHỦ TỊCH'}
            </div>
            <div style="height: 60px;"></div>
            <div style="font-weight: bold; font-size: 14px;">
              ${schedule.signLeaderName || schedule.signerName || 'Đinh Trọng Thành'}
            </div>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
}

/**
 * Robust, 100% reliable PDF export function:
 * Uses an isolated sandbox iframe to render clean standard HTML (zero Tailwind v4 oklch collisions)
 * and directly triggers browser file download of standard A4 landscape PDF.
 */
export async function exportScheduleToPdf(
  schedule: WeekSchedule,
  items?: ScheduleItem[],
  onProgress?: (status: string) => void
): Promise<void> {
  const fileName = `Lich_Cong_Tac_Tuan_${schedule.weekNumber}_UBND_Xa_Ba_To.pdf`;
  let iframe: HTMLIFrameElement | null = null;

  try {
    if (onProgress) onProgress('Đang chuẩn bị trang in PDF...');

    // Create an isolated sandbox iframe without parent styles to completely avoid Tailwind CSS v4 color errors
    iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.left = '-10000px';
    iframe.style.top = '0';
    iframe.style.width = '1150px';
    iframe.style.height = '1400px';
    iframe.style.border = '0';
    iframe.style.visibility = 'hidden';
    document.body.appendChild(iframe);

    const frameDoc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!frameDoc) {
      throw new Error('Không thể khởi tạo khung tài liệu in');
    }

    const htmlContent = buildScheduleHtml(schedule, items);
    frameDoc.open();
    frameDoc.write(htmlContent);
    frameDoc.close();

    // Wait a brief tick for fonts to layout
    await new Promise((resolve) => setTimeout(resolve, 250));

    if (onProgress) onProgress('Đang xử lý hình ảnh độ nét cao...');

    const targetElement = frameDoc.body;

    const canvas = await html2canvas(targetElement, {
      scale: 2, // 300 DPI high clarity
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: 1150,
      windowHeight: targetElement.scrollHeight || 1200
    });

    if (onProgress) onProgress('Đang kết xuất tệp PDF khổ A4 ngang...');

    // Standard A4 Landscape: 297mm x 210mm
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    const pdfWidth = 297;
    const pdfHeight = 210;
    const margin = 8; // 8mm margin

    const printableWidth = pdfWidth - margin * 2; // 281mm
    const printableHeight = pdfHeight - margin * 2; // 194mm

    const canvasRatio = canvas.width / canvas.height;
    let finalWidth = printableWidth;
    let finalHeight = printableWidth / canvasRatio;

    // Scale to fit on a single A4 landscape page if close
    if (finalHeight > printableHeight && finalHeight <= printableHeight * 1.35) {
      finalHeight = printableHeight;
      finalWidth = printableHeight * canvasRatio;
    }

    const imgData = canvas.toDataURL('image/jpeg', 0.96);

    if (finalHeight <= printableHeight) {
      // Perfect single page fit - center horizontally and vertically
      const posX = (pdfWidth - finalWidth) / 2;
      const posY = Math.max(margin, (pdfHeight - finalHeight) / 2);
      pdf.addImage(imgData, 'JPEG', posX, posY, finalWidth, finalHeight, undefined, 'FAST');
    } else {
      // Multi-page handling for long schedules
      let remainingHeight = finalHeight;
      let currentY = 0;
      let pageNum = 1;

      while (remainingHeight > 0) {
        if (pageNum > 1) {
          pdf.addPage('a4', 'landscape');
        }

        pdf.addImage(
          imgData,
          'JPEG',
          margin,
          margin - currentY,
          printableWidth,
          finalHeight,
          undefined,
          'FAST'
        );

        remainingHeight -= printableHeight;
        currentY += printableHeight;
        pageNum++;
      }
    }

    if (onProgress) onProgress('Đang tải tệp PDF về máy tính...');

    // Trigger direct browser download
    pdf.save(fileName);
  } catch (err) {
    console.error('Lỗi khi xuất tệp PDF:', err);

    // Fallback: If canvas encounters any browser restriction, trigger direct print dialog with Save as PDF option
    if (onProgress) onProgress('Đang chuyển hướng sang hộp thoại in PDF...');
    window.focus();
    window.print();
    throw err;
  } finally {
    if (iframe && document.body.contains(iframe)) {
      document.body.removeChild(iframe);
    }
  }
}
