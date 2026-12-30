// Shops, flats and offices, up close. Like the houses, the depth is worked out in the shader: a line of sight goes in through the glass and meets shelves, a counter,
// whoever is behind it, or the back of somebody's balcony. Only the awnings are real shapes, because an awning over the footpath is what a shopping strip here is.
const W = `
vec2 shopOf(float g,float sd,vec3 N){vec2 a=floor(N.xz*3.);return vec2(floor(h21(vec2(sd*77.+dot(a,vec2(3.7,9.1)),g))*17.4),h21(vec2(g+.5,sd*50.+dot(a,vec2(5.3,2.9)))));}   // which shop it is (16 and over is empty), and its colour
vec3 inkOn(vec3 sc){return dot(sc,vec3(.3,.6,.1))>.3?vec3(.09,.015,.03):vec3(.86,.78,.6);}
float words(vec2 q,float row){return q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&row<16.?texture2D(uSign,vec2(q.x,(row+q.y)/16.)).a:0.;}
// what is on the shelves: bread is brown, bottles are green and tall, a newsagent is every colour there is
vec3 cells(vec2 q,vec2 z,vec4 b,vec3 bg,vec3 c0,vec3 c1,float seed){vec2 g=q/z,f=fract(g);float h=h21(floor(g)+seed);return mix(bg,mix(c0,c1,h)*(.75+.4*f.y),step(b.x,f.x)*step(f.x,b.y)*step(b.z,f.y)*step(f.y,b.w*(.8+.2*h)));}
vec3 stock(float k,vec2 q,float e){vec3 wd=vec3(.30,.20,.12),tl=vec3(.66,.68,.66)*(1.-.18*max(step(.93,fract(q.x/.2)),step(.93,fract(q.y/.2)))),c,m;
  if(k==0.||k==14.){c=cells(q,vec2(.34,.38),vec4(.08,.92,.1,.62),wd,vec3(.50,.27,.10),vec3(.72,.47,.20),1.);m=wd;}                                 // loaves
  else if(k==6.){c=cells(q,vec2(.13,.42),vec4(.2,.8,.08,.82),vec3(.16,.12,.09),vec3(.04,.17,.06),vec3(.32,.13,.03),2.);m=vec3(.2,.14,.08);}          // bottles
  else if(k==2.){vec3 r=.18+.62*fract(vec3(h21(floor(q/vec2(.24,.36)))*vec3(7.,13.,23.)));c=cells(q,vec2(.24,.36),vec4(.05,.95,.06,.9),vec3(.3),r,r,3.);m=vec3(.42);}   // magazines
  else if(k==3.){c=cells(q,vec2(.22,.36),vec4(.12,.88,.06,.7),vec3(.72,.74,.73),vec3(.62,.70,.72),vec3(.16,.42,.52),4.);m=vec3(.62,.67,.66);}      // the chemist
  else if(k==4.){c=q.y>.9?cells(q,vec2(.11,.26),vec4(.25,.75,.1,.6),vec3(.72,.50,.56),vec3(.62,.05,.20),vec3(.85,.42,.55),5.):vec3(.70,.46,.53);m=vec3(.7,.5,.55);}      // rows of polish
  else if(k==7.){c=cells(q,vec2(.16,.34),vec4(.12,.88,.08,.7),vec3(.22,.20,.18),vec3(.58,.55,.46),vec3(.42,.10,.08),6.);m=vec3(.25);}
  else if(k==8.){vec2 p=vec2(fract(q.x/1.25)-.5,q.y-1.45);float g=step(abs(p.x)*1.25,.40)*step(abs(p.y),.5);c=mix(vec3(.20,.13,.10),vec3(.55,.60,.62)*(.8+.3*fract(p.x*1.7+p.y)),g);m=vec3(.25,.17,.13);}   // mirrors
  else if(k==13.){float h=h21(vec2(floor(q.x/.13),7.));c=q.y>.55&&q.y<1.75-.12*h?mix(.10+.55*fract(vec3(h*7.,h*13.,h*23.)),vec3(.70,.71,.70),step(.5,h))*(.55+.6*fract(q.x/.13)):vec3(.46,.45,.42);m=vec3(.42);}  // shirts on the rail
  else if(k==15.){c=cells(q,vec2(.14,.24),vec4(.2,.8,.12,.88),vec3(.66,.67,.68),vec3(.05,.05,.07),vec3(.75,.16,.36),8.);m=vec3(.55);}
  else if(k==9.||k==11.){vec2 p=vec2(fract(q.x/2.1)-.5,q.y-1.35);c=mix(vec3(.62,.61,.57),k==9.?vec3(.10,.24,.44):vec3(.12,.40,.36),step(abs(p.x)*2.1,.5)*step(abs(p.y),.38));m=vec3(.6);}
  else{c=tl;if(q.y>1.35&&q.y<1.42)c=vec3(.5);m=vec3(.6);}
  return mix(c,m,smoothstep(.10,.35,e));}
`;
export const SHOPS_GL = W + `
vec3 strip(vec3 c,float sd,float dist,float kd,float bw,float nb,float X,float Y,vec2 e,vec3 N,vec2 r,vec2 s,float day){
  float g=floor(X/(2.*bw)),x0=g*2.*bw,x1=min(x0+2.*bw,nb*bw),x=X-x0,U=x1-x0,a=max(e.x,e.y);vec2 so=shopOf(g,sd,N);float k=so.x,id=so.y,open=step(k,15.5);vec3 sc=awning(id),tile=mix(sc,vec3(.62,.58,.5),step(.5,fract(id*23.)))*.8;
  if(Y>2.74){float t=1.-smoothstep(3.3,3.6,Y)*.0;return mix(c,sc,.55)*t*(1.-.25*step(Y,3.02));}
  float late=k==1.||k==5.||k==6.||k==10.||k==12.?0.:1.,shut=late*smoothstep(.50+.25*id,.66+.25*id,uN)*2.62,dw=1.05,dx=fract(id*31.)<.5?.32:U-.32-dw,door=step(dx,x)*step(x,dx+dw);
  float lit=(.30+.70*smoothstep(.25,.7,uN));
  // the glass sits a hand's width back from the piers and the sill
  vec2 q=vec2(x,Y)+r*.16;float pier=max(cut(x-.16,a),cut(U-.16-x,a)),pin=max(step(q.x,.16),step(U-.16,q.x)),sill=(1.-door)*cut(Y-.48,e.y),head=1.-cut(Y-2.52,e.y);
  vec3 o;float gw=(U-.32-dw)/2.,gx=door>.5?x-dx:fract(((dx<1.?x-dx-dw:x-.16))/gw)*gw,fr=door>.5?max(cut(min(gx,dw-gx)-.045,a),0.):cut(min(gx,gw-gx)-.03,a);
  vec3 em=vec3(0.);
  if(open<.5)o=mix(vec3(.50,.48,.42),vec3(.60,.58,.52),h21(floor(vec2(x*1.7,Y*1.3))))*(.86+.2*vn(vec2(x*9.,Y*7.)))*.7;                       // empty: brown paper over the glass
  else{float Z=5.,tb=Z,tf=r.y<0.?-q.y/r.y:99.,tc=r.y>0.?(2.85-q.y)/r.y:99.,tx=r.x>0.?(U-.16-q.x)/r.x:r.x<0.?(.16-q.x)/r.x:99.,t=min(min(tb,max(tf,0.)),min(max(tc,0.),max(tx,0.)));vec2 h=q+r*t;vec3 wall=k==4.?vec3(.62,.34,.42):k==5.?vec3(.52,.16,.05):k==3.?vec3(.62,.66,.64):k==12.?vec3(.55,.40,.10):vec3(.56,.52,.45);
    float el=a*(1.+t*.4);
    if(t==tb){o=wall;if(h.y<1.95&&h.y>.2)o=stock(k,h,el);else if(h.y>2.05&&h.y<2.65){vec2 m=vec2(fract(h.x/1.5),(h.y-2.05)/.6);float food=k==0.||k==1.||k==5.||k==10.||k==12.||k==14.?1.:0.;o=mix(o,mix(vec3(.75,.72,.62),mix(sc,vec3(.5,.1,.05),h21(floor(vec2(h.x/1.5,2.)))),step(.12,m.x)*step(m.x,.4)*step(.2,m.y)*step(m.y,.8)),food*step(.04,m.x));em+=o*food*.35;}}
    else if(t==tf)o=mod(floor(h.x/.4)+floor(t/.4),2.)<.5&&el<.3?vec3(.50,.48,.45):vec3(.36,.34,.32);
    else if(t==tc){o=vec3(.55);float fl=step(abs(fract(h.x/1.8)-.5),.09)*step(.15,fract(t/2.));em+=vec3(.9,.95,1.)*fl*.9;}
    else{o=wall*.8;if(h.y<1.8&&h.y>.2)o=stock(k,vec2(t,h.y),el)*.85;}
    o*=1.-.09*t;
    if(k==4.||k==8.||k==11.||k==9.){vec2 p=q+r*2.2;if(t>2.2&&p.y<1.15){float m=abs(fract(p.x/1.25)-.5)*1.25,b=step(m,.32)*step(.42,p.y)+step(m,.05)*step(p.y,.42);o=mix(o,k==4.?vec3(.75,.72,.72):vec3(.12,.03,.03),min(b,1.));}}   // chairs in a row
    else{float zc=2.9,cy=q.y+r.y*zc;vec2 p=q+r*3.5;float px=U*(.35+.3*fract(id*7.));if(t>3.5){float hd=length((p-vec2(px,1.58))/vec2(1.,1.2))-.125,bo=max(abs(p.x-px)-.25+max(p.y-1.25,0.)*.7,p.y-1.44);vec3 pc=fract(id*5.)<.5?vec3(.05,.05,.07):sc;o=mix(o,pc,cut(bo,el));o=mix(o,fract(id*3.)<.5?vec3(.42,.24,.14):vec3(.66,.42,.30),cut(hd,el));o=mix(o,vec3(.05,.03,.02),cut(hd,el)*step(1.62,p.y));}  // whoever is on today
      if(t>zc&&cy<1.02)o=mix(tile*.8,vec3(.55,.62,.66)*(.6+.5*step(.5,cy))+.2*stock(k,vec2(q.x+r.x*zc,cy),el),step(.42,cy)*step(cy,.92)*.75);else if(r.y<0.&&t>(1.02-q.y)/r.y&&(1.02-q.y)/r.y>zc&&(1.02-q.y)/r.y<3.5)o=vec3(.50,.48,.45);
      if(k==5.||k==12.){vec2 p2=q+r*2.6-vec2(U*.72,1.45);float sp=cut(max(abs(p2.x)-.17-.09*(p2.y+.4),abs(p2.y)-.42),el);vec3 m=mix(vec3(.38,.17,.06),vec3(.55,.29,.11),step(.45,fract(p2.y*7.+p2.x*2.+floor(asin(clamp(p2.x*4.,-1.,1.))*1.6+uT*1.1)*.37)));o=mix(o,m*(1.2-2.5*abs(p2.x)),sp*step(2.6,t));em+=vec3(1.,.28,.05)*step(abs(abs(p2.x)-.42),.03)*step(abs(p2.y),.4)*step(2.6,t)*.7+m*sp*.25;}}   // the spit, turning
    em+=o*lit*.62;o*=.30;
    if(k==9.){vec2 p=vec2((q.x-.3)/.62,(q.y-.75)/.5),f=fract(p);float cd=step(.08,f.x)*step(f.x,.92)*step(.08,f.y)*step(f.y,.92)*step(.75,q.y)*step(q.y,2.25)*step(h21(floor(p)+3.),.8);vec3 cc=f.y>.42?mix(vec3(.25,.42,.62),vec3(.30,.42,.16),step(f.y,.62))*(.7+.6*h21(floor(p))):vec3(.72);o=mix(o,cc*.8,cd);em*=1.-cd*.6;}  // houses for sale, in the window
    if(k==2.||k==15.){vec2 p=vec2((q.x-.25)/.8,(q.y-.6)/.95),f=fract(p);float n=h21(floor(p)+id*9.),cd=step(.55,n)*step(.1,f.x)*step(f.x,.86)*step(.06,f.y)*step(f.y,.94)*step(.6,q.y)*step(q.y,2.45);vec3 cc=mix(.15+.6*fract(vec3(n*17.,n*29.,n*41.)),vec3(.75,.72,.2),step(.62,f.y)*step(f.y,.8));o=mix(o,cc*.75,cd);em*=1.-cd*.8;}
    if(k==3.){vec2 p=abs(q-vec2(U*.5,1.9));float cr=max(step(p.x,.09)*step(p.y,.27),step(p.y,.09)*step(p.x,.27));em+=vec3(.05,.9,.25)*cr*(.35+uN);}
    vec3 V=normalize(vW-cameraPosition),R=reflect(V,N);float fz=.10+.5*pow(1.-min(1.,max(-dot(V,N),0.)),3.);vec3 sk=mix(vec3(.16,.17,.16),uSky,smoothstep(-.05,.35,R.y));o=mix(o,sk*.75,fz*step(.5,open));em*=1.-fz*.6;}
  if(shut>0.){float y=q.y-(2.62-shut),m=step(0.,y);vec3 rs=vec3(.40,.42,.43)*(.62+.38*mix(.6,smoothstep(0.,.5,fract(Y/.09)),fine(e.y,.09)));if(fract(id*47.)<.3){vec2 p=vec2(x-U*.5,Y-1.35);float v=vn(vec2(p.x*4.6+p.y*1.6+id*50.,p.y*2.3+id*9.)),ln=1.-smoothstep(.035,.06,abs(v-.5)),f=step(abs(p.x),1.5-.5*abs(p.y))*step(abs(p.y),.55);rs=mix(rs,mix(vec3(.50,.06,.28),vec3(.05,.33,.45),step(.5,fract(id*61.))),ln*f*.85);}o=mix(o,rs,m);em*=1.-m;}
  o=mix(o,vec3(.11,.11,.12),fr*(1.-step(.01,shut)*step(2.62-shut,q.y)));em*=1.-fr;
  o=mix(o,tile*.55,pin);em*=1.-pin;float lt=mix(mix(.80,.46,day),1.,day*step(Y+s.y*2.3,2.8)*0.);vec3 tl=tile*(.9+.12*mix(.5,h21(floor(vec2(x,Y)/.15)),fine(a,.15)))*(1.-.25*fine(a,.15)*max(step(.92,fract(x/.15)),step(.92,fract(Y/.15))));
  o=mix(o,tl,max(sill,pier));em*=1.-max(sill,pier);o=mix(o,sc*.7,head);em*=1.-head;
  if(k==8.){vec2 p=vec2(x-.16,Y-1.75);float b=cut(max(abs(p.x)-.085,abs(p.y)-.42),a),z=fract((p.y+p.x*1.2)*2.4-uT*.35);vec3 pc=z<.25?vec3(.62,.03,.04):z<.5?vec3(.78):z<.75?vec3(.03,.08,.45):vec3(.78);o=mix(o,pc*(1.15-6.*abs(p.x)),b);em+=pc*b*(.12+.4*uN);}   // the barber's pole
  gE+=em;return o*lt;}
vec3 flats(vec3 c,float sd,float dist,float kd,inout float w,inout float gs){
  float cd=floor(vB.x/1024.),n1=(vB.y-kd)*1000.,nb=floor(n1),bw=fract(n1)*10.,H=vB.w,X=(vB.x-cd*1024.)*bw,Y=vH,bay=floor(X/bw),mx=X-(bay+.5)*bw;vec2 e=clamp(vec2(fwidth(X),fwidth(Y))*.6,.003,.5);
  vec3 N=normalize(vNw),T=vec3(N.z,0.,-N.x),D=normalize(vW-cameraPosition),trim=vec3(.74,.72,.68);vec2 r=clamp(vec2(dot(D,T),D.y)/max(-dot(D,N),.05),-12.,12.);float sn=dot(uSun,N),day=(1.-uN)*smoothstep(0.,.22,sn),amb=mix(.78,.42,day);vec2 s=vec2(dot(uSun,T),uSun.y)/max(sn,.1);
  w=0.;gs=1.;if(cd==1.&&Y<3.6&&Y>0.){w=-1.;return strip(c,sd,dist,kd,bw,nb,X,Y,e,N,r,s,day);}
  float a=max(e.x,e.y),g0=cd==1.?3.6:0.,fh=kd<1.5?3.:3.4,nf=max(1.,floor((H-g0-.5)/fh)),f2=(H-g0-.5)/nf,fl=clamp(floor((Y-g0)/f2),0.,nf-1.),y=Y-g0-fl*f2;float id=h21(vec2(bay+floor(sd*311.),fl+dot(floor(N.xz*3.),vec2(17.,31.))));
  bool br=kd<1.5&&fract(sd*31.)<.55;if(br){float q=fine(e.y,.086)*fine(e.x,.23),row=floor(Y/.086),bx=X/.23+.5*mod(row,2.);c*=.93+.14*mix(.5,h21(vec2(floor(bx),row)),q);c=mix(c,c*1.25+.03,q*max(step(.84,fract(Y/.086)),step(.93,fract(bx)))*.7);}
  if(Y>H-.5)return c*(1.-.3*step(Y,H-.42));if(Y<0.)return c*.7;
  c*=1.-.14*step(y,.16)*step(kd,1.5);                                   // the edge of each slab
  if(cd==2.&&(fl>.5||fract(sd*7.)>.5)&&mod(bay+floor(sd*9.),3.)<1.5&&bw>2.4){ // a balcony, let back into the building
    float hw=bw*.5-.14,ct=f2-.28;vec2 d=vec2(hw-abs(mx),min(y-.12,ct-y));float o1=1.-cut(min(d.x,d.y),a);
    if(o1>.01){float yy=y-.12,tf=r.y<0.?-yy/r.y:99.,tc=r.y>0.?(ct-y)/r.y:99.,tx=r.x>0.?(hw-mx)/r.x:r.x<0.?(-hw-mx)/r.x:99.,t=min(1.5,min(max(tf,0.),min(max(tc,0.),max(tx,0.))));vec2 h=vec2(mx,yy)+r*t,q=h+s*t;float lt=day*step(abs(q.x),hw)*step(q.y,ct-.12);vec3 o;
      if(t>=1.5){o=c*.92;vec2 p=vec2(h.x+hw*.15,h.y-1.04);o=pane(p,vec2(hw*.62,1.04),r,e*1.5,o,trim*.8,w);vec2 k=h-vec2(hw*.86,1.9);}else if(t==tf)o=vec3(.40,.34,.29);else if(t==tc)o=trim*.7;else o=c*.82;
      if(id>.55){vec2 p=vec2(mx,yy)+r*1.1-vec2(hw*.45,.0);if(t>1.1&&p.y>0.){float pot=step(abs(p.x),.13)*step(p.y,.3),lf=step(length((p-vec2(0.,.62))/vec2(.8,1.))+.12*vn(p*17.),.36);o=mix(o,vec3(.42,.17,.09),pot);o=mix(o,vec3(.06,.20,.04)*(.7+.6*vn(p*9.)),lf);w*=1.-max(pot,lf);}}   // somebody's fiddle leaf fig
      o*=mix(amb*.82,1.,lt);gs=mix(.45,1.,lt);float st=fract(sd*19.),ry=yy;float rail;vec3 rc;if(st<.34){rail=step(ry,.95);rc=c*.97;}else if(st<.7){rail=max(cut(abs(ry-.97)-.035,e.y),step(ry,.97)*mix(.35,bars(X,X+r.x*.03,.12,.014,e.x),fine(e.x,.12)));rc=fract(sd*23.)<.5?vec3(.10,.10,.11):trim;}else{rail=max(cut(abs(ry-.99)-.03,e.y),step(ry,.99)*.42);rc=mix(vec3(.42,.52,.52),uSky,.3);}
      o=mix(o,rc,rail);w*=1.-rail;
      if(fract(id*13.)>.62){float tx0=(fract(id*37.)-.5)*hw,m=step(abs(mx-tx0),.36)*step(.30,ry)*step(ry,1.03),z=fract(id*71.);vec3 ta=z<.25?vec3(.02,.30,.42):z<.5?vec3(.62,.10,.08):z<.75?vec3(.70,.46,.06):vec3(.34,.07,.30),tb=z<.5?vec3(.78,.74,.66):vec3(.05,.20,.34);vec3 tw=mix(ta,tb,step(.5,fract((mx-tx0)*(z<.6?4.1:0.)+ry*(z<.6?0.:5.))));o=mix(o,tw*(.85+.15*cos((mx-tx0)*14.)),m);w*=1.-m;}                                           // a beach towel over the rail
      return mix(c,o,o1);}
    return c;}
  if(kd<1.5&&g0<1.&&fl<.5&&id>.62&&bw>2.8&&cd!=2.||(cd==2.&&fl<.5)){vec2 g=vec2(mx,Y)+r*.25,d=vec2(bw*.5-.35,2.3)-vec2(abs(mx),Y),d2=vec2(bw*.5-.35,2.3)-vec2(abs(g.x),g.y);float o1=1.-cut(min(d.x,d.y),a);vec3 rs=(id>.8?vec3(.50,.52,.52):vec3(.40,.36,.30))*(.72+.28*mix(.5,smoothstep(0.,.5,fract(g.y*5.)),fine(e.y,.2)));rs=mix(c*.5,rs,step(0.,min(d2.x,d2.y)));rs*=mix(amb,1.,day*step(g.y+s.y*.25,2.3));return mix(c,rs,o1);}   // garages underneath
  float ww=kd<1.5?min(.8,bw*.5-.6):bw*.5-(.18+.4*fract(sd*5.)),hh=kd<1.5?.62:kd<2.5?1.05:.95,cy=kd<1.5?1.55:kd<2.5?1.75:1.6,dp=kd<1.5?.13:kd<2.5?.32:.4;hh=min(hh,(f2-.5)*.5);cy=min(cy,f2-.25-hh);vec2 q=vec2(mx,y-cy);if(ww<.3)return c;
  vec2 d=vec2(ww,hh)-abs(q);if(kd>3.5){d.y=min(d.y,ww*1.02-length(vec2(q.x,max(q.y-hh+ww,0.))));}float o1=1.-cut(min(d.x,d.y),a);vec2 g=q+r*dp,d2=vec2(ww,hh)-abs(g);vec3 o=c;
  if(o1>.01){float in1=step(0.,min(d2.x,d2.y));vec2 z=g+s*dp;float sh=day*max(step(hh,z.y),step(ww,abs(z.x)));vec3 rv=c*.62*(g.y<-hh?1.25:1.);float b=max(cut(min(d2.x,d2.y)-.05,a),cut(abs(kd<2.5?g.x:g.y)-.03,a));vec3 gl=vec3(.035,.042,.05);float bl=step(.45,fract(id*17.))*step(hh-1.6*hh*fract(id*29.),g.y);gl=mix(gl,vec3(.42,.40,.35)*(.8+.2*step(.5,fract(g.y*12.))),bl*.8);
    w=o1*in1*(1.-b)*(1.-bl*.55);gs=mix(1.,.5,sh);o=mix(c,mix(rv,mix(gl,trim*.6,b),in1)*mix(1.,amb,sh),o1);}
  if(kd<1.5){float si=cut(ww+.08-abs(mx),a);o=mix(o,c*1.2+.02,(1.-si)*cut(abs(y-cy+hh+.05)-.05,e.y));if(id<.22&&fl>.5||id<.12){        // an air conditioner on its bracket, because nobody here goes without
      vec2 ac=vec2(bw*.5-.42,.62);float O=.34;vec2 pf=vec2(mx,y)-r*O-ac;vec2 b=vec2(.36,.27);vec2 sd2=vec2(mx,y)+s*0.-ac;float zz=(sd2.y>0.?1.:1.);vec2 sp=vec2(mx,y)+s*.17-ac;o*=1.-.45*day*step(abs(sp.x),b.x)*step(abs(sp.y),b.y);
      if(abs(pf.x)<b.x&&abs(pf.y)<b.y){float fan=length(pf-vec2(-.08,0.));o=vec3(.66,.66,.63)*(fan<.21?.42+.22*step(.5,fract(fan*22.)):1.);w=0.;}else{float kx=(mx-ac.x-sign(r.x)*-b.x)/r.x,ky=(y-ac.y-sign(r.y)*-b.y)/r.y;vec2 hx=vec2(mx,y)-r*kx-ac,hy=vec2(mx,y)-r*ky-ac;if(kx>0.&&kx<O&&abs(hx.y)<b.y){o=vec3(.50,.50,.48);w=0.;}else if(ky>0.&&ky<O&&abs(hy.x)<b.x){o=r.y<0.?vec3(.72,.72,.69):vec3(.28);w=0.;}}}}
  return o;}
// the board along the front of an awning, with the shop's name on it, and the lights underneath`;
// the board along the front of an awning, with the shop's name on it
export const FASCIA = W + `vec3 fascia(vec3 c,float dist){float g=floor(vB.x/2.),sd=floor(vB.z*997.+.5)/997.,u=fract(vB.x/2.);vec2 so=shopOf(g,sd,normalize(vNw));vec3 sc=awning(so.y),ink=inkOn(sc);float nb=floor((vB.y-7.)*1000.+.5);float one=1.-step(g*2.+1.9,nb);u*=1.+one;float t=words(vec2((u-.06)/.88,mix((vH-vB.w)/.5*1.16-.08,((vH-vB.w)/.5-.2)*1.9,one)),so.x)*(1.-smoothstep(150.,260.,dist));gE+=mix(sc*.35,ink*.75,t)*(.05+uN*step(so.x,15.5));return mix(sc,ink,t);}`;

// the awnings along a wall of shops. One slab out over the footpath, held back from the kerb. Returns where it is, for whoever lands on it
export function awn(put, I, a, b, N, nb, out, y, s, gr, C, flip) { const P = (p, d) => [p[0] + N[0] * d, p[1] + N[1] * d], A = P(a, out), B = P(b, out), u0 = flip ? nb : 0, u1 = nb - u0, q = (l, n, c, k) => { const i = l.map(([x, h, z, u, w]) => put(x, h, z, ...n, c, u || 0, k, s, w ?? 0, gr)); I.push(i[0], i[1], i[2], i[0], i[2], i[3]); };
  const T = y + .5, w = y - gr; q([[a[0], T - .14, a[1]], [b[0], T - .14, b[1]], [B[0], T - .24, B[1]], [A[0], T - .24, A[1]]], [N[0] * .1, .99, N[1] * .1], C.top, 6); q([[a[0], y + .12, a[1]], [b[0], y + .12, b[1]], [B[0], y + .12, B[1]], [A[0], y + .12, A[1]]], [0, -1, 0], C.under, 6);
  q([[A[0], T, A[1], u0, w], [B[0], T, B[1], u1, w], [B[0], y, B[1], u1, w], [A[0], y, A[1], u0, w]], [N[0], 0, N[1]], C.top, 7 + nb * .001); for (const [p, r] of [[a, A], [b, B]]) q([[p[0], T, p[1]], [r[0], T, r[1]], [r[0], y, r[1]], [p[0], y, p[1]]], [N[1], 0, -N[0]], C.end, 6);
  return [...a, ...b, ...B, ...A]; }
// is this wall on the street (1), a wall with balconies (2), or a plain one (0)? st knows where the streets are
export function walls(p, h, k, s, st) { const n = p.length / 2; let ar = 0, any = 0; for (let i = 0, j = n - 1; i < n; j = i++) ar += p[j * 2] * p[i * 2 + 1] - p[i * 2] * p[j * 2 + 1]; const sg = ar > 0 ? 1 : -1, out = [];
  for (let i = 0, j = n - 1; i < n; j = i++) { const dx = p[i * 2] - p[j * 2], dz = p[i * 2 + 1] - p[j * 2 + 1], L = Math.hypot(dx, dz) || 1, N = [dz / L * sg, -dx / L * sg], w = { c: 0, i, j, L, N, d: 9 }; out.push(w); if (L < 3.4 || h < 3.9) continue; const x = (p[i * 2] + p[j * 2]) / 2, z = (p[i * 2 + 1] + p[j * 2 + 1]) / 2, q = st.shop(x + N[0] * .5, z + N[1] * .5, 9);
    if (q && k < 4 && q[2] < 5 && ((q[0] - x) * N[0] + (q[1] - z) * N[1]) / (Math.hypot(q[0] - x, q[1] - z) || 1) > .55) { w.c = 1; w.d = q[2] + .5; any = 1; } }
  if (k < 3 && h > 5.5) for (const w of out) if (!w.c && w.L > 6.5) { const v = Math.sin(s * 517.3 + w.i * 41.7) * 43758.5453; if (v - Math.floor(v) < (any ? .25 : .6)) w.c = 2; }
  return { sg, out }; }
