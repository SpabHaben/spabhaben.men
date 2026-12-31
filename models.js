'use strict';
// Each mesh contains object-space positions, normals and triangle indices exported by Blender.
window.marks=Object.create(null);
const createMarkViewer=(()=>{
  const pending=new Map();
  function load(key){
    if(!pending.has(key)){
      pending.set(key,new Promise((resolve,reject)=>{
        const script=document.createElement('script');
        script.onload=()=>resolve(window.marks[key]);
        script.onerror=()=>{pending.delete(key);reject(new Error('mesh unavailable'))};
        script.src='assets/'+key+'.mesh.js';
        document.head.append(script);
      }));
    }
    return pending.get(key);
  }

  const vertex=`
    attribute vec3 position, normal;
    uniform vec2 angle, fit;
    uniform vec4 eyelid;
    varying vec3 n, local;
    vec3 rotate(vec3 v) {
      vec2 c=cos(angle), s=sin(angle);
      vec3 p=vec3(v.x, c.y*v.y-s.y*v.z, s.y*v.y+c.y*v.z);
      return vec3(c.x*p.x+s.x*p.z, p.y, c.x*p.z-s.x*p.x);
    }
    void main(){
      vec3 point=position*.0001;
      local=point;
      vec3 up=vec3(.107,.986,.13);
      point-=up*dot(point-eyelid.xyz,up)*eyelid.w;
      vec3 xyz=rotate(point);
      gl_Position=vec4(xyz.xy*fit,-xyz.z/4.,1.);
      n=rotate(normal);
    }`;
  const fragment=`
    precision highp float;
    varying vec3 n, local;
    uniform vec3 paint;
    uniform float metal, rough, smile;
    // Rectangular studio softboxes, reflected by the rotating surface.
    float softbox(vec3 r,vec3 axis,vec2 size,float tilt){
      vec3 z=normalize(axis);
      vec3 x=normalize(cross(z,vec3(0.,1.,0.)));
      vec3 y=cross(z,x);
      float side=dot(r,z);
      if(side<.01)return 0.;
      vec2 q=vec2(dot(r,x),dot(r,y))/side;
      q=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*q;
      vec2 d=abs(q)-size;
      float f=rough*.85;
      return 1.-smoothstep(-f,f,max(d.x,d.y));
    }
    void main(){
      vec3 N=normalize(n);
      vec3 R=reflect(vec3(0.,0.,-1.),N);
      float F=pow(1.-clamp(N.z,0.,1.),4.);
      vec3 light=vec3(.022,.023,.028)+vec3(.042,.046,.054)*max(0.,R.y);
      light+=vec3(.9,.95,1.)*softbox(R,vec3(-4.,4.,4.),vec2(.21,.76),-.3)*4.;
      light+=vec3(.66,.83,1.)*softbox(R,vec3(3.,4.,-2.),vec2(.5,.4),.15)*6.;
      light+=vec3(1.,.94,.85)*softbox(R,vec3(4.,-3.,3.),vec2(.11,.77),.6)*6.;
      light+=vec3(.68,.77,1.)*softbox(R,vec3(0.,-5.,-3.),vec2(.64,.13),.1)*6.;
      light+=vec3(5.)*softbox(R,vec3(-5.,-2.,0.),vec2(.16,.48),.0);
      light+=vec3(3.9)*softbox(R,vec3(1.,1.,6.),vec2(.41,.063),.25);
      float L=.16+.96*max(0.,dot(N,normalize(vec3(-4.,4.,4.))))+
        .4*max(0.,dot(N,normalize(vec3(4.,-3.,3.))))+.54*max(0.,dot(N,normalize(vec3(3.,4.,-2.))));
      vec3 color=paint*L*(1.-metal*.99)+light*mix(mix(vec3(.056),paint,metal),vec3(1.),F);
      color+=F*.14;
      color=clamp((color*(2.51*color+.03))/(color*(2.43*color+.59)+.14),0.,1.);
      // Visor coordinates in Echo's local frame, before the viewer rotation.
      if(smile>0.){
        float x=dot(local,vec3(.9168,-.14795,.37092));
        float y=dot(local,vec3(.1067,.9858,.1296));
        float z=dot(local,vec3(-.3849,-.0792,.9196));
        float u=clamp(x,-.37,.37);
        float d=length(vec2(x-u,y+.735-1.24*u*u*smile));
        float lip=(1.-smoothstep(.043,.068,d))*smoothstep(1.16,1.24,z);
        color=mix(color,vec3(.58,1.,.05),lip*smile);
      }
      gl_FragColor=vec4(pow(color,vec3(.455)),1.);
    }`;

  // Measure from the optical centre to the outermost point on each axis.
  // Stored extents of the three transparent Blender stills, including fallback views.
  const stillBounds={
    echo:[[1,1],[1,1],[1,1]],
    bloom:[[1,1],[1,1],[1,1]],
    helix:[[1,1],[1,1],[1,1]],
    nova:[[.902,.779],[.548,.748],[.691,.724]],
    daisy:[[.742,.746],[.593,.769],[.624,.565]],
    crush:[[.745,.855],[.480,.854],[.870,.716]],
    drift:[[.806,.841],[.835,.808],[.580,.796]],
    shift:[[.660,.623],[.776,.659],[.413,.492]]
  };
  function fitZoom(value,width,height,x,y){
    const limit=.96*Math.min(width/x,height/y)/Math.min(width,height);
    const normal=.86;
    if(value<=1)return value*normal;
    return normal+(Math.min(limit,2.4)-normal)*(value-1)*2;
  }
  // Apply the vertex shader's rotations before fitting, including thin tips and satellite parts.
  function projectedBounds(parts,[yaw,pitch]){
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);
    let x=0,y=0;
    for(const {vertices:v} of parts){
      for(let j=0;j<v.length;j+=6){
        const ry=cx*v[j+1]-sx*v[j+2], rz=sx*v[j+1]+cx*v[j+2];
        x=Math.max(x,Math.abs(cy*v[j]+sy*rz));
        y=Math.max(y,Math.abs(ry));
      }
    }
    return [x/28750,y/28750];
  }

  let renderer;
  function init(){
    const canvas=document.createElement('canvas');
    const gl=canvas.getContext('webgl',{antialias:true,alpha:true,preserveDrawingBuffer:true});
    if(!gl) return null;
    const program=gl.createProgram();
    function attach(type,source){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER,vertex);
    attach(gl.FRAGMENT_SHADER,fragment);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    const uniforms={};
    for(const k of ['smile','eyelid','angle','fit','paint','metal','rough']) uniforms[k]=gl.getUniformLocation(program,k);
    const position=gl.getAttribLocation(program,'position'), normal=gl.getAttribLocation(program,'normal');
    gl.enableVertexAttribArray(position);gl.enableVertexAttribArray(normal);
    const buffers=new Map();
    function upload(type,encoded){
      const data=Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0));
      const buffer=gl.createBuffer();
      gl.bindBuffer(type,buffer);gl.bufferData(type,data,gl.STATIC_DRAW);
      return [buffer,data];
    }
    function draw(key,angle,zoom,blink=0,smile=0){
      if(!buffers.has(key)){
        buffers.set(key,window.marks[key].map(([material,vert,indices])=>{
          const [v,raw]=upload(gl.ARRAY_BUFFER,vert);
          const [i,bytes]=upload(gl.ELEMENT_ARRAY_BUFFER,indices);
          const vertices=new Int16Array(raw.buffer);
          let eye=null;
          if(key==='echo' && material[0]===.44){
            eye=[0,1,2].map(axis=>{
              let lo=Infinity,hi=-Infinity;
              for(let j=axis;j<vertices.length;j+=6){lo=Math.min(lo,vertices[j]);hi=Math.max(hi,vertices[j])}
              return (lo+hi)/20000;
            });
          }
          return {material,v,i,vertices,eye,count:bytes.length/2};
        }));
      }
      const ratio=Math.min(2,Math.max(window.devicePixelRatio,key==='helix'?1.6:1.25));
      const width=Math.round(canvas.clientWidth*ratio),height=Math.round(canvas.clientHeight*ratio);
      if(width<1||height<1)return;
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
      gl.viewport(0,0,width,height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const parts=buffers.get(key);
      const bounds=projectedBounds(parts,angle);
      const fitted=fitZoom(zoom,width,height,...bounds);
      const scale=fitted*Math.min(width,height)/2.875;
      gl.uniform2f(uniforms.fit,scale/width,scale/height);
      gl.uniform2fv(uniforms.angle,angle);
      for(const {v,i,material,count,eye} of parts){
        gl.uniform1f(uniforms.smile,key==='echo' && material[0]===.004 ? smile : 0);
        if(eye)gl.uniform4f(uniforms.eyelid,...eye,blink);
        else gl.uniform4f(uniforms.eyelid,0,0,0,0);
        gl.uniform3fv(uniforms.paint,material.slice(0,3));
        gl.uniform1f(uniforms.rough,material[3]);
        gl.uniform1f(uniforms.metal,material[4]);
        gl.bindBuffer(gl.ARRAY_BUFFER,v);
        gl.vertexAttribPointer(position,3,gl.SHORT,false,12,0);
        gl.vertexAttribPointer(normal,3,gl.SHORT,true,12,6);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);
        gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
      }
      return fitted;
    }
    return {canvas,draw};
  }
  function mount(host,key){
    const view=host.querySelector('.model-stage');
    const img=view.querySelector('img');
    const note=host.querySelector('.hint');
    const slider=host.querySelector('input');
    const imagePath=i=>'assets/'+key+(i||key==='helix'?i+1:'')+'.webp';
    let fallback=false,still=0,step=0;
    let angle=[0,0],canRotate=false,pressed,last,frame=0;
    let petting=false,distance=0,hoverX=0,hoverTime=0;
    const mood={smile:0,blink:0,yaw:0,pitch:0};
    let lastPet=-Infinity, lastTap=-Infinity, taps=0, lastFrame=0, happy=false;
    function react(pet){
      const now=performance.now();
      if(pet)lastPet=now;
      else{
        taps=now-lastTap<1300?taps+1:1;
        if(taps>=3)happy=true;
        lastTap=now;
      }
      note.hidden=true;
      schedule();
    }
    function animateEcho(){
      const now=performance.now(),dt=Math.min(50,now-lastFrame);
      lastFrame=now;
      const pet=now-lastPet,tap=now-lastTap;
      const stroking=pet<900;
      const target={
        smile:happy||stroking||tap<1100?1:0,
        blink:stroking ? .81:tap<145 ? .94:0,
        yaw:stroking ? .115*Math.sin(now*.006):0,
        pitch:stroking ? .11:tap<180?-.16:tap<400 ? .055:0
      };
      let moving=stroking||tap<1200;
      for(const k in mood){
        const diff=target[k]-mood[k];
        if(Math.abs(diff)<.001){mood[k]=target[k];continue}
        const tau=k==='blink'?55:k==='smile'?145:105;
        mood[k]+=diff*(1-Math.exp(-dt/tau));
        moving=true;
      }
      if(moving)schedule();
    }
    function onHead(e){
      const r=view.getBoundingClientRect(),size=Math.min(r.width,r.height)*slider.value;
      const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
      return Math.abs(x)<size*.27 && y<0 && y>-size*.32;
    }
    function draw(){
      const w=view.clientWidth,h=view.clientHeight;
      if(!w||!h)return;
      let scale;
      if(canRotate){
        if(key==='echo')animateEcho();
        const pose=reduced.matches?angle:[angle[0]+mood.yaw,angle[1]+mood.pitch];
        scale=renderer.draw(key,pose,+slider.value,mood.blink,mood.smile);
      }else{
        scale=fitZoom(+slider.value,w,h,...stillBounds[key][still]);
        img.style.transform='scale('+scale+')';
      }
      slider.setAttribute('aria-valuetext', Math.round(scale/.86*100)+'%');
    }
    function schedule(){
      if(frame)return;
      frame=requestAnimationFrame(()=>{frame=0;if(view.isConnected)draw()});
    }
    function setScale(){
      const progress=(slider.value-slider.min)/(slider.max-slider.min);
      slider.style.setProperty('--value',progress*100+'%');
      schedule();
    }
    function reset(){
      lastTap=lastPet=-Infinity; happy=false; taps=0;
      still=step=0;
      if(fallback)img.src=imagePath(0);
      angle=[0,0];
      slider.value='1';
      setScale();
    }
    slider.oninput=()=>{note.hidden=true;setScale()};
    host.querySelectorAll('[data-zoom]').forEach(button=>{
      button.onclick=()=>{
        slider.value=Number(slider.value)+Number(button.dataset.zoom);
        slider.oninput();
      };
    });
    setScale();
    const observer=new ResizeObserver(schedule);
    observer.observe(view);
    function rotate(dx,dy){
      if(fallback){
        step+=Math.abs(dx)>Math.abs(dy)?dx:dy;
        if(Math.abs(step)>=.35){
          still=(still+Math.sign(step)+3)%3;
          img.src=imagePath(still);
          note.hidden=true;
          step=0;
        }
        return;
      }
      angle[0]+=dx;angle[1]+=dy;
      note.hidden=true;
      schedule();
    }
    view.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0)return;
      view.setPointerCapture(e.pointerId);
      petting=key==='echo' && canRotate && onHead(e);
      distance=0;
      pressed=e.pointerId;last=[e.clientX,e.clientY];
    };
    view.onpointermove=e=>{
      if(pressed!==e.pointerId){
        if(key==='echo' && canRotate && !e.buttons && onHead(e)){
          const now=performance.now();
          if(now-hoverTime<180 && Math.abs(e.clientX-hoverX)>14){
            react(true);
            hoverX=e.clientX;
          }else if(now-hoverTime>=180)hoverX=e.clientX;
          hoverTime=now;
        }
        return;
      }
      distance+=Math.hypot(e.clientX-last[0],e.clientY-last[1]);
      if(petting){
        if(distance>6)react(true);
        last=[e.clientX,e.clientY];return;
      }
      if(key==='echo' && distance<6)return;
      const speed=5/Math.min(view.clientWidth,view.clientHeight);
      rotate((e.clientX-last[0])*speed,(e.clientY-last[1])*speed);
      last=[e.clientX,e.clientY];
    };
    view.onpointerup=e=>{
      if(key==='echo' && pressed===e.pointerId && distance<6)react(false);
    };
    view.onlostpointercapture=()=>{pressed=null};
    view.onkeydown=e=>{
      if(e.key==='Home'){e.preventDefault();reset();return}
      if(key==='echo' && (e.key==='Enter'||e.key===' ')){e.preventDefault();react(e.key===' ');return}
      const delta={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.2],ArrowDown:[0,.2]}[e.key];
      if(!delta)return;
      e.stopPropagation();e.preventDefault();rotate(...delta.map(n=>canRotate?n:n*2));
    };
    if(key!=='echo')view.ondblclick=reset;
    load(key).then(()=>{
      if(!view.isConnected)return;
      if(!renderer)renderer=init();
      if(!renderer)throw Error('WebGL unavailable');
      canRotate=true;
      view.append(renderer.canvas);
      draw();
    }).catch(()=>{
      if(!view.isConnected)return;
      canRotate=false;fallback=true;
      view.querySelector('canvas')?.remove();
      img.src=imagePath(0);img.hidden=false;
      note.textContent=lang('Потяните, чтобы сменить ракурс','Drag to switch views');
      schedule();
    });
    return ()=>{observer.disconnect();cancelAnimationFrame(frame)};
  }
  return mount;
})();
