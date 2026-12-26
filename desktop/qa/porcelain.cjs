// One porcelain rim impact. Paired, slightly split modes decay at different rates.
const hz=48000,n=Math.round(hz*1.15),buf=Buffer.alloc(44+2*n)
buf.write("RIFF");buf.writeUInt32LE(buf.length-8,4);buf.write("WAVEfmt ",8)
buf.writeUInt32LE(16,16);buf.writeUInt16LE(1,20);buf.writeUInt16LE(1,22)
buf.writeUInt32LE(hz,24);buf.writeUInt32LE(2*hz,28);buf.writeUInt16LE(2,32);buf.writeUInt16LE(16,34)
buf.write("data",36);buf.writeUInt32LE(n*2,40)
let seed=882
for(let i=0;i<n;i++){
 const t=i/hz
 let v=0
 for(const [f,level,life] of [[1451,.43,.23],[1456,.18,.21],[3168,.19,.128],[5148,.082,.055],[6630,.065,.031],[811,.11,.023]]){
   v+=Math.sin(Math.PI*2*f*t)*level*Math.exp(-t/life)
 }
 seed=seed*16807%2147483647
 v+=(seed/2147483647-.5)*.39*Math.exp(-t/.0025)
 buf.writeInt16LE(Math.round(v*14200*(1-Math.exp(-t/.0007))*Math.min(1,(1.15-t)*16)),44+i*2)
}
require('fs').writeFileSync(require('path').resolve(__dirname,'../../src/desktop/celadon.wav'),buf)
