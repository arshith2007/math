/* Worker client with a main-thread fallback for file:// launches. */
class MXWorker {
  constructor(){
    this.worker=null; this.seq=0; this.pending=new Map();
    try {
      if(location.protocol!=='file:') {
        this.worker=new Worker('js/workers/image-worker.js');
        this.worker.onmessage=e=>{const p=this.pending.get(e.data.id);if(!p)return;this.pending.delete(e.data.id);e.data.error?p.reject(Error(e.data.error)):p.resolve(new Uint8ClampedArray(e.data.buffer));};
        this.worker.onerror=()=>{for(const p of this.pending.values())p.reject(Error('Image worker failed.'));this.pending.clear();};
      }
    } catch(e) { this.worker=null; }
  }
  run(imageData,op){
    const copy=new Uint8ClampedArray(imageData.data),id=++this.seq;
    if(!this.worker) return Promise.resolve().then(()=>mxFallback(copy,imageData.width,imageData.height,op));
    return new Promise((resolve,reject)=>{this.pending.set(id,{resolve,reject});this.worker.postMessage({id,width:imageData.width,height:imageData.height,buffer:copy.buffer,op},[copy.buffer]);});
  }
}
function mxFallback(s,w,h,op){
 let out;
 if(op.kind==='geometry')out=geometry(s,w,h,op.matrix,op.interpolation);
 else if(op.kind==='kernel')out=kernel(s,w,h,op);
 else if(op.kind==='colour')out=colour(s,op.matrix);
 else if(op.kind==='adjust')out=adjust(s,op.brightness,op.contrast);
 else if(op.kind==='threshold')out=threshold(s,op.threshold);
 else if(op.kind==='otsu')out=threshold(s,otsu(s));
 else if(op.kind==='equalize')out=equalize(s,w,h);
 else if(op.kind==='vision')out=vision(s,w,h,op.mode);
 else throw Error('Unknown processing operation.');
 return out;
}
function inv(m){const[a,b,c,d,e,f,g,h,i]=m,A=e*i-f*h,B=f*g-d*i,C=d*h-e*g,D=c*h-b*i,E=a*i-c*g,F=b*g-a*h,G=b*f-c*e,H=c*d-a*f,I=a*e-b*d,z=a*A+b*B+c*C;if(Math.abs(z)<1e-10)throw Error('Singular matrix: cannot inverse-map this transform.');return[A,D,G,B,E,H,C,F,I].map(v=>v/z);}
function geometry(s,w,h,m,mode){const q=inv(m),o=new Uint8ClampedArray(s.length);function px(x,y,c){if(x<0||y<0||x>=w||y>=h)return c===3?0:0;return s[(y*w+x)*4+c];}for(let y=0;y<h;y++)for(let x=0;x<w;x++){const z=q[6]*x+q[7]*y+q[8]||1,sx=(q[0]*x+q[1]*y+q[2])/z,sy=(q[3]*x+q[4]*y+q[5])/z,p=(y*w+x)*4;for(let c=0;c<4;c++){if(mode==='nearest')o[p+c]=px(Math.round(sx),Math.round(sy),c);else{const x0=Math.floor(sx),y0=Math.floor(sy),dx=sx-x0,dy=sy-y0;o[p+c]=px(x0,y0,c)*(1-dx)*(1-dy)+px(x0+1,y0,c)*dx*(1-dy)+px(x0,y0+1,c)*(1-dx)*dy+px(x0+1,y0+1,c)*dx*dy;}}}return o;}
function kernel(s,w,h,{values,size,divisor,bias}){if(!Number.isFinite(divisor)||divisor===0)throw Error('Kernel divisor must be a non-zero number.');const o=new Uint8ClampedArray(s.length),half=size>>1;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=(y*w+x)*4;for(let c=0;c<3;c++){let sum=0;for(let ky=0;ky<size;ky++)for(let kx=0;kx<size;kx++){const xx=Math.max(0,Math.min(w-1,x+kx-half)),yy=Math.max(0,Math.min(h-1,y+ky-half));sum+=s[(yy*w+xx)*4+c]*values[ky*size+kx];}o[p+c]=sum/divisor+bias;}o[p+3]=s[p+3];}return o;}
function colour(s,m){const o=new Uint8ClampedArray(s.length);for(let p=0;p<s.length;p+=4){const v=[s[p],s[p+1],s[p+2],s[p+3],1];for(let r=0;r<4;r++){let n=0;for(let c=0;c<5;c++)n+=m[r*5+c]*v[c];o[p+r]=n;}}return o;}
function adjust(s,b,c){const o=new Uint8ClampedArray(s),factor=(259*(c+255))/(255*(259-c));for(let p=0;p<s.length;p+=4)for(let k=0;k<3;k++)o[p+k]=factor*(s[p+k]-128)+128+b;return o;}
function gray(s,p){return .2126*s[p]+.7152*s[p+1]+.0722*s[p+2];}function threshold(s,t){const o=new Uint8ClampedArray(s);for(let p=0;p<s.length;p+=4){const v=gray(s,p)>=t?255:0;o[p]=o[p+1]=o[p+2]=v;}return o;}
function hist(s){const h=new Uint32Array(256);for(let p=0;p<s.length;p+=4)h[Math.round(gray(s,p))]++;return h;}function otsu(s){const h=hist(s),total=s.length/4;let sum=0;for(let i=0;i<256;i++)sum+=i*h[i];let sb=0,wb=0,best=-1,t=128;for(let i=0;i<256;i++){wb+=h[i];if(!wb)continue;const wf=total-wb;if(!wf)break;sb+=i*h[i];const v=wb*wf*(sb/wb-(sum-sb)/wf)**2;if(v>best){best=v;t=i;}}return t;}
function equalize(s,w,h){const histo=hist(s),cdf=new Uint32Array(256);let sum=0,first=0;for(let i=0;i<256;i++){sum+=histo[i];cdf[i]=sum;if(!first&&sum)first=sum;}const map=Array.from(cdf,v=>Math.round((v-first)/(w*h-first||1)*255)),o=new Uint8ClampedArray(s);for(let p=0;p<s.length;p+=4){const l=Math.round(gray(s,p)),ratio=l?map[l]/l:0;o[p]*=ratio;o[p+1]*=ratio;o[p+2]*=ratio;}return o;}
function vision(s,w,h,mode){if(mode==='sobel'||mode==='laplacian')return kernel(s,w,h,mode==='sobel'?{values:[-1,0,1,-2,0,2,-1,0,1],size:3,divisor:1,bias:128}:{values:[0,1,0,1,-4,1,0,1,0],size:3,divisor:1,bias:128});if(mode==='emboss')return kernel(s,w,h,{values:[-2,-1,0,-1,1,1,0,1,2],size:3,divisor:1,bias:128});return s;}
