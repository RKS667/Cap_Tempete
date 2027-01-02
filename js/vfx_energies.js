// Matieres des attaques, 1 : impacts, feu, foudre, souffles, lumiere. Chaque fx(u, q) est calcule en direct par la carte graphique, sans aucune image.
// u : 0 a 1, le bas a gauche ; q : -1 a 1 ; p : avancee ; s : secondes ecoulees ; asp : largeur / hauteur ; m : la matiere (voir mat dans vfx.js) ; c, c2, c3 : couleur, coeur, ombre. Rendu : couleur deja multipliee par son opacite.
var VFX_ENERGIES = (function () {
  'use strict';

  return {
    // --- impacts -------------------------------------------------------------
    /** Coeur blanc, pointes, puis un anneau qui se vide : le coup qui porte. */
    impact: `vec4 fx(vec2 u, vec2 q){ float r = length(q), a = atan(q.y, q.x)/6.28318+.5, gr = 1.-pow(1.-min(1., p*2.6), 3.), trou = pow(p, 1.3)*1.15; vec4 o = vec4(0.);
      for (int k = 0; k < 15; k++){ float b = float(k), w = h(vec2(b, 1.+g))+b*.0667, lo = (.3+.68*pow(h(vec2(b, 2.+g)), 1.6))*gr, e = .1+.3*h(vec2(b, 3.+g)), cl1 = step(.45, h(vec2(b, 4.+g))); vec2 v = vec2(cos(w*6.28318), sin(w*6.28318)); float x = dot(q, v), y = abs(q.x*v.y-q.y*v.x), t = x/max(lo, .01); if (t < 0. || t > 1.) continue;
        float pi = step(y, e*.42*t*(1.-t)*(1.-p*.7)*1.6+.004)*step(trou*(.35+.5*h(vec2(b, 5.))), x); o = max(o, vec4(mix(mix(c, c2, .35), vec3(1.14), cl1), 1.)*pi); }
      float et = 0.; for (int k = 0; k < 14; k++){ float b = float(k), w = h(vec2(b, 7.+g))*6.28318, l = (.25+.72*h(vec2(b, 8.+g)))*sort(p*1.1); vec2 v = vec2(cos(w), sin(w)), d = q-v*l+vec2(0., p*p*.3); float x = dot(d, v), y = abs(d.x*v.y-d.y*v.x); et = max(et, step(y, .011)*step(abs(x), .05*(1.-p)+.004)); }
      float bo = .26*gr*(1.-p)*(1.+.35*(n(q*9.+g)-.5)), co = smoothstep(bo, bo*.55, r)*step(trou*.8, r+.12), ha = exp(-r*r*7.)*(1.-p)*.7; o = max(o, vec4(vec3(1.14), 1.)*co); o = max(o, vec4(mix(c2, vec3(1.), .4), .9)*et*(1.-p*.6)); return o+vec4(c, .12)*ha*(1.-o.a); }`,
    /** Une sphere d'energie qui enfle, et ses eclats anguleux projetes vers l'exterieur. */
    nova: `vec4 fx(vec2 u, vec2 q){ float r = length(q), gr = 1.-pow(1.-min(1., p*3.2), 3.), R = (.42+.12*p)*gr*(1.-.7*smoothstep(.3, .8, p))+.01;
      vec2 va = q/max(r, .01); float ge = h(vec2(g, 4.)), lob = n(va*(1.6+4.5*ge)+g*1.7), poi = pow(n(va*(7.+9.*h(vec2(g, 9.)))+g*3.1+s*.7), 2.), eti = 1.+(h(vec2(g, 6.))-.5)*.5*(va.x*va.x-va.y*va.y), k = f(vec2(atan(va.y, va.x)*(.6+1.8*step(.5, ge))+r*(2.+5.*h(vec2(g, 7.))), r/R*2.2)+vec2(s*.9, -s*1.6)+f(q/R*2.2+g)*1.3), rr = r/(R*(.62+.55*lob+.5*poi)*eti)+(k-.48)*.34, fond = smoothstep(.26, .78, p), corps = step(rr, 1.)*step(fond*1.02, k+.12*(1.-fond));
      vec3 t = ramp(1.5-rr*1.15+(k-.48)*.9-p*.65); float ec = 0.; vec3 te = c; for (int k0 = 0; k0 < 20; k0++){ float b = float(k0), w = (b+h(vec2(b, 1.+g))*1.7)/20.*6.28318, r0 = R*(.9+.3*h(vec2(b, 2.+g)))+p*(.1+.34*h(vec2(b, 6.))), lo = (.08+.5*pow(h(vec2(b, 3.+g)), 2.))*gr*(1.-p*.4); vec2 v = vec2(cos(w), sin(w)); float x = (dot(q, v)-r0)/max(lo, .01), y = q.x*v.y-q.y*v.x+(h(vec2(b, 4.))-.5)*.05; if (x < 0. || x > 1.) continue; float i1 = step(abs(y), (.012+.06*h(vec2(b, 5.+g)))*x*(1.15-x*.55)*(1.-p)); if (i1 > ec){ ec = i1; te = mix(c, mix(c2, vec3(1.), .5), step(.6, h(vec2(b, 7.)))); } }
      float halo = exp(-pow(max(0., r-R*.8), 2.)*16.)*(1.-p)*.6, al = max(corps, ec); return vec4((corps > .5 ? t : te)*al+c*halo*(1.-al), al*.95+halo*.1); }`,
    /** Boule de feu qui se change en fumee eclairee du dedans. */
    expl: `vec4 fx(vec2 u, vec2 q){ float r = length(q), R = .16+.7*(1.-pow(1.-p, 3.2)); vec2 w = q/R; float d1 = f(w*1.4+g), k = f(w*1.9+vec2(0., -s*.9)+d1*1.3), k2 = f((w+vec2(-.16, .24))*1.9+vec2(0., -s*.9)+d1*1.3);
      float d = 1.02-r/R+(k-.48)*1.35, ch = d*.95+(k-.48)*1.7+.5-p*2.1, al = smoothstep(.02, .14, d)*(1.-smoothstep(.5, 1., p+(k-.48)*.5)); vec3 fu = mix(vec3(.05, .045, .05), vec3(.46, .42, .4), cl(.42+(k-k2)*2.8)); fu = mix(fu, c3, .3);
      vec3 t = mix(fu, ramp(ch), step(.16, ch)); t = mix(t, c3*.5, 1.-step(.13, d)); float ecl = exp(-r*r*5.)*max(0., 1.-p*7.)*1.4; return vec4(t*al+c2*ecl, al*.95); }`,
    /** L'air chasse par un choc : un front net, presque transparent, et des filets derriere lui. */
    choc: `vec4 fx(vec2 u, vec2 q){ float r = length(q); vec2 v = q/max(r, .01); float R = .1+.84*(1.-pow(1.-p, 2.4))+(n(v*3.+s)-.5)*.05, d = R-r, tr = .12+1.15*smoothstep(.34, .72, n(v*(2.1+2.*h(vec2(g, 2.)))+g*2.3)), fr = smoothstep((.06*(1.-p)+.012)*(.5+tr*.6), 0., abs(d))*tr, fil = pow(n(v*17.+g), 2.)*step(0., d)*smoothstep(.46*(1.-p)+.05, 0., d), voile = step(0., d)*smoothstep(.3, 0., d)*.22;
      float i = (fr*1.1+fil*1.2*tr+voile)*pow(1.-p, .8); return vec4(mix(c, mix(c2, vec3(1.), .5), cl(fr+fil*.4))*i, i*.3); }`,
    /** Un poing lance a pleine vitesse : l'onde de proue, la trainee d'air comprime, les anneaux qu'il traverse. */
    poing: `vec4 fx(vec2 u, vec2 q){ float X = u.x*asp*2., L = asp*2., te = L*min(1., pow(p*2.1, 1.35)), suite = smoothstep(.48, 1., p), y = q.y, t = (te-.55*y*y-X)/max(L*.8, .6), dv = step(0., t);
      float fu = smoothstep(1., .2, abs(y)/(.34+.6*smoothstep(1., 0., t*1.6))), fil = pow(n(vec2(y*13.+g, X*.35-s*9.)), 1.6), pr = exp(-t*L*1.5)*dv*smoothstep(1., .55, abs(y)), i = pr*1.5+fil*fu*dv*exp(-t*2.2)*1.25+smoothstep(.16, 0., abs(y))*dv*exp(-t*3.)*.7; i *= step(suite*1.05-.05, u.x+.25*n(vec2(y*6., 2.)));
      float an = 0.; for (int k = 0; k < 3; k++){ float fk = float(k), x0 = L*(.28+.24*fk), ag = (te-x0)/L; if (ag < 0.) continue; float ra = .25+ag*1.5; an = max(an, smoothstep(.09, 0., abs(length(vec2((X-x0+.3*ag)*3.2, y))-ra))*max(0., 1.-ag*2.4)); }
      float al = cl(i*.75); return vec4(ramp(i*.82)*al+mix(c, c2, .7)*an*.7, al*.72+an*.14)*(1.-smoothstep(.82, 1., p)); }`,

    // --- feu et souffles -----------------------------------------------------
    /** Un brasier plante dans le sol : ses langues montent, se decoupent et s'eteignent. */
    feu: `vec4 fx(vec2 u, vec2 q){ float y = u.y, Y = y/asp*2., l = mix(.84, .14, pow(y, .8))*(.72+.28*min(1., p*5.)), w = f(vec2(q.x*1.6, Y*1.3-s*2.2))-.48, x = q.x+w*.62*(.25+y), k = f(vec2(x*2.6, Y*1.5-s*4.4)), k2 = f(vec2(x*6.5+3., Y*3.-s*7.5)), d = (1.-abs(x)/l)*.86-y*y*.8+(k-.48)*1.7+(k2-.48)*.7*(.3+y)-.03;
      d -= max(0., y-min(1., p*6.)*(.75+.35*k))*7.; d -= smoothstep(.5, 1., p)*1.35+smoothstep(.07, 0., y+(k2-.48)*.1)*.7; return mat(d, k, .5+(k-.48)*1.4); }`,
    /** Un souffle qui part du lanceur et s'ouvre : flammes, eau, sable, tenebres... selon la matiere. */
    jet: `vec4 fx(vec2 u, vec2 q){ float X = u.x*asp, te = p*3.4, l = mix(.16, .84, pow(u.x, .7)), y = q.y+(f(vec2(X*1.1-s*4.5, 3.+g))-.48)*.7*u.x, k = f(vec2(X*1.25-s*7.5, y*1.7)), k2 = f(vec2(X*3.1-s*12., y*3.3+9.)), d = 1.-abs(y)/l+(k-.48)*1.5+(k2-.48)*.7;
      d -= smoothstep(te-.16, te, u.x+(k-.48)*.35)*3.+smoothstep(.84, 1., u.x+(k-.48)*.3)*2.2; float q0 = smoothstep(.55, 1., p); d -= smoothstep(q0*1.3-.02, q0*1.3-.4, u.x)*3.*step(.55, p)+q0*.9; return mat(d*.92, mix(k, k2, .5), .5+(k2-k)*1.8-y*.25); }`,
    /** Une colonne qui tourne sur elle-meme, de la matiere qu'on veut. */
    tornade: `vec4 fx(vec2 u, vec2 q){ float y = u.y, l = mix(.17, .8, pow(y, 1.25)), ax = sin(y*4.2-s*5.)*.13*y, x = (q.x-ax)/l, z = sqrt(max(0., 1.-x*x)), an = asin(clamp(x, -1., 1.)); float k = f(vec2(an*1.15+s*7.5, y*5.5/asp*.5+an*.5-s*.8)), k2 = f(vec2(an*2.6+s*12., y*13.*.5/asp+an*1.1)), d = z*.62+(k-.48)*1.7+(k2-.48)*.9;
      d -= step(1., abs(x))*2.; d -= smoothstep(.72, 1., y+(k-.48)*.4)*1.6; d -= max(0., y-p*6.)*6.; d -= smoothstep(.55, 1., p)*1.5; d += smoothstep(.1, 0., y)*(1.-q.x*q.x*4.)*.4; float ba = .5+.5*sin(an*3.+y*17.-s*19.+k*5.); if (!EPAIS && !NOIR && !HAKI && !CRISTAL){ float i = cl(d*1.2)*(.22+.78*ba*ba)*(.45+.9*k2); return vec4(ramp(i*1.05)*i, i*.5); } return mat(d-.14*ba, mix(k2, ba, .35), .42-x*.35+(k2-.48)*1.2+(ba-.5)*.4); }`,
    /** Une boule qui fonce en laissant sa matiere derriere elle ; la tete est a droite. */
    bolide: `vec4 fx(vec2 u, vec2 q){ float X = (u.x-.8)*asp*2., y = q.y, r = length(vec2(X, y)), av = step(X, 0.), l = .46*(1.-pow(cl(-X/(asp*1.6)), 1.5))+.03, w = f(vec2(X*1.3+s*9., y*2.2))-.48, k = f(vec2(X*1.9+s*13., (y+w*.4)*2.8)), d = (r < .5 ? 1.-r/.5 : -.35);
      float tr = 1.-abs(y+w*.5*cl(-X*.5))/l+(k-.48)*1.5-cl(-X/(asp*1.6))*.95; d = max(d*1.2, av > .5 && X > -asp*1.6 ? tr : -1.); d += smoothstep(.5, .1, r)*.5; d = max(d, r < .66 ? (.6-r)*.9+(k-.48)*.9 : -1.); d -= smoothstep(.9, 1., p)*.6; return mat(d, k, .5+y*.4+(k-.48)); }`,
    /** Un soleil, une sphere de foudre, un astre noir : la surface bouillonne, la couronne brule. */
    astre: `vec4 fx(vec2 u, vec2 q){ float R = .6*min(1., .25+p*3.5), r = length(q), rr = r/R; vec2 w = q/R; float z = sqrt(max(0., 1.-rr*rr)); vec2 sf = w/(1.+z)*1.9+vec2(s*.5, s*.22); float k = f(sf*2.1+f(sf*2.+s*.5)*1.5), ch = .52+(k-.48)*1.9+z*.34, fi = 1.-smoothstep(.8, 1., p); vec2 v = q/max(r, .01);
      float fl = f(v*2.3+vec2(r*2.6-s*2.6, g)), d = 1.-(r-R)/.36+(fl-.48)*1.9-.55; vec4 co = mat(d*.8, fl, .5)*step(R*.97, r), corps = NOIR || HAKI ? vec4(mix(c3, c, pow(1.-z, 3.)), 1.) : vec4(ramp(ch), 1.); corps *= step(rr, 1.); return (co*(1.-corps.a)+corps)*fi; }`,
    /** Un rayon : gaine turbulente, coeur blanc, anneaux qui filent. */
    laser: `vec4 fx(vec2 u, vec2 q){ float X = u.x*asp, l = abs(q.y), en = min(1., p*9.)*(1.-smoothstep(.58, 1., p)), t = f(vec2(X*1.1-s*13., q.y*2.2)), bo = .25+.75*smoothstep(0., .5/asp, u.x), d = (1.-l/(.62*en*bo+.001)+(t-.48)*.9)*smoothstep(1., .93, u.x+(t-.48)*.1), co = smoothstep(.26*en*bo, .1*en*bo, l)*smoothstep(1., .96, u.x), an = pow(.5+.5*sin(X*4.5-s*46.+l*3.), 8.)*smoothstep(.95*en, .4*en, l)*.45, te = step(u.x, p*9.), fe = pow(.09/(length(vec2(u.x*asp*2., q.y))+.09), 1.3)*en*smoothstep(1., .35, l)*smoothstep(1.4, .2, u.x*asp*2.);
      float al = cl(d*1.5)*te; return vec4(ramp(d*.95)*al+vec3(1.1)*co*te+c*an*te+c2*fe*1.2, al*.55+co*.4*te); }`,
    /** Une balle : l'eclair du canon, la trace brulante, un filet de fumee. */
    tir: `vec4 fx(vec2 u, vec2 q){ float X = u.x*asp*2., L = asp*2., te = L*p*2.4, l = abs(q.y), x = te-X, qu = step(0., x)*exp(-x*.55)*step(X, L), tr = smoothstep(.17, .03, l)*qu, ha = pow(.12/(l+.12), 2.)*qu*.6, fl = max(0., 1.-p*5.); float b = 1.-X/1.5-l*1.1/(.25+X*.55); b = (b+(n(vec2(X*4., q.y*5.))-.5)*.7)*step(.0, X)*fl;
      float fi = smoothstep(.3, 0., abs(q.y+(n(vec2(X*1.4, s*3.))-.5)*.5))*n(vec2(X*2.-s, 4.))*step(X, te)*(1.-p)*.28; return vec4(vec3(1.1)*tr+c*ha+ramp(cl(b)*1.5)*cl(b*2.)+vec3(.7)*fi, tr*.9+cl(b*2.)*.6+fi*.7)*(1.-smoothstep(.7, 1., p)); }`,

    // --- foudre et haki ------------------------------------------------------
    /** La foudre tombe du ciel : un tronc qui se retrace, des branches, un point d'impact aveuglant. */
    foudre: `float xp(float y, float t){ return (zig(y*5., t)*.1+zig(y*13., t+3.)*.06+zig(y*31., t+5.)*.032+zig(y*67., t+8.)*.013)*smoothstep(0., .1, y); }
      vec4 fx(vec2 u, vec2 q){ float t = floor(s*19.)+g, y = u.y, x = q.x*asp*.5, vie = (p < .16 ? 1. : .3+.75*step(.4, h(vec2(t, 5.))))*(1.-smoothstep(.5, 1., p)), de = step(1.-p*16., y)*(p*16. < 1. ? step(.06, vU.y) : 1.); vec4 o = arc(abs(x-xp(y, t)), .0085*(.65+.7*y))*de; o = max(o, arc(abs(x-xp(y, t+40.)*1.5), .0035)*de*.8);
      for (int k = 0; k < 6; k++){ float a = float(k), y0 = .2+.78*h(vec2(a, t)), lo = .1+.24*h(vec2(a, t+1.)), v = (y0-y)/lo; if (v < 0. || v > 1.) continue; float se = h(vec2(a, t+2.)) > .5 ? 1. : -1.; o = max(o, arc(abs(x-xp(y0, t)-se*v*(.06+.13*h(vec2(a, t+3.)))-zig(y*42., a+t)*.035*v), .0048*(1.-v*.75))*de*(1.-v*.5)); }
      float b = exp(-(x*x*260.+y*y*700.)); o += vec4((c2*1.3+c)*b, b*.6)*step(1., p*16.); return o*vie*smoothstep(1., .75, abs(q.x)); }`,
    /** Des arcs qui claquent autour d'un point. Haki : le trait est noir, son bord brule. */
    arcs: `vec4 fx(vec2 u, vec2 q){ vec4 o = vec4(0.); for (int k = 0; k < 8; k++){ float a = float(k), t = floor(s*(9.+4.*h(vec2(a, 1.)))+a*.37)+g, an = h(vec2(a, t))*6.28318, r0 = .1+.3*h(vec2(a, t+1.)), r1 = r0+.28+.34*h(vec2(a, t+2.)), co = .5*(h(vec2(a, t+5.))-.5); vec2 v = vec2(cos(an), sin(an)); float l = dot(q, v), x = (l-r0)/(r1-r0); if (x < 0. || x > 1. || h(vec2(a, t+4.)) > .74) continue;
        float y = q.x*v.y-q.y*v.x+co*x*x+zig(l*9., a+t)*.2*sin(x*3.14159)+zig(l*23., a+t+7.)*.07; o = max(o, arc(abs(y), (HAKI ? .05 : .018)*(1.-x*.72)*(.35+.65*smoothstep(0., .2, x)))); }
      return o*(1.-smoothstep(.55, 1., p))*smoothstep(1., .8, length(q)); }`,
    /** La foudre file d'un point a l'autre, en plusieurs brins. */
    eclairs: `vec4 fx(vec2 u, vec2 q){ float X = u.x*asp, en = smoothstep(0., .07, u.x)*smoothstep(1., .92, u.x), t = floor(s*22.)+g, te = step(u.x, p*10.); vec4 o = vec4(0.); for (int k = 0; k < 4; k++){ float a = float(k), y = en*(zig(X*1.5+a*7., t+a*3.)*1.25+zig(X*4.1, t+a*5.)*.5+zig(X*10.5, t+a*9.)*.2)*(k == 0 ? .62 : 1.05); o = max(o, arc(abs(q.y-y), (k == 0 ? (HAKI ? .11 : .075) : .028))); }
      return o*te*((p < .2 ? 1. : .45+.6*step(.35, h(vec2(t, 2.))))*(1.-smoothstep(.55, 1., p)))*smoothstep(1., .8, abs(q.y)); }`,
    /** L'aura de l'elan : des voiles de lumiere qui montent, et des poussieres qu'ils emportent. */
    aura: `vec4 fx(vec2 u, vec2 q){ float y = u.y, a = abs(q.x), la = mix(.96, .5, y*y), x = q.x/la+(n(vec2(y*2.2-s*1.3, 3.+g))-.5)*.5*y, mo = s*1.7, v1 = f(vec2(x*2.4+g, y*1.5-mo)), v2 = n(vec2(x*9., y*1.1-mo*1.5)), bo = smoothstep(1., .55, abs(x)), voile = smoothstep(.3+.42*y, .74+.3*y, v1+(1.-abs(x))*.16)*bo, fil = pow(v2, 3.)*bo*(1.-y)*1.3, vide = mix(.3, 1., smoothstep(.1, .62, a)), i = (voile*.85+fil)*vide*pow(1.-y, .6), gr = 0.;
      for (int k = 0; k < 14; k++){ float b = float(k), v = fract(h(vec2(b, 1.))+s*(.35+.55*h(vec2(b, 2.)))); vec2 d = abs(vec2((q.x-(h(vec2(b, 3.))*1.7-.85)*(1.-v*.35)+sin(v*7.+b)*.05)*asp*.5, y-v)); gr = max(gr, step(max(d.x, d.y*.45), .006+.008*h(vec2(b, 4.)))*(1.-v)); }
      float en = boucle > .5 ? 1. : pow(sin(cl(p)*3.14159), .5); if (FEU){ vec4 o = mat(voile*vide*(1.05-.35*y)-.2-.25*y*y-.3*(1.-bo), v1, .5); return (o*(.35+.5*vide)+vec4(c2*gr, gr*.5)*(1.-o.a))*en; } return (vec4(ramp(.16+i*.72)*i, i*.3)+vec4(mix(c2, vec3(1.), .4)*gr*1.2, gr*.5))*en; }`,
    /** De la lumiere en rubans, qui s'enroule. */
    rubans: `vec4 fx(vec2 u, vec2 q){ vec4 o = vec4(0.); for (int k = 0; k < 4; k++){ float a = float(k), ph = q.y*2.6+a*1.57-s*6.5+g, x = sin(ph)*(.72-.25*abs(q.y)), av = .5+.5*cos(ph), v = (q.y+1.)*.5, te = p*2.2-a*.1, vi = smoothstep(te, te-.12, v)*smoothstep(te-1.1, te-.45, v), e = .03+.085*av*(.6+.4*n(vec2(q.y*7.+a*9., s*2.))), d = abs(q.x-x); float i = smoothstep(e, e*.3, d)*(.35+.75*av)*vi, ha = pow(e/(d+e), 2.)*.45*vi; o = max(o, vec4(ramp(.3+i*.5)*i+c*ha*(1.-i), i*.7)); } return o*(1.-smoothstep(.75, 1., p))*smoothstep(1., .85, abs(q.y)); }`,
    /** Une clarte qui monte du sol et soigne. */
    lueur: `vec4 fx(vec2 u, vec2 q){ float y = u.y, ra = pow(n(vec2(q.x*7.+g, s*.7)), 1.6)*(1.-y)*(1.-q.x*q.x), i = ra*.8+exp(-(q.x*q.x*3.+y*y*30.))*.35, gr = 0.; for (int k = 0; k < 15; k++){ float a = float(k), v = fract(h(vec2(a, 1.))+s*(.35+.4*h(vec2(a, 2.)))); vec2 d = vec2((q.x-(h(vec2(a, 3.))*1.5-.75)-sin(v*6.+a)*.08)*asp*.5, y-v*.95); gr = max(gr, smoothstep(.02*(1.2-v), .004, length(d))*sin(v*3.14159)); }
      float en = min(1., p*5.)*(1.-smoothstep(.6, 1., p)); return vec4(ramp(.3+i*.7)*i+mix(c2, vec3(1.), .5)*gr*1.25, i*.2+gr*.55)*en; }`,
  };
})();
if (typeof module !== 'undefined') module.exports = VFX_ENERGIES;
