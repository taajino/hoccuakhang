// Cập nhật D.riddleQuizzes: chỉ giữ danh từ (bỏ action/emotion) và thêm 20 nghề nghiệp. Chạy: node scripts/rebuild_riddles.js
const fs = require('fs'), vm = require('vm'), path = require('path');
const dataPath = path.join(__dirname, '..', 'js', 'data.js');
const src = fs.readFileSync(dataPath, 'utf8');
const sb = { window: {} };
vm.runInNewContext(src, sb);
const D = sb.window.AppData;
const vocabById = new Map(D.vocabCards.map((c) => [c.id, c]));

// Bỏ hoàn toàn động từ (action) và cảm xúc (emotion), giữ lại danh từ
const nounRiddles = D.riddleQuizzes.filter((r) => {
  const c = vocabById.get(r.targetId);
  return c && c.category !== 'action' && c.category !== 'emotion';
});

const JOBS = [
  ['job_bac_si', 'Ai khám bệnh và kê thuốc chữa bệnh?', 'Bác sĩ khám bệnh và kê thuốc.', ['job_y_ta', 'job_nha_si', 'job_thu_y']],
  ['job_co_giao', 'Ai dạy con hát và đọc truyện ở lớp?', 'Cô giáo mầm non dạy con hát và đọc truyện.', []],
  ['job_cuu_hoa', 'Ai phun nước dập tắt lửa cứu người?', 'Chú lính cứu hỏa dập tắt lửa.', []],
  ['job_canh_sat', 'Ai thổi còi chỉ đường ngoài ngã tư?', 'Chú cảnh sát giao thông chỉ đường.', []],
  ['job_dau_bep', 'Ai nấu cơm, canh ngon trong nhà bếp?', 'Chú đầu bếp nấu nhiều món ăn ngon.', ['job_lam_banh']],
  ['job_nong_dan', 'Ai trồng lúa, trồng rau ngoài cánh đồng?', 'Bác nông dân trồng lúa và rau sạch.', []],
  ['job_lai_xe', 'Ai lái xe buýt chở nhiều hành khách?', 'Chú lái xe buýt chở mọi người đi chơi.', ['job_phi_cong', 'job_giao_hang']],
  ['job_tho_xay', 'Ai xếp gạch xây nên những ngôi nhà?', 'Chú thợ xây xây nhà cửa đẹp.', []],
  ['job_cat_toc', 'Ai dùng kéo cắt tóc gọn gàng?', 'Cô thợ cắt tóc cắt tóc gọn gàng.', []],
  ['job_giao_hang', 'Ai chở hộp đồ giao đến tận cửa nhà?', 'Chú giao hàng mang đồ đến tận nhà.', ['job_lai_xe']],
  ['job_ban_hang', 'Ai tính tiền và bán đồ trong siêu thị?', 'Cô bán hàng tính tiền ở siêu thị.', []],
  ['job_lao_cong', 'Ai quét rác giữ đường phố sạch sẽ?', 'Cô lao công giữ đường phố sạch đẹp.', []],
  ['job_bao_ve', 'Ai trông xe và gác ở cổng trường?', 'Chú bảo vệ giữ an toàn cổng trường.', []],
  ['job_nha_si', 'Ai khám và chữa sâu răng cho con?', 'Bác sĩ nha khoa khám và chữa răng.', ['job_bac_si', 'job_y_ta', 'job_thu_y']],
  ['job_y_ta', 'Ai đo nhiệt độ và dán băng vết thương?', 'Cô y tá chăm sóc vết thương cho bé.', ['job_bac_si', 'job_nha_si', 'job_thu_y']],
  ['job_sua_xe', 'Ai bơm lốp và sửa xe bị hỏng?', 'Chú thợ sửa xe sửa xe bị hỏng.', []],
  ['job_tho_may', 'Ai cắt vải và may quần áo đẹp?', 'Cô thợ may may quần áo đẹp.', []],
  ['job_phi_cong', 'Ai lái máy bay bay cao trên trời?', 'Chú phi công lái máy bay.', ['job_lai_xe']],
  ['job_thu_y', 'Ai khám bệnh cho các bạn chó mèo?', 'Bác sĩ thú y khám bệnh cho thú cưng.', ['job_bac_si', 'job_nha_si', 'job_y_ta']],
  ['job_lam_banh', 'Ai nhào bột nướng bánh mì và bánh kem?', 'Chú thợ làm bánh nướng bánh thơm ngon.', ['job_dau_bep']],
];

const jobById = new Set(D.jobs5W.map((j) => j.id));
const jobRiddles = JOBS.map(([id, clue, explainBody, avoid]) => {
  if (!jobById.has(id)) throw new Error('unknown job ' + id);
  return { group: 'jobs', targetId: id, avoid, clue, explain: 'Đúng rồi! ' + explainBody };
});

const all = [...nounRiddles, ...jobRiddles];
const q = (s) => "'" + String(s).replace(/'/g, "\\'") + "'";
const lines = all.map(
  (r) => `    { group: '${r.group}', targetId: '${r.targetId}', avoid: [${(r.avoid || []).map(q).join(', ')}], clue: ${q(r.clue)}, explain: ${q(r.explain)} },`
);

const L = src.split(/\r?\n/);
const s = L.findIndex((l) => /^\s*riddleQuizzes: \[/.test(l));
const e = L.findIndex((l, i) => i > s && /^\s*\],/.test(l));
if (s < 0 || e < 0) throw new Error('block not found');
const eol = src.includes('\r\n') ? '\r\n' : '\n';
const header = `    // ${all.length} câu đố (100% danh từ: ${nounRiddles.length} đồ vật/con vật/phương tiện + ${jobRiddles.length} nghề nghiệp, đã bỏ động từ)`;
fs.writeFileSync(dataPath, [...L.slice(0, s + 1), header, ...lines, ...L.slice(e)].join(eol));
console.log('rebuilt', all.length, 'riddles (nouns:', nounRiddles.length, '+ jobs:', jobRiddles.length + ')');
