import {describe,expect,it} from 'vitest'
import {Round,path,dist,cell,xy,start,exit,W,make} from './src/sim'
const tick=(r:Round,n:number,x=0,y=0)=>{for(let i=0;i<n;i++)r.step(1/60,x,y)}
describe('Club',()=>{
 for(let m=0;m<3;m++)for(let h=0;h<3;h++)it('map '+m+' hero '+h,()=>{
 const r=new Round(h,m)
 const way=path(r.walls,start,exit)
 expect(way.length).toBeGreaterThan(150)
 for(const a of [...r.items,...r.cast,...r.enemies])expect(path(r.walls,start,cell(a)).length).toBeGreaterThan(0)
 r.skill();const expiry=[r.dash,r.enemies[0].until,r.lure][h]
 tick(r,2);r.skill();expect([r.dash,r.enemies[0].until,r.lure][h]).toBe(expiry)
 r.enemies.forEach(e=>e.until=120);r.queue=[0,5]
 for(const i of way){
 const a=xy(i)
 for(let j=0;j<80&&!r.end&&dist(a,r.p)>.06;j++)r.step(1/60,a.x-r.p.x>0.05?1:a.x-r.p.x<-.05?-1:0,a.y-r.p.y>.05?1:a.y-r.p.y<-.05?-1:0)
 if(r.end)break
 }
 expect(r.end).toBe('win');expect(r.points).toBeGreaterThan(1000)
 })
 it('no wall crossing or clock overrun',()=>{
 const r=new Round(0,1);r.enemies.forEach(e=>e.until=200)
 tick(r,300,1);expect(r.p.x).toBeLessThan(23.5)
 r.items=[make(15,cell(r.p)),make(15,cell(r.p)),make(15,cell(r.p))]
 tick(r,1);expect(r.clock).toBeCloseTo(95,1);tick(r,5800);expect(r.reason).toBe('Hết giờ')
 })
 for(let i=0;i<6;i++)it('NPC and event '+i,()=>{
 const r=new Round(i%3,i%3);const n=make(i+3,start)
 r.cast=[n];r.enemies[0]=make(9,start+W)
 r.interact();expect(n.used).toBe(true);r.fire(i)
 expect(r.event).toBe(i)
 r.enemies.forEach(e=>e.until=10)
 tick(r,380,1,-1)
 expect(r.event).toBe(-1);expect(r.walls.has(cell(r.p))).toBe(false)
 })
 it('manager catches a stationary player',()=>{
 const r=new Round(1,0);tick(r,600);expect(r.end).toBe('lose')
 })
})
