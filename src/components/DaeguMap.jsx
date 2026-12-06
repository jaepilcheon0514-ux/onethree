import { MapPin } from 'lucide-react';

const ZONES = [
  { id: '북구', labelEn: 'Buk-gu', labelKr: '북구', path: 'M 42,12 L 74,14 L 78,44 L 46,44 Z' },
  { id: '서구', labelEn: 'Seo-gu', labelKr: '서구', path: 'M 18,38 L 44,38 L 44,60 L 22,60 Z' },
  { id: '중구', labelEn: 'Jung-gu', labelKr: '중구', path: 'M 45,45 L 58,45 L 58,59 L 45,59 Z' },
  { id: '달서구', labelEn: 'Dalseo-gu', labelKr: '달서구', path: 'M 10,61 L 42,61 L 40,86 L 12,84 Z' },
  { id: '남구', labelEn: 'Nam-gu', labelKr: '남구', path: 'M 43,60 L 60,60 L 58,82 L 42,82 Z' },
];

export default function DaeguMap({ listings, selectedDistrict, onSelectDistrict, onSelectListing, lang }) {
  return (
    <div className="bg-white rounded-xl border shadow-sm p-4 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="text-sm font-bold text-slate-800">
            {lang === 'EN' ? 'Daegu 5-District Interactive Map' : '대구 5개 구 매물 지도'}
          </h3>
          <p className="text-[11px] text-slate-500">
            {lang === 'EN' ? 'Click a district to filter or a pin to inspect' : '구역 클릭 시 필터링 · 핀 클릭 시 상세보기'}
          </p>
        </div>
        {selectedDistrict !== 'All' && (
          <button onClick={() => onSelectDistrict('All')} className="text-xs text-teal-700 font-semibold hover:underline">
            {lang === 'EN' ? 'Reset Map' : '전체 보기'}
          </button>
        )}
      </div>

      <div className="relative w-full aspect-[4/3] bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {ZONES.map((z) => {
            const active = selectedDistrict === z.id;
            return (
              <g key={z.id} onClick={() => onSelectDistrict(active ? 'All' : z.id)} className="cursor-pointer transition">
                <path
                  d={z.path}
                  fill={active ? '#0F766E' : '#FFFFFF'}
                  stroke="#94A3B8"
                  strokeWidth="0.8"
                  className="hover:fill-teal-50 transition-colors"
                />
              </g>
            );
          })}
          {/* 수성구 제외 영역 표시 */}
          <path d="M 60,46 L 90,46 L 88,84 L 60,82 Z" fill="#E2E8F0" stroke="#CBD5E1" strokeDasharray="2,2" strokeWidth="0.6" />
          <text x="74" y="65" textAnchor="middle" fontSize="3.2" fill="#94A3B8">
            {lang === 'EN' ? 'Suseong-gu (Excluded)' : '수성구 (제외)'}
          </text>
        </svg>

        {listings.map((item, idx) => {
          const left = item.x || 35 + ((idx * 13) % 30);
          const top = item.y || 35 + ((idx * 17) % 35);
          return (
            <button
              key={item.id}
              onClick={() => onSelectListing(item)}
              style={{ left: `${left}%`, top: `${top}%` }}
              title={item.title}
              className="absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center"
            >
              <span className="bg-teal-700 group-hover:bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md whitespace-nowrap transition">
                {item.deposit}/{item.monthly_rent}
              </span>
              <MapPin size={14} className="text-teal-800 group-hover:text-rose-600 -mt-0.5" />
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2">
        <span>* {lang === 'EN' ? 'Unit: 10k KRW (Deposit / Monthly)' : '단위: 만원 (보증금 / 월세)'}</span>
        <span className="text-teal-700 font-medium">{listings.length} {lang === 'EN' ? 'pins shown' : '개 매물 표시 중'}</span>
      </div>
    </div>
  );
}