'use strict'
// Only the designated public receiving card may be configured here, never payer details.
module.exports = () => {
  const number = (process.env.OX_RECEIVING_CARD || '').replace(/[ -]/g,'')
  const name = (process.env.OX_RECEIVING_NAME || '').trim()
  if (!/^\d{16}$/.test(number) || /^(\d)\1+$/.test(number) || !name || name.length>90) return null
  const sum = [...number].reduce((s,v,i)=>s+(i%2 ? +v : v*2-(v>4?9:0)),0)
  if (sum%10) return null
  return {number,name}
}
