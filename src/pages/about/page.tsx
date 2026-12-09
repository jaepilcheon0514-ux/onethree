import React, { useState, useEffect } from 'react'
import { ShieldCheck, MapPin, CheckCircle2, ArrowLeft } from 'lucide-react'

const LANGUAGES = [
  { code: 'KR', label: '한국어' },
  { code: 'EN', label: 'English' },
  { code: 'VN', label: 'Tiếng Việt' },
  { code: 'TH', label: 'ไทย' },
  { code: 'CN', label: '中文' },
  { code: 'UZ', label: 'Oʻzbekcha' }
]

const PAGE = {
  KR: {
    title: 'OneThree 소개 & 본인인증',
    subtitle: '외국인 세입자를 위한 대한민국 전국 부동산 안전 매칭 플랫폼',
    addressLabel: '거주 희망/현재 주소',
    addressPlaceholder: '현재 거주 주소 (서울, 부산, 대구, 대전 등)',
    otpLabel: 'OTP 인증 코드',
    otpPlaceholder: '000-000 (SMS 또는 이메일 수신)',
    submitBtn: '인증 제출',
    backBtn: '매물 목록으로 돌아가기',
    doneMsg: '실거주 인증 요청이 정상 접수되었습니다!'
  },
  EN: {
    title: 'About OneThree',
    subtitle: "Korea's #1 verified real estate platform for foreign tenants",
    addressLabel: 'Enter Address',
    addressPlaceholder: 'Your current residence (Seoul, Busan, Daegu, Daejeon, etc.)',
    otpLabel: 'OTP Code',
    otpPlaceholder: '000-000 (Received via SMS or email)',
    submitBtn: 'Submit Verification',
    backBtn: 'Back to Listings',
    doneMsg: 'Verification request submitted!'
  },
  VN: {
    title: 'Giới thiệu OneThree',
    subtitle: 'Nền tảng bất động sản hàng đầu tại Hàn Quốc cho người nước ngoài',
    addressLabel: 'Nhập địa chỉ',
    addressPlaceholder: 'Địa chỉ hiện tại của bạn (Seoul, Busan, Daegu, Daejeon, v.v.)',
    otpLabel: 'Mã OTP',
    otpPlaceholder: '000-000 (Gửi qua SMS hoặc email)',
    submitBtn: 'Gửi xác minh',
    backBtn: 'Quay lại danh sách',
    doneMsg: 'Đã gửi yêu cầu xác minh!'
  },
  TH: {
    title: 'เกี่ยวกับ OneThree',
    subtitle: 'แพลตฟอร์มอสังหาริมทรัพย์อันดับ 1 ของเกาหลีใต้สำหรับผู้เช่าต่างชาติ',
    addressLabel: 'กรอกที่อยู่',
    addressPlaceholder: 'ที่อยู่ปัจจุบันของคุณ (Seoul, Busan, Daegu, Daejeon, เป็นต้น)',
    otpLabel: 'รหัส OTP',
    otpPlaceholder: '000-000 (รับทาง SMS หรืออีเมล)',
    submitBtn: 'ยืนยันการส่ง',
    backBtn: 'กลับไปที่รายการ',
    doneMsg: 'ส่งคำขอยืนยันเรียบร้อยแล้ว!'
  },
  CN: {
    title: '关于 OneThree',
    subtitle: '外籍租客信赖的韩国全国安全租房平台',
    addressLabel: '输入地址',
    addressPlaceholder: '您当前居住地 (首尔、釜山、大邱、大田等)',
    otpLabel: '验证码',
    otpPlaceholder: '000-000 (通过短信或邮件接收)',
    submitBtn: '提交验证',
    backBtn: '返回房源列表',
    doneMsg: '验证申请已提交！'
  },
  UZ: {
    title: 'OneThree haqida',
    subtitle: 'Koreyadagi chet ellik ijarachilar uchun ishonchli uy-joy platformasi',
    addressLabel: 'Manzil kiriting',
    addressPlaceholder: 'Joriy manzilingiz (Seul, Busan, Daegu, Daejeon va boshqalar)',
    otpLabel: 'OTP kodi',
    otpPlaceholder: '000-000 (SMS yoki email orqali yuboriladi)',
    submitBtn: 'Tasdiqlashni yuborish',
    backBtn: "Ro'yxatga qaytish",
    doneMsg: 'Tasdiqlash soʻrovi yuborildi!'
  }
}

export default function AboutPage({ lang = 'KR', resetFilters, onBack }) {
  const [currentLang, setCurrentLang] = useState(PAGE[lang] ? lang : 'KR')
  const [address, setAddress] = useState('')
  const [otp, setOtp] = useState('')
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    if (PAGE[lang]) setCurrentLang(lang)
  }, [lang])

  const content = PAGE[currentLang] || PAGE.KR

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!address.trim() || !otp.trim()) return
    setSubmitted(true)
    if (resetFilters) resetFilters()
  }

  return (
    <div className="py-2 flex items-center justify-center">
      <div className="w-full bg-white rounded-2xl shadow-sm overflow-hidden border border-slate-200">
        <header className="bg-gradient-to-r from-teal-900 to-emerald-800 text-white px-4 py-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck size={22} className="text-teal-300 shrink-0" />
            <span className="font-extrabold text-base tracking-wide">{content.title}</span>
          </div>
          <div className="flex flex-wrap bg-black/40 rounded-lg p-0.5 gap-0.5">
            {LANGUAGES.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setCurrentLang(item.code)}
                className={`px-2 py-1 rounded text-[11px] font-semibold transition ${
                  currentLang === item.code ? 'bg-teal-500 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.code}
              </button>
            ))}
          </div>
        </header>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 mb-1">{content.title}</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{content.subtitle}</p>
          </div>

          {submitted && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl p-3 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 size={16} className="shrink-0" /> {content.doneMsg}
            </div>
          )}

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
            <label className="text-xs font-bold text-teal-800 flex items-center gap-1.5">
              <MapPin size={14} /> {content.addressLabel}
            </label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 outline-none bg-white"
              placeholder={content.addressPlaceholder}
            />
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
            <label className="text-xs font-bold text-teal-800 flex items-center gap-1.5">
              <ShieldCheck size={14} /> {content.otpLabel}
            </label>
            <input
              type="text"
              required
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 outline-none text-center font-mono tracking-widest bg-white"
              placeholder={content.otpPlaceholder}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="submit"
              className="flex-1 min-h-[44px] py-2.5 bg-teal-700 hover:bg-teal-800 text-white text-sm font-bold rounded-lg transition shadow-sm"
            >
              {content.submitBtn}
            </button>
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="min-h-[44px] px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5"
              >
                <ArrowLeft size={14} /> {content.backBtn}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
