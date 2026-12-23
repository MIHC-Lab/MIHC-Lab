// Sample a tube around a trefoil curve in 3D and project its surface.
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
canvas.width=1500; canvas.height=1200;
ctx.translate(750,600);ctx.scale(2,2);
const tau=Math.PI*2, sin=Math.sin,cos=Math.cos;
function curve(t){return [sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-sin(3*t)]}
let seed=18
function random(){return (seed=seed*16807%2147483647)/2147483647}
function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
function line(a,b,c,w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}
let stars=Array.from({length:160},()=>[random()*750-375,random()*600-300])
stars.forEach((a,i)=>{for(let b of stars.slice(i+1))if(Math.hypot(a[0]-b[0],a[1]-b[1])<77)line(a,b,'#82cfff30',.65);dot(...a,random()*2,'#91f5ff88')})
let points=[]
for(let i=0;i<480;i++){
 let t=i*tau/480,[x,y,z]=curve(t),[u,v,w]=curve(t+.001),a=Math.atan2(v-y,u-x),b=Math.atan2(w-z,Math.hypot(u-x,v-y))
 for(let j=0;j<54;j++){
 let p=j*tau/54+t*2,r=.51+.07*cos(5*p+3*t),X=x+r*(cos(p)*sin(a)-sin(p)*sin(b)*cos(a)),Y=y-r*(cos(p)*cos(a)+sin(p)*sin(b)*sin(a)),Z=z+r*sin(p)*cos(b)
 points.push([X*92,(Y+.48)*76+Z*43,Z-Y*.42,cos(t+.7),i,j])
 }}
ctx.globalCompositeOperation='lighter'
for(let [x,y,z,h,i,j] of points){
 let c=h>.25?'90,233,222':h<-.45?'157,139,255':'78,177,255'
 let k=(z+3)/5
 dot(x,y,.52+k*.81,'rgba('+c+','+(.19+k*.48)+')')
 if(random()<.06)dot(x+random()*48-24,y+random()*48-24,random()*1.2,'rgba('+c+',.6)')
 if(i%36===0&&j%17===0){for(let r of [15,8,4,2])dot(x,y,r,'rgba('+c+','+2/(r*r*.4)+')')}
}
