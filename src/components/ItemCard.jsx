import React from 'react'

const priceTone = (p)=>{
  if (p < 20) return 'text-emerald-400'
  if (p <= 50) return 'text-amber-400'
  return 'text-rose-400'
}

export default function ItemCard({ item, onEdit, onDelete }){
  return (
    <div className="flex items-center justify-between p-4 rounded-2xl bg-white/3 border border-white/8">
      <div>
        <div className="font-semibold text-lg">{item.name}</div>
        <div className={'font-semibold mt-1 ' + priceTone(item.price)}>{item.price.toFixed(2)} $</div>
      </div>
      <div className="flex gap-2">
        <button onClick={onEdit} className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20">تعديل</button>
        <button onClick={onDelete} className="px-3 py-2 rounded-xl bg-rose-500/80 hover:bg-rose-500">حذف</button>
      </div>
    </div>
  )
}
