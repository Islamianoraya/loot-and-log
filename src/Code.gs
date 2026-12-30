function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle(CONFIG.APP_TITLE)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// ==================== AUTH ====================
function loginUser(id, password) {
  const sheet = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(CONFIG.SHEET_USERS);
  const data = sheet.getDataRange().getValues();

  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]).trim() === String(id).trim() &&
        String(data[i][1]).trim() === String(password).trim()) {
      return { success: true, id: String(data[i][0]).trim(), nama: String(data[i][2]).trim() };
    }
  }
  return { success: false, message: 'ID atau Password salah!' };
}

function registerUser(id, password, nama) {
  id = String(id || '').trim();
  password = String(password || '').trim();
  nama = String(nama || '').trim();

  if (!id || !password || !nama) {
    return { success: false, message: 'Semua kolom wajib diisi!' };
  }
  if (id.includes(' ')) {
    return { success: false, message: 'ID tidak boleh mengandung spasi!' };
  }

  const sheet = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(CONFIG.SHEET_USERS);
  const data = sheet.getDataRange().getValues();

  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]).trim().toLowerCase() === id.toLowerCase()) {
      return { success: false, message: 'ID sudah dipakai, pilih ID lain!' };
    }
  }

  sheet.appendRow([id, password, nama]);
  return { success: true, message: 'Akun berhasil dibuat! Silakan login.' };
}

// ==================== HELPER WAKTU & FOTO ====================
function formatWaktuLengkap(dateObj) {
  const d = new Date(dateObj);
  if (isNaN(d.getTime())) return String(dateObj);
  const hari = d.toLocaleDateString('id-ID', { weekday: 'long', timeZone: 'Asia/Jakarta' });
  const tgl = d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta'
  });
  const jam = d.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta'
  });
  return `${hari}, ${tgl} • ${jam}`;
}

function getOrCreatePhotoFolder_(subFolderName) {
  const rootName = CONFIG.PHOTO_FOLDER_NAME || 'Loot_And_Log_Photos';
  const rootIter = DriveApp.getFoldersByName(rootName);
  const rootFolder = rootIter.hasNext() ? rootIter.next() : DriveApp.createFolder(rootName);

  if (!subFolderName) return rootFolder;
  const subIter = rootFolder.getFoldersByName(subFolderName);
  return subIter.hasNext() ? subIter.next() : rootFolder.createFolder(subFolderName);
}

function saveCompressedPhoto(userId, subFolder, base64Data, prefix) {
  if (!base64Data) return '';
  const match = String(base64Data).match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) return '';

  const mimeType = match[1];
  const bytes = Utilities.base64Decode(match[2]);
  const ext = mimeType.includes('png') ? 'png' : 'jpg';
  const safeName = `${userId}_${new Date().getTime()}_${prefix || 'foto'}.${ext}`;

  const folder = getOrCreatePhotoFolder_(subFolder);
  const blob = Utilities.newBlob(bytes, mimeType, safeName);
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Access.VIEW);

  return `https://drive.google.com/uc?export=view&id=${file.getId()}`;
}

function trashPhotoIfDriveUrl_(url) {
  if (!url) return;
  const match = String(url).match(/[?&]id=([a-zA-Z0-9_-]+)/) || String(url).match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (!match) return;
  try {
    DriveApp.getFileById(match[1]).setTrashed(true);
  } catch (e) {
    // Abaikan jika file sudah terhapus atau tidak bisa diakses
  }
}

// ==================== FINANCE (LOOT) ====================
function tambahTransaksi(userId, jenis, kategori, nominal, catatan, tanggalInput, photoData) {
  const sheetName = CONFIG.SHEET_FINANCE || 'Finance';
  const sheet = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(sheetName);
  let tgl = new Date();
  if (tanggalInput) {
    const parsed = new Date(tanggalInput + 'T12:00:00');
    if (!isNaN(parsed.getTime())) tgl = parsed;
  }
  const fotoUrl = photoData ? saveCompressedPhoto(userId, 'Finance', photoData, 'loot') : '';
  sheet.appendRow([tgl, userId, jenis, kategori, Number(nominal), catatan, fotoUrl]);
  return { success: true };
}

function getDashboardData(userId) {
  const sheetName = CONFIG.SHEET_FINANCE || 'Finance';
  const sheet = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(sheetName);
  const data = sheet.getDataRange().getValues();

  const riwayat = [];
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][1]).trim() === String(userId).trim()) {
      const rawDate = new Date(data[i][0]);
      const valid = !isNaN(rawDate.getTime());
      const isoDate = valid ? Utilities.formatDate(rawDate, 'Asia/Jakarta', 'yyyy-MM-dd') : '';
      const monthKey = valid ? Utilities.formatDate(rawDate, 'Asia/Jakarta', 'yyyy-MM') : '';
      const yearKey = valid ? Utilities.formatDate(rawDate, 'Asia/Jakarta', 'yyyy') : '';

      riwayat.push({
        row: i + 1,
        jenis: String(data[i][2]),
        kategori: String(data[i][3]),
        nominal: Number(data[i][4]) || 0,
        catatan: String(data[i][5] || ''),
        fotoUrl: String(data[i][6] || ''),
        waktuLabel: formatWaktuLengkap(data[i][0]),
        isoDate: isoDate,
        monthKey: monthKey,
        yearKey: yearKey,
        ts: valid ? rawDate.getTime() : 0
      });
    }
  }

  riwayat.sort((a, b) => b.ts - a.ts);
  return { riwayat: riwayat };
}

function deleteTransaksi(userId, row) {
  const sheetName = CONFIG.SHEET_FINANCE || 'Finance';
  const sheet = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(sheetName);
  const rowNum = Number(row);
  if (!rowNum || rowNum < 2 || rowNum > sheet.getLastRow()) {
    return { success: false, message: 'Baris tidak ditemukan.' };
  }
  const ownerId = String(sheet.getRange(rowNum, 2).getValue()).trim();
  if (ownerId !== String(userId).trim()) {
    return { success: false, message: 'Tidak diizinkan menghapus data ini.' };
  }
  const fotoUrl = String(sheet.getRange(rowNum, 7).getValue() || '');
  trashPhotoIfDriveUrl_(fotoUrl);
  sheet.deleteRow(rowNum);
  return { success: true };
}

// ==================== WEEKLY ACTIVITY (LOG) ====================
function getWeeklyActivity(userId) {
  const sheetName = CONFIG.SHEET_WEEKLY || 'Weekly_Activity';
  const sheet = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(sheetName);
  const data = sheet.getDataRange().getValues();
  const items = [];

  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]).trim() === String(userId).trim()) {
      let monthKey = '';
      let yearKey = '';
      const rawRef = data[i][5];
      if (rawRef) {
        const d = new Date(rawRef);
        if (!isNaN(d.getTime())) {
          monthKey = Utilities.formatDate(d, 'Asia/Jakarta', 'yyyy-MM');
          yearKey = Utilities.formatDate(d, 'Asia/Jakarta', 'yyyy');
        }
      }

      items.push({
        row: i + 1,
        hari: String(data[i][1] || ''),
        aktivitas: String(data[i][2] || ''),
        status: data[i][3] === true || String(data[i][3]).toUpperCase() === 'DONE',
        rentang: String(data[i][4] || ''),
        fotoUrl: String(data[i][6] || ''),
        monthKey: monthKey,
        yearKey: yearKey
      });
    }
  }
  return items;
}

function addWeeklyActivity(userId, hari, aktivitas, rentang, tanggalRef, photoData) {
  const sheetName = CONFIG.SHEET_WEEKLY || 'Weekly_Activity';
  const sheet = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(sheetName);
  const refDate = tanggalRef ? new Date(tanggalRef + 'T12:00:00') : new Date();
  const fotoUrl = photoData ? saveCompressedPhoto(userId, 'Weekly', photoData, 'log') : '';
  sheet.appendRow([userId, hari, aktivitas, false, rentang || '', refDate, fotoUrl]);
  return { success: true };
}

function toggleWeeklyActivity(row, status) {
  const sheetName = CONFIG.SHEET_WEEKLY || 'Weekly_Activity';
  const sheet = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(sheetName);
  sheet.getRange(row, 4).setValue(Boolean(status));
  return { success: true };
}

function deleteWeeklyActivity(userId, row) {
  const sheetName = CONFIG.SHEET_WEEKLY || 'Weekly_Activity';
  const sheet = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(sheetName);
  const rowNum = Number(row);
  if (!rowNum || rowNum < 2 || rowNum > sheet.getLastRow()) {
    return { success: false, message: 'Quest tidak ditemukan.' };
  }
  const ownerId = String(sheet.getRange(rowNum, 1).getValue()).trim();
  if (ownerId !== String(userId).trim()) {
    return { success: false, message: 'Tidak diizinkan menghapus quest ini.' };
  }
  const fotoUrl = String(sheet.getRange(rowNum, 7).getValue() || '');
  trashPhotoIfDriveUrl_(fotoUrl);
  sheet.deleteRow(rowNum);
  return { success: true };
}
