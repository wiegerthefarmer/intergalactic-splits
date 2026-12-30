import assert from 'node:assert/strict'
import {cleanWalk} from '../server/clean.js'
for(const x of [Infinity,NaN,'0',null])assert.equal(cleanWalk({x,z:1,yaw:0}),null)
assert.deepEqual(cleanWalk({x:99,z:-9,yaw:8,action:'chat',key:'secret'}),{x:25.35,z:-6,yaw:Math.PI,action:''})
assert.equal(cleanWalk({x:1,z:2,yaw:0,action:'Wave'}).action,'Wave')
