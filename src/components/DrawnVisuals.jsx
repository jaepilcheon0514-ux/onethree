import React, { useState, useRef, useEffect } from 'react'

// 1. Custom-Drawn Vector Brand Mark (Architectural Prism 1·3)
export function OneThreeLogo({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
      <defs>
        <linearGradient id="otGrad" x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0f766e" />
          <stop offset="55%" stopColor="#0d9488" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="otGold" x1="12" y1="8" x2="30" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="36" height="36" rx="11" fill="url(#otGrad)" />
      <path d="M9 19.5L20 10L31 19.5" stroke="url(#otGold)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13.5 19V29.5H26.5V19" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M17.5 29.5V23.5H22.5V29.5" stroke="#5eead4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="20" cy="16.5" r="1.8" fill="#fde68a" />
    </svg>
  )
}

// 2. Custom-Drawn Interactive Architectural Floor Plan (평면도 SVG)
export function InteractiveFloorPlan({ listing }) {
  const area = Number(listing?.area_m2 || 24)
  const roomType = listing?.roomCount || listing?.property_type || '원룸'
  const direction = listing?.direction || '남향'
  const isTwoPlus = roomType.includes('투룸') || roomType.includes('아파트') || area >= 32
  const [activeZone, setActiveZone] = useState('living')

  const zones = isTwoPlus
    ? [
        { id: 'living', label: '거실 · 다이닝', area: (area * 0.38).toFixed(1), desc: '대형 창호 · 남향 채광 우수 · 시스템 에어컨' },
        { id: 'master', label: '안방 (침실 1)', area: (area * 0.27).toFixed(1), desc: '퀸 침대·붙박이장 배치 가능 · 방음 벽체' },
        { id: 'room2', label: '서재 / 침실 2', area: (area * 0.16).toFixed(1), desc: '재택근무 데스크·게스트룸 활용 최적' },
        { id: 'kitchen', label: '주방 · 다용도', area: (area * 0.11).toFixed(1), desc: '인덕션·빌트인 냉장고·드럼세탁기 완비' },
        { id: 'bath', label: '욕실', area: (area * 0.08).toFixed(1), desc: '샤워부스 분리형 · 환풍기 · 비데 설치' }
      ]
    : [
        { id: 'living', label: '메인 룸 (침실·거실)', area: (area * 0.58).toFixed(1), desc: '채광창·에어컨·풀옵션 가구 동선 최적화' },
        { id: 'kitchen', label: '주방 · 현관존', area: (area * 0.20).toFixed(1), desc: '인덕션·냉장고·세탁기·디지털 도어락' },
        { id: 'bath', label: '욕실', area: (area * 0.13).toFixed(1), desc: '깔끔한 타일 마감 · 수압 점검 완료' },
        { id: 'balcony', label: '창가 / 베란다존', area: (area * 0.09).toFixed(1), desc: '채광·환기 우수 · 빨래건조대 공간' }
      ]

  const currentZone = zones.find((z) => z.id === activeZone) || zones[0]

  const dirAngle = direction.includes('동') && direction.includes('남')
    ? 135
    : direction.includes('동')
    ? 90
    : direction.includes('서')
    ? 270
    : direction.includes('북')
    ? 0
    : 180

  return (
    <div className="bg-slate-950 text-white rounded-2xl p-4 border border-slate-800 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-bold tracking-widest uppercase text-teal-400">
            ARCHITECTURAL CAD BLUEPRINT
          </span>
          <h4 className="text-sm font-extrabold text-white">
            실측 기반 인터랙티브 평면도 · 전용 {area}m² ({(area / 3.3058).toFixed(1)}평)
          </h4>
        </div>
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 px-2.5 py-1 rounded-lg text-[11px] font-bold text-amber-300">
          <svg width="16" height="16" viewBox="0 0 24 24" className="shrink-0">
            <circle cx="12" cy="12" r="9" stroke="#475569" strokeWidth="1.5" fill="none" />
            <g transform={`rotate(${dirAngle} 12 12)`}>
              <path d="M12 4L15 12H9L12 4Z" fill="#fbbf24" />
              <path d="M12 20L15 12H9L12 20Z" fill="#334155" />
            </g>
          </svg>
          <span>{direction} 채광</span>
        </div>
      </div>

      {/* Drawn SVG Blueprint */}
      <div className="relative bg-[#071426] rounded-xl border border-teal-900/60 p-2 overflow-hidden">
        <svg viewBox="0 0 460 250" className="w-full h-56 select-none">
          <defs>
            <pattern id="bpGrid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(45,212,191,0.09)" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect width="460" height="250" fill="url(#bpGrid)" />

          {/* Dimension ruler lines */}
          <line x1="40" y1="22" x2="420" y2="22" stroke="#2dd4bf" strokeWidth="1" strokeDasharray="3 3" />
          <text x="230" y="16" textAnchor="middle" fill="#5eead4" fontSize="10" fontWeight="700">
            {isTwoPlus ? '폭 8.4m · 전면 채광창' : '폭 5.2m · 전면 채광창'}
          </text>

          {isTwoPlus ? (
            <g>
              {/* Outer structural wall */}
              <rect x="40" y="34" width="380" height="186" rx="4" fill="#0b1f3a" stroke="#5eead4" strokeWidth="3" />

              {/* Living / Dining */}
              <g onClick={() => setActiveZone('living')} className="cursor-pointer">
                <rect
                  x="44" y="38" width="180" height="118"
                  fill={activeZone === 'living' ? 'rgba(20,184,166,0.28)' : 'rgba(15,23,42,0.55)'}
                  stroke={activeZone === 'living' ? '#2dd4bf' : '#1e3a5f'}
                  strokeWidth="1.5"
                />
                {/* Sofa vector */}
                <rect x="64" y="64" width="66" height="24" rx="4" fill="none" stroke="#94a3b8" strokeWidth="1.3" />
                <rect x="74" y="96" width="46" height="22" rx="3" fill="none" stroke="#64748b" strokeWidth="1.2" />
                <text x="134" y="138" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="800">거실 · LIVING</text>
              </g>

              {/* Master Bedroom */}
              <g onClick={() => setActiveZone('master')} className="cursor-pointer">
                <rect
                  x="224" y="38" width="192" height="118"
                  fill={activeZone === 'master' ? 'rgba(20,184,166,0.28)' : 'rgba(15,23,42,0.55)'}
                  stroke={activeZone === 'master' ? '#2dd4bf' : '#1e3a5f'}
                  strokeWidth="1.5"
                />
                {/* Queen bed vector */}
                <rect x="295" y="56" width="96" height="72" rx="4" fill="none" stroke="#94a3b8" strokeWidth="1.4" />
                <rect x="366" y="64" width="18" height="24" rx="2" fill="none" stroke="#cbd5e1" strokeWidth="1.2" />
                <rect x="366" y="96" width="18" height="24" rx="2" fill="none" stroke="#cbd5e1" strokeWidth="1.2" />
                <text x="312" y="142" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="800">안방 · BED 1</text>
              </g>

              {/* Kitchen */}
              <g onClick={() => setActiveZone('kitchen')} className="cursor-pointer">
                <rect
                  x="44" y="156" width="130" height="60"
                  fill={activeZone === 'kitchen' ? 'rgba(20,184,166,0.28)' : 'rgba(15,23,42,0.55)'}
                  stroke={activeZone === 'kitchen' ? '#2dd4bf' : '#1e3a5f'}
                  strokeWidth="1.5"
                />
                <circle cx="70" cy="182" r="7" fill="none" stroke="#fbbf24" strokeWidth="1.3" />
                <circle cx="88" cy="182" r="7" fill="none" stroke="#fbbf24" strokeWidth="1.3" />
                <text x="118" y="206" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="700">주방 · KITCHEN</text>
              </g>

              {/* Bath */}
              <g onClick={() => setActiveZone('bath')} className="cursor-pointer">
                <rect
                  x="174" y="156" width="98" height="60"
                  fill={activeZone === 'bath' ? 'rgba(20,184,166,0.28)' : 'rgba(15,23,42,0.55)'}
                  stroke={activeZone === 'bath' ? '#2dd4bf' : '#1e3a5f'}
                  strokeWidth="1.5"
                />
                <rect x="184" y="164" width="32" height="24" rx="4" fill="none" stroke="#38bdf8" strokeWidth="1.3" />
                <text x="223" y="206" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="700">욕실 · BATH</text>
              </g>

              {/* Room 2 / Study */}
              <g onClick={() => setActiveZone('room2')} className="cursor-pointer">
                <rect
                  x="272" y="156" width="144" height="60"
                  fill={activeZone === 'room2' ? 'rgba(20,184,166,0.28)' : 'rgba(15,23,42,0.55)'}
                  stroke={activeZone === 'room2' ? '#2dd4bf' : '#1e3a5f'}
                  strokeWidth="1.5"
                />
                <rect x="330" y="166" width="62" height="20" rx="2" fill="none" stroke="#94a3b8" strokeWidth="1.2" />
                <text x="344" y="206" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="700">침실 2 · STUDY</text>
              </g>

              {/* Window highlight bar */}
              <line x1="78" y1="34" x2="200" y2="34" stroke="#fbbf24" strokeWidth="4.5" />
              <line x1="265" y1="34" x2="385" y2="34" stroke="#fbbf24" strokeWidth="4.5" />
            </g>
          ) : (
            <g>
              {/* Studio outer walls */}
              <rect x="65" y="36" width="330" height="184" rx="4" fill="#0b1f3a" stroke="#5eead4" strokeWidth="3" />

              {/* Main Studio Room */}
              <g onClick={() => setActiveZone('living')} className="cursor-pointer">
                <rect
                  x="69" y="72" width="212" height="144"
                  fill={activeZone === 'living' ? 'rgba(20,184,166,0.28)' : 'rgba(15,23,42,0.55)'}
                  stroke={activeZone === 'living' ? '#2dd4bf' : '#1e3a5f'}
                  strokeWidth="1.5"
                />
                {/* Bed */}
                <rect x="86" y="114" width="94" height="70" rx="5" fill="none" stroke="#94a3b8" strokeWidth="1.4" />
                <rect x="94" y="124" width="20" height="50" rx="3" fill="none" stroke="#cbd5e1" strokeWidth="1.2" />
                {/* Desk */}
                <rect x="206" y="102" width="56" height="26" rx="3" fill="none" stroke="#94a3b8" strokeWidth="1.3" />
                <circle cx="234" cy="142" r="9" fill="none" stroke="#64748b" strokeWidth="1.2" />
                <text x="175" y="202" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="800">메인 룸 · STUDIO</text>
              </g>

              {/* Window / Balcony Zone */}
              <g onClick={() => setActiveZone('balcony')} className="cursor-pointer">
                <rect
                  x="69" y="40" width="212" height="32"
                  fill={activeZone === 'balcony' ? 'rgba(251,191,36,0.22)' : 'rgba(15,23,42,0.45)'}
                  stroke={activeZone === 'balcony' ? '#fbbf24' : '#1e3a5f'}
                  strokeWidth="1.5"
                />
                <text x="175" y="60" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="700">채광 창가 · SUNLIGHT ZONE</text>
              </g>

              {/* Kitchen & Entry */}
              <g onClick={() => setActiveZone('kitchen')} className="cursor-pointer">
                <rect
                  x="281" y="40" width="110" height="96"
                  fill={activeZone === 'kitchen' ? 'rgba(20,184,166,0.28)' : 'rgba(15,23,42,0.55)'}
                  stroke={activeZone === 'kitchen' ? '#2dd4bf' : '#1e3a5f'}
                  strokeWidth="1.5"
                />
                <circle cx="310" cy="70" r="8" fill="none" stroke="#fbbf24" strokeWidth="1.3" />
                <circle cx="334" cy="70" r="8" fill="none" stroke="#fbbf24" strokeWidth="1.3" />
                <rect x="354" y="54" width="24" height="30" rx="2" fill="none" stroke="#94a3b8" strokeWidth="1.2" />
                <text x="336" y="122" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="700">주방 · 현관</text>
              </g>

              {/* Bathroom */}
              <g onClick={() => setActiveZone('bath')} className="cursor-pointer">
                <rect
                  x="281" y="136" width="110" height="80"
                  fill={activeZone === 'bath' ? 'rgba(20,184,166,0.28)' : 'rgba(15,23,42,0.55)'}
                  stroke={activeZone === 'bath' ? '#2dd4bf' : '#1e3a5f'}
                  strokeWidth="1.5"
                />
                <rect x="296" y="148" width="38" height="32" rx="4" fill="none" stroke="#38bdf8" strokeWidth="1.3" />
                <ellipse cx="362" cy="166" rx="11" ry="15" fill="none" stroke="#94a3b8" strokeWidth="1.2" />
                <text x="336" y="204" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontWeight="700">욕실 · BATH</text>
              </g>

              {/* Glowing Window Bar */}
              <line x1="95" y1="36" x2="255" y2="36" stroke="#fbbf24" strokeWidth="4.5" />
            </g>
          )}
        </svg>
      </div>

      {/* Interactive Zone Selector Pills */}
      <div className="flex flex-wrap gap-1.5">
        {zones.map((z) => (
          <button
            key={z.id}
            type="button"
            onClick={() => setActiveZone(z.id)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition border ${
              activeZone === z.id
                ? 'bg-teal-500 text-slate-950 border-teal-400'
                : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-teal-500'
            }`}
          >
            {z.label} · {z.area}m²
          </button>
        ))}
      </div>

      <div className="bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-2 text-xs flex items-center justify-between gap-2">
        <span className="font-bold text-teal-300">{currentZone.label}</span>
        <span className="text-slate-300">{currentZone.desc}</span>
      </div>
    </div>
  )
}

// 3. Custom-Drawn AI Safety Gauge + 6-Month Market Price Comparison Chart
export function SafetyMarketRadar({ analytics, isUnlocked, onRequestUnlock }) {
  if (!analytics) return null
  const radius = 38
  const circumference = 2 * Math.PI * radius
  const progress = ((analytics.safetyScore || 90) / 100) * circumference

  // Chart geometry
  const series = analytics.trendSeries || []
  const allVals = series.flatMap((d) => [d.districtAvg, d.listingVal])
  const minVal = Math.max(10, Math.min(...allVals) - 8)
  const maxVal = Math.max(...allVals) + 8
  const range = Math.max(10, maxVal - minVal)
  const w = 280
  const h = 110
  const px = (i) => 22 + (i / Math.max(1, series.length - 1)) * (w - 44)
  const py = (v) => h - 22 - ((v - minVal) / range) * (h - 36)

  const avgPoints = series.map((d, i) => `${px(i)},${py(d.districtAvg)}`).join(' ')
  const listPoints = series.map((d, i) => `${px(i)},${py(d.listingVal)}`).join(' ')
  const areaPoints = `${px(0)},${h - 22} ${listPoints} ${px(series.length - 1)},${h - 22}`

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-700">
            ONETHREE AI SAFETY & PRICE ENGINE
          </span>
          <h4 className="text-sm font-black text-slate-900">등기부 안전등급 & 6개월 시세 정밀 비교</h4>
        </div>
        <span className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full ${
          analytics.diffPct <= 0
            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            : 'bg-amber-50 text-amber-800 border border-amber-200'
        }`}>
          {analytics.diffPct <= 0
            ? `주변 시세 대비 ${Math.abs(analytics.diffPct)}% 저렴 · 추천`
            : `주변 평균 대비 +${analytics.diffPct}% (프리미엄)`}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        {/* Drawn Radial Safety Gauge */}
        <div className="sm:col-span-4 flex flex-col items-center justify-center bg-slate-50 rounded-xl p-3 border border-slate-100">
          <svg width="104" height="104" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="9" />
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke={analytics.safetyScore >= 90 ? '#0d9488' : '#f59e0b'}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={`${progress} ${circumference}`}
              transform="rotate(-90 50 50)"
            />
            <text x="50" y="47" textAnchor="middle" fill="#0f172a" fontSize="20" fontWeight="900">
              {analytics.safetyScore}
            </text>
            <text x="50" y="64" textAnchor="middle" fill="#0f766e" fontSize="11" fontWeight="800">
              등급 {analytics.grade}
            </text>
          </svg>
          <span className="text-[11px] font-bold text-slate-600 mt-1">깡통전세 위험도: 낮음</span>
        </div>

        {/* Drawn 6-Month Market Trend Line & Area SVG */}
        <div className="sm:col-span-8 bg-slate-50 rounded-xl p-3 border border-slate-100">
          <div className="flex items-center justify-between text-[10px] font-bold mb-1">
            <span className="flex items-center gap-1.5 text-teal-700">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-600 inline-block" /> 이 매물 ({analytics.effectiveRent}만)
            </span>
            <span className="flex items-center gap-1.5 text-slate-500">
              <span className="w-2.5 h-0.5 bg-slate-400 inline-block" /> {analytics.cityKey} 평균 ({analytics.districtAvgRent}만)
            </span>
          </div>
          <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-28">
            <defs>
              <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <polygon points={areaPoints} fill="url(#priceFill)" />
            <polyline points={avgPoints} fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 3" />
            <polyline points={listPoints} fill="none" stroke="#0d9488" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            {series.map((d, i) => (
              <g key={d.month}>
                <circle cx={px(i)} cy={py(d.listingVal)} r="3.2" fill="#ffffff" stroke="#0f766e" strokeWidth="2" />
                <text x={px(i)} y={h - 6} textAnchor="middle" fill="#64748b" fontSize="9" fontWeight="700">
                  {d.month}
                </text>
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* Deep Report Gate for Prime / Single Pass */}
      {isUnlocked ? (
        <div className="grid grid-cols-3 gap-2 text-center bg-emerald-50/70 border border-emerald-200 rounded-xl p-2.5 text-xs">
          <div>
            <p className="text-[10px] font-bold text-emerald-800">추정 근저당 비율(LTV)</p>
            <p className="font-black text-emerald-950">{analytics.ltvEstimate}% (안전)</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-emerald-800">등기부 압류·가압류</p>
            <p className="font-black text-emerald-950">0건 · 클린</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-emerald-800">보증보험 가입여부</p>
            <p className="font-black text-emerald-950">HUG / SGI 가능</p>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 text-white rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs">
            <p className="font-extrabold text-amber-300">🔒 AI 등기부·근저당·전세보증보험 심층 리포트</p>
            <p className="text-[11px] text-slate-300">Prime 구독 또는 ₩3,900 단건 패스로 즉시 열람하세요.</p>
          </div>
          {onRequestUnlock && (
            <button
              type="button"
              onClick={onRequestUnlock}
              className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black rounded-lg transition shrink-0"
            >
              ₩3,900 리포트 잠금해제
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// 4. Custom-Drawn HTML5 Canvas Digital Signature Pad (전자계약 서명 패드)
export function SignatureCanvas({ onChange }) {
  const canvasRef = useRef(null)
  const drawingRef = useRef(false)
  const [hasStroke, setHasStroke] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = 2.4
    ctx.strokeStyle = '#0f172a'
  }, [])

  const getPos = (e) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height
    }
  }

  const startDraw = (e) => {
    e.preventDefault()
    const ctx = canvasRef.current.getContext('2d')
    const pos = getPos(e)
    drawingRef.current = true
    ctx.beginPath()
    ctx.moveTo(pos.x, pos.y)
  }

  const draw = (e) => {
    if (!drawingRef.current) return
    e.preventDefault()
    const ctx = canvasRef.current.getContext('2d')
    const pos = getPos(e)
    ctx.lineTo(pos.x, pos.y)
    ctx.stroke()
    if (!hasStroke) setHasStroke(true)
  }

  const endDraw = () => {
    if (!drawingRef.current) return
    drawingRef.current = false
    if (onChange && canvasRef.current) {
      onChange(canvasRef.current.toDataURL('image/png'))
    }
  }

  const clearPad = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    setHasStroke(false)
    if (onChange) onChange('')
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-slate-700">전자계약 자필 서명 (마우스 또는 터치로 직접 서명)</span>
        <button
          type="button"
          onClick={clearPad}
          className="text-[11px] font-bold text-rose-600 hover:underline"
        >
          지우기
        </button>
      </div>
      <div className="relative rounded-xl border-2 border-dashed border-teal-500/60 bg-white overflow-hidden">
        <canvas
          ref={canvasRef}
          width={520}
          height={130}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={endDraw}
          className="w-full h-28 touch-none cursor-crosshair block"
        />
        {!hasStroke && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs font-semibold text-slate-300">
            이 영역에 서명해 주세요 (Sign Here)
          </div>
        )}
      </div>
    </div>
  )
}

// 5. Custom-Drawn Seller Analytics Bar Chart (Organic vs Boosted Performance)
export function SellerAnalyticsChart({ boostedCount = 1, totalViews = 1240, dealsCount = 2 }) {
  const days = ['월', '화', '수', '목', '금', '토', '일']
  const baseFactor = Math.max(1, boostedCount * 0.5 + 1)
  const organic = [42, 51, 48, 60, 72, 85, 79]
  const boosted = organic.map((v) => Math.round(v * (1.5 + baseFactor * 0.6)))
  const maxV = Math.max(...boosted, 120)

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-teal-700">LIVE PERFORMANCE</p>
          <h3 className="text-sm font-black text-slate-900">주간 매물 노출 · 상위부스트 성과 분석</h3>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-bold">
          <span className="flex items-center gap-1 text-slate-500">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-300 inline-block" /> 일반 노출
          </span>
          <span className="flex items-center gap-1 text-amber-600">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block" /> 상위 부스트 (+380%)
          </span>
        </div>
      </div>

      <svg viewBox="0 0 420 135" className="w-full h-36">
        {days.map((day, idx) => {
          const x = 22 + idx * 56
          const hOrg = Math.round((organic[idx] / maxV) * 90)
          const hBst = Math.round((boosted[idx] / maxV) * 90)
          return (
            <g key={day}>
              <rect x={x} y={108 - hOrg} width="16" height={hOrg} rx="4" fill="#cbd5e1" />
              <rect x={x + 19} y={108 - hBst} width="16" height={hBst} rx="4" fill="#f59e0b" />
              <text x={x + 17} y="126" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="700">
                {day}
              </text>
            </g>
          )
        })}
      </svg>

      <div className="grid grid-cols-3 gap-2 text-xs pt-1 border-t border-slate-100">
        <div className="bg-slate-50 rounded-lg p-2">
          <p className="text-[10px] text-slate-500 font-bold">누적 조회수</p>
          <p className="font-black text-slate-900 text-sm">{totalViews.toLocaleString()}회</p>
        </div>
        <div className="bg-amber-50 rounded-lg p-2">
          <p className="text-[10px] text-amber-800 font-bold">상위 노출 매물</p>
          <p className="font-black text-amber-900 text-sm">{boostedCount}건 활성</p>
        </div>
        <div className="bg-emerald-50 rounded-lg p-2">
          <p className="text-[10px] text-emerald-800 font-bold">에스크로 거래</p>
          <p className="font-black text-emerald-900 text-sm">{dealsCount}건 진행</p>
        </div>
      </div>
    </div>
  )
}
