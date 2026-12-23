import { DISTRICTS, MOCK_LISTINGS } from './mockListings'

export const KOREA_DATA = {
  districts: DISTRICTS,
  listings: MOCK_LISTINGS
}

// 빈 데이터 시나리오를 위한 emptyListings() 함수
export const emptyListings = () => ({
  districts: DISTRICTS.map(d => ({ ...d, count: 0 })),
  listings: []
})

// localStorage 에 mock 데이터 저장 및 로드
export const saveMockDataToStorage = (data) => {
  localStorage.setItem('korea_listings', JSON.stringify(data))
}

export const loadMockDataFromStorage = () => {
  const saved = localStorage.getItem('korea_listings')
  return saved ? JSON.parse(saved) : KOREA_DATA
}

export const resetMockDataToDefault = () => {
  saveMockDataToStorage(KOREA_DATA)
}

// nationwide mock data for KoreaMap & listings feed (서울, 경기·인천, 부산, 대구, 광주, 제주 등)
export const nationwideMockListings = [
  // 서울 - 홍대 지역
  { id: 'S1', title: '홍대 앞 아파트 · 영어 가이드 중개사', district: '홍대', neighborhood: '성북구', area_m2: 48.5, deposit: 100, monthly_rent: 35, maintenance_fee: 10, expat_tags: ['English', 'ARC'], status: 'Available' },
  // 서울 - 강남 지역
  { id: 'S2', title: '강남역 빌라 · 풀옵션 단기간 임대', district: '강남', neighborhood: '강남구', area_m2: 36.2, deposit: 80, monthly_rent: 45, maintenance_fee: 12, expat_tags: ['Full Option', 'Short-Term'], status: 'Available' },
  // 서울 - 이태원 지역
  { id: 'S3', title: '이태원 스톨라 · 외국인 전용 관리', district: '이태원', neighborhood: '영등포구', area_m2: 30.5, deposit: 90, monthly_rent: 42, maintenance_fee: 11, expat_tags: ['English'], status: 'Available' },
  
  // 경기 송도
  { id: 'G1', title: '인천 송도 인터내셔널 시티 · 호캉스 가능', district: '송도', neighborhood: '남동구', area_m2: 72.0, deposit: 450, monthly_rent: 850, maintenance_fee: 60, expat_tags: ['English', 'Short-Term'], status: 'Available' },
  
  // 부산 해운대
  { id: 'B1', title: '부산 해운대 · 해변 뷰 furnished apartment', district: '해운대', neighborhood: '영도구', area_m2: 40.3, deposit: 70, monthly_rent: 38, maintenance_fee: 9, expat_tags: ['English'], status: 'Available' },
  
  // 대구 서구 (현재 지역)
  { id: 'D1', title: '대구 서구 반월당 · 단기간 임대 가능', district: '서구', neighborhood: '서구', area_m2: 50.8, deposit: 60, monthly_rent: 30, maintenance_fee: 7, expat_tags: ['Short-Term'], status: 'Available' },
  { id: 'D2', title: '대구 달서구 · 영어 중개사 안내', district: '달서구', neighborhood: '달서구', area_m2: 55.0, deposit: 65, monthly_rent: 32, maintenance_fee: 8, expat_tags: ['English'], status: 'Available' },
  
  // 대전, 광주 등 추가 지역 (모의 데이터)
  { id: 'T1', title: '대전 서구 · 호캉스 전용 숙소', district: '대전', neighborhood: '서구', area_m2: 45.0, deposit: 75, monthly_rent: 36, maintenance_fee: 9, expat_tags: ['Short-Term'], status: 'Available' },
  { id: 'G2', title: '광주 서구 · 외국인 등록 대행 제공', district: '광주', neighborhood: '서구', area_m2: 48.0, deposit: 70, monthly_rent: 35, maintenance_fee: 9, expat_tags: ['ARC'], status: 'Available' },
  { id: 'J1', title: '제주도 · 호캉스 전용 villa(풀옵션)', district: '제주', neighborhood: '서귀포시', area_m2: 90.0, deposit: 300, monthly_rent: 450, maintenance_fee: 50, expat_tags: ['English', 'Short-Term'], status: 'Available' }
]

// export default KOREA_DATA
// OneThree - 대한민국 전국 주요 도시 12 개 매물 데이터
export const KOREA_DISTRICTS = [
  { key: 'all', kr: '전국', en: 'Nationwide', avgDeposit: 380, avgRent: 45 },
  { key: 'seoul-hongdae', kr: '서울 홍대/연남', en: 'Seoul Hongdae/Yeonnam', avgDeposit: 280, avgRent: 55 },
  { key: 'seoul-itaewon', kr: '서울 이태원', en: 'Seoul Itaewon', avgDeposit: 350, avgRent: 60 },
  { key: 'seoul-gangnam', kr: '서울 강남역', en: 'Seoul Gangnam', avgDeposit: 400, avgRent: 70 },
  { key: 'seoul-sungsu', kr: '서울 성수동', en: 'Seoul Sungsu-dong', avgDeposit: 320, avgRent: 65 },
  { key: 'incheon-sendoo', kr: '인천 송도국제도시', en: 'Incheon Sendoo', avgDeposit: 450, avgRent: 50 },
  { key: 'suwon-yeongtong', kr: '수원 영통', en: 'Suwon Yeongtong', avgDeposit: 380, avgRent: 52 },
  { key: 'busan-haundae', kr: '부산 해운대', en: 'Busan Haeundae', avgDeposit: 400, avgRent: 58 },
  { key: 'busan-seomyeon', kr: '부산 서면', en: 'Busan Seomyeon', avgDeposit: 360, avgRent: 55 },
  { key: 'daegu-seo-gu', kr: '대구 서구 (원대·비산)', en: 'Daegu Seo-gu', avgDeposit: 300, avgRent: 40 },
  { key: 'daegu-buk-gu', kr: '대구 북구 (경북대)', en: 'Daegu Buk-gu', avgDeposit: 320, avgRent: 45 },
  { key: 'daegu-jung-gu', kr: '대구 중구 (반월당)', en: 'Daegu Jung-gu', avgDeposit: 380, avgRent: 50 },
  { key: 'daejeon-yuseong', kr: '대전 유성구', en: 'Daejeon Yuseong', avgDeposit: 280, avgRent: 42 },
  { key: 'jeju-yeondong', kr: '제주 연동', en: 'Jeju Yeondong', avgDeposit: 350, avgRent: 48 },
];

const INTERIOR_IMAGE_IDS = [
  'photo-1522708323590-d24dbb6b0267', // 원룸
  'photo-1493809842364-78817add7ffb', // 따뜻한 조명
  'photo-1536376072261-38c75010e6c9', // 현대적
  'photo-1484154218962-a1c002085d2f', // 오피스텔 1
  'photo-1493800667732-a076e6d54ae9', // 오피스텔 2
  'photo-1554995207-c18c203602cb', // 오피스텔 3
  'photo-1512917774080-9991f1c4c750', // 아파트 1
  'photo-1502672260266-1c1ef2d93688', // 아파트 2
  'photo-1522771753735-4a501666ed2e'  // 아파트 3
];

const buildUnsplashUrl = (photoId) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=800&q=80`;

const RAW_KOREA_LISTINGS = [
  { id: 'seoul-gangnam-01', district: '서울 강남역', city: '서울', neighborhood: '강남구 역삼동 823', subway: '강남역 도보 4분', property_type: 'Officetel', transaction_type: '월세', roomCount: '오피스텔', deposit: 500, monthly_rent: 85, maintenance_fee: 14, area_m2: 27.2, floor: '12층 / 18층', direction: '남향', moveInDate: '즉시입주 가능', boostTier: 'super_top', isVerifiedOwner: true, safetyScore: 98, views: 412, location_coords: { lat: 37.4980, lng: 127.0276 }, tags: ['English-Speaking Agent', 'ARC 전입신고', 'Full Option', 'Escrow Ready'], interior_images: [INTERIOR_IMAGE_IDS[4], INTERIOR_IMAGE_IDS[2], INTERIOR_IMAGE_IDS[5]], description_kr: '강남역 테헤란로 인근 보안 우수한 풀옵션 오피스텔입니다. 등기부 무결성 검증 및 OneThree 에스크로 즉시 계약 가능합니다.', description_en: 'Modern full-option officetel 4 mins walk from Gangnam Station. Verified registry & OneThree Escrow instant booking ready.' },
  { id: 'seoul-hannam-vip', district: '서울 용산·한남', city: '서울', neighborhood: '용산구 한남대로 91', subway: '한남역 도보 5분', property_type: 'Apartment', transaction_type: '월세', roomCount: '투룸', deposit: 2000, monthly_rent: 155, maintenance_fee: 18, area_m2: 52.4, floor: '9층 / 15층', direction: '남향', moveInDate: '즉시입주 가능', boostTier: 'super_top', isVipExclusive: true, isVerifiedOwner: true, safetyScore: 99, views: 628, location_coords: { lat: 37.5356, lng: 127.0028 }, tags: ['VIP Exclusive', 'English-Speaking Agent', 'ARC 전입신고', 'Full Option', 'Escrow Ready'], interior_images: [INTERIOR_IMAGE_IDS[6], INTERIOR_IMAGE_IDS[7], INTERIOR_IMAGE_IDS[2]], description_kr: '[시크릿 급매 · VIP 단독] 한남동 남산 조망 하이엔드 투룸 레지던스. 시세 대비 월 25만원 저렴한 비공개 매물이며 컨시어지 계약 지원됩니다.', description_en: '[VIP Off-Market] High-end Namsan-view 2BR residence in Hannam-dong. Priced 14% below market with concierge escrow.' },
  { id: 'seoul-seongsu-vip', district: '서울 성수동', city: '서울', neighborhood: '성동구 서울숲2길 32', subway: '서울숲역 도보 3분', property_type: 'Officetel', transaction_type: '전세', roomCount: '투룸', deposit: 2400, monthly_rent: 0, maintenance_fee: 12, area_m2: 41.8, floor: '7층 / 12층', direction: '남동향', moveInDate: '2주 이내 협의', boostTier: 'featured', isVipExclusive: true, isVerifiedOwner: true, safetyScore: 97, views: 504, location_coords: { lat: 37.5446, lng: 127.0439 }, tags: ['VIP Exclusive', 'English-Speaking Agent', 'ARC 전입신고', 'Full Option'], interior_images: [INTERIOR_IMAGE_IDS[7], INTERIOR_IMAGE_IDS[5], INTERIOR_IMAGE_IDS[8]], description_kr: '[VIP 선공개] 서울숲 바로 앞 신축 복층형 투룸 전세. 전세보증보험 100% 가입 가능, 융자 제로 안심 등기 매물입니다.', description_en: '[VIP Early Access] Brand-new duplex 2BR next to Seoul Forest. 0% mortgage lien, 100% deposit insurance eligible.' },
  { id: 'seoul-hongdae-01', district: '서울 홍대/연남', city: '서울', neighborhood: '홍대입구 연남로 75', subway: '홍대입구역 도보 3분', property_type: 'Studio', transaction_type: '월세', roomCount: '원룸', deposit: 220, monthly_rent: 45, maintenance_fee: 8, area_m2: 19.5, floor: '4층 / 5층', direction: '남향', moveInDate: '즉시입주 가능', boostTier: 'featured', isVerifiedOwner: true, safetyScore: 95, views: 348, location_coords: { lat: 37.5602, lng: 126.9280 }, tags: ['English-Speaking Agent', 'ARC 전입신고', 'Full Option', 'Escrow Ready'], interior_images: [INTERIOR_IMAGE_IDS[0], INTERIOR_IMAGE_IDS[4], INTERIOR_IMAGE_IDS[6]], description_kr: '홍대입구 연남로 분위기 있는 풀옵션 원룸입니다. ARC 전입신고 및 에스크로 가계약 즉시 가능합니다.', description_en: 'Cozy full-option studio near Hongdae & Yeonnam. ARC registration & instant escrow supported.' },
  { id: 'seoul-hongdae-02', district: '서울 홍대/연남', city: '서울', neighborhood: '연남동 123', subway: '홍대입구역 도보 5분', property_type: 'Apartment', transaction_type: '전세', roomCount: '투룸', deposit: 1500, monthly_rent: 20, maintenance_fee: 10, area_m2: 28.0, floor: '3층 / 6층', direction: '남동향', moveInDate: '즉시입주 가능', safetyScore: 93, views: 215, location_coords: { lat: 37.5610, lng: 126.9290 }, tags: ['English-Speaking Agent', 'Full Option', 'ARC 전입신고'], interior_images: [INTERIOR_IMAGE_IDS[1], INTERIOR_IMAGE_IDS[5], INTERIOR_IMAGE_IDS[3]], description_kr: '연남동 경의선 숲길 인근 감성 투룸입니다.', description_en: 'Yeonnam-dong stylish two-room apartment near Gyeongui Line Forest Park.' },
  { id: 'seoul-itaewon-01', district: '서울 이태원', city: '서울', neighborhood: '이태원로 25가길 12', subway: '이태원역 도보 2분', property_type: 'Officetel', transaction_type: '월세', roomCount: '오피스텔', deposit: 350, monthly_rent: 68, maintenance_fee: 15, area_m2: 24.0, floor: '6층 / 10층', direction: '남향', moveInDate: '즉시입주 가능', isVerifiedOwner: true, safetyScore: 94, views: 289, location_coords: { lat: 37.5243, lng: 126.9976 }, tags: ['English-Speaking Agent', 'ARC 전입신고', 'Full Option'], interior_images: [INTERIOR_IMAGE_IDS[2], INTERIOR_IMAGE_IDS[0], INTERIOR_IMAGE_IDS[4]], description_kr: '이태원역 도보 2분 거리 외국인 친화 오피스텔입니다.', description_en: 'Expat-friendly officetel 2 mins from Itaewon Station.' },
  { id: 'seoul-sungsu-01', district: '서울 성수동', city: '서울', neighborhood: '성수동 783번길 25', subway: '성수역 도보 3분', property_type: 'Studio', transaction_type: '월세', roomCount: '원룸', deposit: 280, monthly_rent: 55, maintenance_fee: 10, area_m2: 22.0, floor: '5층 / 7층', direction: '동향', moveInDate: '즉시입주 가능', safetyScore: 92, views: 274, location_coords: { lat: 37.5496, lng: 127.0508 }, tags: ['English-Speaking Agent', 'Full Option'], interior_images: [INTERIOR_IMAGE_IDS[1], INTERIOR_IMAGE_IDS[6], INTERIOR_IMAGE_IDS[0]], description_kr: '성수동 로프트 감성 풀옵션 원룸입니다.', description_en: 'Seongsu-dong loft-style studio near Seongsu Station.' },
  { id: 'incheon-sendoo-01', district: '인천 송도국제도시', city: '인천', neighborhood: '송도대로 785번길 203', subway: '송도역·인천대입구역 도보 4분', property_type: 'Apartment', transaction_type: '월세', roomCount: '투룸', deposit: 480, monthly_rent: 52, maintenance_fee: 18, area_m2: 36.0, floor: '15층 / 28층', direction: '남향', moveInDate: '즉시입주 가능', isVerifiedOwner: true, safetyScore: 96, views: 198, location_coords: { lat: 37.4589, lng: 126.7058 }, tags: ['English-Speaking Agent', 'ARC 전입신고', 'Full Option'], interior_images: [INTERIOR_IMAGE_IDS[3], INTERIOR_IMAGE_IDS[4], INTERIOR_IMAGE_IDS[2]], description_kr: '송도국제도시 글로벌 캠퍼스 인근 현대식 투룸입니다.', description_en: 'Modern two-room in Songdo International City.' },
  { id: 'suwon-yeongtong-01', district: '수원 영통', city: '경기', neighborhood: '경희로 45번길 22', subway: '경희대·영통역 도보 3분', property_type: 'Officetel', transaction_type: '월세', roomCount: '원룸', deposit: 380, monthly_rent: 50, maintenance_fee: 12, area_m2: 26.0, floor: '8층 / 14층', direction: '남동향', moveInDate: '즉시입주 가능', safetyScore: 93, views: 164, location_coords: { lat: 37.2635, lng: 127.0284 }, tags: ['English-Speaking Agent', 'Full Option'], interior_images: [INTERIOR_IMAGE_IDS[5], INTERIOR_IMAGE_IDS[1], INTERIOR_IMAGE_IDS[6]], description_kr: '경희대 국제캠퍼스 인근 오피스텔입니다.', description_en: 'Kyung Hee Univ. International Campus officetel.' },
  { id: 'busan-haundae-01', district: '부산 해운대', city: '부산', neighborhood: '해운대 해변로 68', subway: '해운대역 도보 5분', property_type: 'Apartment', transaction_type: '월세', roomCount: '투룸', deposit: 420, monthly_rent: 60, maintenance_fee: 15, area_m2: 30.0, floor: '19층 / 32층', direction: '남향', moveInDate: '즉시입주 가능', boostTier: 'featured', isVerifiedOwner: true, safetyScore: 96, views: 372, location_coords: { lat: 35.1626, lng: 129.1604 }, tags: ['English-Speaking Agent', 'Short-Term', 'Full Option', 'Escrow Ready'], interior_images: [INTERIOR_IMAGE_IDS[4], INTERIOR_IMAGE_IDS[3], INTERIOR_IMAGE_IDS[5]], description_kr: '해운대 해변 오션뷰 도보권 풀옵션 투룸입니다.', description_en: 'Haeundae ocean-view beach-side furnished two-room apartment.' },
  { id: 'busan-marine-vip', district: '부산 해운대 마린시티', city: '부산', neighborhood: '해운대구 마린시티2로 38', subway: '동백역 도보 6분', property_type: 'Apartment', transaction_type: '월세', roomCount: '아파트', deposit: 1500, monthly_rent: 125, maintenance_fee: 20, area_m2: 64.0, floor: '27층 / 42층', direction: '남향', moveInDate: '즉시입주 가능', boostTier: 'super_top', isVipExclusive: true, isVerifiedOwner: true, safetyScore: 98, views: 486, location_coords: { lat: 35.1558, lng: 129.1444 }, tags: ['VIP Exclusive', 'English-Speaking Agent', 'ARC 전입신고', 'Full Option'], interior_images: [INTERIOR_IMAGE_IDS[8], INTERIOR_IMAGE_IDS[6], INTERIOR_IMAGE_IDS[3]], description_kr: '[VIP 오션뷰 단독] 광안대교 파노라마 오션뷰 마린시티 럭셔리 아파트. 글로벌 기업 주재원·장기 체류자 강력 추천.', description_en: '[VIP Ocean Panorama] Marine City luxury apartment overlooking Gwangan Bridge. Ideal for global executives.' },
  { id: 'busan-seomyeon-01', district: '부산 서면', city: '부산', neighborhood: '중앙대로 345', subway: '서면역 도보 5분', property_type: 'Officetel', transaction_type: '전세', roomCount: '원룸', deposit: 360, monthly_rent: 58, maintenance_fee: 14, area_m2: 23.0, floor: '10층 / 16층', direction: '서향', moveInDate: '즉시입주 가능', safetyScore: 91, views: 154, location_coords: { lat: 35.1578, lng: 129.0595 }, tags: ['English-Speaking Agent'], interior_images: [INTERIOR_IMAGE_IDS[2], INTERIOR_IMAGE_IDS[4], INTERIOR_IMAGE_IDS[0]], description_kr: '부산 서면 중심가 오피스텔입니다.', description_en: 'Busan Seomyeon downtown officetel.' },
  { id: 'daegu-seo-gu-01', district: '대구 서구 (원대·비산)', city: '대구', neighborhood: '서구 원대동 제3산업단지', subway: '원대역 도보 5분', property_type: 'Studio', transaction_type: '월세', roomCount: '원룸', deposit: 200, monthly_rent: 35, maintenance_fee: 5, area_m2: 23.1, floor: '3층 / 4층', direction: '남향', moveInDate: '즉시입주 가능', safetyScore: 95, views: 142, location_coords: { lat: 35.8796, lng: 128.5746 }, tags: ['English-Speaking Agent', 'ARC 전입신고'], interior_images: [INTERIOR_IMAGE_IDS[0], INTERIOR_IMAGE_IDS[6], INTERIOR_IMAGE_IDS[1]], description_kr: '원대역 및 제3산업단지 인근 가성비 원룸입니다.', description_en: 'Wondae-dong affordable studio near 3rd Industrial Complex.' },
  { id: 'daegu-buk-gu-01', district: '대구 북구 (경북대)', city: '대구', neighborhood: '북구 산격동 경북대학교 북문', subway: '경북대 북문 도보 3분', property_type: 'Studio', transaction_type: '월세', roomCount: '원룸', deposit: 300, monthly_rent: 40, maintenance_fee: 5, area_m2: 24.8, floor: '4층 / 5층', direction: '남향', moveInDate: '즉시입주 가능', isVerifiedOwner: true, safetyScore: 96, views: 210, location_coords: { lat: 35.8935, lng: 128.6095 }, tags: ['English-Speaking Agent', 'ARC 전입신고', 'Full Option'], interior_images: [INTERIOR_IMAGE_IDS[1], INTERIOR_IMAGE_IDS[0], INTERIOR_IMAGE_IDS[3]], description_kr: '경북대학교 북문 유학생 선호 풀옵션 원룸입니다.', description_en: 'KNU North Gate student-friendly full-option studio.' },
  { id: 'daegu-dalseo-01', district: '대구 달서구 (계명대)', city: '대구', neighborhood: '달서구 신당동 계명대 성서캠퍼스', subway: '계명대역 도보 5분', property_type: 'Officetel', transaction_type: '월세', roomCount: '원룸', deposit: 300, monthly_rent: 43, maintenance_fee: 7, area_m2: 26.4, floor: '5층 / 9층', direction: '남동향', moveInDate: '즉시입주 가능', safetyScore: 94, views: 178, location_coords: { lat: 35.8554, lng: 128.4875 }, tags: ['English-Speaking Agent', 'ARC 전입신고', 'Full Option'], interior_images: [INTERIOR_IMAGE_IDS[5], INTERIOR_IMAGE_IDS[2], INTERIOR_IMAGE_IDS[0]], description_kr: '계명대학교 성서캠퍼스와 계명대역 도보 5분 거리 풀옵션 원룸입니다.', description_en: 'Keimyung Univ. Seongseo Campus studio 5 mins from Keimyung Univ. Station.' },
  { id: 'daegu-jung-gu-01', district: '대구 중구 (반월당)', city: '대구', neighborhood: '중구 삼덕동 동성로', subway: '반월당역 도보 4분', property_type: 'Officetel', transaction_type: '월세', roomCount: '오피스텔', deposit: 500, monthly_rent: 55, maintenance_fee: 9, area_m2: 29.7, floor: '11층 / 17층', direction: '남향', moveInDate: '즉시입주 가능', safetyScore: 95, views: 192, location_coords: { lat: 35.8671, lng: 128.6066 }, tags: ['English-Speaking Agent', 'Full Option'], interior_images: [INTERIOR_IMAGE_IDS[5], INTERIOR_IMAGE_IDS[2], INTERIOR_IMAGE_IDS[3]], description_kr: '반월당 환승역 도보 4분 거리 오피스텔입니다.', description_en: 'Banwoldang transfer station officetel.' },
  { id: 'daejeon-yuseong-01', district: '대전 유성구', city: '대전', neighborhood: '유성대로 394번길', subway: '유성온천역 도보 6분', property_type: 'Apartment', transaction_type: '전세', roomCount: '투룸', deposit: 280, monthly_rent: 42, maintenance_fee: 10, area_m2: 35.0, floor: '6층 / 12층', direction: '남향', moveInDate: '즉시입주 가능', safetyScore: 94, views: 131, location_coords: { lat: 36.3534, lng: 127.3475 }, tags: ['English-Speaking Agent', 'ARC 전입신고'], interior_images: [INTERIOR_IMAGE_IDS[6], INTERIOR_IMAGE_IDS[5], INTERIOR_IMAGE_IDS[4]], description_kr: '대덕연구단지 인근 투룸 아파트입니다.', description_en: 'Daedeok R&D complex two-room apartment.' },
  { id: 'jeju-yeondong-01', district: '제주 연동', city: '제주', neighborhood: '연천로 165번길', subway: '제주공항 차량 10분', property_type: 'Studio', transaction_type: '단기임대', roomCount: '원룸', deposit: 150, monthly_rent: 48, maintenance_fee: 8, area_m2: 21.0, floor: '4층 / 6층', direction: '남향', moveInDate: '즉시입주 가능', safetyScore: 92, views: 247, location_coords: { lat: 33.4890, lng: 126.4983 }, tags: ['English-Speaking Agent', 'Short-Term', 'No Guarantor'], interior_images: [INTERIOR_IMAGE_IDS[3], INTERIOR_IMAGE_IDS[4], INTERIOR_IMAGE_IDS[0]], description_kr: '제주 연동 단기임대·워케이션 가능 풀옵션 원룸입니다.', description_en: 'Jeju Yeon-dong workation & short-term studio.' }
];

export const KOREA_LISTINGS = RAW_KOREA_LISTINGS.map((item) => {
  const images = (item.interior_images || []).map(buildUnsplashUrl);
  return {
    ...item,
    images,
    image_url: images[0] || buildUnsplashUrl(INTERIOR_IMAGE_IDS[0])
  };
});

export default KOREA_LISTINGS;