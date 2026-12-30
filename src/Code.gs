function doGet(e) {
  if (e && e.parameter && e.parameter.img) {
    return serveDriveImage_(String(e.parameter.img));
  }

  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle(CONFIG.APP_TITLE)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function serveDriveImage_(fileId) {
  try {
    const cleanId = String(fileId).replace(/[^a-zA-Z0-9_-]/g, '');
    if (!cleanId) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const file = DriveApp.getFileById(cleanId);
    const blob = file.getBlob();
    const b64 = Utilities.base64Encode(blob.getBytes());
    const mime = blob.getContentType() || 'image/jpeg';

    return ContentService.createTextOutput(JSON.stringify({
      ok: true,
      dataUrl: 'data:' + mime + ';base64,' + b64
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function extractDriveFileId_(url) {
  if (!url) return '';
  const s = String(url);
  const m1 = s.match(/[?&]img=([a-zA-Z0-9_-]+)/);
  if (m1) return m1[1];
  const m2 = s.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (m2) return m2[1];
  const m3 = s.match(/\/d\/([a-zA-Z0-9_-]+)/);
  return m3 ? m3[1] : '';
}

function getSheet_(sheetName) {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error('Sheet "' + sheetName + '" tidak ditemukan di Spreadsheet.');
  }
  return sheet;
}

// ==================== AUTH ====================
function loginUser(id, password) {
  try {
    const cleanId = String(id || '').trim();
    const cleanPass = String(password || '');
    if (!cleanId || !cleanPass) {
      return { success: false, message: 'ID User dan Password wajib diisi!' };
    }

    const sheet = getSheet_(CONFIG.SHEET_USERS || 'Users');
    const data = sheet.getDataRange().getValues();

    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim() === cleanId &&
          String(data[i][1]).trim() === cleanPass.trim()) {
        return {
          success: true,
          id: String(data[i][0]).trim(),
          nama: String(data[i][2] || data[i][0]).trim()
        };
      }
    }
    return { success: false, message: 'ID atau Password salah!' };
  } catch (err) {
    return { success: false, message: 'Server error: ' + (err && err.message ? err.message : String(err)) };
  }
}

function registerUser(id, password, nama) {
  try {
    const cleanId = String(id || '').trim();
    const cleanPass = String(password || '').trim();
    const cleanNama = String(nama || '').trim();

    if (!cleanId || !cleanPass || !cleanNama) {
      return { success: false, message: 'Semua kolom wajib diisi!' };
    }
    if (cleanId.includes(' ')) {
      return { success: false, message: 'ID tidak boleh mengandung spasi!' };
    }

    const sheet = getSheet_(CONFIG.SHEET_USERS || 'Users');
    const data = sheet.getDataRange().getValues();

    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim().toLowerCase() === cleanId.toLowerCase()) {
        return { success: false, message: 'ID sudah dipakai, pilih ID lain!' };
      }
    }

    sheet.appendRow([cleanId, cleanPass, cleanNama]);
    return { success: true, message: 'Akun berhasil dibuat! Silakan login.' };
  } catch (err) {
    return { success: false, message: 'Server error: ' + (err && err.message ? err.message : String(err)) };
  }
}

// ==================== HELPER WAKTU & FOTO ====================
function formatWaktuLengkap(dateObj) {
  const d = new Date(dateObj);
  if (isNaN(d.getTime())) return String(dateObj || '');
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
  const cleaned = String(base64Data).trim();
  const match = cleaned.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) {
    throw new Error('Format base64 gambar tidak valid.');
  }

  const rawMime = match[1].toLowerCase();
  const mimeType = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
  const b64Payload = match[2].replace(/\s+/g, '');
  const bytes = Utilities.base64Decode(b64Payload);

  if (!bytes || !bytes.length) {
    throw new Error('Data gambar kosong setelah decode.');
  }

  const ext = mimeType.includes('png') ? 'png' : (mimeType.includes('webp') ? 'webp' : 'jpg');
  const safeName = `${userId}_${new Date().getTime()}_${prefix || 'foto'}.${ext}`;

  const folder = getOrCreatePhotoFolder_(subFolder);
  const blob = Utilities.newBlob(bytes, mimeType, safeName);
  const file = folder.createFile(blob);

  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Access.VIEW);
  } catch (e) {
    // Abaikan jika kebijakan workspace membatasi sharing publik
  }

  const baseUrl = ScriptApp.getService().getUrl();
  return baseUrl
    ? `${baseUrl}?img=${file.getId()}`
    : `https://drive.google.com/thumbnail?id=${file.getId()}&sz=w800`;
}

function trashPhotoIfDriveUrl_(url) {
  const fileId = extractDriveFileId_(url);
  if (!fileId) return;
  try {
    DriveApp.getFileById(fileId).setTrashed(true);
  } catch (e) {
    // Abaikan jika file sudah terhapus atau tidak bisa diakses
  }
}

// ==================== FINANCE (LOOT) ====================
function tambahTransaksi(userId, jenis, kategori, nominal, catatan, tanggalInput, photoData) {
  try {
    const sheet = getSheet_(CONFIG.SHEET_FINANCE || 'Finance');

    let tgl = new Date();
    if (tanggalInput) {
      const parsed = new Date(tanggalInput + 'T12:00:00');
      if (!isNaN(parsed.getTime())) tgl = parsed;
    }

    const fotoUrl = photoData ? saveCompressedPhoto(userId, 'Finance', photoData, 'loot') : '';
    sheet.appendRow([tgl, userId, jenis, kategori, Number(nominal) || 0, catatan || '', fotoUrl]);
    return { success: true, fotoUrl: fotoUrl };
  } catch (err) {
    throw new Error(err && err.message ? err.message : String(err));
  }
}

function getDashboardData(userId) {
  try {
    const sheet = getSheet_(CONFIG.SHEET_FINANCE || 'Finance');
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
  } catch (err) {
    return { riwayat: [], error: err && err.message ? err.message : String(err) };
  }
}

function deleteTransaksi(userId, row) {
  try {
    const sheet = getSheet_(CONFIG.SHEET_FINANCE || 'Finance');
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
  } catch (err) {
    return { success: false, message: err && err.message ? err.message : String(err) };
  }
}

// ==================== WEEKLY ACTIVITY (LOG) ====================
function getWeeklyActivity(userId) {
  try {
    const sheet = getSheet_(CONFIG.SHEET_WEEKLY || 'Weekly_Activity');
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
  } catch (err) {
    return [];
  }
}

function addWeeklyActivity(userId, hari, aktivitas, rentang, tanggalRef, photoData) {
  try {
    const sheet = getSheet_(CONFIG.SHEET_WEEKLY || 'Weekly_Activity');
    const refDate = tanggalRef ? new Date(tanggalRef + 'T12:00:00') : new Date();
    const fotoUrl = photoData ? saveCompressedPhoto(userId, 'Weekly', photoData, 'log') : '';
    sheet.appendRow([userId, hari, aktivitas, false, rentang || '', refDate, fotoUrl]);
    return { success: true, fotoUrl: fotoUrl };
  } catch (err) {
    throw new Error(err && err.message ? err.message : String(err));
  }
}

function toggleWeeklyActivity(row, status) {
  try {
    const sheet = getSheet_(CONFIG.SHEET_WEEKLY || 'Weekly_Activity');
    sheet.getRange(row, 4).setValue(Boolean(status));
    return { success: true };
  } catch (err) {
    return { success: false, message: err && err.message ? err.message : String(err) };
  }
}

function deleteWeeklyActivity(userId, row) {
  try {
    const sheet = getSheet_(CONFIG.SHEET_WEEKLY || 'Weekly_Activity');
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
  } catch (err) {
    return { success: false, message: err && err.message ? err.message : String(err) };
  }
}
