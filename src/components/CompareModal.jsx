import React from 'react'
import { X, Scale, CheckCircle2, XCircle, Trash2 } from 'lucide-react'
import { parseListingImages } from '../lib/supabase'
import { getT, translateListing } from '../lib/i18n'

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80'

export default function CompareModal({ items = [], onClose, onRemove, onSelectListing, lang = 'KR' }) {
  if (!items || items.length === 0) return null

  const t = getT(lang)

  const rows = [
    {
      label: t.depositRent,
      render: (item) => (
        <span className="font-extrabold text-teal-900">
          {Number(item?.deposit || 0)} / {Number(item?.monthly_rent || 0)}{t.manWon}
        </span>
      )
    },
    {
      label: t.monthlyTotalLabel,
      render: (item) => (
        <span className="font-extrabold text-rose-600">
          {Number(item?.monthly_rent || 0) + Number(item?.maintenance_fee || 0)}{t.manWon}
        </span>
      )
    },
    {
      label: t.areaLabel,
      render: (item) => `${item?.area_m2 || 23}m² (${(Number(item?.area_m2 || 23) / 3.3058).toFixed(1)}평)`
    },
    {
      label: `${t.allRooms} / ${t.allDeals}`,
      render: (item) => {
        const tr = translateListing(item, lang)
        return `${tr.displayRoom || item?.roomCount || t.roomOne} · ${tr.displayDeal || item?.transaction_type || t.dealWolse}`
      }
    },
    {
      label: t.floorMoveIn,
      render: (item) => {
        const tr = translateListing(item, lang)
        return `${tr.displayFloor || item?.floor || '3층'} · ${tr.displayDirection || item?.direction || '남향'}`
      }
    },
    {
      label: 'Location / Subway',
      render: (item) => {
        const tr = translateListing(item, lang)
        return `${tr.displayNeighborhood || item?.city} (${tr.displaySubway || item?.subway || ''})`
      }
    },
    {
      label: 'Elevator',
      render: (item) =>
        item?.elevator !== false ? (
          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold"><CheckCircle2 size={14} /> O</span>
        ) : (
          <span className="inline-flex items-center gap-1 text-slate-400"><XCircle size={14} /> X</span>
        )
    },
    {
      label: 'ARC Registration',
      render: (item) => {
        const tagStr = `${Array.isArray(item?.tags) ? item.tags.join(' ') : ''} ${item?.expat_tags || ''}`
        return tagStr.includes('ARC') || tagStr.includes('전입') ? (
          <span className="inline-flex items-center gap-1 text-teal-700 font-bold"><CheckCircle2 size={14} /> OK</span>
        ) : (
          <span className="text-slate-500">-</span>
        )
      }
    }
  ]

  return (
    <div className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-5" onClick={onClose}>
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
        <div className="bg-teal-900 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale size={20} className="text-amber-400" />
            <h2 className="text-base sm:text-lg font-extrabold">{t.compareTitle} ({items.length}/3)</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white min-w-[40px] min-h-[40px] flex items-center justify-center"
            aria-label="Close compare modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="overflow-x-auto overflow-y-auto p-4 sm:p-6">
          <table className="w-full text-xs sm:text-sm border-collapse min-w-[540px]">
            <thead>
              <tr>
                <th className="w-36 p-3 text-left bg-slate-50 border border-slate-200 font-bold text-slate-600">{t.compareShort}</th>
                {items.map((item) => {
                  const thumb = item?.images?.[0] || parseListingImages(item?.image_url)[0] || FALLBACK_IMG
                  const tr = translateListing(item, lang)
                  return (
                    <th key={item.id} className="p-3 border border-slate-200 bg-white align-top text-left">
                      <div className="relative h-28 rounded-lg overflow-hidden mb-2 bg-slate-200">
                        <img
                          src={thumb}
                          alt={tr.displayTitle || item?.title || 'Listing'}
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.src = FALLBACK_IMG }}
                        />
                        <button
                          onClick={() => onRemove && onRemove(item.id)}
                          className="absolute top-1.5 right-1.5 bg-black/70 hover:bg-rose-600 text-white p-2 rounded-full"
                          title="Remove"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                      <p className="font-extrabold text-slate-900 line-clamp-2 leading-snug">{tr.displayTitle || item?.title}</p>
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="hover:bg-slate-50/70">
                  <td className="p-3 border border-slate-200 bg-slate-50 font-bold text-slate-700">{row.label}</td>
                  {items.map((item) => (
                    <td key={item.id} className="p-3 border border-slate-200 text-slate-800">
                      {row.render(item)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td className="p-3 border border-slate-200 bg-slate-50 font-bold text-slate-700">-</td>
                {items.map((item) => (
                  <td key={item.id} className="p-3 border border-slate-200">
                    <button
                      onClick={() => { onClose(); onSelectListing && onSelectListing(item) }}
                      className="w-full min-h-[44px] py-2 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-lg text-xs"
                    >
                      {t.viewDetailsBook}
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
