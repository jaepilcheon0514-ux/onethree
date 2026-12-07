import React, { useState } from 'react'
import { X, Shield, Lock, User, KeyRound, Sparkles, AlertCircle } from 'lucide-react'

export default function RealtorAuthModal({ isOpen, onClose, onLoginSuccess }) {
  const [form, setForm] = useState({ id: '', password: '', code: '' })
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  if (!isOpen) return null

  const handleFillTest = () => {
    setForm({ id: 'realtor_one', password: 'password2026!', code: 'ONETHREE2026' })
    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.id.trim() || !form.password.trim() || !form.code.trim()) {
      setError('아이디, 비밀번호, 인증코드를 모두 입력해주세요.')
      return
    }
    setIsLoading(true)
    setTimeout(() => {
      setIsLoading(false)
      const validCode = form.code.trim() === 'ONETHREE2026' || form.code.trim() === '1234'
      if (!validCode) {
        setError('유효하지 않은 공인중개사 인증코드입니다. (힌트: ONETHREE2026 또는 1234)')
        return
      }
      const agentData = {
        id: form.id,
        name: '공인중개사 김원쓰리',
        agency: '원쓰리 글로벌 공인중개사사무소',
        licenseNo: '제 2026-서울강남-013호',
        isEnglishAgent: true
      }
      onLoginSuccess(agentData)
      onClose()
    }, 400)
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[110] p-4" onClick={onClose}>
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-slate-100" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-800 to-teal-900 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-teal-700/60 rounded-lg">
              <Shield size={20} className="text-teal-200" />
            </div>
            <div>
              <h2 className="text-lg font-bold">공인중개사 로그인</h2>
              <p className="text-xs text-teal-200">Licensed Realtor Verification</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-white/20 rounded-full transition text-slate-200 hover:text-white">
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-600">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">아이디 (ID)</label>
            <div className="relative">
              <User size={16} className="absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={form.id}
                onChange={(e) => setForm({ ...form, id: e.target.value })}
                placeholder="realtor01"
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:border-teal-600 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">비밀번호 (Password)</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-3 text-slate-400" />
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:border-teal-600 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1 flex items-center justify-between">
              <span>공인중개사 인증코드</span>
              <span className="text-[11px] text-teal-600 font-normal">코드: ONETHREE2026 / 1234</span>
            </label>
            <div className="relative">
              <KeyRound size={16} className="absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="ONETHREE2026"
                className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-600 focus:border-teal-600 outline-none uppercase font-mono tracking-wider"
              />
            </div>
          </div>

          {/* Test Account Auto-fill Button */}
          <button
            type="button"
            onClick={handleFillTest}
            className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition border border-slate-200"
          >
            <Sparkles size={14} className="text-amber-500" />
            [테스트 중개사 계정 자동입력]
          </button>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-teal-700 hover:bg-teal-800 text-white rounded-lg text-sm font-bold shadow-md transition disabled:opacity-60"
          >
            {isLoading ? '인증 확인 중...' : '인증 및 로그인 완료'}
          </button>
        </form>
      </div>
    </div>
  )
}
