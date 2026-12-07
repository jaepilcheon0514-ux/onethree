const LAWD_CODES = [
  { match: '홍대', code: '11440', name: '서울 마포구', avgDeposit: 300, avgRent: 58 },
  { match: '연남', code: '11440', name: '서울 마포구', avgDeposit: 300, avgRent: 58 },
  { match: '이태원', code: '11170', name: '서울 용산구', avgDeposit: 400, avgRent: 68 },
  { match: '성수', code: '11200', name: '서울 성동구', avgDeposit: 350, avgRent: 62 },
  { match: '강남', code: '11680', name: '서울 강남구', avgDeposit: 500, avgRent: 75 },
  { match: '송도', code: '28185', name: '인천 연수구', avgDeposit: 450, avgRent: 52 },
  { match: '수원', code: '41117', name: '수원 영통구', avgDeposit: 380, avgRent: 50 },
  { match: '해운대', code: '26350', name: '부산 해운대구', avgDeposit: 400, avgRent: 58 },
  { match: '서면', code: '26230', name: '부산 부산진구', avgDeposit: 350, avgRent: 52 },
  { match: '대구 서구', code: '27170', name: '대구 서구', avgDeposit: 250, avgRent: 37 },
  { match: '대구 북구', code: '27230', name: '대구 북구', avgDeposit: 300, avgRent: 41 },
  { match: '대구 중구', code: '27110', name: '대구 중구', avgDeposit: 450, avgRent: 52 },
  { match: '대전', code: '30200', name: '대전 유성구', avgDeposit: 300, avgRent: 43 },
  { match: '제주', code: '50110', name: '제주시', avgDeposit: 350, avgRent: 48 }
]

export default async function handler(req, res) {
  const queryText = `${req.query.city || ''} ${req.query.district || ''}`
  const found = LAWD_CODES.find((item) => queryText.includes(item.match)) || {
    code: '11440',
    name: req.query.city || '주변 지역',
    avgDeposit: 350,
    avgRent: 50
  }

  const serviceKey = process.env.PUBLIC_DATA_API_KEY
  if (!serviceKey) {
    return res.status(200).json({
      source: 'fallback',
      regionName: found.name,
      avgDeposit: found.avgDeposit,
      avgRent: found.avgRent,
      sampleCount: 18
    })
  }

  try {
    const now = new Date()
    const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const dealYmd = `${prev.getFullYear()}${String(prev.getMonth() + 1).padStart(2, '0')}`
    const url = `http://apis.data.go.kr/1613000/RTMSDataSvcOffiRent/getRTMSDataSvcOffiRent?serviceKey=${encodeURIComponent(serviceKey)}&LAWD_CD=${found.code}&DEAL_YMD=${dealYmd}&numOfRows=30&pageNo=1`

    const response = await fetch(url)
    const xml = await response.text()
    const deposits = [...xml.matchAll(/<deposit>\s*([\d,]+)\s*<\/deposit>/g)].map((m) => Number(m[1].replace(/,/g, '')))
    const rents = [...xml.matchAll(/<monthlyRent>\s*([\d,]+)\s*<\/monthlyRent>/g)].map((m) => Number(m[1].replace(/,/g, '')))

    const wolseRents = rents.filter((r) => r > 0)
    if (wolseRents.length === 0) {
      return res.status(200).json({
        source: 'fallback',
        regionName: found.name,
        avgDeposit: found.avgDeposit,
        avgRent: found.avgRent,
        sampleCount: 12
      })
    }

    const avgRent = Math.round(wolseRents.reduce((a, b) => a + b, 0) / wolseRents.length)
    const avgDeposit = deposits.length
      ? Math.round(deposits.reduce((a, b) => a + b, 0) / deposits.length)
      : found.avgDeposit

    return res.status(200).json({
      source: 'live',
      regionName: found.name,
      dealYmd,
      avgDeposit,
      avgRent,
      sampleCount: wolseRents.length
    })
  } catch (err) {
    return res.status(200).json({
      source: 'fallback',
      regionName: found.name,
      avgDeposit: found.avgDeposit,
      avgRent: found.avgRent,
      error: err.message
    })
  }
}