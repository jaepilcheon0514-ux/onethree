import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://zstvubcracuqhizscfok.supabase.co'
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_nqQj02FtIOYPme3mfEHKfw_b1_5e5wo'

const LOCAL_LISTINGS_KEY = 'onethree_local_cloud_listings'
const LOCAL_INQUIRIES_KEY = 'onethree_local_cloud_inquiries'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

function readLocalArray(key) {
  try {
    const raw = localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeLocalArray(key, arr) {
  try {
    localStorage.setItem(key, JSON.stringify(arr))
  } catch {
    // ignore quota errors
  }
}

export function parseListingImages(raw) {
  if (!raw) return []
  if (Array.isArray(raw)) return raw.filter(Boolean)
  const str = String(raw).trim()
  if (!str) return []
  if (str.startsWith('[')) {
    try {
      const parsed = JSON.parse(str)
      if (Array.isArray(parsed)) return parsed.filter(Boolean)
    } catch {
      return [str]
    }
  }
  return [str]
}

export function mapDbRowToListing(row) {
  if (!row || typeof row !== 'object') return null
  const images = parseListingImages(row.image_url)
  const extra = row.extra_info || {}
  return {
    id: row.id,
    title: row.title || '신규 등록 매물',
    city: row.city || '서울',
    district: row.district || row.city || '서울',
    neighborhood: row.neighborhood || '',
    subway: row.subway || '',
    property_type: row.property_type || 'Studio',
    transaction_type: row.transaction_type || '월세',
    roomCount: row.room_count || row.roomCount || '원룸',
    deposit: Number(row.deposit || 0),
    monthly_rent: Number(row.monthly_rent || 0),
    maintenance_fee: Number(row.maintenance_fee || 0),
    area_m2: Number(row.area_m2 || 23),
    location_coords: row.lat && row.lng ? { lat: Number(row.lat), lng: Number(row.lng) } : row.location_coords || null,
    tags: Array.isArray(row.tags) ? row.tags : [],
    description_kr: row.description_kr || '',
    description_en: row.description_en || '',
    description_vn: row.description_vn || '',
    description_th: row.description_th || '',
    description_cn: row.description_cn || '',
    description_uz: row.description_uz || '',
    image_url: images[0] || '',
    images,
    status: row.status || 'active',
    floor: extra.floor || '3층 / 5층',
    direction: extra.direction || '남향',
    moveInDate: extra.moveInDate || '즉시입주 가능',
    elevator: extra.elevator !== undefined ? extra.elevator : true,
    parking: extra.parking !== undefined ? extra.parking : false,
    options: Array.isArray(extra.options) ? extra.options : ['에어컨', '세탁기', '냉장고', '인덕션', 'Wi-Fi', '도어락'],
    includedUtils: Array.isArray(extra.includedUtils) ? extra.includedUtils : ['수도', '인터넷', 'TV'],
    agentId: row.agent_id || '',
    agentName: row.agent_name || '공인중개사 김원쓰리',
    createdAt: row.created_at || '',
    isUserCreated: true
  }
}

export async function fetchCloudListings() {
  const localRows = readLocalArray(LOCAL_LISTINGS_KEY).map(mapDbRowToListing).filter(Boolean)
  try {
    const { data, error } = await supabase
      .from('listings')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    const remoteRows = (data || []).map(mapDbRowToListing).filter(Boolean)
    const remoteIds = new Set(remoteRows.map((r) => String(r.id)))
    const offlineOnly = localRows.filter((r) => !remoteIds.has(String(r.id)))
    return [...offlineOnly, ...remoteRows]
  } catch (err) {
    if (localRows.length > 0) {
      return localRows
    }
    throw err
  }
}

export async function uploadListingImage(file) {
  if (!file) return null
  const ext = (file.name?.split('.').pop() || 'jpg').replace(/[^a-zA-Z0-9]/g, '')
  const filePath = `rooms/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`

  try {
    const { error } = await supabase.storage
      .from('listing-images')
      .upload(filePath, file, { cacheControl: '3600', upsert: false })

    if (error) {
      console.warn('Storage upload fallback:', error.message)
      return null
    }
    const { data } = supabase.storage.from('listing-images').getPublicUrl(filePath)
    return data?.publicUrl || null
  } catch {
    return null
  }
}

export async function createCloudListing(payload) {
  try {
    const { data, error } = await supabase
      .from('listings')
      .insert([{ ...payload, status: 'active' }])
      .select()
      .single()
    if (error) throw error
    return mapDbRowToListing(data)
  } catch (err) {
    console.warn('Supabase createCloudListing fallback to localStorage:', err?.message)
    const localRow = {
      ...payload,
      id: `local-${Date.now()}`,
      status: 'active',
      created_at: new Date().toISOString()
    }
    const existing = readLocalArray(LOCAL_LISTINGS_KEY)
    writeLocalArray(LOCAL_LISTINGS_KEY, [localRow, ...existing])
    return mapDbRowToListing(localRow)
  }
}

export async function updateCloudListing(id, payload) {
  if (String(id).startsWith('local-')) {
    const existing = readLocalArray(LOCAL_LISTINGS_KEY)
    let updatedRow = null
    const next = existing.map((item) => {
      if (String(item.id) === String(id)) {
        updatedRow = { ...item, ...payload, id: item.id }
        return updatedRow
      }
      return item
    })
    writeLocalArray(LOCAL_LISTINGS_KEY, next)
    return mapDbRowToListing(updatedRow || { ...payload, id })
  }

  try {
    const { data, error } = await supabase
      .from('listings')
      .update(payload)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return mapDbRowToListing(data)
  } catch (err) {
    const existing = readLocalArray(LOCAL_LISTINGS_KEY)
    if (existing.some((item) => String(item.id) === String(id))) {
      let updatedRow = null
      const next = existing.map((item) => {
        if (String(item.id) === String(id)) {
          updatedRow = { ...item, ...payload, id: item.id }
          return updatedRow
        }
        return item
      })
      writeLocalArray(LOCAL_LISTINGS_KEY, next)
      return mapDbRowToListing(updatedRow)
    }
    throw err
  }
}

export async function updateCloudListingStatus(id, status) {
  if (String(id).startsWith('local-')) {
    const existing = readLocalArray(LOCAL_LISTINGS_KEY)
    writeLocalArray(
      LOCAL_LISTINGS_KEY,
      existing.map((item) => (String(item.id) === String(id) ? { ...item, status } : item))
    )
    return
  }
  try {
    const { error } = await supabase.from('listings').update({ status }).eq('id', id)
    if (error) throw error
  } catch (err) {
    const existing = readLocalArray(LOCAL_LISTINGS_KEY)
    if (existing.some((item) => String(item.id) === String(id))) {
      writeLocalArray(
        LOCAL_LISTINGS_KEY,
        existing.map((item) => (String(item.id) === String(id) ? { ...item, status } : item))
      )
      return
    }
    throw err
  }
}

export async function deleteCloudListing(id) {
  if (String(id).startsWith('local-')) {
    const existing = readLocalArray(LOCAL_LISTINGS_KEY)
    writeLocalArray(
      LOCAL_LISTINGS_KEY,
      existing.filter((item) => String(item.id) !== String(id))
    )
    return
  }
  const { error } = await supabase.from('listings').delete().eq('id', id)
  if (error) throw error
}

export async function createCloudInquiry(payload) {
  try {
    const { data, error } = await supabase
      .from('inquiries')
      .insert([{ ...payload, status: 'pending' }])
      .select()
      .single()
    if (error) throw error
    return data
  } catch (err) {
    console.warn('Supabase createCloudInquiry fallback to localStorage:', err?.message)
    const localInquiry = {
      ...payload,
      id: `local-inq-${Date.now()}`,
      status: 'pending',
      created_at: new Date().toISOString()
    }
    const existing = readLocalArray(LOCAL_INQUIRIES_KEY)
    writeLocalArray(LOCAL_INQUIRIES_KEY, [localInquiry, ...existing])
    return localInquiry
  }
}

export async function fetchCloudInquiries() {
  const localInquiries = readLocalArray(LOCAL_INQUIRIES_KEY)
  try {
    const { data, error } = await supabase
      .from('inquiries')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) {
      console.warn('Inquiries fetch warning:', error.message)
      return localInquiries
    }
    const remote = data || []
    const remoteIds = new Set(remote.map((r) => String(r.id)))
    return [...localInquiries.filter((r) => !remoteIds.has(String(r.id))), ...remote]
  } catch {
    return localInquiries
  }
}

export async function updateCloudInquiryStatus(id, status) {
  if (String(id).startsWith('local-inq-')) {
    const existing = readLocalArray(LOCAL_INQUIRIES_KEY)
    writeLocalArray(
      LOCAL_INQUIRIES_KEY,
      existing.map((item) => (String(item.id) === String(id) ? { ...item, status } : item))
    )
    return
  }
  const { error } = await supabase.from('inquiries').update({ status }).eq('id', id)
  if (error) throw error
}
