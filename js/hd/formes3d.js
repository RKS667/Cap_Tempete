// Formes d'effets du rendu HD : une seule petite image calculee par la carte graphique, choisie par son numero.
var FORMES3D = (function () {
  'use strict';

  /** Ordre des numeros attendus par le programme DESSIN. */
  const NOMS = ['arc', 'onde', 'boule', 'trait', 'projectile', 'eclair', 'croissant', 'tornade', 'colonne', 'faille', 'etoile', 'taillade', 'fumee', 'pointes', 'rayon', 'dome', 'anneaux', 'comete', 'spirale', 'aura', 'decharge', 'appel', 'trace', 'debris', 'nuee', 'vortex', 'vague', 'balafre', 'bulles', 'vitesse', 'flash', 'cisaille', 'braises', 'rubans', 'brisure', 'salve', 'gouttes'];
  const NUMEROS = Object.fromEntries(NOMS.map((nom, i) => [nom, i]));

  const SOMMET = 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';

  // u : 0 a 1 dans l'image, q : -1 a 1, r et a : rayon et angle, i : intensite (0 = vide, plus de 1 = coeur clair)
  const OUTILS = `varying vec2 vU; uniform int forme; uniform float p, graine; uniform vec3 c, c2; uniform vec2 pix;
    float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7)) + graine)*43758.5); }
    float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    float fin(float debut){ return 1.-smoothstep(debut, 1., p); }`;

  const BASE = `
    float arc(vec2 q, float r, float a){ float bord = .92, dedans = .62 + .3*abs(a)/1.9, tete = mix(1.9, -1.9, min(1., p*2.6)); float i = step(r, bord)*step(dedans, r)*step(tete, a)*step(a, tete+2.9*(1.-p*.5))*step(abs(a), 1.9); return i*(.5+smoothstep(dedans, bord, r))*step(p*1.15-.3, n(q*7.)); }
    float onde(float r, float a){ float R = .15+.8*sqrt(p); return smoothstep(.2*(1.-p)+.03, 0., abs(r-R))*step(.25, n(vec2(a*5., p*3.)))*(1.-p) + step(r, R)*(1.-p)*.16; }
    float boule(vec2 q, float r){ float R = .35+.6*sqrt(p), f = n(q*4.+vec2(0., -p*4.)), k = R*(.62+f*.6)-r; return step(0., k)*(1.-p*.55)*(.5+min(1.3, k*3.2))*step(p*1.25-.45, n(q*6.+3.)); }
    float trait(vec2 u, vec2 q){ float l = abs(q.y), e = (1.-p)*(.45+.25*n(vec2(u.x*9.-p*14., 2.))); return step(u.x, p*2.2)*(smoothstep(e, 0., l)*1.3 + step(l, e*.4)); }
    float projectile(vec2 u, vec2 q){ float queue = smoothstep(0., .8, u.x); return step(abs(q.y), .5*queue)*queue + step(length((u-vec2(.82,.5))*vec2(2.6,2.)), .36)*1.6; }
    float eclair(vec2 u, vec2 q){ float x = (n(vec2(u.y*6., graine))-.5)*.9*u.y + (n(vec2(u.y*17., graine+4.))-.5)*.35*u.y, d = abs(q.x-x); return (step(d, .07)*2.2 + smoothstep(.45, 0., d)*.5)*(p < .7 ? 1. : (1.-p)*3.3)*step(.18, fract(p*5.3+.3)); }`;

  const SOUFFLES = `
    float croissant(vec2 q, float r){ float d = length(q+vec2(.5, 0.)), i = step(r, .96)*step(.92, d)*(.55+smoothstep(.95, 1.4, d)*1.5); i += step(d, .92)*step(abs(q.y), .75)*step(.62, n(vec2(q.x*2.+p*8., q.y*8.)))*smoothstep(-1., .3, q.x)*.4; return i*fin(.7)*step(p*1.3-.75, n(q*6.)); }
    float tornade(vec2 u, vec2 q){ float l = mix(.24, .9, u.y), x = q.x+sin(u.y*8.-p*20.)*.09, b = fract(u.y*5.+x/l*.55-p*7.); return step(abs(x), l)*step(u.y, p*4.)*(.3+step(.5, b)*.75+step(.86, b)*.8)*(.55+.6*n(vec2(x*4.+p*12., u.y*8.)))*step(p*1.9-.95, n(q*5.))*step(u.y, .82+.18*n(vec2(q.x*4.+p*9., 5.))); }
    float colonne(vec2 u, vec2 q){ float l = mix(.85, .4, p)*(.5+.55*n(vec2(u.y*4.-p*11., 1.)))*(1.-u.y*.35), haut = min(1., p*4.)*(.68+.32*n(vec2(q.x*4., p*9.))); return step(abs(q.x), l)*step(u.y, haut)*(.5+smoothstep(l, 0., abs(q.x))*1.5)*step(p*1.7-.85, n(q*vec2(5., 7.)+vec2(0., -p*6.))); }
    float fumee(vec2 q, float r){ float k = n(q*3.+vec2(0., -p*1.6))*.6+n(q*7.+2.)*.4, R = .35+.6*sqrt(p); return step(0., R*(.5+k*.9)-r)*(.5+k*.7)*step(p*1.25-.45, n(q*5.+7.))*(1.-p*.4); }
    float comete(vec2 u, vec2 q){ float l = .8*pow(u.x, 1.2)*(.55+.6*n(vec2(u.x*6.-p*22., q.y*3.))); return step(abs(q.y), l)*(.25+u.x*.8) + step(length((u-vec2(.8, .5))*vec2(2.5, 1.9)), .4)*1.5; }
    float anneaux(vec2 q, float r){ float i = 0.; for (int k = 0; k < 3; k++){ float R = .35+.6*p-float(k)*.24; i += step(0., R)*smoothstep(.11, 0., abs(r-R))*(1.4-float(k)*.35); } return i*fin(.5); }
    float aura(vec2 u, vec2 q){ float v = u.y, x = abs(q.x), l = .82-.2*v, filets = n(vec2(q.x*9., v*1.7-p*7.)); return step(x, l)*(.2+step(.56, filets)*.95+smoothstep(l-.2, l, x)*.7)*(1.-v)*1.3*sin(p*3.1416); }`;

  const CHOCS = `
    float faille(float r, float a){ float s = a/6.2832*7.+(n(vec2(r*5., 3.))-.5)*1.1, d = abs(fract(s)-.5)/7.*6.28*r; return (step(d, .055*(1.25-r))*2.+smoothstep(.17, 0., d)*.45)*step(r, .1+p*2.6)*step(r, .96)*fin(.6); }
    float etoile(float r, float a){ float s = .4+.65*pow(abs(cos(a*5.5+graine)), 3.)*(.6+.6*h(vec2(floor((a*5.5+graine)/3.1416+.5), 2.))), R = s*(.35+sqrt(p)*.8); return step(r, R)*(.45+(1.-r/R)*2.)*(1.-p)*step(p*.75-.2, r); }
    float taillade(vec2 u, vec2 q){ float e = .5*(1.-q.x*q.x)*(1.-p*.9), l = abs(q.y); return step(l, e)*(.6+(1.-l/max(e, .001))*1.6)*step(u.x, p*4.)*fin(.45); }
    float pointes(vec2 u){ float i = 0.; for (int k = 0; k < 2; k++){ float x = u.x*2.6+float(k)*.5+.2, id = floor(x), fx = fract(x)-.5+(u.y-.3)*.16*(h(vec2(id, 9.))-.5), bord = 1.-abs(u.x*2.-1.)*.35, H = (.55+.45*h(vec2(id, float(k)+1.)))*bord*clamp(p*8.-h(vec2(id, 5.)), 0., 1.), e = (1.-u.y/max(H, .01))*.46; float f = step(abs(fx), e)*step(u.y, H); i = max(i, f*(.42+step(0., fx)*.5+step(e-.07, abs(fx))*.55+(1.-u.y)*.15-float(k)*.12)); } return i*step(p*2.6-1.9, n(u*9.)); }
    float rayon(vec2 u, vec2 q){ float l = abs(q.y), e = (.62+.14*sin(u.x*22.-p*55.)+.1*n(vec2(u.x*14.-p*30., 3.)))*(p < .15 ? p/.15 : fin(.55)); return step(u.x, p*6.)*(step(l, e)*.55+smoothstep(e, 0., l)*1.7); }
    float dome(vec2 u, vec2 q){ vec2 s = vec2(q.x, u.y); float r = length(s), a = atan(s.y, s.x), R = .22+.75*sqrt(p); return (smoothstep(.1, 0., abs(r-R))*1.5+step(r, R)*(.16+.3*step(.72, n(vec2(a*7., r*6.-p*8.)))))*(1.-p); }
    float spirale(float r, float a){ float s = fract(a/6.2832*3.+r*2.2-p*3.); return step(.52, s)*(.5+smoothstep(.52, 1., s)*1.2)*step(r, .2+p*1.4)*step(r, .97)*fin(.35); }
    float decharge(float r, float a){ float t = floor(p*9.), s = a/6.2832*5.+(n(vec2(r*7., t*3.))-.5)*1.5+h(vec2(t, 1.)), d = abs(fract(s)-.5)/5.*6.28*r; return (step(d, .05)*2.+smoothstep(.16, 0., d)*.5)*step(r, .35+h(vec2(t, 8.))*.6)*fin(.5); }`;

  // Les formes des grosses attaques : elan, marque au sol, morceaux qui volent, nuee, tourbillon, deferlante, entaille ouverte, bulles
  const GRANDES = `
    float appel(float r, float a){ float s = a/6.2832*16.+graine, id = floor(s), d = 1.-fract(p*1.6+h(vec2(id, 3.))), R = 1.-p*.85; return step(abs(fract(s)-.5), .17)*smoothstep(.2, 0., abs(r-d-.08))*step(.1, r)*smoothstep(1., .72, r)*1.7 + smoothstep(.07, 0., abs(r-R))*p*1.1*step(r, 1.) + smoothstep(.36*p+.02, 0., r)*1.7*p; }
    float trace(vec2 q, float r){ float k = n(q*3.)*.55+n(q*7.+4.)*.45, R = .46+.5*k; return smoothstep(R, R-.2, r)*step(r, .98)*(.52+.2*step(.55, n(q*11.))+step(.6, n(q*8.+9.))*smoothstep(.45, 0., p)*1.4)*fin(.6); }
    float debris(vec2 q){ float i = 0.; for (int k = 0; k < 13; k++){ float f = float(k), a = h(vec2(f, 1.))*6.2832, v = .3+.7*h(vec2(f, 2.)), w = p*9.*(h(vec2(f, 3.))-.5)+f, g = (3.4+5.2*h(vec2(f, 4.)))*(1.-p*.35)/pix.x; vec2 d = q-vec2(cos(a), sin(a)*.8+.35)*v*(.18+.77*sqrt(p))+vec2(0., .75*p*p); d = vec2(d.x*cos(w)-d.y*sin(w), d.x*sin(w)+d.y*cos(w)); i = max(i, step(max(abs(d.x)*.87+d.y*.5, -d.y), g)*(.75+step(d.x, 0.)*.75)); } return i*fin(.78); }
    float nuee(vec2 q){ float i = 0.; for (int k = 0; k < 12; k++){ float f = float(k), g = (7.+7.*h(vec2(f, 3.)))/pix.x, bat = sin(p*34.+f*1.9)*.7; vec2 d = (q-vec2(h(vec2(f, 1.))*1.6-.8, h(vec2(f, 2.))*1.4-.7)-vec2(sin(p*9.+f*2.1), cos(p*11.+f*1.7))*.1)*vec2(1., pix.y/pix.x); float x = abs(d.x)/g; i = max(i, step(x, 1.)*step(abs(d.y/g-x*bat+.1), .42*(1.15-x))*(.75+.75*step(.68, h(vec2(f, 4.))))); } return i*min(1., p*6.)*fin(.72); }
    float vortex(float r, float a){ float s = fract(a/6.2832*2.+log(r+.06)*.9+p*2.2), R = .3+.68*min(1., p*3.); return (step(.5, s)*(.5+smoothstep(.5, 1., s)*1.1)*smoothstep(R, R-.35, r)+smoothstep(.26, 0., r)*2.2+step(.94, h(floor(vec2(a*9., r*14.))))*1.6*step(.3, r)*step(r, R))*fin(.55); }
    float vague(vec2 u){ float x = u.x, dos = .16+.74*smoothstep(0., .7, x), nez = .9*sqrt(max(0., 1.-pow(max(0., x-.7)/.29, 2.))), H = min(dos, x < .7 ? 1. : nez)+(n(vec2(x*8.-p*13., 3.))-.5)*.09, creux = step(.17, length((u-vec2(.93, .3))*vec2(1., .74))), ecume = smoothstep(H-.2, H, u.y)*step(.28, n(vec2(x*11.-p*10., u.y*8.))); return step(u.y, H)*creux*(.62+ecume*1.1+step(.56, n(vec2(x*4.-p*9.+u.y*2.5, u.y*5.-x*2.)))*.4)*min(1., p*7.)*fin(.7); }
    float balafre(vec2 u, vec2 q){ float o = smoothstep(.1, .34, p)*fin(.5), e = (.05+.33*o)*(1.-q.x*q.x), l = abs(q.y+(n(vec2(u.x*5., 5.))-.5)*.08*o); return step(u.x, p*6.)*step(l, e)*(.3+smoothstep(e*.4, e, l)*1.5+step(l, .06)*(1.-o)*1.6); }
    float bulles(vec2 q){ float i = 0.; for (int k = 0; k < 8; k++){ float f = float(k), v = fract(h(vec2(f, 1.))+p*(.6+.5*h(vec2(f, 5.)))), g = .1+.1*h(vec2(f, 3.)); vec2 d = (q-vec2((h(vec2(f, 2.))*2.-1.)*.78+sin(p*6.+f)*.08, v*1.9-.95))*vec2(1., pix.y/pix.x); float l = length(d); i = max(i, (smoothstep(.055, 0., abs(l-g))*1.3+step(l, g)*.3+step(length(d-vec2(-.35, .35)*g), g*.3)*1.3)*sin(v*3.1416)); } return i*min(1., p*6.)*fin(.7); }`;

  // Les matieres des signatures (signatures.js) : traits de vitesse, eclair de l'impact, rafale d'entailles, braises, rubans d'air, eclats, volee de chocs, gouttes
  const MATIERES = `
    float vitesse(float r, float a){ float s = a/6.2832*52., id = floor(s), g = h(vec2(id, 1.)), D = .4+.42*h(vec2(id, 2.))-.1*p; return step(g, .6)*step(abs(fract(s)-.5), (r-D)*.62)*step(D, r)*smoothstep(1., .9, r)*(.55+g)*fin(.3); }
    float flash(vec2 q, float r){ float k = 1.-p; return smoothstep(.3*k+.02, 0., r)*2.6+smoothstep(.07*k, 0., abs(q.y))*smoothstep(1., .1, abs(q.x))*1.9*k+smoothstep(.05*k, 0., abs(q.x))*smoothstep(.72, .05, abs(q.y))*1.3*k; }
    float cisaille(vec2 q){ float i = 0.; for (int k = 0; k < 9; k++){ float f = float(k), t = (p-f*.062)/.44, w = h(vec2(f, 1.))*3.1416+f*.7; if (t < 0. || t > 1.) continue; vec2 d = q-(vec2(h(vec2(f, 2.)), h(vec2(f, 3.)))-.5)*.62; d = vec2(d.x*cos(w)+d.y*sin(w), d.y*cos(w)-d.x*sin(w))/(.66+.3*h(vec2(f, 4.))); float e = .085*(1.-d.x*d.x)*(1.-t), l = abs(d.y); i = max(i, step(l, e)*step(abs(d.x), 1.)*step(d.x, t*6.-1.)*(.7+1.3*(1.-l/max(e, .001)))); } return i; }
    float braises(vec2 q){ float i = 0.; for (int k = 0; k < 20; k++){ float f = float(k), v = h(vec2(f, 1.)), t = clamp(p*1.25-v*.2, 0., 1.), g = (2.2+3.6*h(vec2(f, 2.)))*(1.-t*.55)/pix.x*2.; vec2 d = q-vec2((h(vec2(f, 3.))*2.-1.)*(.3+.55*t)+sin(t*7.+f)*.09, -.72+(.7+.9*v)*(1.-(1.-t)*(1.-t))); i = max(i, step(abs(d.x)+abs(d.y), g)*1.7+step(abs(d.x), g*.42)*step(d.y, 0.)*step(-d.y, g*4.5)*.62); } return i*min(1., p*12.)*fin(.6); }
    float rubans(vec2 q){ float i = 0.; for (int k = 0; k < 4; k++){ float f = float(k), tete = -1.2+p*3.4-f*.22, y = (f-1.5)*.36+sin(q.x*3.4+f*2.1-p*5.)*.2, l = smoothstep(tete-1.5, tete, q.x)*step(q.x, tete), e = .085*l*(1.-q.x*q.x*.7), d = abs(q.y-y); i = max(i, step(d, e)*(.5+l*.9+step(d, e*.35)*.5)); } return i*step(length(q), 1.)*fin(.7); }
    float brisure(float r, float a){ float R = r/(.3+.7*sqrt(p)), s = a/6.2832*15.+graine, id = floor(s), f = (fract(s)-.5)*R*.42, D = .1+.45*h(vec2(id, 1.))+.2*p, L = D+.22+.42*h(vec2(id, 2.)), e = min((R-D)*.9, (L-R)*.34); return step(abs(f), e)*step(0., e)*step(r, 1.)*(.5+step(0., f)*.75+step(e*.66, abs(f))*.6)*fin(.5); }
    float salve(vec2 q){ float i = 0.; for (int k = 0; k < 7; k++){ float f = float(k), t = (p-f*.085)/.46; if (t < 0. || t > 1.) continue; vec2 d = (q-(vec2(h(vec2(f, 1.)), h(vec2(f, 2.)))-.5)*1.15)/(.3+.18*h(vec2(f, 3.))); float l = length(d), R = (.45+.6*sqrt(t))*(.5+.5*pow(abs(cos(atan(d.y, d.x)*3.5+f)), 2.)); i = max(i, step(l, R)*step(t*.8, l+.12)*(1.9-t*1.2-l*.6)); } return i; }
    float gouttes(vec2 q){ float i = smoothstep(.07, 0., abs(length(vec2(q.x, (q.y+.62)*2.8))-.2-p*.75))*(1.-p)*1.3; for (int k = 0; k < 16; k++){ float f = float(k), w = 3.1416*(.14+.72*h(vec2(f, 1.))), v = .75+.85*h(vec2(f, 2.)), g = (3.+4.5*h(vec2(f, 3.)))*(1.-p*.4)/pix.x*2.; vec2 d = q-vec2(cos(w)*v*p*1.1, -.6+sin(w)*v*p*1.9-2.1*p*p); float l = length(d*vec2(1., .72)); i = max(i, step(l, g)*(.75+step(length(d-vec2(-.3, .4)*g), g*.42)*1.2)); } return i*fin(.72); }`;

  const APPELS = {
    arc: 'arc(q, r, a)', onde: 'onde(r, a)', boule: 'boule(q, r)', trait: 'trait(u, q)', projectile: 'projectile(u, q)', eclair: 'eclair(u, q)', croissant: 'croissant(q, r)', tornade: 'tornade(u, q)', colonne: 'colonne(u, q)', faille: 'faille(r, a)', etoile: 'etoile(r, a)',
    taillade: 'taillade(u, q)', fumee: 'fumee(q, r)', pointes: 'pointes(u)', rayon: 'rayon(u, q)', dome: 'dome(u, q)', anneaux: 'anneaux(q, r)', comete: 'comete(u, q)', spirale: 'spirale(r, a)', aura: 'aura(u, q)', decharge: 'decharge(r, a)',
    appel: 'appel(r, a)', trace: 'trace(q, r)', debris: 'debris(q)', nuee: 'nuee(q)', vortex: 'vortex(r, a)', vague: 'vague(u)', balafre: 'balafre(u, q)', bulles: 'bulles(q)',
    vitesse: 'vitesse(r, a)', flash: 'flash(q, r)', cisaille: 'cisaille(q)', braises: 'braises(q)', rubans: 'rubans(q)', brisure: 'brisure(r, a)', salve: 'salve(q)', gouttes: 'gouttes(q)',
  };
  const CHOIX = NOMS.map((nom, i) => `${i ? 'else ' : ''}if (forme == ${i}) i = ${APPELS[nom]};`).join('\n      ');
  const DESSIN = `${OUTILS}${BASE}${SOUFFLES}${CHOCS}${GRANDES}${MATIERES}
    void main(){ vec2 u = (floor(vU*pix)+.5)/pix, q = u*2.-1.; float r = length(q), a = atan(q.y, q.x), i = 0.;
      ${CHOIX}
      if (i < .04) discard; vec3 coeur = mix(c, c2, smoothstep(.85, 1.7, i)*.85); coeur *= .7+min(i, 1.6)*.5; gl_FragColor = vec4(coeur*min(1., 1.12/max(dot(coeur, vec3(.3, .59, .11)), .01)), min(1., i*1.15)); }`; // un blanc ne brule pas : on y perdrait le dessin

  return { NOMS, NUMEROS, SOMMET, DESSIN };
})();
