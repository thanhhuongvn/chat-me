// Sample answers used only in DEMO mode, when the AI service can't be reached.
window.DEMO_ANSWERS = [
  {
    keywords: ['gia đình', '가족', 'family'],
    answer: {
      intro: 'Đây là một số từ vựng TOPIK I về chủ đề gia đình (가족) thường gặp trong đề thi:',
      words: [
        {
          korean: '가족', romanization: 'gajok', hanja: '家族', part_of_speech: 'Danh từ',
          meaning_vi: 'Gia đình', topik_level: 'TOPIK I · Cấp 1',
          examples: [{ ko: '우리 가족은 네 명이에요.', vi: 'Gia đình tôi có bốn người.' }],
        },
        {
          korean: '부모님', romanization: 'bumonim', hanja: '父母', part_of_speech: 'Danh từ',
          meaning_vi: 'Bố mẹ (kính ngữ)', topik_level: 'TOPIK I · Cấp 1',
          examples: [{ ko: '주말에 부모님을 만나요.', vi: 'Cuối tuần tôi gặp bố mẹ.' }],
        },
        {
          korean: '형제', romanization: 'hyeongje', hanja: '兄弟', part_of_speech: 'Danh từ',
          meaning_vi: 'Anh chị em', topik_level: 'TOPIK I · Cấp 2',
          examples: [{ ko: '형제가 있어요?', vi: 'Bạn có anh chị em không?' }],
        },
        {
          korean: '결혼하다', romanization: 'gyeolhonhada', hanja: '結婚', part_of_speech: 'Động từ',
          meaning_vi: 'Kết hôn', topik_level: 'TOPIK I · Cấp 2',
          examples: [{ ko: '언니는 작년에 결혼했어요.', vi: 'Chị gái tôi đã kết hôn năm ngoái.' }],
        },
      ],
      tip: 'Học từ theo sơ đồ gia phả (가계도) giúp nhớ nhanh hơn!',
    },
  },
  {
    keywords: ['공부', 'học'],
    answer: {
      intro: '공부하다 nghĩa là "học, học tập". Đây là động từ rất cơ bản của TOPIK I.',
      words: [
        {
          korean: '공부하다', romanization: 'gongbuhada', hanja: '工夫', part_of_speech: 'Động từ',
          meaning_vi: 'Học, học tập', topik_level: 'TOPIK I · Cấp 1',
          examples: [
            { ko: '저는 매일 한국어를 공부해요.', vi: 'Tôi học tiếng Hàn mỗi ngày.' },
            { ko: '도서관에서 같이 공부할까요?', vi: 'Chúng ta cùng học ở thư viện nhé?' },
          ],
        },
      ],
      tip: 'Phân biệt: 공부하다 (học nói chung) và 배우다 (học từ ai đó / học một kỹ năng).',
    },
  },
  {
    keywords: ['보다', '구경'],
    answer: {
      intro:
        '보다 là "nhìn, xem" nói chung. 구경하다 là "ngắm, tham quan, xem cho vui" — dùng khi xem cảnh vật, sự kiện, cửa hàng với tâm thế thư giãn.',
      words: [
        {
          korean: '보다', romanization: 'boda', hanja: '', part_of_speech: 'Động từ',
          meaning_vi: 'Nhìn, xem, đọc (sách)', topik_level: 'TOPIK I · Cấp 1',
          examples: [{ ko: '어제 영화를 봤어요.', vi: 'Hôm qua tôi đã xem phim.' }],
        },
        {
          korean: '구경하다', romanization: 'gugyeonghada', hanja: '', part_of_speech: 'Động từ',
          meaning_vi: 'Ngắm, tham quan, xem cho biết', topik_level: 'TOPIK I · Cấp 2',
          examples: [{ ko: '시장을 구경했어요.', vi: 'Tôi đã đi dạo ngắm chợ.' }],
        },
      ],
      tip: '',
    },
  },
  {
    keywords: ['kinh tế', '경제', 'economy'],
    answer: {
      intro: 'Một số từ vựng TOPIK II chủ đề kinh tế (경제) hay xuất hiện trong phần đọc:',
      words: [
        {
          korean: '경제', romanization: 'gyeongje', hanja: '經濟', part_of_speech: 'Danh từ',
          meaning_vi: 'Kinh tế', topik_level: 'TOPIK II · Cấp 3',
          examples: [{ ko: '요즘 경제가 어려워요.', vi: 'Dạo này kinh tế khó khăn.' }],
        },
        {
          korean: '물가', romanization: 'mulga', hanja: '物價', part_of_speech: 'Danh từ',
          meaning_vi: 'Vật giá, giá cả', topik_level: 'TOPIK II · Cấp 3',
          examples: [{ ko: '서울은 물가가 비싸요.', vi: 'Ở Seoul vật giá đắt đỏ.' }],
        },
        {
          korean: '투자', romanization: 'tuja', hanja: '投資', part_of_speech: 'Danh từ',
          meaning_vi: 'Đầu tư', topik_level: 'TOPIK II · Cấp 4',
          examples: [{ ko: '회사가 신기술에 투자했다.', vi: 'Công ty đã đầu tư vào công nghệ mới.' }],
        },
      ],
      tip: 'Nhiều từ kinh tế là Hán Hàn — đoán nghĩa qua âm Hán Việt (經濟 = kinh tế).',
    },
  },
  {
    keywords: ['약속', 'hẹn'],
    answer: {
      intro: '약속 nghĩa là "lời hẹn, cuộc hẹn, lời hứa".',
      words: [
        {
          korean: '약속', romanization: 'yaksok', hanja: '約束', part_of_speech: 'Danh từ',
          meaning_vi: 'Cuộc hẹn, lời hứa', topik_level: 'TOPIK I · Cấp 1',
          examples: [
            { ko: '오늘 친구하고 약속이 있어요.', vi: 'Hôm nay tôi có hẹn với bạn.' },
            { ko: '약속을 꼭 지킬게요.', vi: 'Tôi nhất định sẽ giữ lời hứa.' },
          ],
        },
      ],
      tip: 'Cụm hay gặp: 약속을 지키다 (giữ lời hứa), 약속을 어기다 (thất hứa).',
    },
  },
  {
    keywords: ['thời tiết', '날씨', 'weather'],
    answer: {
      intro: 'Từ vựng chủ đề thời tiết (날씨) cho TOPIK I:',
      words: [
        {
          korean: '날씨', romanization: 'nalssi', hanja: '', part_of_speech: 'Danh từ',
          meaning_vi: 'Thời tiết', topik_level: 'TOPIK I · Cấp 1',
          examples: [{ ko: '오늘 날씨가 좋아요.', vi: 'Hôm nay thời tiết đẹp.' }],
        },
        {
          korean: '비가 오다', romanization: 'biga oda', hanja: '', part_of_speech: 'Cụm động từ',
          meaning_vi: 'Trời mưa', topik_level: 'TOPIK I · Cấp 1',
          examples: [{ ko: '내일 비가 올 거예요.', vi: 'Ngày mai trời sẽ mưa.' }],
        },
        {
          korean: '맑다', romanization: 'makda', hanja: '', part_of_speech: 'Tính từ',
          meaning_vi: 'Trong xanh, quang đãng', topik_level: 'TOPIK I · Cấp 2',
          examples: [{ ko: '하늘이 맑아요.', vi: 'Bầu trời trong xanh.' }],
        },
      ],
      tip: '',
    },
  },
]

window.DEMO_FALLBACK = {
  intro:
    'Đây là câu trả lời mẫu trong chế độ demo nên mình chưa trả lời được câu hỏi này. Hãy thử một câu hỏi gợi ý, hoặc quay lại khi AI đã kết nối nhé!',
  words: [
    {
      korean: '사랑', romanization: 'sarang', hanja: '', part_of_speech: 'Danh từ',
      meaning_vi: 'Tình yêu', topik_level: 'TOPIK I · Cấp 1',
      examples: [{ ko: '사랑해요!', vi: 'Mình yêu bạn!' }],
    },
  ],
  tip: '',
}
