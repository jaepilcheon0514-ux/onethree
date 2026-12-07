export default async function handler(req, res) {
  const keyword = String(req.query.keyword || '').trim()
  if (!keyword) {
    return res.status(400).json({ error: '검색할 주소를 입력해주세요.' })
  }

  const confmKey = process.env.JUSO_API_KEY
  if (!confmKey) {
    return res.status(200).json({
      source: 'fallback',
      roadAddr: `${keyword} (English Road Address Ready)`,
      siNm: keyword.includes('대구') ? '대구광역시' : keyword.includes('부산') ? '부산광역시' : '서울특별시',
      sggNm: keyword.split(' ')[0] || '마포구',
      zipNo: '04000'
    })
  }

  try {
    const apiUrl = `https://business.juso.go.kr/addrlink/addrEngApi.do?confmKey=${encodeURIComponent(confmKey)}&currentPage=1&countPerPage=3&keyword=${encodeURIComponent(keyword)}&resultType=json`
    const response = await fetch(apiUrl)
    const data = await response.json()
    const juso = data?.results?.juso?.[0]

    if (!juso) {
      return res.status(200).json({ source: 'empty', roadAddr: keyword })
    }

    return res.status(200).json({
      source: 'live',
      roadAddr: juso.roadAddr,
      korAddr: juso.korAddr,
      siNm: juso.siNm,
      sggNm: juso.sggNm,
      zipNo: juso.zipNo
    })
  } catch (err) {
    return res.status(200).json({ source: 'fallback', roadAddr: keyword, error: err.message })
  }
}