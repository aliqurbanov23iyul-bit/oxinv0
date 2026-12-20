// Per-instrument generator, minute data, aggregated history and visual preferences.
function createInstrument(id,{seed=831,initial=100,length=1440,frames=[1,5,15],palette}={}){
  let last=initial
  function noise(){
    seed=seed*16807%2147483647
    return seed/2147483647
  }
  const minutes=Array.from({length},(_,i)=>{
    const open=last
    last+=(noise()-.5)*.74+Math.sin(i*.32)*.1
    return {i,open,high:Math.max(open,last)+noise()*.26,low:Math.min(open,last)-noise()*.26,close:last}
  })
  const histories=new Map()
  function history(interval){
    if(!frames.includes(interval))throw RangeError('Unsupported interval')
    const out=histories.get(interval)||[]
    // Only the last bucket changes during a local practice session.
    for(let i=Math.max(0,(out.length-1)*interval);i<minutes.length;i+=interval){
      const group=minutes.slice(i,i+interval)
      out[i/interval]={...group[0],high:Math.max(...group.map(c=>c.high)),low:Math.min(...group.map(c=>c.low)),close:group.at(-1).close}
    }
    histories.set(interval,out)
    return out
  }
  return {id,minutes,history,noise,frames,display:{interval:frames[0],view:'candle',grid:true,theme:0,zoom:0,background:0,palette}}
}