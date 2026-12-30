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
    varying vec3 n;
    vec3 rotate(vec3 v) {
      vec2 c=cos(angle), s=sin(angle);
      vec3 p=vec3(v.x, c.y*v.y-s.y*v.z, s.y*v.y+c.y*v.z);
      return vec3(c.x*p.x+s.x*p.z, p.y, c.x*p.z-s.x*p.x);
    }
    void main(){
      vec3 xyz=rotate(position*.0001);
      gl_Position=vec4(xyz.xy*fit,-xyz.z/4.,1.);
      n=rotate(normal);
    }`;
  const fragment=`
    precision highp float;
    varying vec3 n;
    uniform vec3 paint;
    uniform float metal, rough;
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
      vec3 light=vec3(.035,.035,.06)+vec3(.19,.21,.27)*max(0.,R.y);
      light+=vec3(.9,.95,1.)*softbox(R,vec3(-4.,4.,4.),vec2(.21,.76),-.3)*4.;
      light+=vec3(.66,.83,1.)*softbox(R,vec3(3.,4.,-2.),vec2(.5,.4),.15)*6.;
      light+=vec3(1.,.94,.85)*softbox(R,vec3(4.,-3.,3.),vec2(.11,.77),.6)*6.;
      light+=vec3(.68,.77,1.)*softbox(R,vec3(0.,-5.,-3.),vec2(.64,.13),.1)*6.;
      light+=vec3(5.)*softbox(R,vec3(-5.,-2.,0.),vec2(.16,.48),.0);
      light+=vec3(3.9)*softbox(R,vec3(1.,1.,6.),vec2(.41,.063),.25);
      float L=.16+.96*max(0.,dot(N,normalize(vec3(-4.,4.,4.))))+
        .4*max(0.,dot(N,normalize(vec3(4.,-3.,3.))))+.54*max(0.,dot(N,normalize(vec3(3.,4.,-2.))));
      vec3 color=paint*L*(1.-metal*.92)+light*mix(mix(vec3(.056),paint,metal),vec3(1.),F);
      color+=F*.32;
      color=clamp((color*(2.51*color+.03))/(color*(2.43*color+.59)+.14),0.,1.);
      gl_FragColor=vec4(pow(color,vec3(.455)),1.);
    }`;

  // Measure from the optical centre to the outermost point on each axis.
  // Stored extents of the three transparent Blender stills, including fallback views.
  const stillBounds={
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
    for(const k of ['angle','fit','paint','metal','rough']) uniforms[k]=gl.getUniformLocation(program,k);
    const position=gl.getAttribLocation(program,'position'), normal=gl.getAttribLocation(program,'normal');
    gl.enableVertexAttribArray(position);gl.enableVertexAttribArray(normal);
    const buffers=new Map();
    function upload(type,encoded){
      const data=Uint8Array.from(atob(encoded),ch=>ch.charCodeAt(0));
      const buffer=gl.createBuffer();
      gl.bindBuffer(type,buffer);gl.bufferData(type,data,gl.STATIC_DRAW);
      return [buffer,data];
    }
    function draw(key,angle,zoom){
      if(!buffers.has(key)){
        buffers.set(key,window.marks[key].map(([material,vert,indices])=>{
          const [v,raw]=upload(gl.ARRAY_BUFFER,vert);
          const [i,bytes]=upload(gl.ELEMENT_ARRAY_BUFFER,indices);
          return {material,v,i,vertices:new Int16Array(raw.buffer),count:bytes.length/2};
        }));
      }
      const ratio=Math.min(2,Math.max(window.devicePixelRatio,key==='helix'?1.5:1));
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
      for(const {v,i,material,count} of parts){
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
    let still=0, step=0;
    let angle=[0,0],active=false,canRotate=false,pressed,last,frame=0;
    function draw(){
      const w=view.clientWidth,h=view.clientHeight;
      if(!w||!h)return;
      let scale;
      if(active && canRotate){
        scale=renderer.draw(key,angle,+slider.value);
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
      active=false;
      still=step=0;
      if(renderer)renderer.canvas.hidden=true;
      img.hidden=false;
      img.src='assets/'+key+'.webp';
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
      if(!canRotate){
        step+=Math.abs(dx)>Math.abs(dy)?dx:dy;
        if(Math.abs(step)>=.35){
          still=(still+Math.sign(step)+3)%3;
          img.src='assets/'+key+(still?still+1:'')+'.webp';
          note.hidden=true;
          step=0;
        }
        return;
      }
      active=true;
      renderer.canvas.hidden=false;
      img.hidden=true;
      angle[0]+=dx;angle[1]+=dy;
      note.hidden=true;
      schedule();
    }
    view.onpointerdown=e=>{
      if(!e.isPrimary || e.button!==0)return;
      view.setPointerCapture(e.pointerId);
      pressed=e.pointerId;last=[e.clientX,e.clientY];
    };
    view.onpointermove=e=>{
      if(pressed!==e.pointerId)return;
      const speed=5/Math.min(view.clientWidth,view.clientHeight);
      rotate((e.clientX-last[0])*speed,(e.clientY-last[1])*speed);
      last=[e.clientX,e.clientY];
    };
    view.onlostpointercapture=()=>{pressed=null};
    view.onkeydown=e=>{
      if(e.key==='Home'){e.preventDefault();reset();return}
      const delta={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.2],ArrowDown:[0,.2]}[e.key];
      if(!delta)return;
      e.stopPropagation();e.preventDefault();rotate(...delta.map(n=>canRotate?n:n*2));
    };
    view.ondblclick=reset;
    load(key).then(()=>{
      if(!view.isConnected)return;
      if(!renderer)renderer=init();
      if(!renderer)throw Error('WebGL unavailable');
      canRotate=true;
      renderer.canvas.hidden=true;
      view.append(renderer.canvas);
      if(still){angle=[0,0];rotate(still===1?-.96:.68,still===1?.21:-.54)}
    }).catch(()=>{note.textContent='Потяните, чтобы сменить ракурс'});
    return ()=>{observer.disconnect();cancelAnimationFrame(frame)};
  }
  // Draw only one surface at a time. Stop before handing the shared canvas to another work.
  mount.spin=stage=>{
    let frame=0,stopped=false;
    const poster=stage.querySelector('img');
    load('helix').then(()=>{
      if(stopped||!stage.isConnected)return;
      renderer??=init();
      if(!renderer)return;
      const canvas=renderer.canvas;
      stage.append(canvas);
      canvas.hidden=false;
      const start=performance.now();
      function tick(now){
        if(stopped||!stage.isConnected)return;
        const t=(now-start)*.00044;
        renderer.draw('helix',[t,.26*Math.sin(t*2)],.99);
        poster.hidden=true;
        frame=requestAnimationFrame(tick);
      }
      tick(start);
    }).catch(()=>{poster.hidden=false});
    return ()=>{
      stopped=true;
      cancelAnimationFrame(frame);
      if(renderer?.canvas.parentNode===stage)renderer.canvas.remove();
      poster.hidden=false;
    };
  };
  return mount;
})();
