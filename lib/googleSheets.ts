import { google } from 'googleapis';

// إعداد Google Sheets API
const getGoogleSheetsInstance = () => {
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  return google.sheets({ version: 'v4', auth });
};

export interface QRCodeRecord {
  id: string;
  type: string;
  content: string;
  createdAt: string;
  clicks: number;
  lastClicked?: string;
}

// إضافة كود QR جديد إلى Google Sheets
export async function addQRCodeToSheet(qrData: { id: string; type: string; content: string }) {
  try {
    const sheets = getGoogleSheetsInstance();
    const spreadsheetId = process.env.GOOGLE_SHEET_ID;

    const values = [
      [
        qrData.id,
        qrData.type,
        qrData.content,
        new Date().toISOString(),
        0, // عدد النقرات الأولي
        '', // آخر نقرة
      ],
    ];

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'QR_Codes!A:F',
      valueInputOption: 'RAW',
      requestBody: {
        values,
      },
    });

    return { success: true };
  } catch (error) {
    console.error('Error adding QR code to sheet:', error);
    return { success: false, error };
  }
}

// تحديث عدد النقرات لكود QR
export async function updateQRCodeClicks(qrId: string) {
  try {
    const sheets = getGoogleSheetsInstance();
    const spreadsheetId = process.env.GOOGLE_SHEET_ID;

    // البحث عن الصف الذي يحتوي على الكود
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'QR_Codes!A:F',
    });

    const rows = response.data.values || [];
    const rowIndex = rows.findIndex((row) => row[0] === qrId);

    if (rowIndex === -1) {
      return { success: false, error: 'QR Code not found' };
    }

    // تحديث عدد النقرات وتاريخ آخر نقرة
    const currentClicks = parseInt(rows[rowIndex][4] || '0');
    const newClicks = currentClicks + 1;
    const lastClicked = new Date().toISOString();

    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `QR_Codes!E${rowIndex + 1}:F${rowIndex + 1}`,
      valueInputOption: 'RAW',
      requestBody: {
        values: [[newClicks, lastClicked]],
      },
    });

    return { success: true, clicks: newClicks };
  } catch (error) {
    console.error('Error updating QR code clicks:', error);
    return { success: false, error };
  }
}

// جلب جميع أكواد QR من Google Sheets
export async function getAllQRCodes(): Promise<{
  success: boolean;
  qrCodes?: QRCodeRecord[];
  stats?: {
    totalQRCodes: number;
    totalClicks: number;
    todayClicks: number;
  };
  error?: any;
}> {
  try {
    const sheets = getGoogleSheetsInstance();
    const spreadsheetId = process.env.GOOGLE_SHEET_ID;

    // التأكد من وجود الهيدر
    await ensureHeaderExists(sheets, spreadsheetId);

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'QR_Codes!A:F',
    });

    const rows = response.data.values || [];

    // تخطي الصف الأول (الهيدر)
    const dataRows = rows.slice(1);

    const qrCodes: QRCodeRecord[] = dataRows.map((row) => ({
      id: row[0] || '',
      type: row[1] || '',
      content: row[2] || '',
      createdAt: row[3] || '',
      clicks: parseInt(row[4] || '0'),
      lastClicked: row[5] || undefined,
    }));

    // حساب الإحصائيات
    const totalQRCodes = qrCodes.length;
    const totalClicks = qrCodes.reduce((sum, qr) => sum + qr.clicks, 0);

    // حساب نقرات اليوم
    const today = new Date().toDateString();
    const todayClicks = qrCodes.reduce((sum, qr) => {
      if (qr.lastClicked) {
        const clickDate = new Date(qr.lastClicked).toDateString();
        return clickDate === today ? sum + 1 : sum;
      }
      return sum;
    }, 0);

    const stats = {
      totalQRCodes,
      totalClicks,
      todayClicks,
    };

    return { success: true, qrCodes, stats };
  } catch (error) {
    console.error('Error fetching QR codes:', error);
    return { success: false, error };
  }
}

// إضافة سجل نقرة مفصل إلى Click Logs sheet
export async function addClickLog(qrId: string, qrType: string, userAgent?: string, ip?: string) {
  try {
    const sheets = getGoogleSheetsInstance();
    const spreadsheetId = process.env.GOOGLE_SHEET_ID;

    // التأكد من وجود Click Logs sheet
    await ensureClickLogsSheetExists(sheets, spreadsheetId);

    const values = [
      [qrId, qrType, new Date().toISOString(), userAgent || 'Unknown', ip || 'Unknown'],
    ];

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'Click_Logs!A:E',
      valueInputOption: 'RAW',
      requestBody: {
        values,
      },
    });

    return { success: true };
  } catch (error) {
    console.error('Error adding click log:', error);
    return { success: false, error };
  }
}

// إضافة إحصائيات يومية إلى Daily Stats sheet
export async function updateDailyStats(date: string) {
  try {
    const sheets = getGoogleSheetsInstance();
    const spreadsheetId = process.env.GOOGLE_SHEET_ID;

    // التأكد من وجود Daily Stats sheet
    await ensureDailyStatsSheetExists(sheets, spreadsheetId);

    // البحث عن سجل اليوم
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'Daily_Stats!A:D',
    });

    const rows = response.data.values || [];
    const todayRowIndex = rows.findIndex((row) => row[0] === date);

    if (todayRowIndex === -1) {
      // إضافة سجل جديد لليوم
      const values = [[date, 1, 1, 1]]; // التاريخ، عدد QR جديدة، عدد النقرات، عدد المستخدمين الفريدين
      await sheets.spreadsheets.values.append({
        spreadsheetId,
        range: 'Daily_Stats!A:D',
        valueInputOption: 'RAW',
        requestBody: { values },
      });
    } else {
      // تحديث السجل الموجود
      const currentClicks = parseInt(rows[todayRowIndex][2] || '0');
      const newClicks = currentClicks + 1;

      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `Daily_Stats!C${todayRowIndex + 1}`,
        valueInputOption: 'RAW',
        requestBody: {
          values: [[newClicks]],
        },
      });
    }

    return { success: true };
  } catch (error) {
    console.error('Error updating daily stats:', error);
    return { success: false, error };
  }
}

// جلب الإحصائيات اليومية
export async function getDailyStats(days: number = 30) {
  try {
    const sheets = getGoogleSheetsInstance();
    const spreadsheetId = process.env.GOOGLE_SHEET_ID;

    await ensureDailyStatsSheetExists(sheets, spreadsheetId);

    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'Daily_Stats!A:D',
    });

    const rows = response.data.values || [];
    const dataRows = rows.slice(1); // تخطي الهيدر

    // ترتيب البيانات حسب التاريخ (الأحدث أولاً) وأخذ آخر X أيام
    const sortedData = dataRows
      .sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime())
      .slice(0, days)
      .map((row) => ({
        date: row[0] || '',
        newQRCodes: parseInt(row[1] || '0'),
        clicks: parseInt(row[2] || '0'),
        uniqueUsers: parseInt(row[3] || '0'),
      }));

    return { success: true, data: sortedData };
  } catch (error) {
    console.error('Error fetching daily stats:', error);
    return { success: false, error };
  }
}

// التأكد من وجود الهيدر في الشيت الرئيسي
async function ensureHeaderExists(sheets: any, spreadsheetId: string) {
  try {
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'QR_Codes!A1:F1',
    });

    const headerRow = response.data.values?.[0];

    if (!headerRow || headerRow.length === 0) {
      // إضافة الهيدر
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: 'QR_Codes!A1:F1',
        valueInputOption: 'RAW',
        requestBody: {
          values: [['ID', 'Type', 'Content', 'Created At', 'Clicks', 'Last Clicked']],
        },
      });
    }
  } catch (error) {
    console.error('Error ensuring header exists:', error);
  }
}

// التأكد من وجود Click Logs sheet
async function ensureClickLogsSheetExists(sheets: any, spreadsheetId: string) {
  try {
    // محاولة الوصول للشيت
    await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'Click_Logs!A1:E1',
    });
  } catch (error) {
    // إذا لم يكن موجوداً، إنشاؤه
    try {
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId,
        requestBody: {
          requests: [
            {
              addSheet: {
                properties: {
                  title: 'Click_Logs',
                },
              },
            },
          ],
        },
      });

      // إضافة الهيدر
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: 'Click_Logs!A1:E1',
        valueInputOption: 'RAW',
        requestBody: {
          values: [['QR_ID', 'Type', 'Clicked_At', 'User_Agent', 'IP_Address']],
        },
      });
    } catch (createError) {
      console.error('Error creating Click_Logs sheet:', createError);
    }
  }
}

// التأكد من وجود Daily Stats sheet
async function ensureDailyStatsSheetExists(sheets: any, spreadsheetId: string) {
  try {
    // محاولة الوصول للشيت
    await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'Daily_Stats!A1:D1',
    });
  } catch (error) {
    // إذا لم يكن موجوداً، إنشاؤه
    try {
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId,
        requestBody: {
          requests: [
            {
              addSheet: {
                properties: {
                  title: 'Daily_Stats',
                },
              },
            },
          ],
        },
      });

      // إضافة الهيدر
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: 'Daily_Stats!A1:D1',
        valueInputOption: 'RAW',
        requestBody: {
          values: [['Date', 'New_QR_Codes', 'Total_Clicks', 'Unique_Users']],
        },
      });
    } catch (createError) {
      console.error('Error creating Daily_Stats sheet:', createError);
    }
  }
}
