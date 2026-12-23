// Zero-API-Key Free External Services for OneThree Global Proptech
// All endpoints are 100% free without API key registration, with smart caching & fallbacks.

const FX_CACHE_KEY = 'onethree_fx_cache_v1'
const FALLBACK_RATES_FROM_KRW = {
  KRW: 1,
  USD: 1 / 1380,
  EUR: 1 / 1495,
  JPY: 1 / 9.1,
  CNY: 1 / 192,
  VND: 18.4,
  THB: 1 / 39.5
}

export const CURRENCIES = [
  { code: 'KRW', symbol: '₩', label: 'KRW (원)' },
  { code: 'USD', symbol: '$', label: 'USD ($)' },
  { code: 'EUR', symbol: '€', label: 'EUR (€)' },
  { code: 'JPY', symbol: '¥', label: 'JPY (¥)' },
  { code: 'CNY', symbol: '¥', label: 'CNY (元)' }
]

export async function fetchLiveExchangeRates() {
  try {
    const cachedRaw = sessionStorage.getItem(FX_CACHE_KEY)
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw)
      if (Date.now() - cached.ts < 30 * 60 * 1000 && cached.rates) {
        return { rates: cached.rates, isLive: true, updatedAt: cached.updatedAt }
      }
    }
  } catch {
    // ignore cache read issues
  }

  try {
    const res = await fetch('https://open.er-api.com/v6/latest/KRW')
    if (!res.ok) throw new Error('FX fetch failed')
    const data = await res.json()
    if (data?.rates?.USD) {
      const rates = {
        KRW: 1,
        USD: data.rates.USD,
        EUR: data.rates.EUR || FALLBACK_RATES_FROM_KRW.EUR,
        JPY: data.rates.JPY || FALLBACK_RATES_FROM_KRW.JPY,
        CNY: data.rates.CNY || FALLBACK_RATES_FROM_KRW.CNY,
        VND: data.rates.VND || FALLBACK_RATES_FROM_KRW.VND,
        THB: data.rates.THB || FALLBACK_RATES_FROM_KRW.THB
      }
      const payload = { rates, ts: Date.now(), updatedAt: data.time_last_update_utc || 'Live' }
      try {
        sessionStorage.setItem(FX_CACHE_KEY, JSON.stringify(payload))
      } catch {
        // ignore quota
      }
      return { rates, isLive: true, updatedAt: payload.updatedAt }
    }
  } catch {
    // fallback safely
  }

  return { rates: FALLBACK_RATES_FROM_KRW, isLive: false, updatedAt: 'Reference' }
}

export function formatManInCurrency(manAmount, currency = 'KRW', rates = FALLBACK_RATES_FROM_KRW) {
  const krw = Number(manAmount || 0) * 10000
  if (currency === 'KRW') {
    if (manAmount >= 10000) {
      const eok = Math.floor(manAmount / 10000)
      const rem = manAmount % 10000
      return rem > 0 ? `${eok}억 ${rem.toLocaleString()}만` : `${eok}억`
    }
    return `${Number(manAmount || 0).toLocaleString()}만`
  }
  const rate = rates?.[currency] || FALLBACK_RATES_FROM_KRW[currency] || FALLBACK_RATES_FROM_KRW.USD
  const converted = Math.round(krw * rate)
  const meta = CURRENCIES.find((c) => c.code === currency) || CURRENCIES[1]
  return `${meta.symbol}${converted.toLocaleString()}`
}

export function formatKrwInCurrency(krwAmount, currency = 'KRW', rates = FALLBACK_RATES_FROM_KRW) {
  const krw = Number(krwAmount || 0)
  if (currency === 'KRW') return `₩${krw.toLocaleString()}`
  const rate = rates?.[currency] || FALLBACK_RATES_FROM_KRW[currency] || FALLBACK_RATES_FROM_KRW.USD
  const converted = Math.round(krw * rate)
  const meta = CURRENCIES.find((c) => c.code === currency) || CURRENCIES[1]
  return `${meta.symbol}${converted.toLocaleString()}`
}

// Open-Meteo Free Weather API (Zero Key Required)
const WEATHER_MAP = {
  0: { kr: '맑음', en: 'Clear Sky', icon: 'sun' },
  1: { kr: '대체로 맑음', en: 'Mainly Clear', icon: 'sun' },
  2: { kr: '구름 조금', en: 'Partly Cloudy', icon: 'cloud-sun' },
  3: { kr: '흐림', en: 'Overcast', icon: 'cloud' },
  45: { kr: '안개', en: 'Foggy', icon: 'cloud' },
  48: { kr: '짙은 안개', en: 'Fog', icon: 'cloud' },
  51: { kr: '이슬비', en: 'Light Drizzle', icon: 'rain' },
  61: { kr: '비', en: 'Rain', icon: 'rain' },
  63: { kr: '비', en: 'Moderate Rain', icon: 'rain' },
  71: { kr: '눈', en: 'Snow', icon: 'snow' },
  80: { kr: '소나기', en: 'Showers', icon: 'rain' },
  95: { kr: '뇌우', en: 'Thunderstorm', icon: 'rain' }
}

const weatherMemCache = new Map()

export async function fetchNeighborhoodWeather(lat, lng) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  const key = `${lat.toFixed(2)},${lng.toFixed(2)}`
  if (weatherMemCache.has(key)) return weatherMemCache.get(key)

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=sunshine_duration&timezone=Asia%2FSeoul&forecast_days=1`
    const res = await fetch(url)
    if (!res.ok) throw new Error('Weather error')
    const data = await res.json()
    const code = data?.current?.weather_code ?? 1
    const cond = WEATHER_MAP[code] || WEATHER_MAP[2]
    const sunshineHrs = data?.daily?.sunshine_duration?.[0]
      ? (data.daily.sunshine_duration[0] / 3600).toFixed(1)
      : '7.5'
    const result = {
      temp: Math.round(data?.current?.temperature_2m ?? 18),
      humidity: Math.round(data?.current?.relative_humidity_2m ?? 48),
      wind: Math.round(data?.current?.wind_speed_10m ?? 6),
      sunshineHrs,
      labelKr: cond.kr,
      labelEn: cond.en,
      icon: cond.icon,
      isLive: true
    }
    weatherMemCache.set(key, result)
    return result
  } catch {
    return {
      temp: 19,
      humidity: 50,
      wind: 5,
      sunshineHrs: '7.8',
      labelKr: '쾌적 · 맑음',
      labelEn: 'Clear & Pleasant',
      icon: 'sun',
      isLive: false
    }
  }
}

// Nominatim Free OpenStreetMap Forward Geocoding (Zero Key Required)
export async function geocodeKoreanAddressFree(query) {
  const cleaned = String(query || '').trim()
  if (!cleaned) return null

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&accept-language=en&limit=1&q=${encodeURIComponent(`${cleaned}, South Korea`)}`
    const res = await fetch(url, {
      headers: { Accept: 'application/json' }
    })
    if (!res.ok) throw new Error('Nominatim failed')
    const list = await res.json()
    if (Array.isArray(list) && list.length > 0) {
      const hit = list[0]
      return {
        roadAddr: hit.display_name,
        lat: Number(hit.lat),
        lng: Number(hit.lon),
        source: 'osm-nominatim-free'
      }
    }
  } catch {
    // graceful fallback
  }

  return {
    roadAddr: `${cleaned}, South Korea`,
    lat: null,
    lng: null,
    source: 'fallback'
  }
}

// Deterministic neighborhood analytics & safety engine (works offline + live)
const DISTRICT_BENCHMARKS = {
  '서울': { avgRent: 68, avgDeposit: 500, trend: [62, 64, 65, 66, 67, 68], safetyBase: 91 },
  '인천': { avgRent: 52, avgDeposit: 450, trend: [48, 49, 50, 50, 51, 52], safetyBase: 93 },
  '경기': { avgRent: 54, avgDeposit: 400, trend: [50, 51, 52, 52, 53, 54], safetyBase: 92 },
  '부산': { avgRent: 55, avgDeposit: 380, trend: [50, 52, 53, 54, 54, 55], safetyBase: 90 },
  '대구': { avgRent: 44, avgDeposit: 320, trend: [41, 42, 42, 43, 43, 44], safetyBase: 94 },
  '대전': { avgRent: 45, avgDeposit: 300, trend: [42, 42, 43, 44, 44, 45], safetyBase: 93 },
  '광주': { avgRent: 42, avgDeposit: 300, trend: [39, 40, 40, 41, 41, 42], safetyBase: 92 },
  '제주': { avgRent: 50, avgDeposit: 350, trend: [47, 48, 49, 49, 50, 50], safetyBase: 89 }
}

export function computePropertyAnalytics(listing) {
  const cityKey = Object.keys(DISTRICT_BENCHMARKS).find((k) => (listing?.city || '').includes(k)) || '서울'
  const bench = DISTRICT_BENCHMARKS[cityKey]
  const rent = Number(listing?.monthly_rent || 0)
  const fee = Number(listing?.maintenance_fee || 0)
  const deposit = Number(listing?.deposit || 0)
  const effectiveRent = listing?.transaction_type === '전세' ? Math.round(deposit * 0.0042) : rent + fee

  const diffPct = bench.avgRent > 0
    ? Math.round(((effectiveRent - bench.avgRent) / bench.avgRent) * 100)
    : 0

  const tagStr = `${(listing?.tags || []).join(' ')} ${listing?.expat_tags || ''}`.toLowerCase()
  let safetyScore = listing?.safetyScore || bench.safetyBase
  if (tagStr.includes('arc') || tagStr.includes('전입')) safetyScore += 3
  if (listing?.isVerifiedOwner || listing?.boostTier === 'super_top') safetyScore += 3
  if (deposit > 3000) safetyScore -= 3
  safetyScore = Math.max(72, Math.min(99, safetyScore))

  const grade = safetyScore >= 94 ? 'A+' : safetyScore >= 88 ? 'A' : safetyScore >= 82 ? 'B+' : 'B'
  const ltvEstimate = deposit > 2000 ? 58 : deposit > 500 ? 41 : 28

  const months = ['7월', '8월', '9월', '10월', '11월', '12월']
  const trendSeries = months.map((m, idx) => ({
    month: m,
    districtAvg: bench.trend[idx],
    listingVal: Math.max(20, Math.round(effectiveRent * (0.96 + idx * 0.008)))
  }))

  return {
    cityKey,
    districtAvgRent: bench.avgRent,
    districtAvgDeposit: bench.avgDeposit,
    effectiveRent,
    diffPct,
    safetyScore,
    grade,
    ltvEstimate,
    trendSeries,
    isUndervalued: diffPct <= -5,
    registryClean: safetyScore >= 85,
    escrowEligible: true
  }
}
