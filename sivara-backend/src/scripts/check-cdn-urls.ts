import https from 'https';

function checkUrl(url: string): Promise<{ url: string; status: number; type?: string; size?: string }> {
  return new Promise((resolve) => {
    https.get(url, (res) => {
      resolve({
        url,
        status: res.statusCode || 0,
        type: res.headers['content-type'],
        size: res.headers['content-length'],
      });
    }).on('error', (err) => {
      resolve({ url, status: 500, type: err.message });
    });
  });
}

async function run() {
  const urls = [
    'https://cdn.sivara.id/spensixkita/evidence/2025-2026/dodi/dodi-foto-1.jpg',
    'https://cdn.sivara.id/spensixkita/evidence/2025-2026/yeni/yeni-foto-1.jpg',
    'https://cdn.sivara.id/spensixkita/evidence/2025-2026/dedy/dedy-foto-1.jpg',
    'https://cdn.sivara.id/spensixkita/lesson-plans/Modul_Ajar_1_PJOK_K-VII__Deep_Learning_.docx',
    'https://cdn.sivara.id/spensixkita/lesson-plans/Modul%20Ajar%201%20PJOK%20K-VII%20(Deep%20Learning).docx',
  ];

  for (const u of urls) {
    const res = await checkUrl(u);
    console.log(`[${res.status}] ${res.type || ''} (${res.size || 0} bytes) - ${res.url}`);
  }
}

run();
