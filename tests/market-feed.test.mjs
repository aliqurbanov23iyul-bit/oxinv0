import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
const load=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8')
test('Exchange prices drive practice positions and never fall back to generated quotes',()=>{
 let clock=1700000000000
 const {feed,engine}=vm.runInNewContext(load('engine.js')+'\n'+load('market-feed.js')+`
 const feed=new ExchangeFeed(new Instruments())
 ;({feed,engine:new PracticeEngine(feed)})`,{Date:{now:()=>clock}})
 const book={open:[],closed:[]}
 const id='BTC-USD'
 let serial=0
 const open=()=>engine.open(book,id,'up',100,5,Math.floor(clock/1000),0,0,String(++serial))
 assert.throws(open,/staleQuote/)
 assert.ok(Number.isNaN(feed.price(id,clock/1000)))
 feed.socket={readyState:1};feed.online=true;feed.heartbeat=clock;feed.connectionId='one'
 feed.ingest(id,[[clock,100,1]])
 assert.equal(open().entry,100)
 clock+=3000
 feed.heartbeat=clock
 feed.ingest(id,[[clock,101,2],[clock+2400,90,3]])
 engine.settle(book,Math.floor(clock/1000))
 clock+=2600
 engine.settle(book,Math.floor(clock/1000))
 assert.equal(book.closed[0].exit,101)
 assert.equal(book.closed[0].reason,'expired')
 const before=engine.available(book)
 open()
 feed.online=false
 engine.settle(book,Math.floor(clock/1000))
 assert.equal(engine.available(book),before)
 assert.equal(book.closed[0].reason,'void')
 assert.equal(book.closed[0].exit,null)
 assert.throws(open,/staleQuote/)
 assert.ok(Number.isFinite(feed.price('EUR-USD',clock/1000)))
})

