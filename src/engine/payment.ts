// This module never changes a hero, the deck or the current decision.
// Keep zero-resource heroes in eligible for sphere checks, but not in pool.
type Source = {i:number; r:number}

export function budget<T extends Source>(eligible:T[], minimum:number, solo:boolean, split:boolean, free:boolean) {
  const pool = eligible.filter(h=>h.r>0)
  if (solo) pool.sort((a,b)=>Number(b.i===0)-Number(a.i===0))
  const available = pool.reduce((n,h)=>n+h.r,0)
  const enough = Number.isSafeInteger(minimum) && minimum>=0 && (free || eligible.length>0) && available>=minimum && (!split || pool.length===3)
  const canChoose = enough && !split && minimum>0 && pool.length>1 && available>minimum
  return {eligible,pool,available,minimum,solo,split,free,enough,canChoose}
}

// Preserve the order used by existing replays. In solo the last source
// pays first, keeping Aragorn's resources until they are needed.
export function allocation<T extends Source>(
  q:{eligible:T[]; pool:T[]; solo:boolean; split:boolean; enough:boolean; cost:number|'X'},
  first:T|null=null
) {
  const {pool,eligible,solo,split,cost}=q
  const plan=pool.map(()=>0)
  if(q.enough && cost!=='X'){
    let left=cost
    const order=pool.map((_,i)=>i)
    if(solo)order.reverse()
    if(first && pool.includes(first)) order.unshift(...order.splice(order.indexOf(pool.indexOf(first)),1))
    for(const i of order){
      const n=Math.min(left,split?1:pool[i]!.r)
      plan[i]=n
      left-=n
    }
    if(left!==0)throw Error('Rencana pembayaran tidak lengkap.')
  }
  const rows=eligible.map(h=>({h,before:h.r,after:h.r-(plan[pool.indexOf(h)]??0)}))
  return {plan,rows}
}

export function manualPayment<T extends Source>(pool:T[], remaining:number, reserved:number[]=[], pick?:T) {
  const rows=pool.map((h,i)=>{
    const before=h.r-(reserved[i]??0)
    return {h,before,after:before-Number(h===pick)}
  })
  const available=rows.filter(r=>r.after>0)
  const left=remaining-Number(!!pick)
  const forced=left>0 && available.length===1 ? available[0] : undefined
  if(forced)forced.after-=left
  return {rows,available,left,forced}
}
