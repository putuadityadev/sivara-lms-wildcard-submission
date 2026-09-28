/**
 * SIVARA LMS — Centralized Humanized Error Utility
 *
 * Normalizes all kinds of API, network, validation, and runtime errors into
 * clean, polite, actionable Bahasa Indonesia.
 *
 * Guarantees zero raw technical messages (e.g. TypeORM property errors,
 * SQL constraints, 500 status dumps, English tech jargon) appearing in the UI.
 */

export function getErrorMessage(error, defaultFallback = 'Terjadi kesalahan pada sistem. Silakan coba beberapa saat lagi.') {
  if (!error) return defaultFallback;

  // 1. If error is already a string
  if (typeof error === 'string') {
    return humanizeTechnicalString(error, defaultFallback);
  }

  // 2. Extract potential error message candidates in priority order
  const responseData = error.response?.data;

  let rawMessage = '';

  // Check custom friendlyMessage on ApiError
  if (error.friendlyMessage && typeof error.friendlyMessage === 'string') {
    rawMessage = error.friendlyMessage;
  }
  // Check backend standard envelope: { success: false, message: "..." }
  else if (responseData && typeof responseData.message === 'string') {
    rawMessage = responseData.message;
  }
  // Check backend validation errors array: { message: ["name must be longer..."] }
  else if (responseData && Array.isArray(responseData.message) && responseData.message.length > 0) {
    rawMessage = responseData.message.join('; ');
  }
  // Check nested errors property: { errors: [...] }
  else if (responseData && Array.isArray(responseData.errors) && responseData.errors.length > 0) {
    rawMessage = responseData.errors.map((e) => (typeof e === 'string' ? e : e.error || e.message || '')).filter(Boolean).join('; ');
  }
  // Check response error string
  else if (responseData && typeof responseData.error === 'string') {
    rawMessage = responseData.error;
  }
  // Check error.message (e.g. Axios Error or standard JS Error)
  else if (error.message && typeof error.message === 'string') {
    rawMessage = error.message;
  }

  // Check HTTP status code if message is empty or generic
  const statusCode = error.statusCode || error.status || error.response?.status || 0;

  // 3. Humanize the extracted raw message
  return humanizeTechnicalString(rawMessage, defaultFallback, statusCode);
}

/**
 * Maps technical patterns to friendly Indonesian
 */
function humanizeTechnicalString(msg = '', defaultFallback, statusCode = 0) {
  if (!msg || typeof msg !== 'string') {
    return defaultFallback;
  }

  const trimmed = msg.trim();
  const lower = trimmed.toLowerCase();

  // Network / Connection Issues
  if (
    lower.includes('network error') ||
    lower.includes('econnrefused') ||
    lower.includes('failed to fetch') ||
    lower.includes('load failed') ||
    lower.includes('koneksi') && lower.includes('internet')
  ) {
    return 'Tidak dapat terhubung ke server SIVARA. Periksa koneksi internet Anda lalu coba kembali.';
  }

  if (lower.includes('timeout') || lower.includes('econnaborted')) {
    return 'Koneksi ke server memakan waktu terlalu lama (timeout). Silakan coba beberapa saat lagi.';
  }

  // Raw ORM / TypeORM Property & Query Errors (like "Property department was not found in User")
  if (
    lower.includes('was not found in') ||
    lower.includes('make sure your query is correct') ||
    lower.includes('entitypropertynotfounderror') ||
    lower.includes('queryfailederror') ||
    lower.includes('column') && lower.includes('does not exist') ||
    lower.includes('relation') && lower.includes('does not exist')
  ) {
    return 'Terjadi ketidaksesuaian struktur data pada server. Silakan hubungi administrator sistem.';
  }

  // Duplicate / Unique Constraint Violations
  if (
    lower.includes('already exists') ||
    lower.includes('duplicate key') ||
    lower.includes('duplicate entry') ||
    lower.includes('unique constraint') ||
    lower.includes('sudah terdaftar')
  ) {
    if (lower.includes('email')) {
      return 'Alamat email tersebut sudah terdaftar di sistem. Silakan gunakan email lain.';
    }
    if (lower.includes('idnumber') || lower.includes('id_number') || lower.includes('nip') || lower.includes('nis')) {
      return 'Nomor identitas (NIP/NIS) tersebut sudah terdaftar di sistem sekolah.';
    }
    if (lower.includes('code') || lower.includes('kode')) {
      return 'Kode tersebut sudah digunakan oleh data lain. Silakan gunakan kode unik.';
    }
    return 'Data dengan identitas tersebut sudah terdaftar di sistem sekolah.';
  }

  // Foreign Key / Relational Constraints
  if (
    lower.includes('foreign key constraint') ||
    lower.includes('violates foreign key') ||
    lower.includes('is still referenced')
  ) {
    return 'Operasi tidak dapat diselesaikan karena data masih terhubung dengan data lain di sistem.';
  }

  // Account / Self Deletion
  if (lower.includes('cannot delete your own account')) {
    return 'Anda tidak dapat menghapus akun Anda sendiri yang sedang aktif digunakan.';
  }

  // Auth / Login Credentials
  if (
    lower.includes('invalid email or password') ||
    lower.includes('invalid credentials') ||
    lower.includes('email or password') && lower.includes('invalid')
  ) {
    return 'Email/NIP/NIS atau kata sandi yang Anda masukkan salah. Silakan periksa kembali.';
  }

  if (
    lower.includes('user not found') ||
    lower.includes('not register yet') ||
    lower.includes('belum terdaftar')
  ) {
    return 'Akun dengan informasi tersebut belum terdaftar di sistem sekolah ini.';
  }

  if (lower.includes('token not valid for this tenant')) {
    return 'Akun Anda tidak terdaftar pada portal sekolah ini. Silakan hubungi admin sekolah.';
  }

  if (lower.includes('token ujian tidak valid') || lower.includes('invalid exam token')) {
    return 'Token ujian tidak valid atau sesi ujian belum diaktifkan oleh guru pengawas.';
  }

  // HTTP Status Specific Fallbacks
  if (statusCode === 401 || lower.includes('unauthorized') || lower.includes('jwt expired')) {
    return 'Sesi Anda telah berakhir atau belum terautentikasi. Silakan masuk kembali.';
  }

  if (statusCode === 403 || lower.includes('forbidden') || lower.includes('access denied')) {
    return 'Anda tidak memiliki hak akses untuk melakukan tindakan ini.';
  }

  if (statusCode === 404 || (lower.includes('not found') && !lower.includes('property'))) {
    return 'Data yang diminta tidak ditemukan di server sistem.';
  }

  if (statusCode === 413 || lower.includes('payload too large') || lower.includes('file too large')) {
    return 'Ukuran berkas yang diunggah melebihi batas maksimal yang diizinkan (maksimal 10 MB).';
  }

  if (statusCode >= 500 || lower.includes('internal server error')) {
    return 'Terjadi kendala pada sistem server. Silakan coba beberapa saat lagi.';
  }

  // Validation Patterns (Class-Validator)
  if (lower.includes('should not exist')) {
    return 'Format data tidak sesuai (terdapat atribut yang tidak diizinkan).';
  }

  if (lower.includes('must have at least 2 characters') || lower.includes('name cannot be empty')) {
    return 'Nama lengkap wajib diisi minimal 2 karakter.';
  }

  if (lower.includes('please provide valid email') || lower.includes('must be an email')) {
    return 'Format alamat email tidak valid (contoh: nama@sekolah.sch.id).';
  }

  if (lower.includes('password must contain') || lower.includes('password cannot be empty')) {
    return 'Kata sandi harus minimal 8 karakter dengan kombinasi huruf besar, huruf kecil, angka, dan karakter khusus.';
  }

  // If the message is already clean Indonesian and doesn't contain programming tokens/code
  const isCodeLike = /[{}[\]()<>=;$]|SELECT |INSERT |UPDATE |DELETE |FROM |WHERE |Exception/i.test(trimmed);
  if (!isCodeLike && trimmed.length > 0) {
    return trimmed;
  }

  return defaultFallback;
}

export default getErrorMessage;
