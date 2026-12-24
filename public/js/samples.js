// Offline sample answers, written by hand in Vietnamese and Korean.
// They are shown only (1) in the standalone demo file and (2) when the learner explicitly
// opens a sample after the AI could not be reached. They are always labelled as samples.
;(() => {
  // [korean, pronunciation, romanization, hanja, Hán Việt, part of speech, estimated level, topic,
  //  meaning (vi), usage note (vi), definition (ko), examples [[ko, vi], …]]
  const ROWS = [
    ['가족', '가족', 'gajok', '家族', 'gia tộc', 'noun', 1, 'family', 'gia đình', 'Chỉ những người gắn bó bằng hôn nhân hoặc huyết thống.', '혼인이나 혈연으로 맺어진 사람들의 집단.',
      [['우리 가족은 네 명이에요.', 'Gia đình tôi có bốn người.'], ['주말마다 가족과 함께 저녁을 먹어요.', 'Cuối tuần nào tôi cũng ăn tối cùng gia đình.']]],
    ['부모님', '부모님', 'bumonim', '父母', 'phụ mẫu', 'noun', 1, 'family', 'bố mẹ (cách nói kính trọng)', 'Thêm 님 vào 부모 để thể hiện sự kính trọng.', '아버지와 어머니를 높여 이르는 말.',
      [['주말에 부모님께 전화해요.', 'Cuối tuần tôi gọi điện cho bố mẹ.'], ['부모님은 베트남에 계세요.', 'Bố mẹ tôi ở Việt Nam.']]],
    ['형제', '형제', 'hyeongje', '兄弟', 'huynh đệ', 'noun', 2, 'family', 'anh em, anh chị em', 'Nghĩa hẹp là anh em trai, nghĩa rộng là anh chị em nói chung.', '형과 아우. 넓게는 형제자매를 통틀어 이르는 말.',
      [['형제가 있어요?', 'Bạn có anh chị em không?'], ['저는 형제가 많아서 심심하지 않았어요.', 'Tôi có nhiều anh chị em nên không thấy buồn chán.']]],
    ['결혼하다', '결혼하다', 'gyeolhonhada', '結婚', 'kết hôn', 'verb', 2, 'family', 'kết hôn', 'Đi với 와/과 hoặc 하고: 친구와 결혼하다.', '정식으로 부부 관계를 맺다.',
      [['언니는 작년에 결혼했어요.', 'Chị gái tôi đã kết hôn năm ngoái.'], ['두 사람은 내년 봄에 결혼할 예정이에요.', 'Hai người dự định kết hôn vào mùa xuân năm sau.']]],
    ['닮다', '담따', 'damda', '', '', 'verb', 3, 'family', 'giống (về ngoại hình, tính cách)', 'Thường dùng ở dạng 닮았다 dù nói về hiện tại.', '서로 비슷한 생김새나 성질을 지니다.',
      [['저는 어머니를 많이 닮았어요.', 'Tôi rất giống mẹ.'], ['두 형제는 성격까지 닮았다.', 'Hai anh em giống nhau cả về tính cách.']]],

    ['날씨', '날씨', 'nalssi', '', '', 'noun', 1, 'weather', 'thời tiết', 'Từ thuần Hàn, thường đi với 좋다, 덥다, 춥다.', '그날그날의 비, 구름, 바람, 기온 등이 나타나는 상태.',
      [['오늘 날씨가 좋아요.', 'Hôm nay thời tiết đẹp.'], ['날씨가 추우니까 따뜻하게 입으세요.', 'Trời lạnh nên bạn hãy mặc ấm nhé.']]],
    ['맑다', '막따', 'makda', '', '', 'adjective', 2, 'weather', 'trong, quang đãng', 'Trước ㄱ đọc là [말]: 맑게 [말께].', '구름이나 안개가 끼지 않아 햇빛이 밝다.',
      [['하늘이 맑아요.', 'Bầu trời trong xanh.'], ['내일은 전국이 대체로 맑겠습니다.', 'Ngày mai cả nước nhìn chung trời quang.']]],
    ['흐리다', '흐리다', 'heurida', '', '', 'adjective', 2, 'weather', 'âm u, nhiều mây', 'Trái nghĩa với 맑다.', '구름이나 안개가 끼어 햇빛이 밝지 못하다.',
      [['오늘은 하늘이 흐려요.', 'Hôm nay trời âm u.'], ['날씨가 흐려서 우산을 가지고 나왔어요.', 'Trời nhiều mây nên tôi mang theo ô.']]],
    ['기온', '기온', 'gion', '氣溫', 'khí ôn', 'noun', 3, 'weather', 'nhiệt độ không khí', 'Hay đi với 오르다 (tăng), 떨어지다 (giảm).', '대기의 온도.',
      [['내일은 기온이 크게 떨어지겠습니다.', 'Ngày mai nhiệt độ sẽ giảm mạnh.'], ['낮 기온이 30도까지 올라갔다.', 'Nhiệt độ ban ngày đã lên đến 30 độ.']]],
    ['장마', '장마', 'jangma', '', '', 'noun', 3, 'weather', 'mùa mưa, đợt mưa dài ngày', 'Mùa mưa ở Hàn Quốc thường vào khoảng cuối tháng 6 đến tháng 7.', '여름철에 여러 날 계속해서 비가 내리는 현상이나 날씨.',
      [['장마가 시작되면 비가 며칠 동안 계속 내려요.', 'Khi mùa mưa bắt đầu, trời mưa liên tục nhiều ngày.'], ['장마가 끝나고 무더위가 찾아왔다.', 'Mùa mưa kết thúc và cái nóng oi bức kéo đến.']]],

    ['공부하다', '공부하다', 'gongbuhada', '工夫', 'công phu', 'verb', 1, 'education', 'học, học tập', 'Nói về việc học nói chung, kể cả tự học.', '학문이나 기술을 배우고 익히다.',
      [['저는 매일 한국어를 공부해요.', 'Tôi học tiếng Hàn mỗi ngày.'], ['도서관에서 같이 공부할까요?', 'Chúng ta cùng học ở thư viện nhé?'], ['시험이 끝날 때까지 열심히 공부하려고 해요.', 'Tôi định học chăm chỉ cho đến khi thi xong.'], ['대학교에서 경제학을 공부했습니다.', 'Tôi đã học ngành kinh tế ở đại học.']]],
    ['배우다', '배우다', 'baeuda', '', '', 'verb', 1, 'education', 'học (từ ai đó, một kỹ năng)', 'Nhấn mạnh việc tiếp thu kiến thức, kỹ năng mới, thường có người dạy.', '새로운 지식이나 기술을 얻거나 익히다.',
      [['요즘 수영을 배우고 있어요.', 'Dạo này tôi đang học bơi.'], ['할머니께 요리를 배웠어요.', 'Tôi đã học nấu ăn từ bà.']]],
    ['시험', '시험', 'siheom', '試驗', 'thí nghiệm', 'noun', 1, 'education', 'kỳ thi, bài kiểm tra', 'Dễ nhầm: âm Hán Việt là "thí nghiệm" nhưng nghĩa thường gặp là "kỳ thi". Dự thi là 시험을 보다.', '재능이나 실력 등을 일정한 절차에 따라 검사하고 평가하는 일.',
      [['다음 주에 한국어 시험을 봐요.', 'Tuần sau tôi thi tiếng Hàn.'], ['시험에 합격해서 정말 기뻐요.', 'Tôi rất vui vì đã thi đỗ.']]],
    ['성적', '성적', 'seongjeok', '成績', 'thành tích', 'noun', 3, 'education', 'thành tích, kết quả học tập', '성적이 오르다: kết quả học tập tăng lên.', '학생이 배운 지식이나 기능을 평가한 결과.',
      [['이번 학기에 성적이 많이 올랐어요.', 'Học kỳ này kết quả học tập của tôi tăng nhiều.'], ['성적이 좋은 학생은 장학금을 받을 수 있다.', 'Sinh viên có thành tích tốt có thể nhận học bổng.']]],
    ['장학금', '장학끔', 'janghakgeum', '奬學金', 'tưởng học kim', 'noun', 3, 'education', 'học bổng', '장학금을 받다: nhận học bổng.', '학업을 돕기 위해 학생에게 주는 돈.',
      [['장학금을 받아서 등록금 걱정을 덜었어요.', 'Nhờ nhận học bổng, tôi bớt lo về học phí.'], ['장학금을 신청하려면 서류를 준비해야 합니다.', 'Muốn đăng ký học bổng thì phải chuẩn bị hồ sơ.']]],
    ['향상하다', '향상하다', 'hyangsanghada', '向上', 'hướng thượng', 'verb', 4, 'education', 'nâng cao, tiến bộ', 'Dùng với 실력, 능력, 수준, 품질. Rất hay gặp ở dạng 향상되다 (được nâng cao) và 향상시키다 (làm cho nâng cao).', '실력, 수준, 기술 등이 나아지다. 또는 나아지게 하다.',
      [['꾸준히 연습한 결과 말하기 실력이 향상했다.', 'Nhờ luyện tập đều đặn, năng lực nói đã tiến bộ.'], ['회사는 제품의 품질을 향상하기 위해 노력하고 있다.', 'Công ty đang nỗ lực nâng cao chất lượng sản phẩm.'], ['독서는 어휘력을 향상하는 데 도움이 된다.', 'Đọc sách giúp nâng cao vốn từ vựng.'], ['생활 수준이 예전보다 크게 향상되었다.', 'Mức sống đã được nâng cao nhiều so với trước.']]],

    ['경제', '경제', 'gyeongje', '經濟', 'kinh tế', 'noun', 3, 'economy', 'kinh tế', 'Âm Hán Việt trùng với nghĩa: kinh tế.', '재화나 서비스를 생산하고 나누고 소비하는 모든 활동.',
      [['정부는 경제를 살리기 위한 대책을 발표했다.', 'Chính phủ đã công bố biện pháp vực dậy nền kinh tế.'], ['요즘 경제가 어려워서 취업하기가 힘들어요.', 'Dạo này kinh tế khó khăn nên khó xin việc.']]],
    ['물가', '물까', 'mulga', '物價', 'vật giá', 'noun', 3, 'economy', 'vật giá, giá cả nói chung', 'Nói về mức giá chung, không dùng cho giá của một món hàng (가격).', '여러 가지 상품이나 서비스의 전반적인 가격 수준.',
      [['물가가 올라서 생활비가 많이 들어요.', 'Giá cả tăng nên tốn nhiều chi phí sinh hoạt.'], ['서울은 다른 도시보다 물가가 비싼 편이다.', 'Vật giá ở Seoul thuộc loại đắt hơn các thành phố khác.']]],
    ['수출', '수출', 'suchul', '輸出', 'thâu xuất', 'noun', 4, 'economy', 'xuất khẩu', 'Trái nghĩa: 수입 (nhập khẩu).', '국내의 상품이나 기술을 외국으로 팔아 내보냄.',
      [['반도체 수출이 지난해보다 크게 늘었다.', 'Xuất khẩu chất bán dẫn tăng mạnh so với năm ngoái.'], ['이 회사는 화장품을 해외로 수출한다.', 'Công ty này xuất khẩu mỹ phẩm ra nước ngoài.']]],
    ['소비', '소비', 'sobi', '消費', 'tiêu phí', 'noun', 4, 'economy', 'tiêu dùng', 'Dễ nhầm: không mang nghĩa "lãng phí" (낭비).', '돈, 물건, 시간, 노력 등을 써서 없앰.',
      [['명절을 앞두고 소비가 늘고 있다.', 'Tiêu dùng đang tăng trước dịp lễ.'], ['젊은 세대의 소비 습관이 달라졌다.', 'Thói quen tiêu dùng của thế hệ trẻ đã thay đổi.']]],
    ['투자', '투자', 'tuja', '投資', 'đầu tư', 'noun', 4, 'economy', 'đầu tư', 'Dùng với 에: 신기술에 투자하다.', '이익을 얻기 위해 어떤 일에 돈이나 시간, 노력을 들임.',
      [['회사가 신기술 개발에 투자했다.', 'Công ty đã đầu tư vào phát triển công nghệ mới.'], ['투자를 할 때는 위험도 생각해야 합니다.', 'Khi đầu tư cũng phải nghĩ đến rủi ro.']]],
    ['경기', '경기', 'gyeonggi', '景氣', 'cảnh khí', 'noun', 5, 'economy', 'tình hình kinh tế', 'Đồng âm với 경기 (競技): trận đấu.', '매매나 거래에 나타나는 호황, 불황 등의 경제 활동 상태.',
      [['경기가 회복되면서 일자리가 늘어났다.', 'Khi kinh tế phục hồi, việc làm tăng lên.'], ['경기 침체가 장기화되고 있다.', 'Tình trạng suy thoái kinh tế đang kéo dài.']]],
    ['금리', '금니', 'geumni', '金利', 'kim lợi', 'noun', 5, 'economy', 'lãi suất', '금리를 인상하다 (tăng), 금리를 인하하다 (giảm).', '빌려준 돈이나 예금에 붙는 이자의 비율.',
      [['중앙은행이 금리를 인상하기로 결정했다.', 'Ngân hàng trung ương quyết định tăng lãi suất.'], ['금리가 낮아지자 대출이 증가했다.', 'Khi lãi suất giảm, các khoản vay tăng lên.']]],

    ['환경', '환경', 'hwangyeong', '環境', 'hoàn cảnh', 'noun', 3, 'environment', 'môi trường', 'Dễ nhầm: âm Hán Việt là "hoàn cảnh" nhưng nghĩa thường gặp là "môi trường".', '생물에게 영향을 주는 자연적 조건이나 사회적 상황.',
      [['환경을 지키기 위해 텀블러를 사용해요.', 'Tôi dùng bình cá nhân để bảo vệ môi trường.'], ['좋은 교육 환경이 중요하다.', 'Môi trường giáo dục tốt rất quan trọng.']]],
    ['줄이다', '주리다', 'jurida', '', '', 'verb', 3, 'environment', 'giảm, làm giảm', 'Ngoại động từ của 줄다 (giảm đi).', '수나 양, 크기 등을 원래보다 적거나 작게 하다.',
      [['일회용품 사용을 줄여야 합니다.', 'Chúng ta phải giảm dùng đồ dùng một lần.'], ['커피를 하루 한 잔으로 줄였어요.', 'Tôi đã giảm cà phê xuống một ly mỗi ngày.']]],
    ['보호하다', '보호하다', 'bohohada', '保護', 'bảo hộ', 'verb', 3, 'environment', 'bảo vệ', 'Đi với 환경, 동물, 어린이.', '위험하거나 곤란하지 않게 지키고 보살피다.',
      [['우리는 자연을 보호해야 해요.', 'Chúng ta phải bảo vệ thiên nhiên.'], ['멸종 위기 동물을 보호하는 법이 생겼다.', 'Đã có luật bảo vệ động vật có nguy cơ tuyệt chủng.']]],
    ['오염', '오염', 'oyeom', '汚染', 'ô nhiễm', 'noun', 4, 'environment', 'ô nhiễm', 'Cụm hay gặp: 대기 오염 (ô nhiễm không khí), 수질 오염 (ô nhiễm nước).', '공기, 물, 환경 등이 더러워짐.',
      [['대기 오염이 심각한 문제가 되고 있다.', 'Ô nhiễm không khí đang trở thành vấn đề nghiêm trọng.'], ['공장 폐수로 강물이 오염됐다.', 'Nước sông bị ô nhiễm vì nước thải nhà máy.']]],
    ['재활용', '재화룡', 'jaehwaryong', '再活用', 'tái hoạt dụng', 'noun', 4, 'environment', 'tái chế, tái sử dụng', 'Động từ: 재활용하다.', '버리는 물건을 용도를 바꾸거나 가공하여 다시 씀.',
      [['플라스틱은 재활용이 가능합니다.', 'Nhựa có thể tái chế được.'], ['재활용 쓰레기는 따로 버려 주세요.', 'Vui lòng bỏ riêng rác tái chế.']]],

    ['보다', '보다', 'boda', '', '', 'verb', 1, 'daily', 'nhìn, xem', 'Nghĩa rất rộng: 영화를 보다 (xem phim), 책을 보다 (đọc sách), 시험을 보다 (thi).', '눈으로 대상의 존재나 모습을 알다.',
      [['어제 친구하고 영화를 봤어요.', 'Hôm qua tôi đã xem phim với bạn.'], ['저기 좀 보세요.', 'Bạn hãy nhìn đằng kia.'], ['자기 전에 휴대폰을 오래 보면 눈이 아파요.', 'Nhìn điện thoại lâu trước khi ngủ thì mắt sẽ đau.']]],
    ['구경하다', '구경하다', 'gugyeonghada', '', '', 'verb', 2, 'daily', 'ngắm, xem, tham quan', 'Xem với sự hứng thú, thong thả: chợ, lễ hội, cảnh đẹp.', '흥미나 관심을 가지고 보다.',
      [['주말에 전통 시장을 구경했어요.', 'Cuối tuần tôi đã đi dạo xem chợ truyền thống.'], ['불꽃놀이를 구경하러 한강에 갔어요.', 'Tôi đã ra sông Hàn để ngắm pháo hoa.'], ['사지 않고 구경만 해도 돼요?', 'Tôi chỉ xem mà không mua có được không?']]],
    ['약속', '약쏙', 'yaksok', '約束', 'ước thúc', 'noun', 1, 'daily', 'cuộc hẹn, lời hứa', '약속을 지키다 (giữ lời hứa), 약속을 어기다 (thất hứa).', '다른 사람과 앞으로의 일을 어떻게 할지 미리 정함. 또는 그 내용.',
      [['오늘 친구하고 약속이 있어요.', 'Hôm nay tôi có hẹn với bạn.'], ['약속을 꼭 지킬게요.', 'Tôi nhất định sẽ giữ lời hứa.']]],
    ['늘다', '늘다', 'neulda', '', '', 'verb', 3, 'daily', 'tăng lên; tiến bộ', 'Khẩu ngữ thường nói 실력이 늘다 (tay nghề, trình độ tiến bộ).', '수나 양이 많아지다. 또는 실력이나 재주가 나아지다.',
      [['한국어 실력이 많이 늘었네요.', 'Tiếng Hàn của bạn tiến bộ nhiều nhỉ.'], ['외국인 관광객이 작년보다 늘었다.', 'Khách du lịch nước ngoài tăng so với năm ngoái.']]],
  ]

  const WORDS = ROWS.map(([korean, pronunciation, romanization, hanja, sino_vietnamese, part_of_speech, level, topic, meaning_vi, note, def, examples]) => ({
    korean, pronunciation, romanization, hanja, sino_vietnamese, part_of_speech, level, topic, meaning_vi, note, def,
    examples: examples.map(([ko, vi]) => ({ ko, vi })),
  }))
  const byKorean = new Map(WORDS.map((w) => [w.korean, w]))

  const TOPICS = {
    family: { vi: 'gia đình', ko: '가족', match: ['gia đình', '가족 관련', '가족 어휘', '가족 주제', 'family'] },
    weather: { vi: 'thời tiết', ko: '날씨', match: ['thời tiết', '날씨 관련', '날씨 어휘', '날씨 주제', 'weather'] },
    education: { vi: 'giáo dục', ko: '교육', match: ['giáo dục', '교육', 'education'] },
    economy: { vi: 'kinh tế', ko: '경제', match: ['kinh tế', '경제 관련', '경제 어휘', '경제 주제', 'economy'] },
    environment: { vi: 'môi trường', ko: '환경', match: ['môi trường', '환경 관련', '환경 어휘', '환경 주제', 'environment'] },
    daily: { vi: 'đời sống', ko: '일상생활', match: ['đời sống', '일상생활'] },
  }

  const COMPARISONS = [
    {
      words: ['보다', '구경하다'],
      intro: {
        vi: '보다 là "nhìn, xem" nói chung. 구경하다 là xem với sự hứng thú, thong thả, như ngắm cảnh, dạo chợ, xem lễ hội.',
        ko: "'보다'는 눈으로 대상을 인식하는 가장 일반적인 동사이고, '구경하다'는 흥미를 가지고 즐기면서 볼 때 쓰는 동사입니다.",
      },
      rows: [
        [{ vi: 'Nghĩa chính', ko: '의미' }, { vi: ['nhìn, xem nói chung', 'xem, ngắm vì thích thú'], ko: ['눈으로 대상을 알다', '흥미를 가지고 보다'] }],
        [{ vi: 'Đối tượng thường gặp', ko: '자주 쓰는 대상' }, { vi: ['영화, 책, 시험, 텔레비전', '시장, 축제, 경치, 불꽃놀이'], ko: ['영화, 책, 시험, 텔레비전', '시장, 축제, 경치, 불꽃놀이'] }],
        [{ vi: 'Thay thế cho nhau', ko: '교체 가능 여부' }, { vi: ['영화를 보다 (đúng)', '영화를 구경하다 (không tự nhiên)'], ko: ['영화를 보다 (자연스러움)', '영화를 구경하다 (어색함)'] }],
      ],
      tip: { vi: 'Nếu chỉ xem hàng mà không mua, hãy nói: 그냥 구경하는 거예요.', ko: "가게에서 물건을 사지 않고 볼 때는 '그냥 구경하는 거예요.'라고 말합니다." },
    },
    {
      words: ['공부하다', '배우다'],
      intro: {
        vi: '공부하다 là học nói chung, kể cả tự học. 배우다 nhấn mạnh việc tiếp thu điều mới, thường từ người dạy.',
        ko: "'공부하다'는 스스로 익히는 것까지 포함하는 학습 활동이고, '배우다'는 새로운 지식이나 기술을 얻는 것을 강조합니다.",
      },
      rows: [
        [{ vi: 'Trọng tâm', ko: '초점' }, { vi: ['quá trình học, ôn luyện', 'tiếp thu điều mới'], ko: ['익히는 과정', '새로 얻는 것'] }],
        [{ vi: 'Đối tượng thường gặp', ko: '자주 쓰는 대상' }, { vi: ['môn học: 한국어, 수학', 'kỹ năng: 수영, 운전, 요리'], ko: ['과목: 한국어, 수학', '기술: 수영, 운전, 요리'] }],
        [{ vi: 'Người dạy', ko: '가르치는 사람' }, { vi: ['không bắt buộc', 'thường có: 선생님께 배우다'], ko: ['없어도 됨', "보통 있음: '선생님께 배우다'"] }],
      ],
      tip: { vi: 'Với 한국어 có thể dùng cả hai, nhưng bơi thì nói 수영을 배우다.', ko: "'한국어'는 두 동사와 모두 쓸 수 있지만 '수영'은 '배우다'와 씁니다." },
    },
    {
      words: ['향상하다', '늘다'],
      intro: {
        vi: 'Cả hai đều nói về sự tiến bộ. 향상하다 trang trọng, hay gặp trong văn viết; 늘다 tự nhiên trong hội thoại và còn có nghĩa "tăng về số lượng".',
        ko: "둘 다 실력이 나아진다는 뜻이 있지만 '향상하다'는 격식적인 글에, '늘다'는 일상 대화에 자주 쓰입니다.",
      },
      rows: [
        [{ vi: 'Mức độ trang trọng', ko: '격식' }, { vi: ['trang trọng, văn viết', 'thông thường, hội thoại'], ko: ['격식체, 글말', '일상적, 입말'] }],
        [{ vi: 'Nói về số lượng', ko: '수량의 증가' }, { vi: ['không dùng', 'dùng được: 관광객이 늘다'], ko: ['쓰지 않음', "씀: '관광객이 늘다'"] }],
        [{ vi: 'Từ hay đi kèm', ko: '함께 쓰는 말' }, { vi: ['능력, 수준, 품질', '실력, 수, 몸무게'], ko: ['능력, 수준, 품질', '실력, 수, 몸무게'] }],
      ],
      tip: { vi: 'Trong bài viết TOPIK II, 향상되다 và 향상시키다 cũng rất hay dùng.', ko: "TOPIK II 쓰기에서는 '향상되다'와 '향상시키다'도 자주 쓰입니다." },
    },
  ]

  const card = (word, lang, count = 2, from = 0) => ({
    ...word,
    explanation: lang === 'ko' ? word.def : word.note,
    topic: TOPICS[word.topic][lang],
    examples: word.examples.slice(from, from + count),
  })

  const wordFollowups = (word, lang) => {
    const out = []
    if (word.examples.length > 2) out.push(lang === 'ko' ? `${word.korean}의 예문을 더 보여 주세요.` : `Thêm ví dụ với ${word.korean}`)
    const cmp = COMPARISONS.find((c) => c.words.includes(word.korean))
    if (cmp) out.push(lang === 'ko' ? `${cmp.words.join(', ')} 비교해 주세요.` : `Phân biệt ${cmp.words.join(' và ')}`)
    const topic = TOPICS[word.topic]
    out.push(lang === 'ko' ? `${topic.ko} 관련 어휘를 알려 주세요.` : `Từ vựng chủ đề ${topic.vi}`)
    return out
  }

  // Levels mentioned in a question: "TOPIK II", "cấp 3–4", "5-6급".
  const requestedLevels = (q) => {
    const range = q.match(/([1-6])\s*[-–~]\s*([1-6])\s*급/) || q.match(/cấp\s*([1-6])\s*[-–~]\s*([1-6])/)
    if (range) return [Number(range[1]), Number(range[2])]
    const one = q.match(/([1-6])\s*급/) || q.match(/cấp\s*([1-6])/)
    if (one) return [Number(one[1]), Number(one[1])]
    if (/topik\s*(ii|2|Ⅱ)(?![a-z])/i.test(q)) return [3, 6]
    if (/topik\s*(i|1|Ⅰ)(?![a-z])/i.test(q)) return [1, 2]
    return [1, 6]
  }

  // Dictionary forms in the question. A match inside a longer word doesn't count (작년보다 is not 보다).
  const mentioned = (q) =>
    WORDS.map((w) => ({ w, at: q.search(new RegExp(`(^|[^가-힣])${w.korean}`)) }))
      .filter(({ at }) => at >= 0)
      .sort((a, b) => a.at - b.at || b.w.korean.length - a.w.korean.length)
      .map(({ w }) => w)

  /** Returns the id of a sample that really answers the question, or null. */
  const find = (question) => {
    const q = question.normalize('NFC').toLowerCase()
    const words = mentioned(q)
    if (words.length >= 2) {
      const i = COMPARISONS.findIndex((c) => c.words.every((k) => words.some((w) => w.korean === k)))
      return i >= 0 ? `compare|${i}` : null
    }
    const topic = Object.keys(TOPICS).find((t) => TOPICS[t].match.some((m) => q.includes(m)))
    const wantsList = /từ vựng|어휘|단어|topik/.test(q)
    if (topic && (wantsList || !words.length)) {
      const [min, max] = requestedLevels(q)
      const hits = WORDS.filter((w) => w.topic === topic && w.level >= min && w.level <= max)
      return hits.length ? `topic|${topic}|${min}|${max}` : null
    }
    if (words.length === 1) {
      const [word] = words
      // A question about how the word differs from, or relates to, another word has no sample here.
      if (/khác|phân biệt|so sánh|đồng nghĩa|trái nghĩa|차이|비교|유의어|반의어|비슷한/.test(q)) return null
      const more = /thêm|더 |추가|다른 예문/.test(q)
      if (more) return word.examples.length > 2 ? `more|${word.korean}` : null
      return `word|${word.korean}`
    }
    return null
  }

  const get = (id, lang) => {
    const [kind, a, b, c] = id.split('|')
    if (kind === 'compare') {
      const cmp = COMPARISONS[Number(a)]
      return {
        intro: cmp.intro[lang],
        words: cmp.words.map((k) => card(byKorean.get(k), lang)),
        comparison: { items: cmp.words, rows: cmp.rows.map(([aspect, values]) => ({ aspect: aspect[lang], values: values[lang] })) },
        tip: cmp.tip[lang],
        followups: cmp.words
          .filter((k) => byKorean.get(k).examples.length > 2)
          .map((k) => (lang === 'ko' ? `${k}의 예문을 더 보여 주세요.` : `Thêm ví dụ với ${k}`)),
      }
    }
    if (kind === 'topic') {
      const words = WORDS.filter((w) => w.topic === a && w.level >= Number(b) && w.level <= Number(c))
      const other = Object.keys(TOPICS).filter((t) => t !== a && t !== 'daily')
      return {
        intro:
          lang === 'ko'
            ? `'${TOPICS[a].ko}' 주제의 TOPIK 어휘 ${words.length}개를 추정 급수별로 정리했습니다.`
            : `${words.length} từ vựng TOPIK chủ đề "${TOPICS[a].vi}", xếp theo cấp độ ước tính.`,
        words: words.map((w) => card(w, lang, 1)),
        comparison: null,
        tip: lang === 'ko' ? '단어만 외우기보다 예문 속 결합 표현을 함께 익히세요.' : 'Hãy học cả cụm từ trong câu ví dụ thay vì chỉ học từng từ rời.',
        followups: other.slice(0, 2).map((t) => (lang === 'ko' ? `${TOPICS[t].ko} 관련 어휘를 알려 주세요.` : `Từ vựng chủ đề ${TOPICS[t].vi}`)),
      }
    }
    const word = byKorean.get(a)
    if (kind === 'more') {
      return {
        intro: lang === 'ko' ? `'${a}'의 추가 예문입니다.` : `Thêm câu ví dụ với ${a}:`,
        words: [card(word, lang, 4, 2)],
        comparison: null, tip: '',
        followups: wordFollowups(word, lang).slice(1),
      }
    }
    return {
      intro: lang === 'ko' ? `'${a}'의 뜻과 예문입니다.` : `${a} nghĩa là "${word.meaning_vi}".`,
      words: [card(word, lang)],
      comparison: null, tip: '',
      followups: wordFollowups(word, lang),
    }
  }

  const api = { find, get, words: WORDS, topics: Object.keys(TOPICS), comparisons: COMPARISONS }
  globalThis.HUONGIU_SAMPLES = api
})()
