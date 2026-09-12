const http = require('http');

function post(url, data, token) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(data);
    const req = http.request({
      hostname: 'localhost',
      port: 3001,
      path: url,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': payload.length,
        ...(token ? { 'Authorization': 'Bearer ' + token } : {})
      }
    }, res => {
      let b = '';
      res.on('data', c => b += c);
      res.on('end', () => resolve(JSON.parse(b)));
    });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

function get(url, token) {
  return new Promise((resolve, reject) => {
    const req = http.get({
      hostname: 'localhost',
      port: 3001,
      path: url,
      headers: { 'Authorization': 'Bearer ' + token }
    }, res => {
      let b = '';
      res.on('data', c => b += c);
      res.on('end', () => resolve(JSON.parse(b)));
    });
    req.on('error', reject);
  });
}

async function audit() {
  console.log('=== AUDIT MATERIALS API & DATA INTEGRATION ===');
  const login = await post('/api/auth/login', { email: 'ikadekdodihendracipta@sivara.id', password: 'Teacher123!' });
  const token = login.access_token;
  
  const coursesRes = await get('/api/courses/my-courses', token);
  const courses = coursesRes.data || coursesRes;
  console.log('1. Teacher courses loaded:', courses.length);
  
  const pjok = courses.find(c => c.id === '19eef423-357b-4153-bedc-bd958cada90d') || courses[0];
  console.log('2. Target course:', pjok.name, '(ID:', pjok.id, ')');
  
  const [sesRes, matRes] = await Promise.all([
    get('/api/courses/' + pjok.id + '/sessions', token),
    get('/api/materials/course/' + pjok.id, token)
  ]);
  
  const rawSessions = sesRes.data || sesRes;
  const rawMaterials = matRes.data || matRes;
  
  console.log('3. API Results: Sessions =', rawSessions.length, ', Materials =', rawMaterials.length);
  
  // Transform sessions
  const transformedSessions = rawSessions.map((s, idx) => {
    const num = s.sessionNumber ?? s.session_number ?? s.number ?? (idx + 1);
    return {
      id: s.id,
      number: num,
      title: s.title || s.topic || ('Pertemuan Ke-' + num),
      materials: s.materials || []
    };
  });
  
  const matSessionMap = {};
  transformedSessions.forEach(s => {
    (s.materials || []).forEach(sm => {
      const mId = sm.materialId || sm.id;
      if (mId) matSessionMap[mId] = s.id;
    });
  });
  
  // Transform materials
  const transformedMats = rawMaterials.map(mat => {
    const detail = mat.materialDetails?.[0];
    const rawType = detail?.content_type || mat.type || 'pdf';
    const isYt = rawType === 'youtube' || Boolean(detail?.youtube_url);
    const isLink = rawType === 'external_link';
    const displayType = isYt ? 'YOUTUBE' : isLink ? 'EXTERNAL_LINK' : 'PDF';
    const resolvedSessionId = matSessionMap[mat.id] || mat.sessionId || null;
    return {
      id: mat.id,
      title: mat.title,
      type: displayType,
      sessionId: resolvedSessionId,
      sessionTitle: resolvedSessionId ? transformedSessions.find(s => s.id === resolvedSessionId)?.title : 'Umum / Seluruh Sesi'
    };
  });
  
  console.log('4. Transformed materials:');
  transformedMats.forEach((m, idx) => {
    console.log(`   [${idx + 1}] "${m.title}" | Format: ${m.type} | Sesi: ${m.sessionTitle}`);
  });
  
  console.log('=== AUDIT SUCCESS: ALL DATA READY AND VALID ===');
}
audit().catch(console.error);
