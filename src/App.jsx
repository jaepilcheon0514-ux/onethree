import { useState, useEffect } from 'react';
import { DISTRICTS, MOCK_LISTINGS } from './data/mockListings.js';

const STORAGE_KEY = 'onethree_custom_listings';
const ZONES = [
  { id: '북구', path: 'M 42,12 L 74,14 L 78,44 L 46,44 Z' },
  { id: '서구', path: 'M 18,38 L 44,38 L 44,60 L 22,60 Z' },
  { id: '중구', path: 'M 45,45 L 58,45 L 58,59 L 45,59 Z' },
  { id: '달서구', path: 'M 10,61 L 42,61 L 40,86 L 12,84 Z' },
  { id: '남구', path: 'M 43,60 L 60,60 L 58,82 L 42,82 Z' },
];

export default function App() {
  const [lang, setLang] = useState('EN');
  const [mode, setMode] = useState('tenant');
  const [district, setDistrict] = useState('All');
  const [allListings, setAllListings] = useState(MOCK_LISTINGS);
  const [isLiveApi, setIsLiveApi] = useState(false);
  const [selected, setSelected] = useState(null);
  const [aiResult, setAiResult] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', neighborhood: '서구 원대동', subway: '', property_type: 'Studio',
    deposit: 300, monthly_rent: 40, maintenance_fee: 5, area_m2: 23.1,
    expat_tags: 'English-Speaking Agent, ARC Registration', description_kr: '', description_en: ''
  });

  useEffect(() => { loadListings(); }, []);

  async function loadListings() {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    try {
      const res = await fetch('/api/listings');
      if (!res.ok) throw new Error('Offline');
      const data = await res.json();
      const rows = Array.isArray(data) ? data : (data.listings || []);
      if (rows.length > 0) {
        setAllListings(rows);
        setIsLiveApi(true);
        return;
      }
    } catch {
      setIsLiveApi(false);
    }
    setAllListings([...saved, ...MOCK_LISTINGS]);
  }

  async function handleCreate(e) {
    e.preventDefault();
    const newItem = { ...form, id: Date.now(), district: form.neighborhood.split(' ')[0] || '서구' };
    try {
      const res = await fetch('/api/listings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem),
      });
      if (!res.ok) throw new Error('Offline');
    } catch {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      localStorage.setItem(STORAGE_KEY, JSON.stringify([newItem, ...saved]));
    }
    setMode('tenant');
    loadListings();
  }

  async function runAiHelper(type, item) {
    setAiLoading(true);
    setAiResult('');
    const endpoint = type === 'translate' ? '/api/ai/translate' : '/api/ai/explain';
    const payload = type === 'translate'
      ? { text: item.description_kr, targetLang: lang === 'EN' ? 'English' : 'Korean' }
      : { term: '보증금, 월세, 관리비, 외국인등록증(ARC)', text: item.description_kr };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Offline');
      const data = await res.json();
      const out = data.translated || data.explanation || data.result || data.response;
      if (!out) throw new Error('Empty');
      setAiResult(`[Local Ollama Live]\n${out}`);
    } catch {
      if (type === 'translate') {
        setAiResult(lang === 'EN' ? (item.description_en || item.description_kr) : `${item.description_kr}\n(EN: ${item.description_en || ''})`);
      } else {
        setAiResult(
          lang === 'EN'
            ? `• Deposit (${item.deposit}0k KRW / ~$${toUsd(item.deposit)}): Refundable security deposit.\n• Monthly Rent (${item.monthly_rent}0k KRW / ~$${toUsd(item.monthly_rent)}): Paid monthly.\n• ARC Registration: Official address registration supported within 14 days.`
            : `• 보증금 (${item.deposit}만원): 계약 만료 시 돌려받는 예치금입니다.\n• 월세 (${item.monthly_rent}만원) + 관리비 (${item.maintenance_fee || 5}만원): 매월 납부 비용입니다.\n• 외국인 체류지 변경신고(ARC): 입주 후 14일 이내 주소지 등록이 가능합니다.`
        );
      }
    } finally {
      setAiLoading(false);
    }
  }

  const filtered = district === 'All'
    ? allListings
    : allListings.filter((item) => (item.neighborhood || item.district || '').includes(district));

  const toUsd = (krwMan) => Math.round((Number(krwMan || 0) * 10000) / 1380);
  const toPyeong = (m2) => (Number(m2 || 0) / 3.3058).toFixed(1);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-white border-b sticky top-0 z-30 px-4 lg:px-8 py-3 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xl font-extrabold text-teal-700">🏠 OneThree</span>
            <span className="text-xs bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full font-semibold">Daegu</span>
            <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${isLiveApi ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
              {isLiveApi ? '● Live DB' : '● Demo Mode'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex bg-slate-100 p-1 rounded-lg text-xs font-semibold">
              {['EN', 'KR'].map((l) => (
                <button key={l} onClick={() => setLang(l)} className={`px-3 py-1 rounded ${lang === l ? 'bg-teal-700 text-white' : 'text-slate-600'}`}>{l}</button>
              ))}
            </div>
            <div className="flex bg-slate-100 p-1 rounded-lg text-xs font-semibold">
              <button onClick={() => setMode('tenant')} className={`px-3 py-1 rounded ${mode === 'tenant' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600'}`}>
                {lang === 'EN' ? 'Tenant' : '임차인'}
              </button>
              <button onClick={() => setMode('realtor')} className={`px-3 py-1 rounded ${mode === 'realtor' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600'}`}>
                {lang === 'EN' ? 'Realtor' : '중개사'}
              </button>
            </div>
          </div>
        </div>

        <nav className="max-w-7xl mx-auto flex gap-2 overflow-x-auto pt-3 mt-3 border-t">
          {DISTRICTS.map((d) => (
            <button key={d.key} onClick={() => setDistrict(d.key)} className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${district === d.key ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
              {lang === 'EN' ? d.en : d.kr}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-7xl mx-auto p-4 lg:p-6">
        {mode === 'realtor' ? (
          <form onSubmit={handleCreate} className="bg-white p-6 rounded-xl shadow-sm border max-w-xl mx-auto space-y-3">
            <h2 className="text-lg font-bold text-teal-800">+ {lang === 'EN' ? 'Register Daegu Listing' : '대구 매물 등록 (수성구 제외)'}</h2>
            <input required placeholder="매물 제목 (예: 서구 원대동 신축 원룸)" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="동네 (예: 서구 비산동)" value={form.neighborhood} onChange={(e) => setForm({ ...form, neighborhood: e.target.value })} className="border rounded-lg px-3 py-2 text-sm" />
              <input placeholder="역세권/대학가" value={form.subway} onChange={(e) => setForm({ ...form, subway: e.target.value })} className="border rounded-lg px-3 py-2 text-sm" />
              <input type="number" placeholder="보증금(만원)" value={form.deposit} onChange={(e) => setForm({ ...form, deposit: Number(e.target.value) })} className="border rounded-lg px-3 py-2 text-sm" />
              <input type="number" placeholder="월세(만원)" value={form.monthly_rent} onChange={(e) => setForm({ ...form, monthly_rent: Number(e.target.value) })} className="border rounded-lg px-3 py-2 text-sm" />
            </div>
            <textarea placeholder="한국어 상세 설명" value={form.description_kr} onChange={(e) => setForm({ ...form, description_kr: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" rows={2} />
            <textarea placeholder="English Description" value={form.description_en} onChange={(e) => setForm({ ...form, description_en: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" rows={2} />
            <button type="submit" className="w-full bg-teal-700 text-white py-2.5 rounded-lg font-semibold text-sm hover:bg-teal-800">
              {lang === 'EN' ? 'Publish Listing' : '매물 등록하기'}
            </button>
          </form>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 bg-white rounded-xl border shadow-sm p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-bold text-slate-800">{lang === 'EN' ? 'Daegu 5-District Map' : '대구 5개 구 매물 지도'}</h3>
                {district !== 'All' && (
                  <button onClick={() => setDistrict('All')} className="text-xs text-teal-700 font-semibold">{lang === 'EN' ? 'Reset' : '전체'}</button>
                )}
              </div>
              <div className="relative w-full aspect-[4/3] bg-slate-100 rounded-lg overflow-hidden border">
                <svg viewBox="0 0 100 100" className="w-full h-full">
                  {ZONES.map((z) => (
                    <path key={z.id} d={z.path} onClick={() => setDistrict(district === z.id ? 'All' : z.id)} fill={district === z.id ? '#0F766E' : '#FFFFFF'} stroke="#94A3B8" strokeWidth="0.8" className="cursor-pointer" />
                  ))}
                  <path d="M 60,46 L 90,46 L 88,84 L 60,82 Z" fill="#E2E8F0" stroke="#CBD5E1" strokeDasharray="2,2" strokeWidth="0.6" />
                  <text x="74" y="65" textAnchor="middle" fontSize="3.2" fill="#94A3B8">{lang === 'EN' ? 'Suseong-gu (Excluded)' : '수성구 (제외)'}</text>
                </svg>
                {filtered.map((item, idx) => (
                  <button key={item.id} onClick={() => { setSelected(item); setAiResult(''); }} style={{ left: `${item.x || 35 + ((idx * 13) % 30)}%`, top: `${item.y || 35 + ((idx * 17) % 35)}%` }} className="absolute -translate-x-1/2 -translate-y-1/2 bg-teal-700 hover:bg-rose-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                    {item.deposit}/{item.monthly_rent}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <h2 className="text-base font-bold text-slate-700">
                {lang === 'EN' ? `Available Rooms (${filtered.length})` : `대구 추천 매물 (${filtered.length}개)`}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filtered.map((item) => (
                  <div key={item.id} onClick={() => { setSelected(item); setAiResult(''); }} className="bg-white rounded-xl border shadow-sm hover:shadow-md transition cursor-pointer overflow-hidden flex flex-col justify-between">
                    <div className="h-32 bg-gradient-to-br from-teal-700 to-slate-800 p-3.5 text-white flex flex-col justify-between">
                      <span className="self-start text-[11px] bg-white/20 px-2.5 py-0.5 rounded-full">📍 {item.neighborhood}</span>
                      <div className="text-base font-bold">
                        {item.deposit}/{item.monthly_rent}만원 <span className="text-[11px] font-normal opacity-90">(~${toUsd(item.deposit)} / ${toUsd(item.monthly_rent)}/mo)</span>
                      </div>
                    </div>
                    <div className="p-3.5 space-y-1.5">
                      <h3 className="font-bold text-sm text-slate-800 line-clamp-1">{item.title}</h3>
                      <p className="text-xs text-slate-500">{item.subway} · {item.area_m2}m² ({toPyeong(item.area_m2)}평)</p>
                      <p className="text-xs text-slate-600 line-clamp-2">{lang === 'EN' ? (item.description_en || item.description_kr) : item.description_kr}</p>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {(item.expat_tags || '').split(',').filter(Boolean).slice(0, 2).map((tag, i) => (
                          <span key={i} className="text-[10px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded font-medium">{tag.trim()}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {selected && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex justify-between items-start gap-2">
              <div>
                <span className="text-xs font-semibold text-teal-700">{selected.neighborhood} · {selected.property_type}</span>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">{selected.title}</h3>
              </div>
              <button onClick={() => setSelected(null)} className="px-2 py-1 text-slate-500 hover:text-slate-800 font-bold">✕</button>
            </div>
            <div className="bg-slate-50 p-3.5 rounded-xl text-sm space-y-1.5 border">
              <p><strong>{lang === 'EN' ? 'Deposit / Monthly:' : '보증금 / 월세:'}</strong> {selected.deposit} / {selected.monthly_rent}만원 (~${toUsd(selected.deposit)} / ${toUsd(selected.monthly_rent)}/mo)</p>
              <p><strong>{lang === 'EN' ? 'Size / Transit:' : '면적 / 위치:'}</strong> {selected.area_m2}m² ({toPyeong(selected.area_m2)}평) · {selected.subway}</p>
              <p className="text-slate-600 pt-1 text-xs">{lang === 'EN' ? (selected.description_en || selected.description_kr) : selected.description_kr}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => runAiHelper('translate', selected)} className="flex-1 bg-teal-700 text-white py-2.5 rounded-lg text-xs font-semibold hover:bg-teal-800">
                {lang === 'EN' ? 'AI Translate KR→EN' : 'AI 한·영 번역'}
              </button>
              <button onClick={() => runAiHelper('explain', selected)} className="flex-1 bg-slate-800 text-white py-2.5 rounded-lg text-xs font-semibold hover:bg-slate-900">
                {lang === 'EN' ? 'Explain Lease Terms' : '임대차 용어 해설'}
              </button>
            </div>
            {(aiLoading || aiResult) && (
              <div className="bg-teal-50 border border-teal-200 rounded-xl p-3.5 text-xs text-slate-800 whitespace-pre-wrap max-h-44 overflow-y-auto">
                {aiLoading ? 'Analyzing...' : aiResult}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}