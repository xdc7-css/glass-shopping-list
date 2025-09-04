import React, { useEffect, useMemo, useState } from 'react'
import ItemCard from './ItemCard'
import Toast from './Toast'

export default function ShoppingList(){
  const [items, setItems] = useState(()=>{
    try { return JSON.parse(localStorage.getItem('gsl-items')||'[]') } catch { return [] }
  })
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [editing, setEditing] = useState(null)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('new')
  const [toast, setToast] = useState('')

  useEffect(()=>{ localStorage.setItem('gsl-items', JSON.stringify(items)) }, [items])

  const total = useMemo(()=> items.reduce((s,i)=>s+i.price, 0), [items])

  const showToast = (m)=>{ setToast(m); setTimeout(()=>setToast(''), 3000) }

  const addItem = ()=>{
    const n = name.trim()
    const p = parseFloat(price)
    if(!n || !price){ showToast('أدخل اسم المنتج وسعره'); return }
    if(Number.isNaN(p) || p <= 0){ showToast('السعر غير صالح'); return }
    const dup = items.some(it=>it.name.trim().toLowerCase()===n.toLowerCase())
    if(dup){ showToast('هذا المنتج موجود بالفعل'); return }
    setItems(prev=>[...prev, { id: Date.now(), name:n, price:p }])
    setName(''); setPrice('')
  }

  const beginEdit = (id)=>{
    const it = items.find(i=>i.id===id)
    setEditing({ ...it })
  }

  const saveEdit = ()=>{
    if(!editing) return
    const n = editing.name.trim()
    const p = parseFloat(editing.price)
    if(!n || editing.price===''){ showToast('أدخل اسم وسعر صالحين'); return }
    if(Number.isNaN(p) || p <= 0){ showToast('السعر غير صالح'); return }
    const dup = items.some(it=>it.id!==editing.id && it.name.trim().toLowerCase()===n.toLowerCase())
    if(dup){ showToast('اسم مكرر'); return }
    setItems(prev=>prev.map(it=> it.id===editing.id ? { ...it, name:n, price:p } : it))
    setEditing(null)
  }

  const remove = (id)=> setItems(prev=>prev.filter(i=>i.id!==id))
  const clearAll = ()=> { if(window.confirm('حذف جميع العناصر؟')) setItems([]) }

  const filtered = useMemo(()=>{
    const q = query.trim().toLowerCase()
    let arr = items.filter(it=>it.name.toLowerCase().includes(q))
    switch(sort){
      case 'name': arr = [...arr].sort((a,b)=>a.name.localeCompare(b.name,'ar')); break;
      case 'priceAsc': arr = [...arr].sort((a,b)=>a.price-b.price); break;
      case 'priceDesc': arr = [...arr].sort((a,b)=>b.price-a.price); break;
      default: arr = [...arr].sort((a,b)=>b.id-a.id)
    }
    return arr
  }, [items, query, sort])

  return (
    <div className="glass-card p-6 rounded-3xl shadow-glass">
      <Toast message={toast} />
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">قائمة التسوق</h2>
        <div className="text-right">
          <div className="text-sm text-white/80">المجموع</div>
          <div className="font-semibold text-lg tabular-nums">{total.toFixed(2)} $</div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <input className="flex-1 rounded-2xl px-4 py-3 bg-white/5 border border-white/10 placeholder-white/70 outline-none" placeholder="اسم المنتج" value={name} onChange={e=>setName(e.target.value)} />
          <input type="number" inputMode="decimal" step="0.01" min="0" value={price} onChange={e=>setPrice(e.target.value)} className="w-40 rounded-2xl px-4 py-3 bg-white/5 border border-white/10 outline-none" placeholder="السعر" />
          <button onClick={addItem} className="rounded-2xl px-5 py-3 bg-emerald-500/90 hover:bg-emerald-500">إضافة</button>
        </div>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex gap-3 items-center">
            <input className="rounded-2xl px-4 py-2 bg-white/5 border border-white/10 outline-none" placeholder="بحث..." value={query} onChange={e=>setQuery(e.target.value)} />
            <select value={sort} onChange={e=>setSort(e.target.value)} className="rounded-2xl px-3 py-2 bg-white/5 border border-white/10 outline-none">
              <option value="new">الأحدث</option>
              <option value="name">الاسم</option>
              <option value="priceAsc">السعر (تصاعدي)</option>
              <option value="priceDesc">السعر (تنازلي)</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button onClick={clearAll} className="rounded-2xl px-4 py-2 bg-rose-500/80 hover:bg-rose-500">حذف الكل</button>
          </div>
        </div>

        <div className="space-y-3">
          {filtered.length===0 ? (
            <div className="p-6 rounded-2xl bg-white/5 text-center">لا توجد عناصر — أضف الآن</div>
          ) : filtered.map(it=> (
            <ItemCard key={it.id} item={it} onEdit={()=>beginEdit(it.id)} onDelete={()=>remove(it.id)} />
          ))}
        </div>

        {editing && (
          <div className="mt-4 p-4 rounded-2xl bg-white/5 border border-white/10 flex gap-3 items-center">
            <input className="flex-1 rounded-2xl px-4 py-2 bg-transparent outline-none" value={editing.name} onChange={e=>setEditing({...editing, name:e.target.value})} />
            <input type="number" className="w-40 rounded-2xl px-4 py-2 bg-transparent outline-none" value={editing.price} onChange={e=>setEditing({...editing, price:e.target.value})} />
            <button onClick={saveEdit} className="px-4 py-2 rounded-2xl bg-emerald-500/90">حفظ</button>
            <button onClick={()=>setEditing(null)} className="px-4 py-2 rounded-2xl bg-white/10">إلغاء</button>
          </div>
        )}
      </div>

      <div className="mt-6 text-sm text-white/70 text-center">مشروع جاهز Vite + React + Tailwind • تصميم زجاجي</div>
    </div>
  )
}
