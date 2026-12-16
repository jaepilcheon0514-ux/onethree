import React, { useState } from 'react'
import { Plane, MapPin, Plus, Trash2, ArrowUp, ArrowDown, Copy, Check, X, Clock, Train, Home } from 'lucide-react'

const UI_TEXT = {
  KR: {
    title: 'OneThree 한국 여행 동선 & 명소 가이드',
    subtitle: '도시별 추천 명소를 골라 나만의 여행 코스를 짜고, 근처 단기 숙소까지 바로 확인하세요.',
    spotsTitle: '추천 명소 & 핫플레이스',
    routeTitle: '내 여행 동선 플래너',
    emptyRoute: '좌측 명소 카드의 [+ 동선 담기]를 눌러 일정을 구성해보세요.',
    addSpot: '동선 담기',
    added: '담김',
    copyRoute: '동선 복사',
    copied: '복사됨!',
    findStay: '이 도시 단기숙소 보기',
    clearRoute: '비우기'
  },
  EN: {
    title: 'OneThree Korea Travel Route & Spots',
    subtitle: 'Pick top spots by city to build your itinerary and browse nearby short-term stays.',
    spotsTitle: 'Top Attractions & Local Spots',
    routeTitle: 'My Travel Itinerary',
    emptyRoute: 'Click [+ Add] on any spot to build your custom Korea route.',
    addSpot: 'Add',
    added: 'Added',
    copyRoute: 'Copy Route',
    copied: 'Copied!',
    findStay: 'Find Stays in This City',
    clearRoute: 'Clear'
  },
  VN: {
    title: 'Lịch trình Du lịch & Điểm đến Hàn Quốc',
    subtitle: 'Chọn điểm tham quan theo thành phố để lên lịch trình và tìm phòng ngắn hạn.',
    spotsTitle: 'Điểm đến nổi bật',
    routeTitle: 'Lịch trình của tôi',
    emptyRoute: 'Nhấn [+ Thêm] ở các địa điểm để tạo lịch trình.',
    addSpot: 'Thêm',
    added: 'Đã thêm',
    copyRoute: 'Sao chép',
    copied: 'Đã chép!',
    findStay: 'Xem phòng ngắn hạn tại đây',
    clearRoute: 'Xóa'
  },
  TH: {
    title: 'แผนที่ท่องเที่ยวและจัดเส้นทางเกาหลี',
    subtitle: 'เลือกสถานที่ยอดนิยมตามเมืองเพื่อวางแผนเที่ยวและดูที่พักระยะสั้น',
    spotsTitle: 'สถานที่แนะนำยอดฮิต',
    routeTitle: 'เส้นทางท่องเที่ยวของฉัน',
    emptyRoute: 'กด [+ เพิ่ม] เพื่อจัดตารางท่องเที่ยวของคุณ',
    addSpot: 'เพิ่ม',
    added: 'เพิ่มแล้ว',
    copyRoute: 'คัดลอกเส้นทาง',
    copied: 'คัดลอกแล้ว!',
    findStay: 'ดูที่พักในเมืองนี้',
    clearRoute: 'ล้าง'
  },
  CN: {
    title: 'OneThree 韩国自由行路线 & 景点指南',
    subtitle: '按城市挑选热门景点一键排期，并可直接查看附近短租房源。',
    spotsTitle: '人气景点与地标推荐',
    routeTitle: '我的旅行路线',
    emptyRoute: '点击左侧景点 [+ 加入路线] 即可自由编排行程。',
    addSpot: '加入路线',
    added: '已加入',
    copyRoute: '复制行程',
    copied: '已复制!',
    findStay: '查看该城市短租房源',
    clearRoute: '清空'
  },
  UZ: {
    title: 'Koreya Sayohat Yoʻnalishi va Joylar',
    subtitle: 'Shahar boʻyicha mashhur joylarni tanlab sayohat rejangizni tuzing va yaqin uylarni koʻring.',
    spotsTitle: 'Mashhur joylar',
    routeTitle: 'Mening sayohat rejam',
    emptyRoute: 'Reja tuzish uchun chapdagi joylarni [+ Qoʻshish] tugmasi bilan tanlang.',
    addSpot: 'Qoʻshish',
    added: 'Qoʻshildi',
    copyRoute: 'Nusxalash',
    copied: 'Nusxalandi!',
    findStay: 'Shu shahardagi uylarni koʻrish',
    clearRoute: 'Tozalash'
  }
}

const TRAVEL_DATA = [
  {
    cityKey: '서울',
    labels: { KR: '서울', EN: 'Seoul', VN: 'Seoul', TH: 'โซล', CN: '首尔', UZ: 'Seul' },
    spots: [
      {
        id: 'seoul-gyeongbok',
        time: '2h',
        transit: 'Line 3 Gyeongbokgung Stn',
        name: { KR: '경복궁 & 서촌 한옥마을', EN: 'Gyeongbokgung Palace & Seochon', VN: 'Cung Gyeongbokgung & Seochon', TH: 'พระราชวังคยองบกกุง', CN: '景福宫 & 西村韩屋', UZ: 'Gyeongbokgung saroyi' },
        tip: { KR: '오전 방문 추천 · 한복 착용 시 무료 입장', EN: 'Best in morning · Free entry in Hanbok', VN: 'Nên đi buổi sáng · Miễn phí vé nếu mặc Hanbok', TH: 'แนะนำช่วงเช้า · ใส่ชุดฮันบกเข้าฟรี', CN: '建议上午前往 · 穿韩服免门票', UZ: 'Ertalab boring · Hanbokda bepul' }
      },
      {
        id: 'seoul-hongdae',
        time: '3h',
        transit: 'Line 2 / AREX Hongik Univ.',
        name: { KR: '홍대 · 연남동 카페거리', EN: 'Hongdae & Yeonnam-dong', VN: 'Phố Hongdae & Yeonnam', TH: 'ฮงแด & ยอนนัมดง', CN: '弘大 & 延南洞商圈', UZ: 'Hongdae & Yeonnam' },
        tip: { KR: '버스킹 · 로컬 맛집 · 외국인 친화 거리', EN: 'Street music, trendy cafes & nightlife', VN: 'Âm nhạc đường phố, quán cafe & ẩm thực', TH: 'ดนตรีเปิดหมวก คาเฟ่ และสตรีทฟู้ด', CN: '街头表演、网红咖啡与美食街', UZ: 'Koʻcha musiqasi va kafelar' }
      },
      {
        id: 'seoul-seongsu',
        time: '2.5h',
        transit: 'Line 2 Seongsu Stn',
        name: { KR: '성수동 팝업 & 서울숲', EN: 'Seongsu-dong & Seoul Forest', VN: 'Seongsu-dong & Rừng Seoul', TH: 'ซองซูดง & ป่าโซล', CN: '圣水洞潮牌 & 首尔林', UZ: 'Seongsu va Seul oʻrmoni' },
        tip: { KR: '서울의 브루클린 · 편집샵 & 산책 코스', EN: 'Trendy pop-up stores & park walk', VN: 'Cửa hàng pop-up và công viên xanh', TH: 'ร้านป๊อปอัพสุดฮิปและสวนสาธารณะ', CN: '韩国最潮快闪店与城市公园', UZ: 'Zamonaviy doʻkonlar va bogʻ' }
      },
      {
        id: 'seoul-namsan',
        time: '2h',
        transit: 'Line 4 Myeongdong + Cable Car',
        name: { KR: '남산 서울타워 야경', EN: 'N Seoul Tower Night View', VN: 'Tháp Namsan Seoul', TH: 'หอคอยเอ็นโซลทาวเวอร์', CN: '南山首尔塔夜景', UZ: 'Namsan minorasi' },
        tip: { KR: '일몰 직전 방문 시 서울 야경 감상 최적', EN: 'Sunset timing gives panoramic city view', VN: 'Ngắm hoàng hôn và toàn cảnh Seoul', TH: 'ชมวิวพระอาทิตย์ตกและไฟเมืองยามค่ำ', CN: '日落时分登塔俯瞰首尔全景', UZ: 'Quyosh botishida ajoyib manzara' }
      }
    ]
  },
  {
    cityKey: '부산',
    labels: { KR: '부산', EN: 'Busan', VN: 'Busan', TH: 'ปูซาน', CN: '釜山', UZ: 'Busan' },
    spots: [
      {
        id: 'busan-haeundae',
        time: '3h',
        transit: 'Line 2 Haeundae Stn',
        name: { KR: '해운대 해수욕장 & 블루라인파크', EN: 'Haeundae Beach & Sky Capsule', VN: 'Bãi biển Haeundae & Tàu trên cao', TH: 'หาดแฮอุนแด & รถไฟปูซาน', CN: '海云台海滩 & 胶囊列车', UZ: 'Haeundae sohili' },
        tip: { KR: '해변 열차 타고 청사포까지 바다 뷰 동선', EN: 'Ride the coastal sky capsule to Cheongsapo', VN: 'Đi tàu ven biển ngắm cảnh đại dương', TH: 'นั่งรถไฟชมวิวทะเลเลียบชายฝั่ง', CN: '乘坐海岸胶囊小火车必打卡', UZ: 'Sohil poyezdida sayohat' }
      },
      {
        id: 'busan-gamcheon',
        time: '2h',
        transit: 'Line 1 Toseong Stn + Bus',
        name: { KR: '감천문화마을', EN: 'Gamcheon Culture Village', VN: 'Làng văn hóa Gamcheon', TH: 'หมู่บ้านวัฒนธรรมคัมชอน', CN: '甘川文化村', UZ: 'Gamcheon qishlogʻi' },
        tip: { KR: '파스텔 지붕 골목 포토존 & 기념품샵', EN: 'Colorful hillside village & photo spots', VN: 'Làng sắc màu nổi tiếng với nhiều góc chụp', TH: 'หมู่บ้านสีพาสเทลบนเนินเขา', CN: '韩国圣托里尼彩色阶梯小镇', UZ: 'Rang-barang uylar mahallasi' }
      },
      {
        id: 'busan-gwangalli',
        time: '2h',
        transit: 'Line 2 Gwangan Stn',
        name: { KR: '광안리 해변 & 드론쇼', EN: 'Gwangalli Beach & Bridge View', VN: 'Biển Gwangalli & Cầu Gwangan', TH: 'หาดควังอัลลี & สะพานควังอัน', CN: '广安里海水浴场 & 大桥夜景', UZ: 'Gwangalli koʻprigi' },
        tip: { KR: '저녁 해변 카페 & 광안대교 야경 추천', EN: 'Evening beach walk & Saturday drone show', VN: 'Dạo biển buổi tối ngắm cầu sáng đèn', TH: 'ชมวิวสะพานยามค่ำและโชว์โดรนวันเสาร์', CN: '夜晚看广安大桥灯光与周六无人机秀', UZ: 'Kechki koʻprik manzarasi' }
      }
    ]
  },
  {
    cityKey: '대구',
    labels: { KR: '대구', EN: 'Daegu', VN: 'Daegu', TH: 'แทกู', CN: '大邱', UZ: 'Daegu' },
    spots: [
      {
        id: 'daegu-dongseong',
        time: '2.5h',
        transit: 'Line 1·2 Banwoldang Stn',
        name: { KR: '동성로 & 근대골목 투어', EN: 'Dongseong-ro & Modern Alley', VN: 'Phố Dongseong-ro & Ngõ cổ', TH: 'ถนนทงซองโร & ตรอกประวัติศาสตร์', CN: '东城路商圈 & 近代胡同', UZ: 'Dongseong-ro markazi' },
        tip: { KR: '대구 중심 쇼핑·맛집 & 100년 근대 건축물', EN: 'Downtown shopping, local eats & heritage alley', VN: 'Mua sắm trung tâm và khám phá kiến trúc cổ', TH: 'แหล่งช้อปปิ้งและย่านประวัติศาสตร์', CN: '大邱市中心购物美食与百年建筑群', UZ: 'Savdo va tarixiy koʻchalar' }
      },
      {
        id: 'daegu-kim',
        time: '1.5h',
        transit: 'Line 2 Kyungpook Nat\'l Univ. Hosp.',
        name: { KR: '김광석 다시그리기길', EN: 'Kim Kwang-seok Street', VN: 'Con đường bích họa Kim Kwang-seok', TH: 'ถนนคิมกวังซอก', CN: '金光石壁画街', UZ: 'Kim Kwang-seok koʻchasi' },
        tip: { KR: '벽화 골목 산책 & 감성 소품샵', EN: 'Mural alley, acoustic cafes & photo spots', VN: 'Đường tranh tường nghệ thuật & cafe nhạc', TH: 'ถนนภาพวาดฝาผนังและคาเฟ่ดนตรี', CN: '文艺壁画墙与咖啡小店打卡地', UZ: 'Devoriy suratlar va kafelar' }
      },
      {
        id: 'daegu-suseong',
        time: '2h',
        transit: 'Line 3 Suseongmot Stn',
        name: { KR: '수성못 호수공원', EN: 'Suseong Lake Park', VN: 'Hồ Suseong', TH: 'สวนทะเลสาบซูซองมต', CN: '寿城池湖畔公园', UZ: 'Suseong koʻli bogʻi' },
        tip: { KR: '호수 둘레길 산책 & 오리배·야경 명소', EN: 'Lakeside trail, cafes & evening fountain', VN: 'Đi dạo quanh hồ và ngắm đài phun nước', TH: 'เดินเล่นริมทะเลสาบและชมน้ำพุดนตรี', CN: '湖畔散步与夜景餐厅聚集地', UZ: 'Koʻl boʻyida sayr' }
      }
    ]
  },
  {
    cityKey: '인천',
    labels: { KR: '인천', EN: 'Incheon', VN: 'Incheon', TH: 'อินชอน', CN: '仁川', UZ: 'Incheon' },
    spots: [
      {
        id: 'incheon-songdo',
        time: '2.5h',
        transit: 'Incheon Line 1 Central Park Stn',
        name: { KR: '송도 센트럴파크', EN: 'Songdo Central Park', VN: 'Công viên Trung tâm Songdo', TH: 'ซงโด เซ็นทรัลพาร์ค', CN: '松岛中央公园', UZ: 'Songdo markaziy bogʻi' },
        tip: { KR: '수상택시·카약 & 미래형 빌딩 스카이라인', EN: 'Waterway kayak, futuristic skyline & hanok village', VN: 'Chèo kayak giữa lòng thành phố hiện đại', TH: 'พายเรือคายัคชมวิวตึกทันสมัย', CN: '水上公园划船与现代城市天际线', UZ: 'Zamonaviy bogʻ va qayiq sayri' }
      },
      {
        id: 'incheon-china',
        time: '2h',
        transit: 'Line 1 Incheon Stn',
        name: { KR: '인천 차이나타운 & 송월동 동화마을', EN: 'Chinatown & Fairy Tale Village', VN: 'Phố Tàu & Làng cổ tích', TH: 'ไชน่าทาวน์ & หมู่บ้านเทพนิยาย', CN: '仁川中华街 & 童话村', UZ: 'Chinatown va ertak qishlogʻi' },
        tip: { KR: '원조 짜장면 맛집 & 컬러풀 포토스팟', EN: 'Historic Jajangmyeon & colorful street murals', VN: 'Thưởng thức mì tương đen & chụp ảnh', TH: 'ชิมจาจังมยอนต้นตำรับและหมู่บ้านสีสัน', CN: '炸酱面发源地与彩色童话壁画村', UZ: 'Jajangmyeon va ertak koʻchalari' }
      }
    ]
  },
  {
    cityKey: '제주',
    labels: { KR: '제주', EN: 'Jeju', VN: 'Jeju', TH: 'เชจู', CN: '济州', UZ: 'Jeju' },
    spots: [
      {
        id: 'jeju-seongsan',
        time: '2.5h',
        transit: 'Express Bus 111 / 211',
        name: { KR: '성산일출봉 (유네스코 세계유산)', EN: 'Seongsan Ilchulbong Sunrise Peak', VN: 'Đỉnh Seongsan Ilchulbong', TH: 'ปล่องภูเขาไฟซองซาน', CN: '城山日出峰', UZ: 'Seongsan Ilchulbong' },
        tip: { KR: '화산 분화구 트레킹 & 에메랄드 해안 절경', EN: 'Volcanic crater hike & ocean cliff panorama', VN: 'Leo núi lửa ngắm biển ngọc bích', TH: 'เดินขึ้นปากปล่องภูเขาไฟชมวิวทะเล', CN: '世界自然遗产火山口徒步', UZ: 'Vulqon krateri va dengiz manzarasi' }
      },
      {
        id: 'jeju-aewol',
        time: '2.5h',
        transit: 'Bus 202 (West Coast)',
        name: { KR: '애월 카페거리 & 협재 해수욕장', EN: 'Aewol Cafe Street & Hyeopjae Beach', VN: 'Phố cafe Aewol & Biển Hyeopjae', TH: 'ถนนคาเฟ่แฮวอล & หาดฮยอบแจ', CN: '涯月邑咖啡街 & 挟才海水浴场', UZ: 'Aewol kafelari va Hyeopjae' },
        tip: { KR: '현무암 해변 오션뷰 카페 & 투명 카약', EN: 'Oceanfront cafes & turquoise shallow waters', VN: 'Cafe hướng biển và bãi cát trắng tuyệt đẹp', TH: 'คาเฟ่ริมทะเลและน้ำทะเลสีฟ้าใส', CN: '果冻海玻璃船与绝美海景咖啡', UZ: 'Dengiz boʻyidagi kafelar' }
      }
    ]
  }
]

export default function TravelPlannerModal({ isOpen, onClose, lang = 'KR', onSelectCityListings }) {
  const [activeCity, setActiveCity] = useState('서울')
  const [routeIds, setRouteIds] = useState(['seoul-gyeongbok', 'seoul-hongdae'])
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  const t = UI_TEXT[lang] || UI_TEXT.EN
  const currentCityData = TRAVEL_DATA.find((c) => c.cityKey === activeCity) || TRAVEL_DATA[0]
  const allSpots = TRAVEL_DATA.flatMap((c) => c.spots.map((s) => ({ ...s, cityKey: c.cityKey, cityLabels: c.labels })))
  const routeSpots = routeIds.map((id) => allSpots.find((s) => s.id === id)).filter(Boolean)

  const toggleSpot = (id) => {
    setRouteIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const moveSpot = (index, dir) => {
    const target = index + dir
    if (target < 0 || target >= routeIds.length) return
    const copy = [...routeIds]
    const [picked] = copy.splice(index, 1)
    copy.splice(target, 0, picked)
    setRouteIds(copy)
  }

  const handleCopyRoute = async () => {
    if (routeSpots.length === 0) return
    const text = routeSpots
      .map((s, i) => `${i + 1}. [${s.cityLabels[lang] || s.cityLabels.EN}] ${s.name[lang] || s.name.EN} (${s.time} · ${s.transit})`)
      .join('\n')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      alert(text)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center z-[70] p-3 sm:p-5 overflow-y-auto" onClick={onClose}>
      <div className="bg-white text-slate-800 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="bg-gradient-to-r from-sky-700 to-teal-700 text-white px-5 py-4 flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <h2 className="text-base sm:text-lg font-extrabold flex items-center gap-2">
              <Plane size={20} className="text-amber-300 shrink-0" /> {t.title}
            </h2>
            <p className="text-xs text-sky-100 mt-0.5 truncate">{t.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white shrink-0"
            aria-label="Close travel planner"
          >
            <X size={18} />
          </button>
        </div>

        {/* City Tabs */}
        <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 overflow-x-auto shrink-0">
          <div className="flex items-center gap-1.5 shrink-0">
            {TRAVEL_DATA.map((c) => (
              <button
                key={c.cityKey}
                type="button"
                onClick={() => setActiveCity(c.cityKey)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition ${
                  activeCity === c.cityKey
                    ? 'bg-sky-700 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {c.labels[lang] || c.labels.EN}
              </button>
            ))}
          </div>

          {onSelectCityListings && (
            <button
              type="button"
              onClick={() => {
                onSelectCityListings(activeCity)
                onClose()
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-extrabold bg-teal-700 hover:bg-teal-800 text-white flex items-center gap-1.5 shrink-0 transition"
            >
              <Home size={13} /> {t.findStay}
            </button>
          )}
        </div>

        {/* Body: Left Attractions + Right Route Builder */}
        <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-4 flex-1 onethree-scroll">
          <div className="md:col-span-7 space-y-2.5">
            <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-wide">{t.spotsTitle}</h3>
            {currentCityData.spots.map((spot) => {
              const isAdded = routeIds.includes(spot.id)
              return (
                <div key={spot.id} className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2 hover:border-sky-400 transition">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-900">{spot.name[lang] || spot.name.EN}</h4>
                      <p className="text-xs text-slate-600 mt-0.5">{spot.tip[lang] || spot.tip.EN}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSpot(spot.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shrink-0 transition ${
                        isAdded
                          ? 'bg-sky-100 text-sky-800 border border-sky-200'
                          : 'bg-sky-700 hover:bg-sky-800 text-white'
                      }`}
                    >
                      {isAdded ? <Check size={12} /> : <Plus size={12} />}
                      {isAdded ? t.added : t.addSpot}
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 font-semibold">
                    <span className="flex items-center gap-1"><Clock size={11} className="text-sky-600" /> {spot.time}</span>
                    <span className="flex items-center gap-1"><Train size={11} className="text-teal-600" /> {spot.transit}</span>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="md:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-col justify-between space-y-3">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                  <MapPin size={14} className="text-sky-700" /> {t.routeTitle} ({routeSpots.length})
                </h3>
                {routeSpots.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setRouteIds([])}
                    className="text-[11px] font-semibold text-slate-400 hover:text-rose-600"
                  >
                    {t.clearRoute}
                  </button>
                )}
              </div>

              {routeSpots.length === 0 ? (
                <div className="bg-white border border-dashed border-slate-300 rounded-lg p-6 text-center text-xs text-slate-400">
                  {t.emptyRoute}
                </div>
              ) : (
                <div className="space-y-2">
                  {routeSpots.map((spot, idx) => (
                    <div key={spot.id} className="bg-white border border-slate-200 rounded-lg p-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-5 h-5 rounded-full bg-sky-700 text-white text-[10px] font-extrabold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">{spot.name[lang] || spot.name.EN}</p>
                          <p className="text-[10px] text-slate-500 truncate">{spot.cityLabels[lang] || spot.cityLabels.EN} · {spot.time}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button type="button" onClick={() => moveSpot(idx, -1)} className="p-1 text-slate-400 hover:text-slate-700" aria-label="Move up">
                          <ArrowUp size={12} />
                        </button>
                        <button type="button" onClick={() => moveSpot(idx, 1)} className="p-1 text-slate-400 hover:text-slate-700" aria-label="Move down">
                          <ArrowDown size={12} />
                        </button>
                        <button type="button" onClick={() => toggleSpot(spot.id)} className="p-1 text-slate-400 hover:text-rose-600" aria-label="Remove">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {routeSpots.length > 0 && (
              <button
                type="button"
                onClick={handleCopyRoute}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition"
              >
                {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                {copied ? t.copied : t.copyRoute}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
