import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://zstvubcracuqhizscfok.supabase.co'
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_nqQj02FtIOYPme3mfEHKfw_b1_5e5wo'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

export function parseListingImages(raw) {
  if (!raw) return []
  if (Array.isArray(raw)) return raw.filter(Boolean)
  const str = String(raw).trim()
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
  const images = parseListingImages(row.image_url)
  const extra = row.extra_info || {}
  return {
    id: row.id,
    title: row.title,
    city: row.city || '서울',
    district: row.district || row.city || '서울',
    neighborhood: row.neighborhood || '',
    subway: row.subway || '',
    property_type: row.property_type || 'Studio',
    transaction_type: row.transaction_type || '월세',
    roomCount: row.room_count || '원룸',
    deposit: Number(row.deposit || 0),
    monthly_rent: Number(row.monthly_rent || 0),
    maintenance_fee: Number(row.maintenance_fee || 0),
    area_m2: Number(row.area_m2 || 23),
    location_coords: row.lat && row.lng ? { lat: Number(row.lat), lng: Number(row.lng) } : null,
    tags: Array.isArray(row.tags) ? row.tags : [],
    description_kr: row.description_kr || '',
    description_en: row.description_en || '',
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
  const { data, error } = await supabase
    .from('listings')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data || []).map(mapDbRowToListing)
}

export async function uploadListingImage(file) {
  if (!file) return null
  const ext = (file.name.split('.').pop() || 'jpg').replace(/[^a-zA-Z0-9]/g, '')
  const filePath = `rooms/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`

  const { error } = await supabase.storage
    .from('listing-images')
    .upload(filePath, file, { cacheControl: '3600', upsert: false })

  if (error) {
    console.warn('Storage upload fallback:', error.message)
    return null
  }
  const { data } = supabase.storage.from('listing-images').getPublicUrl(filePath)
  return data?.publicUrl || null
}

export async function createCloudListing(payload) {
  const { data, error } = await supabase
    .from('listings')
    .insert([{ ...payload, status: 'active' }])
    .select()
    .single()
  if (error) throw error
  return mapDbRowToListing(data)
}

export async function updateCloudListingStatus(id, status) {
  const { error } = await supabase.from('listings').update({ status }).eq('id', id)
  if (error) throw error
}

export async function deleteCloudListing(id) {
  const { error } = await supabase.from('listings').delete().eq('id', id)
  if (error) throw error
}

export async function createCloudInquiry(payload) {
  const { data, error } = await supabase
    .from('inquiries')
    .insert([{ ...payload, status: 'pending' }])
    .select()
    .single()
  if (error) throw error
  return data
}

export async function fetchCloudInquiries() {
  const { data, error } = await supabase
    .from('inquiries')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) {
    console.warn('Inquiries fetch warning:', error.message)
    return []
  }
  return data || []
}

export async function updateCloudInquiryStatus(id, status) {
  const { error } = await supabase.from('inquiries').update({ status }).eq('id', id)
  if (error) throw error
}