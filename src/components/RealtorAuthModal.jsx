import React, { useState } from 'react'
import { X, LogIn, User, Lock, Shield, RefreshCw } from 'lucide-react'

export default function RealtorAuthModal({ isOpen, onClose }) {
  const [step, setStep] = useState(1) // 1: ID 입력 → 2: 인증코드 입력
  const [authData, setAuthData] = useState({ id: '', code: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (!isOpen) return null

  const handleLogin = async () => {
    if (!authData.id || !authData.code) {
      setError('모든 필드를 입력해주세요.')
      return
    }

    setLoading(true)
    setError('')

    // 모의 인증 로직: ONETHREE2026 또는 1234 성공
    await new Promise(r => setTimeout(r, 800))
    
    if (authData.code === 'ONETHREE2026' || authData.code === '1234') {
      setStep(2) // 인증코드 입력 단계로 전환
      setError('')
    } else {
      setError('잘못된 인증코드를 입력했습니다.')
    }
    setLoading(false)
  }

  const autoFill = () => {
    setAuthData({ id: 'realtor001', code: 'ONETHREE2026' })
    setError('')
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
      <div 
        className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 헤더 */}
        <div className="flex items-center justify-between p-5 border-b bg-gradient-to-r from-teal-700 to-teal-800">
          <div className="flex items-center gap-3 text-white">
            <LogIn size={22} />
            <h2 className="text-xl font-bold">{step === 1 ? '로그인' : '인증 완료'}</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full transition text-white">
            <X size={20} />
          </button>
        </div>

        {/* 본문 */}
        <div className="p-6 space-y-4">
          
          {step === 1 && (
            <>
              <div className="text-center py-3 bg-slate-50 rounded-lg border border-slate-200">
                <p className="text-sm text-slate-600 mb-1">공인중개사 전용 인증</p>
                <p className="text-xs text-slate-500">온스리 플랫폼만 접근 가능합니다.</p>
              </div>

              <div className="space-y-3">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 mb-1 block">아이디 (ID)</span>
                  <input 
                    type="text" 
                    placeholder="예: realtor001"
                    value={authData.id}
                    onChange={(e) => setAuthData({...authData, id: e.target.value})}
                    className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-slate-700 mb-1 block">공인중개사 인증코드</span>
                  <div className="relative">
                    <input 
                      type="password" 
                      placeholder="인증코드를 입력하세요 (ONETHREE2026 또는 1234)"
                      value={authData.code}
                      onChange={(e) => setAuthData({...authData, code: e.target.value})}
                      className="w-full px-4 py-3 pl-10 rounded-lg border border-slate-300 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition"
                    />
                    <Shield className="absolute left-3 top-1/2 -translate-y-1/2 text-teal-600" size={18} />
                  </div>
                </label>

                {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
              </div>

              {/* 테스트용 자동입력 버튼 */}
              <button 
                onClick={autoFill}
                className="w-full py-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold rounded-lg shadow-sm transition flex items-center justify-center gap-2 text-xs"
              >
                <RefreshCw size={14} />
                [테스트 중개사 계정 자동입력]
              </button>

              <button 
                onClick={handleLogin}
                disabled={loading}
                className="w-full py-3 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-lg shadow transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? '인증 중...' : '로그인'}
              </button>
            </>
          )}

          {step === 2 && (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Shield size={32} className="text-green-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">인증 완료!</h3>
              <p className="text-sm text-slate-500">이제 매물을 등록할 수 있습니다.</p>
              <button 
                onClick={onClose}
                className="w-full py-3 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-lg transition"
              >
                닫기
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}