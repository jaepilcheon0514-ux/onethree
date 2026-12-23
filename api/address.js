// Zero-API-Key Free Address Geocoding Endpoint (OpenStreetMap Nominatim)
export default async function handler(req, res) {
  const keyword = String(req.query.keyword || '').trim()
  if (!keyword) {
    return res.status(400).json({ error: '검색할 주소를 입력해주세요.' })
  }

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&accept-language=en&limit=1&q=${encodeURIComponent(`${keyword}, South Korea`)}`
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'OneThree-Proptech/3.0'
      }
    })
    const list = await response.json()
    const hit = Array.isArray(list) ? list[0] : null

    if (!hit) {
      return res.status(200).json({
        source: 'fallback',
        roadAddr: `${keyword}, South Korea`,
        lat: null,
        lng: null
      })
    }

    return res.status(200).json({
      source: 'osm-nominatim-free',
      roadAddr: hit.display_name,
      lat: Number(hit.lat),
      lng: Number(hit.lon),
      siNm: hit.address?.city || hit.address?.province || 'South Korea',
      sggNm: hit.address?.borough || hit.address?.suburb || ''
    })
  } catch (err) {
    return res.status(200).json({
      source: 'fallback',
      roadAddr: `${keyword}, South Korea`,
      error: err.message
    })
  }
}
