// Viết lại toàn bộ 195 câu D.riddleQuizzes: chỉ dùng danh từ + nghề nghiệp, động từ đứng trước, kết thúc bằng "gì?" / "đâu?" / "ai?" (không dùng "cái nào / máy nào...").
const fs = require('fs'), vm = require('vm'), path = require('path');
const dataPath = path.join(__dirname, '..', 'js', 'data.js');
const src = fs.readFileSync(dataPath, 'utf8');
const sb = { window: {} };
vm.runInNewContext(src, sb);
const D = sb.window.AppData;
const oldById = new Map(D.riddleQuizzes.map((r) => [r.targetId, r]));
const vocabById = new Map(D.vocabCards.map((c) => [c.id, c]));
const jobById = new Set(D.jobs5W.map((j) => j.id));

const NEW_CLUES = {
  // daily (83)
  v_choi: 'Quét nhà bằng cái gì?',
  v_noicom: 'Nấu cơm bằng cái gì?',
  v_caichao: 'Rán trứng bằng cái gì?',
  v_amnuoc: 'Đun nước sôi bằng cái gì?',
  v_binhnuoc: 'Đựng nước mang đi học vào đâu?',
  v_maygiat: 'Giặt quần áo bằng máy gì?',
  v_dieuhoa: 'Làm mát cả phòng bằng máy gì?',
  v_dienthoai: 'Gọi điện cho mẹ bằng cái gì?',
  v_maytinh: 'Gõ chữ và học bài bằng máy gì?',
  v_thungrac: 'Vứt rác bỏ vào đâu?',
  v_kemdanhrang: 'Bóp lên bàn chải là cái gì?',
  v_daugoi_dau: 'Gội đầu dùng chai gì?',
  v_boncau: 'Đi vệ sinh ngồi ở đâu?',
  v_voinuoc: 'Rửa tay thì vặn mở cái gì?',
  v_guong: 'Soi mặt nhìn vào cái gì?',
  v_banla: 'Ủi quần áo cho phẳng bằng cái gì?',
  v_tudungdo: 'Cất quần áo sạch vào đâu?',
  v_giay_an: 'Rút giấy mềm lau miệng ở đâu?',
  v_butchi: 'Tập viết chữ bằng cái gì?',
  v_cuctay: 'Xóa nét bút chì bằng cái gì?',
  v_mubaohiem: 'Đi xe máy đội mũ gì?',
  v_khautrang: 'Che mũi và miệng đeo cái gì?',
  v_onghut: 'Hút sữa trong hộp bằng cái gì?',
  v_caidua: 'Gắp thức ăn bằng cái gì?',
  v_banchai: 'Chà sạch răng dùng cái gì?',
  v_thia: 'Xúc cơm ăn bằng cái gì?',
  v_bat: 'Xới cơm vào cái gì?',
  v_coc: 'Rót nước uống vào đâu?',
  v_khan: 'Lau mặt cho khô bằng cái gì?',
  v_ghe: 'Ngồi ăn cơm ngồi lên đâu?',
  v_ban: 'Đặt bát cơm lên đâu?',
  v_giuong: 'Buổi tối con nằm ngủ ở đâu?',
  v_tivi: 'Xem hoạt hình trên cái gì?',
  v_o: 'Đi mưa che đầu bằng cái gì?',
  v_quat: 'Cánh quay thổi gió mát là cái gì?',
  v_tulanh: 'Sữa và rau cất vào đâu?',
  v_den: 'Soi sáng bàn học bật đèn gì?',
  v_dongho: 'Xem giờ bằng cái gì?',
  v_chiakhoa: 'Mở khóa cửa bằng cái gì?',
  v_luoc: 'Chải tóc bằng cái gì?',
  v_keo: 'Cắt giấy bằng cái gì?',
  v_xaphong: 'Rửa tay tạo bọt bằng cái gì?',
  v_goi: 'Khi ngủ kê đầu lên đâu?',
  v_chanbong: 'Trời lạnh khi ngủ đắp cái gì?',
  v_balo: 'Đi học đeo sau lưng cái gì?',
  v_sach: 'Đọc truyện tranh mở cái gì?',
  v_butmau: 'Tô màu bức tranh bằng bút gì?',
  v_giayve: 'Viết chữ và vẽ tranh vào đâu?',
  v_giay: 'Xỏ chân buộc dây đi chơi là đôi gì?',
  v_dep: 'Đi trong nhà xỏ đôi gì?',
  v_tat: 'Giữ ấm bàn chân trong giày là đôi gì?',
  v_aokhoac: 'Trời lạnh mặc thêm áo gì?',
  v_aomua: 'Đi mưa mặc áo gì?',
  v_gangtay: 'Giữ ấm hai bàn tay đeo cái gì?',
  v_khanquang: 'Quấn ấm quanh cổ dùng cái gì?',
  v_mu: 'Che nắng đội lên đầu cái gì?',
  v_kinh: 'Đeo lên hai mắt là cái gì?',
  v_caidia: 'Bày trái cây lên cái gì?',
  v_caimuoi: 'Múc canh bằng cái gì?',
  v_cairo: 'Rửa rau xong để vào đâu?',
  v_caithot: 'Thái rau củ đặt trên cái gì?',
  v_hopcom: 'Mang cơm đi học đựng vào đâu?',
  v_khantam: 'Tắm xong lau khô người bằng cái gì?',
  v_chauruamat: 'Buổi sáng con rửa mặt ở đâu?',
  v_nhietke: 'Đo xem bé có sốt dùng cái gì?',
  v_bangcanhan: 'Xước tay chảy máu dán cái gì?',
  v_denpin: 'Mất điện soi đường cầm cái gì?',
  v_bongden: 'Gắn trên trần chiếu sáng phòng là gì?',
  v_mocao: 'Treo quần áo gọn gàng dùng cái gì?',
  v_thamlauchan: 'Ra khỏi nhà tắm lau chân ở đâu?',
  v_tugiay: 'Đi chơi về xếp giày dép vào đâu?',
  v_giasach: 'Đọc xong xếp sách gọn vào đâu?',
  v_banhoc: 'Ngồi tô màu học bài ở đâu?',
  v_cuaso: 'Đón nắng và gió mở cái gì?',
  v_canhcua: 'Bước vào phòng đẩy mở cái gì?',
  v_cauthang: 'Đi lên tầng trên bước lên đâu?',
  v_hopbut: 'Vẽ xong cắm bút vào đâu?',
  v_thuocke: 'Kẻ đường thẳng dùng cái gì?',
  v_binhtuoicay: 'Tưới nước cho hoa dùng cái gì?',
  v_chaucay: 'Trồng cây xanh trong nhà vào đâu?',
  v_ao: 'Mặc che phần thân trên là cái gì?',
  v_quan: 'Xỏ hai chân vào mặc là cái gì?',
  v_vay: 'Xòe xinh bạn gái hay mặc là cái gì?',

  // animal (33)
  v_cho: 'Giữ nhà và sủa gâu gâu là con gì?',
  v_meo: 'Bắt chuột và kêu meo meo là con gì?',
  v_ga: 'Buổi sáng gáy ò ó o là con gì?',
  v_vit: 'Bơi dưới ao kêu cạp cạp là con gì?',
  v_bo: 'Ăn cỏ cho sữa tươi là con gì?',
  v_tho: 'Tai dài thích gặm cà rốt là con gì?',
  v_ca: 'Có vảy bơi trong nước là con gì?',
  v_lon: 'Mũi tròn hồng kêu ụt ịt là con gì?',
  v_trau: 'Giúp bác nông dân kéo cày là con gì?',
  v_ngua: 'Chạy nhanh cho người cưỡi là con gì?',
  v_cuu: 'Có bộ lông trắng xốp mềm là con gì?',
  v_khi: 'Thích trèo cây ăn chuối là con gì?',
  v_sutu: 'Có bờm vàng gầm vang rừng là con gì?',
  v_ho: 'Lông vằn cam sống trong rừng là con gì?',
  v_voi: 'To lớn có chiếc vòi dài là con gì?',
  v_huoucaoco: 'Có chiếc cổ cao thật dài là con gì?',
  v_gautruc: 'Lông đen trắng ăn lá tre là con gì?',
  v_chim: 'Có cánh bay hót trên cành là con gì?',
  v_buom: 'Cánh sặc sỡ bay quanh hoa là con gì?',
  v_ong: 'Bay đi hút mật hoa là con gì?',
  v_rua: 'Có mai cứng đi chậm là con gì?',
  v_ech: 'Xanh nhảy bên hồ kêu ộp ộp là con gì?',
  v_caheo: 'Nhảy trên sóng biển thông minh là con gì?',
  v_mattroi: 'Tỏa nắng ấm áp ban ngày là gì?',
  v_mattrang: 'Chiếu sáng dịu trên trời đêm là gì?',
  v_dam_may: 'Trắng xốp trôi trên trời xanh là gì?',
  v_conmua: 'Nước rơi tí tách từ trời xuống là gì?',
  v_cauvong: 'Hiện bảy màu sau cơn mưa là gì?',
  v_cayxanh: 'Mọc nhiều lá tỏa bóng mát là gì?',
  v_bonghoa: 'Nở cánh đẹp tỏa hương thơm là gì?',
  v_chiecla: 'Màu xanh mọc trên cành cây là gì?',
  v_bien: 'Có cát vàng và sóng vỗ là đâu?',
  v_ngonnui: 'Cao vươn lên tận mây là gì?',

  // other (59)
  v_duahau: 'Vỏ xanh ruột đỏ ăn mát là quả gì?',
  v_chuoi: 'Chín vàng khỉ thích ăn là quả gì?',
  v_carot: 'Màu cam thỏ thích gặm là củ gì?',
  v_thanhlong: 'Vỏ hồng ruột chấm đen là quả gì?',
  v_nho: 'Mọc thành chùm tròn nhỏ là quả gì?',
  v_banhkem: 'Thổi nến mừng sinh nhật trên bánh gì?',
  v_sua: 'Bé uống cho cao lớn là hộp gì?',
  v_nuoc: 'Khát nước thì uống cái gì?',
  v_com: 'Ăn trắng dẻo mỗi bữa là món gì?',
  v_tao: 'Vỏ đỏ ăn giòn ngọt là quả gì?',
  v_cam: 'Vắt lấy nước uống màu cam là quả gì?',
  v_trung: 'Gà mái đẻ ra, mẹ rán ăn là quả gì?',
  v_banhmi: 'Vỏ giòn vàng ăn sáng là bánh gì?',
  v_xoai: 'Chín vàng thơm lừng ngọt lịm là quả gì?',
  v_dau: 'Nhỏ đỏ mọng có lá trên đầu là quả gì?',
  v_dua: 'Màu vàng nhiều mắt nhỏ là quả gì?',
  v_oi: 'Vỏ xanh ăn giòn rụm là quả gì?',
  v_cachua: 'Đỏ tròn nấu canh chua là quả gì?',
  v_bapngo: 'Nhiều hạt vàng luộc ăn là cái gì?',
  v_khoaitay: 'Chiên lên thơm giòn béo bùi là củ gì?',
  v_bongcai: 'Xanh như cái cây nhỏ là rau gì?',
  v_pho: 'Chan nước nóng có sợi trắng là bát gì?',
  v_banhbao: 'Trắng tròn hấp nóng mềm là bánh gì?',
  v_suachua: 'Trắng mịn xúc thìa ăn mát là món gì?',
  v_cuuhoa: 'Chạy đi dập lửa màu đỏ là xe gì?',
  v_cuuthuong: 'Chở người bệnh đến bệnh viện là xe gì?',
  v_maybay: 'Bay cao trên bầu trời là cái gì?',
  v_xemuc: 'Có gầu to múc đất cát là xe gì?',
  v_xebuyt: 'Chở nhiều hành khách trên phố là xe gì?',
  v_xedap: 'Hai bánh dùng chân đạp đi là xe gì?',
  v_tauhoa: 'Chạy xình xịch trên đường ray là tàu gì?',
  v_thuyen: 'Có cánh buồm lướt trên biển là gì?',
  v_oto: 'Bốn bánh chở cả nhà đi chơi là xe gì?',
  v_xemay: 'Hai bánh chạy máy ngoài phố là xe gì?',
  v_xetai: 'Thùng to chở nhiều hàng hóa là xe gì?',
  v_xecanhsat: 'Đi tuần giữ đường an toàn là xe gì?',
  v_tructhang: 'Bay có cánh quạt quay trên nóc là gì?',
  v_tauthuy: 'Chạy ngoài biển lớn khổng lồ là tàu gì?',
  v_taxi: 'Màu vàng đón khách đi chơi là xe gì?',
  v_xichlo: 'Ba bánh đạp chậm ngắm phố là xe gì?',
  v_mat: 'Con nhìn mọi vật bằng cái gì?',
  v_tai: 'Con lắng nghe âm thanh bằng cái gì?',
  v_mui: 'Con ngửi hương thơm bằng cái gì?',
  v_mieng: 'Con ăn và nói bằng cái gì?',
  v_tay: 'Con cầm thìa và vỗ tay bằng cái gì?',
  v_chan: 'Con đi và chạy nhảy bằng cái gì?',
  v_rang: 'Con nhai cơm bằng hàm gì?',
  v_toc: 'Mẹ chải đẹp trên đầu con là cái gì?',
  v_daugoi: 'Khi quỳ hoặc gập chân thì cong ở đâu?',
  v_bung: 'Ăn cơm no căng tròn ở đâu?',
  v_quabong: 'Đá lăn tròn trên sân bằng cái gì?',
  v_xephinh: 'Lắp ghép thành ngôi nhà bằng đồ chơi gì?',
  v_gaubong: 'Ôm đi ngủ lông mềm êm là gì?',
  v_xedochoi: 'Đẩy chạy chơi trên sàn là xe gì?',
  v_bongbay: 'Nhẹ bay lên cao nhiều màu là quả gì?',
  v_cau_truot: 'Leo lên cao rồi trượt xuống ở đâu?',
  v_xichdu: 'Ngồi lên đung đưa tới lui ở đâu?',
  v_danpiano: 'Ấn phím kêu tinh tang là đồ chơi gì?',
  v_trong: 'Gõ dùi kêu tùng tùng là cái gì?',

  // jobs (20)
  job_bac_si: 'Khám bệnh và kê thuốc là ai?',
  job_co_giao: 'Dạy con hát và đọc truyện là ai?',
  job_cuu_hoa: 'Phun nước dập tắt lửa là ai?',
  job_canh_sat: 'Thổi còi chỉ đường ngoài ngã tư là ai?',
  job_dau_bep: 'Nấu cơm canh ngon trong bếp là ai?',
  job_nong_dan: 'Trồng lúa trồng rau ngoài đồng là ai?',
  job_lai_xe: 'Lái xe buýt chở hành khách là ai?',
  job_tho_xay: 'Xếp gạch xây ngôi nhà đẹp là ai?',
  job_cat_toc: 'Cầm kéo cắt tóc gọn gàng là ai?',
  job_giao_hang: 'Chở hộp đồ giao đến tận nhà là ai?',
  job_ban_hang: 'Tính tiền và bán đồ siêu thị là ai?',
  job_lao_cong: 'Quét rác giữ đường phố sạch đẹp là ai?',
  job_bao_ve: 'Trông xe và gác cổng trường là ai?',
  job_nha_si: 'Khám và chữa sâu răng cho bé là ai?',
  job_y_ta: 'Đo nhiệt độ và dán băng vết thương là ai?',
  job_sua_xe: 'Bơm lốp và sửa xe hỏng là ai?',
  job_tho_may: 'Cắt vải và may quần áo đẹp là ai?',
  job_phi_cong: 'Lái máy bay bay trên bầu trời là ai?',
  job_thu_y: 'Khám bệnh cho chó mèo thú cưng là ai?',
  job_lam_banh: 'Nhào bột nướng bánh mì bánh kem là ai?',
};

const keys = Object.keys(NEW_CLUES);
if (keys.length !== 195) throw new Error('expected 195, got ' + keys.length);

const updated = keys.map((id) => {
  const prev = oldById.get(id);
  if (!prev) throw new Error('missing existing entry for ' + id);
  const c = vocabById.get(id);
  if (c && (c.category === 'action' || c.category === 'emotion')) throw new Error('verb/emotion leaked: ' + id);
  if (!c && !jobById.has(id)) throw new Error('unknown id: ' + id);
  const clue = NEW_CLUES[id];
  if (/\bnào\b/i.test(clue)) throw new Error('contains nao: ' + clue);
  if (!/(gì|đâu|ai)\?$/i.test(clue)) throw new Error('bad ending: ' + clue);
  return { ...prev, clue };
});

if (new Set(updated.map((r) => r.clue)).size !== 195) throw new Error('duplicate clues');

const q = (s) => "'" + String(s).replace(/'/g, "\\'") + "'";
const lines = updated.map(
  (r) => `    { group: '${r.group}', targetId: '${r.targetId}', avoid: [${(r.avoid || []).map(q).join(', ')}], clue: ${q(r.clue)}, explain: ${q(r.explain)} },`
);
const L = src.split(/\r?\n/);
const s = L.findIndex((l) => /^\s*riddleQuizzes: \[/.test(l));
const e = L.findIndex((l, i) => i > s && /^\s*\],/.test(l));
if (s < 0 || e < 0) throw new Error('block not found');
const eol = src.includes('\r\n') ? '\r\n' : '\n';
const header = `    // ${updated.length} câu đố danh từ & nghề nghiệp (động từ đứng trước, kết thúc bằng gì / đâu / ai)`;
fs.writeFileSync(dataPath, [...L.slice(0, s + 1), header, ...lines, ...L.slice(e)].join(eol));
console.log('rebuilt', updated.length, 'riddles cleanly (0 nao, 100% ending in gì/đâu/ai)');
