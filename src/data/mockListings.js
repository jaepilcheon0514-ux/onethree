export const DISTRICTS = [
  { key: 'All', kr: '전체 (대구 5개구)', en: 'All Daegu (5 Districts)', avgRent: '38~52' },
  { key: '서구', kr: '서구 (원대·비산·평리)', en: 'Seo-gu (Industrial/KTX)', avgRent: '35~48' },
  { key: '북구', kr: '북구 (경북대·영진대)', en: 'Buk-gu (KNU/Yeungjin)', avgRent: '40~45' },
  { key: '달서구', kr: '달서구 (계명대·성서)', en: 'Dalseo-gu (Keimyung)', avgRent: '42~48' },
  { key: '남구', kr: '남구 (대명동)', en: 'Nam-gu (Daemyeong)', avgRent: '33~38' },
  { key: '중구', kr: '중구 (반월당·동성로)', en: 'Jung-gu (City Center)', avgRent: '50~60' },
];

export const MOCK_LISTINGS = [
  {
    id: 1, district: '서구', x: 34, y: 46,
    title: '서구 원대동 제3산업단지 인근 풀옵션 원룸',
    neighborhood: '서구 원대동', subway: '대구 3호선 원대역 도보 5분', property_type: 'Studio',
    deposit: 200, monthly_rent: 35, maintenance_fee: 5, area_m2: 23.1,
    expat_tags: 'English-Speaking Agent, ARC Registration, Full Option',
    utilities: '에어컨, 세탁기, 냉장고, 인덕션, Wi-Fi',
    description_kr: '원대역 도보 5분 및 제3산업단지 출퇴근이 편리한 깔끔한 풀옵션 원룸입니다. 외국인 등록증(ARC) 주소지 등록 가능합니다.',
    description_en: 'Clean full-option studio 5 mins walk from Wondae Station (Line 3) near the 3rd Industrial Complex. ARC address registration supported.'
  },
  {
    id: 2, district: '서구', x: 28, y: 50,
    title: '서구 비산동 서대구역·염색산업단지 단기임대 원룸',
    neighborhood: '서구 비산동', subway: '서대구역 버스 7분 / 염색산단 인근', property_type: 'Studio',
    deposit: 300, monthly_rent: 38, maintenance_fee: 5, area_m2: 21.5,
    expat_tags: 'Short-Term Available, Full Option, Industrial Complex',
    utilities: '에어컨, 세탁기, 냉장고, 전자레인지, 침대',
    description_kr: '서대구역 KTX 및 염색산업단지 접근성이 뛰어난 원룸입니다. 3~6개월 단기 계약도 협의 가능합니다.',
    description_en: 'Convenient studio near Seodaegu KTX Station and Dyeing Industrial Complex. Flexible 3-to-6-month short-term leases available.'
  },
  {
    id: 3, district: '서구', x: 33, y: 55,
    title: '서구 평리동 서구청 인근 전입신고 가능 투룸',
    neighborhood: '서구 평리동', subway: '서구청·서대구산업단지 인근', property_type: 'Two-Room',
    deposit: 500, monthly_rent: 48, maintenance_fee: 7, area_m2: 36.4,
    expat_tags: 'ARC Registration, Two-Room, Parking Available',
    utilities: '에어컨, 세탁기, 냉장고, 가스레인지, 옷장',
    description_kr: '서구청과 대형마트가 가까워 생활이 편리한 넓은 투룸입니다. 2인 거주 및 외국인 체류지 변경 신고가 가능합니다.',
    description_en: 'Spacious two-room unit near Seo-gu Office and supermarkets. Suitable for 2 residents with full ARC registration support.'
  },
  {
    id: 4, district: '북구', x: 56, y: 31,
    title: '북구 산격동 경북대학교 북문 유학생 풀옵션 원룸',
    neighborhood: '북구 산격동', subway: '경북대학교 북문 도보 3분', property_type: 'Studio',
    deposit: 300, monthly_rent: 40, maintenance_fee: 5, area_m2: 24.8,
    expat_tags: 'Student Friendly, English-Speaking Agent, KNU North Gate',
    utilities: '에어컨, 세탁기, 냉장고, 책상, 침대, Wi-Fi',
    description_kr: '경북대 북문 먹자골목과 도서관 도보 3분 거리의 유학생 선호 원룸입니다. 영문 임대차 계약서 제공이 가능합니다.',
    description_en: 'Student-friendly studio 3 mins walk from KNU North Gate. Bilingual English-Korean lease contract provided.'
  },
  {
    id: 5, district: '북구', x: 64, y: 34,
    title: '북구 복현동 영진전문대학교 정문 신축급 원룸',
    neighborhood: '북구 복현동', subway: '영진전문대학교 정문 도보 4분', property_type: 'Studio',
    deposit: 300, monthly_rent: 42, maintenance_fee: 6, area_m2: 25.0,
    expat_tags: 'Student Friendly, Newly Built, Security CCTV',
    utilities: '시스템에어컨, 드럼세탁기, 냉장고, 도어락, Wi-Fi',
    description_kr: '영진전문대 정문 바로 앞 신축급 건물로 현관 보안 및 CCTV가 완비되어 안전한 원룸입니다.',
    description_en: 'Modern studio right in front of Yeungjin University main gate, equipped with digital keypad entry and 24/7 CCTV.'
  },
  {
    id: 6, district: '달서구', x: 22, y: 67,
    title: '달서구 신당동 계명대 성서캠퍼스·계명대역 오피스텔',
    neighborhood: '달서구 신당동', subway: '대구 2호선 계명대역 도보 5분', property_type: 'Officetel',
    deposit: 500, monthly_rent: 45, maintenance_fee: 8, area_m2: 28.5,
    expat_tags: 'English-Speaking Agent, Subway 5-min, Keimyung Univ',
    utilities: '시스템에어컨, 빌트인냉장고, 세탁기, 인덕션, 엘리베이터',
    description_kr: '계명대 성서캠퍼스와 계명대역 도보 5분 거리의 깔끔한 오피스텔입니다. 엘리베이터 및 경비실이 있어 편리합니다.',
    description_en: 'Modern officetel 5 mins walk from Keimyung Univ. Seongseo Campus and Subway Line 2 with elevator and security desk.'
  },
  {
    id: 7, district: '남구', x: 47, y: 69,
    title: '남구 대명동 계명대 대명캠퍼스·영대병원역 원룸',
    neighborhood: '남구 대명동', subway: '대구 1호선 영대병원역 도보 6분', property_type: 'Studio',
    deposit: 200, monthly_rent: 33, maintenance_fee: 5, area_m2: 22.0,
    expat_tags: 'Budget Friendly, ARC Registration, Subway 6-min',
    utilities: '에어컨, 세탁기, 냉장고, 가스레인지, Wi-Fi',
    description_kr: '계명대 대명캠퍼스와 1호선 영대병원역 인근의 가성비 좋은 원룸입니다. 보증금 부담이 적고 전입신고 가능합니다.',
    description_en: 'Affordable studio near Keimyung Univ. Daemyeong Campus and Line 1 Station. Low deposit and ARC registration ready.'
  },
  {
    id: 8, district: '중구', x: 50, y: 52,
    title: '중구 삼덕동 반월당역·동성로 영어 소통 오피스텔',
    neighborhood: '중구 삼덕동', subway: '대구 1·2호선 반월당역 도보 4분', property_type: 'Officetel',
    deposit: 500, monthly_rent: 55, maintenance_fee: 9, area_m2: 29.7,
    expat_tags: 'English-Speaking Agent, City Center, Line 1 & 2 Transfer',
    utilities: '시스템에어컨, 드럼세탁기, 냉장고, 인덕션, Wi-Fi',
    description_kr: '대구 중심가 동성로와 반월당 환승역 도보 4분 거리 오피스텔입니다. 영어 소통이 가능한 중개사가 계약 전 과정을 안내합니다.',
    description_en: 'Prime downtown officetel 4 mins walk from Banwoldang Transfer Station (Lines 1 & 2). Full English assistance by licensed realtor.'
  }
];