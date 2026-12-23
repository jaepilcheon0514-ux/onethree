import React, { useState } from 'react'
import {
  X, Crown, ShieldCheck, Zap, Sparkles, CheckCircle2, Rocket, Building2, UserCheck
} from 'lucide-react'
import {
  BUYER_PLANS,
  BUYER_PASSES,
  SELLER_PLANS,
  LISTING_BOOST_PRODUCTS,
  getListingBoostTier
} from '../lib/commerceStore'

export default function MembershipHubModal({
  isOpen,
  initialTab = 'buyer',
  commerceState,
  listings = [],
  onClose,
  onStartCheckout
}) {
  const [tab, setTab] = useState(initialTab)
  const [selectedListingId, setSelectedListingId] = useState(listings[0]?.id || 'seoul-hongdae-01')

  if (!isOpen) return null

  const activeListingForBoost =
    listings.find((l) => String(l.id) === String(selectedListingId)) || listings[0]

  return (
    <div
      className="fixed inset-0 z-[60] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-slate-50 w-full max-w-5xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Hero Banner */}
        <div className="bg-gradient-to-r from-slate-950 via-teal-950 to-slate-900 text-white px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2.5 py-0.5 rounded-full">
              <Crown size={11} /> ONETHREE PRO & VIP MEMBERSHIP
            </div>
            <h2 className="text-lg sm:text-2xl font-black mt-1.5">
              구매자·판매자 모두를 위한 프리미엄 부동산 거래 부스터
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              구독 또는 필요할 때만 단건 결제로 VIP 시크릿 매물 열람, AI 안전진단, 매물 최상단 1순위 노출을 즉시 활성화하세요.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
            aria-label="Close membership modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Two-Sided Role Switcher */}
        <div className="bg-white border-b border-slate-200 px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex bg-slate-100 p-1 rounded-2xl border border-slate-200">
            <button
              type="button"
              onClick={() => setTab('buyer')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition ${
                tab === 'buyer'
                  ? 'bg-slate-900 text-white shadow'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck size={14} /> 임차인 · 매수자 멤버십 (VIP 매물 · AI 안전진단)
            </button>
            <button
              type="button"
              onClick={() => setTab('seller')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition ${
                tab === 'seller'
                  ? 'bg-teal-700 text-white shadow'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Building2 size={14} /> 판매자 · 임대인 · 중개사 (상위 매물 등록 · 부스트)
            </button>
          </div>

          <div className="text-xs font-bold text-slate-600">
            현재 등급:{' '}
            <span className="text-teal-800 font-black uppercase">
              {tab === 'buyer' ? commerceState?.buyerPlan || 'free' : commerceState?.sellerPlan || 'seller_free'}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto onethree-scroll space-y-6 flex-1">
          {tab === 'buyer' ? (
            <>
              {/* Buyer Subscriptions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {BUYER_PLANS.map((plan) => {
                  const isCurrent = (commerceState?.buyerPlan || 'free') === plan.id
                  const isFeatured = plan.id === 'prime'
                  const isBlack = plan.id === 'black'
                  return (
                    <div
                      key={plan.id}
                      className={`rounded-2xl p-5 flex flex-col justify-between border transition ${
                        isBlack
                          ? 'bg-slate-950 text-white border-amber-400/60 shadow-xl'
                          : isFeatured
                          ? 'bg-white border-teal-600 ring-2 ring-teal-500/20 shadow-lg'
                          : 'bg-white border-slate-200 shadow-sm'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                              isBlack
                                ? 'bg-amber-400 text-slate-950'
                                : isFeatured
                                ? 'bg-teal-600 text-white'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {plan.badge}
                          </span>
                          {isCurrent && (
                            <span className="text-[11px] font-extrabold text-emerald-500 flex items-center gap-1">
                              <CheckCircle2 size={13} /> 이용 중
                            </span>
                          )}
                        </div>
                        <div>
                          <h3 className="text-lg font-black">{plan.nameKr}</h3>
                          <p className={`text-xs ${isBlack ? 'text-slate-400' : 'text-slate-500'}`}>{plan.name}</p>
                        </div>
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl font-black">
                            {plan.priceKrw === 0 ? '무료' : `₩${plan.priceKrw.toLocaleString()}`}
                          </span>
                          <span className={`text-xs ${isBlack ? 'text-slate-400' : 'text-slate-500'}`}>/ {plan.period}</span>
                        </div>
                        <ul className="space-y-2 pt-2 border-t border-slate-200/20 text-xs">
                          {plan.perks.map((p) => (
                            <li key={p} className="flex items-start gap-2">
                              <CheckCircle2 size={14} className={`shrink-0 mt-0.5 ${isBlack ? 'text-amber-400' : 'text-teal-600'}`} />
                              <span className={isBlack ? 'text-slate-200' : 'text-slate-700'}>{p}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        disabled={isCurrent || plan.priceKrw === 0}
                        onClick={() =>
                          onStartCheckout({
                            type: 'buyer_plan',
                            title: `${plan.nameKr} (${plan.name}) 월 구독`,
                            subtitle: 'VIP 시크릿 매물 + AI 안전진단 + 에스크로 우대 즉시 활성화',
                            amountKrw: plan.priceKrw,
                            meta: { planId: plan.id }
                          })
                        }
                        className={`mt-5 w-full min-h-[42px] py-2.5 rounded-xl font-black text-xs transition ${
                          isCurrent
                            ? 'bg-emerald-100 text-emerald-800 cursor-default'
                            : plan.priceKrw === 0
                            ? 'bg-slate-100 text-slate-400 cursor-default'
                            : isBlack
                            ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                            : 'bg-teal-700 hover:bg-teal-800 text-white'
                        }`}
                      >
                        {isCurrent ? '현재 이용 중인 플랜' : plan.priceKrw === 0 ? '기본 플랜' : '구독 시작하기'}
                      </button>
                    </div>
                  )
                })}
              </div>

              {/* Pay-per-use Convenience Passes */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                      <Sparkles size={15} className="text-amber-500" /> 구독 부담 없이 필요한 기능만! 단건 편의 패스
                    </h3>
                    <p className="text-xs text-slate-500">1회 결제로 즉시 VIP 매물 열람 또는 AI 안전진단 리포트를 잠금해제합니다.</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {BUYER_PASSES.map((pass) => {
                    const owned = commerceState?.buyerPasses?.includes(pass.id)
                    return (
                      <div key={pass.id} className="border border-slate-200 rounded-2xl p-4 flex flex-col justify-between bg-slate-50/70">
                        <div>
                          <span className="text-[10px] font-black bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                            {pass.badge}
                          </span>
                          <h4 className="text-xs font-black text-slate-900 mt-2">{pass.title}</h4>
                          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{pass.subtitle}</p>
                        </div>
                        <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-200">
                          <span className="text-sm font-black text-teal-800">₩{pass.priceKrw.toLocaleString()}</span>
                          <button
                            type="button"
                            disabled={owned}
                            onClick={() =>
                              onStartCheckout({
                                type: 'buyer_pass',
                                title: pass.title,
                                subtitle: pass.subtitle,
                                amountKrw: pass.priceKrw,
                                meta: { passId: pass.id }
                              })
                            }
                            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition ${
                              owned
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-slate-900 hover:bg-teal-700 text-white'
                            }`}
                          >
                            {owned ? '✓ 보유 중' : '즉시 구매'}
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Seller Listing Top Boost Studio */}
              <div className="bg-gradient-to-br from-amber-50 via-white to-teal-50 border-2 border-amber-300/80 rounded-2xl p-5 space-y-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 flex items-center gap-1">
                      <Rocket size={12} /> INSTANT TOP RANKING BOOST
                    </span>
                    <h3 className="text-base font-black text-slate-900">
                      내 매물 즉시 상위 등록 & 최상단 고정 부스트
                    </h3>
                    <p className="text-xs text-slate-600">
                      부스트를 적용하면 검색 결과와 지도 최상단에 즉시 골드 크라운 핀으로 노출됩니다.
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-3">
                  <label className="block text-[11px] font-extrabold text-slate-600 mb-1.5">
                    상위 노출을 적용할 매물 선택
                  </label>
                  <select
                    value={selectedListingId}
                    onChange={(e) => setSelectedListingId(e.target.value)}
                    className="w-full p-2.5 text-xs font-bold border border-slate-300 rounded-xl bg-slate-50 focus:ring-2 focus:ring-teal-600 outline-none"
                  >
                    {listings.map((item) => {
                      const tier = getListingBoostTier(item, commerceState)
                      return (
                        <option key={item.id} value={item.id}>
                          [{item.city}] {item.title} — {item.deposit}/{item.monthly_rent}만
                          {tier !== 'none' ? ` (현재: ${tier.toUpperCase()})` : ''}
                        </option>
                      )
                    })}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {LISTING_BOOST_PRODUCTS.map((prod) => (
                    <div
                      key={prod.id}
                      className={`rounded-2xl p-4 border flex flex-col justify-between bg-white ${
                        prod.id === 'super_top'
                          ? 'border-amber-400 ring-2 ring-amber-300/30 shadow-md'
                          : 'border-slate-200'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black bg-slate-900 text-amber-300 px-2 py-0.5 rounded-full">
                            노출 {prod.multiplier}
                          </span>
                          <span className="text-[11px] font-bold text-slate-400">{prod.days}일간 유지</span>
                        </div>
                        <h4 className="text-xs font-black text-slate-900">{prod.title}</h4>
                        <p className="text-[11px] text-slate-500 leading-relaxed">{prod.desc}</p>
                      </div>
                      <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                        <span className="text-sm font-black text-slate-900">₩{prod.priceKrw.toLocaleString()}</span>
                        <button
                          type="button"
                          onClick={() =>
                            onStartCheckout({
                              type: 'listing_boost',
                              title: `${prod.title}`,
                              subtitle: `대상 매물: ${activeListingForBoost?.title || selectedListingId}`,
                              amountKrw: prod.priceKrw,
                              meta: {
                                listingId: activeListingForBoost?.id || selectedListingId,
                                tier: prod.tier,
                                days: prod.days
                              }
                            })
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-black transition ${
                            prod.id === 'super_top'
                              ? 'bg-amber-400 hover:bg-amber-500 text-slate-950'
                              : 'bg-teal-700 hover:bg-teal-800 text-white'
                          }`}
                        >
                          상위등록 결제
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Seller Subscriptions */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {SELLER_PLANS.map((plan) => {
                  const isCurrent = (commerceState?.sellerPlan || 'seller_free') === plan.id
                  const isEnt = plan.id === 'seller_enterprise'
                  return (
                    <div
                      key={plan.id}
                      className={`rounded-2xl p-5 flex flex-col justify-between border ${
                        isEnt
                          ? 'bg-slate-950 text-white border-amber-400/50 shadow-xl'
                          : 'bg-white border-slate-200 shadow-sm'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${isEnt ? 'bg-amber-400 text-slate-950' : 'bg-teal-50 text-teal-800'}`}>
                            {plan.badge}
                          </span>
                          {isCurrent && (
                            <span className="text-[11px] font-extrabold text-emerald-500 flex items-center gap-1">
                              <CheckCircle2 size={13} /> 이용 중
                            </span>
                          )}
                        </div>
                        <div>
                          <h3 className="text-lg font-black">{plan.nameKr}</h3>
                          <p className={`text-xs ${isEnt ? 'text-slate-400' : 'text-slate-500'}`}>{plan.name}</p>
                        </div>
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl font-black">
                            {plan.priceKrw === 0 ? '무료' : `₩${plan.priceKrw.toLocaleString()}`}
                          </span>
                          <span className={`text-xs ${isEnt ? 'text-slate-400' : 'text-slate-500'}`}>/ {plan.period}</span>
                        </div>
                        <ul className="space-y-2 pt-2 border-t border-slate-200/20 text-xs">
                          {plan.perks.map((p) => (
                            <li key={p} className="flex items-start gap-2">
                              <ShieldCheck size={14} className={`shrink-0 mt-0.5 ${isEnt ? 'text-amber-400' : 'text-teal-600'}`} />
                              <span className={isEnt ? 'text-slate-200' : 'text-slate-700'}>{p}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        disabled={isCurrent || plan.priceKrw === 0}
                        onClick={() =>
                          onStartCheckout({
                            type: 'seller_plan',
                            title: `${plan.nameKr} (${plan.name}) 파트너 구독`,
                            subtitle: '상위 노출 크레딧 + 인증 배지 + 에스크로 당일 정산',
                            amountKrw: plan.priceKrw,
                            meta: { planId: plan.id }
                          })
                        }
                        className={`mt-5 w-full min-h-[42px] py-2.5 rounded-xl font-black text-xs transition ${
                          isCurrent
                            ? 'bg-emerald-100 text-emerald-800'
                            : plan.priceKrw === 0
                            ? 'bg-slate-100 text-slate-400'
                            : isEnt
                            ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                            : 'bg-teal-700 hover:bg-teal-800 text-white'
                        }`}
                      >
                        {isCurrent ? '현재 이용 중' : plan.priceKrw === 0 ? '기본 파트너' : '파트너 구독 시작'}
                      </button>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
