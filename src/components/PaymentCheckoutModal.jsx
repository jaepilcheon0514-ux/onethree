import React, { useState } from 'react'
import {
  X, ShieldCheck, CreditCard, Lock, CheckCircle2, FileSignature,
  Sparkles, Receipt, Loader2, ArrowRight, Building2
} from 'lucide-react'
import { PAYMENT_METHODS, getEscrowFeeRate, generateTxId } from '../lib/commerceStore'
import { formatKrwInCurrency } from '../lib/freeApis'
import { SignatureCanvas } from './DrawnVisuals'

export default function PaymentCheckoutModal({
  isOpen,
  order,
  commerceState,
  currency = 'KRW',
  rates,
  onClose,
  onComplete
}) {
  const [method, setMethod] = useState('card')
  const [buyerName, setBuyerName] = useState('')
  const [buyerContact, setBuyerContact] = useState('')
  const [moveInDate, setMoveInDate] = useState('2027-01-15')
  const [agreedTerms, setAgreedTerms] = useState(true)
  const [signatureData, setSignatureData] = useState('')
  const [processing, setProcessing] = useState(false)
  const [receipt, setReceipt] = useState(null)

  if (!isOpen || !order) return null

  const isEscrowDeal = order.type === 'escrow_deal'
  const baseKrw = Number(order.amountKrw || 0)
  const feeRate = isEscrowDeal ? getEscrowFeeRate(commerceState) : 0
  const feeKrw = isEscrowDeal ? Math.round(baseKrw * feeRate) : 0
  const totalKrw = baseKrw + feeKrw

  const handlePay = (e) => {
    e.preventDefault()
    if (!agreedTerms) return
    if (isEscrowDeal && (!buyerName.trim() || !buyerContact.trim())) {
      alert('계약자 성함과 연락처를 입력해주세요.')
      return
    }
    setProcessing(true)

    setTimeout(() => {
      const txId = generateTxId(isEscrowDeal ? 'ESC' : 'PAY')
      const nowIso = new Date().toISOString()
      const paymentRecord = {
        id: txId,
        type: order.type,
        title: order.title,
        subtitle: order.subtitle || '',
        amountKrw: totalKrw,
        baseKrw,
        feeKrw,
        method,
        status: 'paid',
        createdAt: nowIso,
        meta: order.meta || {}
      }

      const dealRecord = isEscrowDeal
        ? {
            id: generateTxId('DEAL'),
            txId,
            listingId: order.meta?.listingId,
            listingTitle: order.meta?.listingTitle,
            listingCity: order.meta?.listingCity || '서울',
            depositMan: order.meta?.depositMan || 0,
            monthlyRentMan: order.meta?.monthlyRentMan || 0,
            escrowAmountKrw: baseKrw,
            feeKrw,
            totalPaidKrw: totalKrw,
            buyerName: buyerName.trim(),
            buyerContact: buyerContact.trim(),
            moveInDate,
            signatureData,
            agentName: order.meta?.agentName || '원쓰리 글로벌 공인중개사',
            status: signatureData ? 'contract_signed' : 'escrow_paid',
            createdAt: nowIso
          }
        : null

      setProcessing(false)
      setReceipt({ paymentRecord, dealRecord })
      if (onComplete) {
        onComplete({ order, paymentRecord, dealRecord })
      }
    }, 850)
  }

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-slate-950 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-400/40 flex items-center justify-center text-teal-300">
              {isEscrowDeal ? <FileSignature size={18} /> : <CreditCard size={18} />}
            </div>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-teal-300">
                ONETHREE SECURE CHECKOUT · ESCROW
              </p>
              <h2 className="text-sm sm:text-base font-black">
                {receipt ? '결제 및 전자계약 처리 완료' : order.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
            aria-label="Close checkout"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto onethree-scroll flex-1">
          {receipt ? (
            <div className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
                <CheckCircle2 size={24} className="text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-black text-emerald-950">
                    {isEscrowDeal
                      ? '에스크로 안심 가계약 예치 및 전자계약이 완료되었습니다!'
                      : '결제가 승인되어 혜택이 즉시 적용되었습니다!'}
                  </h3>
                  <p className="text-xs text-emerald-800 mt-1">
                    거래번호 <span className="font-mono font-bold">{receipt.paymentRecord.id}</span> · 모든 내역은 상단 [내 거래·결제함]에서 실시간 확인 및 관리할 수 있습니다.
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="font-extrabold text-slate-800 flex items-center gap-1.5">
                    <Receipt size={14} className="text-teal-700" /> 공식 전자 영수증
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">
                    {new Date(receipt.paymentRecord.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">결제 항목</span>
                  <span className="font-bold text-slate-900">{receipt.paymentRecord.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">결제 수단</span>
                  <span className="font-bold text-slate-900">
                    {PAYMENT_METHODS.find((m) => m.id === receipt.paymentRecord.method)?.label}
                  </span>
                </div>
                {isEscrowDeal && receipt.dealRecord && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-slate-500">임차인 / 매수자</span>
                      <span className="font-bold text-slate-900">{receipt.dealRecord.buyerName} ({receipt.dealRecord.buyerContact})</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">입주 희망일</span>
                      <span className="font-bold text-teal-800">{receipt.dealRecord.moveInDate}</span>
                    </div>
                    {receipt.dealRecord.signatureData && (
                      <div className="pt-2 border-t border-slate-200">
                        <p className="text-[11px] text-slate-500 mb-1">전자계약 자필 서명 확인됨</p>
                        <img
                          src={receipt.dealRecord.signatureData}
                          alt="Digital Signature"
                          className="h-14 bg-white border border-slate-200 rounded-lg px-3 py-1"
                        />
                      </div>
                    )}
                  </>
                )}
                <div className="flex justify-between pt-2 border-t border-slate-200 text-sm">
                  <span className="font-extrabold text-slate-800">최종 결제 금액</span>
                  <span className="font-black text-teal-800">
                    ₩{receipt.paymentRecord.amountKrw.toLocaleString()}
                    {currency !== 'KRW' && (
                      <span className="text-xs font-bold text-slate-500 ml-1">
                        ({formatKrwInCurrency(receipt.paymentRecord.amountKrw, currency, rates)})
                      </span>
                    )}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full min-h-[44px] py-3 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm rounded-xl transition"
              >
                확인 및 매물 화면으로 돌아가기
              </button>
            </div>
          ) : (
            <form onSubmit={handlePay} className="space-y-4">
              {/* Order Summary Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold bg-teal-100 text-teal-800 px-2 py-0.5 rounded-full">
                      {isEscrowDeal ? <Building2 size={10} /> : <Sparkles size={10} />}
                      {isEscrowDeal ? '에스크로 안심 가계약' : '프리미엄 멤버십 / 부스트'}
                    </span>
                    <h3 className="text-sm font-black text-slate-900 mt-1">{order.title}</h3>
                    {order.subtitle && <p className="text-xs text-slate-500">{order.subtitle}</p>}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-base font-black text-teal-800">₩{baseKrw.toLocaleString()}</p>
                    {currency !== 'KRW' && (
                      <p className="text-[11px] font-bold text-slate-500">
                        ≈ {formatKrwInCurrency(baseKrw, currency, rates)}
                      </p>
                    )}
                  </div>
                </div>

                {isEscrowDeal && (
                  <div className="border-t border-slate-200 pt-2 space-y-1 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>에스크로 안전보호 수수료 ({(feeRate * 100).toFixed(2)}%)</span>
                      <span className="font-bold text-emerald-700">
                        {feeKrw === 0 ? '₩0 (Black 멤버십 무료)' : `₩${feeKrw.toLocaleString()}`}
                      </span>
                    </div>
                    <div className="flex justify-between font-black text-slate-900 text-sm pt-1">
                      <span>총 에스크로 예치 금액</span>
                      <span className="text-teal-800">₩{totalKrw.toLocaleString()}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Escrow Buyer Info + Digital Signature */}
              {isEscrowDeal && (
                <div className="space-y-3 bg-teal-50/50 border border-teal-200/80 rounded-2xl p-3.5">
                  <p className="text-xs font-extrabold text-teal-900 flex items-center gap-1.5">
                    <ShieldCheck size={14} /> 전자 임대차 가계약서 정보 입력
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">계약자 성명 (영문/한글) *</label>
                      <input
                        type="text"
                        required
                        value={buyerName}
                        onChange={(e) => setBuyerName(e.target.value)}
                        placeholder="예: 김민수 / Alex Kim"
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-600 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 mb-1">연락처 (휴대폰 / WhatsApp / Email) *</label>
                      <input
                        type="text"
                        required
                        value={buyerContact}
                        onChange={(e) => setBuyerContact(e.target.value)}
                        placeholder="010-1234-5678"
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-600 outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">입주 예정일</label>
                    <input
                      type="date"
                      value={moveInDate}
                      onChange={(e) => setMoveInDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-600 outline-none"
                    />
                  </div>
                  <SignatureCanvas onChange={setSignatureData} />
                </div>
              )}

              {/* Payment Method Selector */}
              <div className="space-y-2">
                <p className="text-xs font-extrabold text-slate-800">결제 수단 선택 (프로토타입 즉시 승인 · 키 불필요)</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {PAYMENT_METHODS.map((pm) => {
                    const active = method === pm.id
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setMethod(pm.id)}
                        className={`text-left p-3 rounded-xl border transition ${
                          active
                            ? 'border-teal-600 bg-teal-50/70 ring-2 ring-teal-500/20'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <p className="text-xs font-extrabold text-slate-900">{pm.label}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">{pm.sub}</p>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Terms */}
              <label className="flex items-start gap-2 text-[11px] text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-0.5 accent-teal-700"
                />
                <span>
                  OneThree 에스크로 안심결제 약관 및 전자계약 효력에 동의합니다. (입주 확인·등기 이상 발생 시 100% 자동 환불 보호)
                </span>
              </label>

              <button
                type="submit"
                disabled={processing || !agreedTerms}
                className="w-full min-h-[48px] py-3 bg-gradient-to-r from-teal-700 to-emerald-600 hover:from-teal-800 hover:to-emerald-700 text-white font-black text-sm rounded-2xl shadow-lg flex items-center justify-center gap-2 transition disabled:opacity-60"
              >
                {processing ? (
                  <>
                    <Loader2 size={17} className="animate-spin" /> 안전 결제 승인 중...
                  </>
                ) : (
                  <>
                    <Lock size={15} /> ₩{totalKrw.toLocaleString()} 안전 결제하기 <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
