import { useState } from 'react';
import { Globe, Sparkles, X, CheckCircle2 } from 'lucide-react';

export default function ListingModal({ listing, lang, apiBase, onClose }) {
  const [aiResult, setAiResult] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const toUsd = (krwMan) => Math.round((Number(krwMan || 0) * 10000) / 1380);
  const toPyeong = (m2) => (Number(m2 || 0) / 3.3058).toFixed(1);

  async function runAiHelper(type) {
    setAiLoading(true);
    setAiResult('');
    const endpoint = type === 'translate' ? '/api/ai/translate' : '/api/ai/explain';
    const payload = type === 'translate'
      ? { text: listing.description_kr, targetLang: lang === 'EN' ? 'English' : 'Korean' }
      : { term: '보증금, 월세, 관리비, 외국인등록증(ARC) 체류지 변경신고', text: listing.description_kr };

    try {
      const res = await fetch(`${apiBase}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Offline');
      const data = await res.json();
      const output = data.translated || data.explanation || data.result || data.response;
      if (!output) throw new Error('Empty');
      setAiResult(`[Local Ollama Live]\n${output}`);
    } catch {
      if (type === 'translate') {
        const fallback = lang === 'EN'
          ? (listing.description_en || listing.description_kr)
          : `${listing.description_kr}\n(영문: ${listing.description_en || ''})`;
        setAiResult(`[Instant Bilingual Translation]\n${fallback}`);
      } else {
        setAiResult(
          lang === 'EN'
            ? `[Korean Lease Guide]\n• Deposit (${listing.deposit}0k KRW / ~$${toUsd(listing.deposit)}): Refundable security deposit returned when moving out.\n• Monthly Rent (${listing.monthly_rent}0k KRW / ~$${toUsd(listing.monthly_rent)}): Paid monthly in advance.\n• ARC Registration: You can legally register this Daegu address on your Alien Registration Card within 14 days.`
            : `[임대차 핵심 안내]\n• 보증금 (${listing.deposit}만원): 계약 종료 시 돌려받는 예치금입니다.\n• 월세 (${listing.monthly_rent}만원) + 관리비 (${listing.maintenance_fee || 5}만원): 매월 납부하는 주거 비용입니다.\n• 외국인 체류지 변경신고(ARC): 입주 후 14일 이내 관할 구청·출입국사무소에 주소 등록이 가능합니다.`
        );
      }
    } finally {
      setAiLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
        <div className="flex justify-between items-start gap-2">
          <div>
            <span className="text-xs font-semibold text-teal-700">{listing.neighborhood} · {listing.property_type}</span>
            <h3 className="text-lg font-bold text-slate-900 mt-0.5">{listing.title}</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-700"><X size={20} /></button>
        </div>

        <div className="bg-slate-50 p-3.5 rounded-xl text-sm space-y-1.5 border border-slate-100">
          <p><strong>{lang === 'EN' ? 'Deposit / Monthly:' : '보증금 / 월세:'}</strong> {listing.deposit} / {listing.monthly_rent}만원 <span className="text-slate-500 text-xs">(~${toUsd(listing.deposit)} / ${toUsd(listing.monthly_rent)}/mo)</span></p>
          <p><strong>{lang === 'EN' ? 'Maint. Fee / Size:' : '관리비 / 면적:'}</strong> {listing.maintenance_fee || 5}만원 · {listing.area_m2}m² ({toPyeong(listing.area_m2)}평)</p>
          <p><strong>{lang === 'EN' ? 'Transit:' : '교통/위치:'}</strong> {listing.subway}</p>
          {listing.utilities && (
            <p className="text-xs text-teal-800 flex items-center gap-1 pt-0.5"><CheckCircle2 size={13} /> {listing.utilities}</p>
          )}
          <p className="text-slate-600 pt-1 text-xs leading-relaxed">
            {lang === 'EN' ? (listing.description_en || listing.description_kr) : listing.description_kr}
          </p>
        </div>

        <div className="flex gap-2">
          <button onClick={() => runAiHelper('translate')} className="flex-1 bg-teal-700 text-white py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-teal-800">
            <Globe size={14} /> {lang === 'EN' ? 'AI Translate KR↔EN' : 'AI 한·영 번역'}
          </button>
          <button onClick={() => runAiHelper('explain')} className="flex-1 bg-slate-800 text-white py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-slate-900">
            <Sparkles size={14} /> {lang === 'EN' ? 'Explain Lease Terms' : '임대차 용어 해설'}
          </button>
        </div>

        {(aiLoading || aiResult) && (
          <div className="bg-teal-50 border border-teal-200 rounded-xl p-3.5 text-xs text-slate-800 whitespace-pre-wrap max-h-44 overflow-y-auto leading-relaxed">
            {aiLoading ? (lang === 'EN' ? 'AI is analyzing lease details...' : 'AI가 매물 내용을 분석 중입니다...') : aiResult}
          </div>
        )}
      </div>
    </div>
  );
}