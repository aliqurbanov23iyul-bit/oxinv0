import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8')
test('AZ virtual terminal shows one central warning and blocks real orders',()=>{
 const body=read('az/terminal.html').split('<body')[1]
 assert.equal((body.match(/>demo</gi)||[]).length,1)
 assert.match(body,/class="canvas"><span id="azPracticeNotice"/)
 const js=read('terminal.js')
 const open=js.slice(js.indexOf('function openPosition('),js.indexOf('for (const b of all(\'[data-direction]\')'))
 assert.ok(open.startsWith('function openPosition'))
 vm.runInNewContext(open+";openPosition('up');openPosition('down')",{walletMode:'real'})
})
test('Virtual up and down, reservation, expiry, history, tie and insufficient funds',()=>{
 const Engine=vm.runInNewContext(read('engine.js')+';PracticeEngine')
 const engine=new Engine({price:(id,t)=>t===0?100:101})
 const book={open:[],closed:[]}
 const order=(id,side,amount,t=0)=>engine.open(book,'TEST',side,amount,5,t,0,0,id)
 order('one','up',100)
 order('two','down',50)
 assert.equal(engine.available(book),9850)
 assert.throws(()=>order('three','up',9900),/insufficient/)
 assert.equal(engine.settle(book,4).length,0)
 engine.settle(book,5)
 assert.equal(book.closed.length,2)
 assert.equal(engine.available(book),10030)
 order('four','down',100,6)
 engine.settle(book,11)
 assert.equal(book.closed[0].pnl,0)
 assert.equal(book.open.length,0)
 assert.equal(engine.available(book),10030)
})
