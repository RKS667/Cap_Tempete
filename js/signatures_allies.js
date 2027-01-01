// Ce que chaque attaque a de propre a son auteur : ses figures, leurs gestes, ses couleurs. Une ligne par personnage : sa teinte, puis chaque attaque.
// Une phrase = un embleme (emblemes.js) ou une forme, un geste, un nombre, une teinte apres « / » (palettes dans signatures.js) :
// Les attaques d'un meme personnage sont separees par des points-virgules.
//   >  file vers la cible     >> traverse la ligne     !  eclate sur la cible     !! sur chaque case    ^  sort du sol    ^^ sur chaque case
//   |  tombe sur la cible     || sur chaque case       @  tourne sur la cible     @@ autour du lanceur  %  coup d'arme balance sur la cible
//   #  marque sous la cible   ## sous le lanceur       =  se dresse derriere lui  <  revient vers lui   +  sur chacun des siens
//   *  gerbe depuis la cible  ** depuis le lanceur     ~  ronde autour de lui     ~~ autour de la cible
var SIGNATURES_ALLIES = `
marine_recrue acier;1 pistolet! astre*3/blanc;2 bouclier+ drapeau=/azur;apogee balle||2/or cible#/azur
marine_sabreur azur;1 katana> croix!/blanc;2 katana>>2 mouette>/blanc;apogee croises! ancre#/acier
pirate_recrue or;1 poing! chope*3;2 chope> os!/blanc;apogee chope!! tonneau|/cuivre piece*9
pirate_tireur cuivre;1 balle> cible!/rubis;2 balle||3 explosion!!/feu;apogee balle>3 cible#/rubis crane!/os
hache acier;1 hache@@;2 hache% rocher*4/terre;apogee hache>> hache||2 deferle!/eau
arbalete sang;1 fleche>;2 fleche>/venin crane!/venin goutte*4/venin;apogee fleche>4 cible#/rubis crane^/noir
revolutionnaire terre;1 poing>>/braise rocher^^;2 poing!/braise volcan^/braise fissure#/feu;moine poing=/or poing>/or sceau#/or
revo_tireur noir;1 corbeaux>3;2 corbeaux>> plumes^^;apogee corbeaux= corbeaux||2 plumes~6
luffy or;1 poing>>6;2 main>2 explosion!/blanc;ballon bulle@@/peche balle<;gear2 poing>>9/rose nuage**4/blanc;gear3 gant|/peche os=/blanc fissure#/terre;retour poing>/feu flamme!/feu explosion!/braise;dieux elephant|3/sang poing||3/sang;gear4 singe=/sang gant!/sang explosion!/or;dressrosa singe=/noir gant>/sang couronne!/or fissure#/sang;python cobra>>2/sang poing!/noir;compagnons balle>>/sang tourbillon!/sang poing!/noir;promesse cobra>>/noir cobra!/sang couronne=/or;onigashima poing>/braise phenix!/feu zig*8/sang;eveil soleil=/aube gant@@/blanc nuage##/blanc;tambour soleil=/aube zig||3/jaune nuage!!/blanc;empereur gant|/noir soleil=/aube zig~8/sang fissure#/or;elbaf soleil=/aube poing>>12/blanc astre*10/aube
zoro jade;1 katanas@@ tourbillon^;2 katanas= cisaille!! katana>>3;loups loup@@ katanas~3;lion lion>/or katana!/blanc;ashura oni=/nuit katanas~9/nuit cisaille!!/nuit;disciple torii^ katana>>2/blanc;retour katanas!/braise oni=/braise flamme*8/braise;onigashima dragonlong@@/noir katanas@@/nuit;sommet soleil=/braise katanas>>/noir enso!/blanc;elbaf dragon=/feu dragonlong||/feu flamme^^/feu
nami foudre;1 nuage| zig!!/jaune;2 nuage+/blanc papillon+/peche;tempo helice>> tourbillon!/vent;retour nuage=/blanc zig||2/jaune coeur*4/rose;elbaf requin>>/azur zig!!/jaune deferle##/eau
prince feu;1 mouton@/blanc pied!3;2 pied%/feu poele!/feu;retour pied!5/braise couverts!/acier;vinsmoke flamme=/braise pied>/braise crane!/feu;porteur poele|/feu flamme^^/azur couverts*6/blanc;elbaf taureau=/azur pied!6/azur flamme!/givre;ifrit taureau>/azur pied>/givre flamme*8/azur
bellamy rose;1 pied>/blanc tourbillon!;2 poing! vis@;apogee loup= vis@ poing>/peche fissure#
smoker blanc;1 cobra>>;2 nuage!! main!!;capitaine trident%/acier nuage#;chasseur poing>2 nuage=;g5 ronce@@ ronce^^
crocodile sable;1 tourbillon@ crane!/os;2 griffe>> cactus^^/jade scorpion!/or;prison tourbillon# main^/os;halloween griffe>>2/or;pardon main=/or fissure##/terre crane^^/os;utopie crochet%/or crocodile=/or tourbillon! sablier^/sable
sabo azur;1 griffe@@ fissure##/terre;2 dragon>>/feu griffe!!/braise;lucy griffe!/braise;mera poing>>/feu flamme^^/feu;poings dragon=/braise griffe!3/feu;coeur aigle=/feu phenix|/feu flamme!!/azur
ace feu;1 poing>> flamme*10;2 soleil= flamme!!;feu flamme>>3;fils papillon||3/jaune explosion!!;soi croix>> croix!/braise;marineford flamme= phenix>;soleil soleil## flamme@@/braise
law cyan;1 room@ room##;2 dague!/vert coeur!/vert;soi seringue>/acier;corsaire main!/jaune zig*6/jaune;wano epee>>/azur room=;coeur epee>/rubis coeur!/rubis room@
marco azur;1 griffe>/or phenix!;2 phenix+ plumes*6;phenix phenix>;wano ailes= plumes+ flamme+/givre
katakuri rubis;1 donut>> trident!/acier;2 donut= poing|4/noir;soi donut||2 trident||2/noir;serieux vis>/noir donut! oeil=;homme donut>>3/rose
ivankov magenta;1 seringue+ levres+/rubis;2 coeur+ seringue@/menthe;newkama couronne+/or papillon+ coeur+/rose;reine oeil= levres>>/rubis explosion!;jardin papillon+2 rose##/rubis couronne=/or
kuma blanc;1 patte>>3;2 ours=/rose patte## patte!!/rose;tyran patte>>7/rose explosion!;corsaire patte@ patte##/rose;enfer bulle@@/sang crane!/sang patte!/sang
dragon vent;1 tourbillon>> plumes!!;2 nuage||/noir tourbillon^/vent;soi nuage=/noir zig||2/foudre dragonlong@@;apogee dragon=/jade dragonlong>>/jade tourbillon!
mihawk jade;1 croix! plume@/noir;2 oeil=/or epee>> croix##/noir;soi epee%/noir;faucon aigle=/noir aigle>> cisaille!/noir;utopie epee|/noir croix=/vent croises!
shanks pourpre;1 couronne=/or zig~8/noir fissure##;2 enso!/blanc epee>/blanc crane#/noir;jeune epee>/acier enso!;sauveur oeil=/rubis deferle##/eau rubans@@;soi griffe>> aigle!/or;chef oeil=/noir oeil!!/rubis;empereur aigle=/or epee>> zig*8/noir;elbaf aigle=/rubis enso!/rubis zig~6/noir epee|/or
rayleigh argent;1 gant!/noir epee%;2 oeil+ enso##;second epee>>2;coating bulle~5/rose bulle!/rose epee!;soi lion=/or zig~7/noir fissure##/noir;duo croises= zig||2/noir enso!/or
garp acier;1 boulet> loup!/blanc;2 poing=/nuit poing!/noir astre*10/jaune;soi boulet||4/noir;heros poing@@/nuit astre~10/jaune fissure##/nuit
sengoku or;1 bouddha= main+;2 bouddha= main@@ soleil##;amiral bouclier+/blanc mouton+/blanc;bouddha bouddha= main| lotus#
akainu lave;1 poing>> volcan!/noir;2 meteore||4 volcan=;amiral loup>> loup! crane#/noir;justice croc! poing>/noir volcan^;magma volcan!! goutte*9 meteore||2/braise
barbe_blanche blanc;1 fissure>> bulle!;2 fissure@@ deferle=/eau rocher^^/terre;choc bulle=/givre fissure##2 bulle!!/blanc;avant faux>> lune!/jaune;soi fissure|| bulle|/givre fissure##/eau;grand faux%/jaune fissure! lune=/jaune;fin bulle@@/givre fissure!!/sang baleine=/eau
big_mom magenta;1 fantome<4/blanc levres!/rubis;2 epee>>/or gateau=/peche fissure!/rose;godvalley levres= note~8/noir couronne##/or;soi soleil=/feu meteore||2/feu couronne!/or;olin nuage=/noir zig>>3/jaune fantome!!/rose
roger or;1 couronne+/rubis drapeau=/noir;2 epee= croises!/rubis zig*8/noir;partenaire epee+ enso+/rubis;choc croises= bulle!!/givre zig~8/noir;capitaine soleil>>/feu epee>>/rubis;soi epee| fissure!/sang croises=/acier;reves couronne=/rubis zig||3/noir deferle##/eau
kaido nuit;1 massue% zig*6/foudre;2 dragon=/azur dragon>>/feu;soi massue@/noir massue!/nuit zig~6;kanabo massue||4/noir rocher!!/terre;chef dragonlong>/feu massue!/feu oni=;dragon dragonlong@@/feu dragon=/braise flamme~10/feu
loki indigo;1 cristal! runes#/givre;2 runes## zig~8/foudre marteau=;soi fleche||3/foudre runes= zig!!;apogee marteau|/givre cristal^/givre runes#;nidhogg dragonlong>>/venin dragon=/noir zig!!/venin
usopp vert;1 balle> goutte!/blanc;2 loup^/jade loup!!;sogeking aigle=/jaune phenix>/feu cible!/or;heracles plante^ plante!/rubis;retour explosion!!/magenta astre*8/jaune tournesol||/or;elbaf crane>/feu champignon!/braise fleche>/vert
chopper rose;1 medecin+;2 potion+/menthe feuille+/vert;heavy cerf= medecin+/menthe;arm seringue@/acier medecin+/blanc;horn cerf+/cuivre feuille+/menthe;bandages bonbon+/azur sakura+;retour plante=/vert potion+ feuille+2/vert;horn2 sakura= medecin+2/blanc sakura+
robin lilas;1 bouquet! main@;2 bouquet= main|2;sunday bouquet^ noeud!/encre;soi main>>5 bouquet##;mains rose^^/magenta main^^;siecle pied| ailes= bouquet#;demonio oni=/encre ailes=/magenta main!6 croix!
franky cyan;1 flamme>> poing>/acier;2 astre=/azur robot= astre>>/azur;soi canon= tourbillon>>/vent;retour robot=/azur gant!5/acier engrenage*8
brook givre;1 katana!/blanc flocon#;2 clef+/lilas note||3/lilas;gentleman katana>/argent note*5/lilas enso!;retour crane=/os flocon!!/blanc katana>>;elbaf fantome=/menthe katana>/menthe note>3/menthe
jinbe eau;1 main!/abysse goutte*7;2 requin= poing!/abysse deferle#;chevalier deferle||2 requin!! poisson*6/givre
vivi azur;1 plumes>> aigle>/blanc;2 couronne+/or plumes+/blanc;princesse plumes>>3/or aigle=/or
alvida rose;1 massue%/acier coeur!;2 massue@@/acier;lisse coeur> bulle@/peche coeur*7
coby rose;1 pied>/azur;2 poing! astre*5/jaune;mousse plume>>/terre savon^^/blanc;recrue vitesse! pied>/rose;officier lune>>/azur;heros poing=/or poing>/or ancre!/azur astre*9
helmeppo jaune;1 kukri!2/acier;2 kukri>/argent goutte*4/eau;sergent kukri>>2/acier croix!! ancre=/azur
gaimon menthe;1 pistolet!/cuivre tonneau#/cuivre;2 cerf>/terre renard!!/peche;apogee arbre= sanglier||/terre tournesol!!/or
django lilas;1 oeil! disque@;2 disque>>3/acier;apogee disque= oeil!!/magenta horloge##
kuro ombre;1 griffe> chat!/or;2 griffe@@/argent chat#;plans chat=/noir griffe!!3/argent oeil~6/jaune
zeff or;1 pied>/rubis couverts!/argent;2 gateau+/peche couverts+/argent;apogee poele=/acier gateau+/rubis chope+/or
gin sang;1 boulet@@/acier;2 boulet!/acier crane!/noir;demon oni= boulet~6/acier crane#/noir
pearl or;1 flamme||2/feu coquille!/blanc;2 coquille+/blanc bouclier+;apogee flamme@@/feu coquille=/blanc bulle~8/blanc
krieg cuivre;1 lance!/acier explosion!/feu;2 crane!!/poison nuage!!/poison;apogee lance=/or lance!/feu champignon!/feu
kuroobi abysse;1 poing! coquille#/eau;2 faux>>/givre poisson>>/eau;apogee poing=/noir poing>/eau poisson*7/givre
hatchan peche;1 croises@@/acier tentacules^;2 tentacules^^/encre nuage!!/encre;six poulpe= katana~6/acier croises!!/acier
arlong azur;1 requin> vis!;2 croc!;dents requin= croc!2/blanc vis@
bellmere peche;1 balle>/cuivre tournesol*3/or;2 coeur+/rubis feuille+/vert;apogee balle>2/or arbre=/vert cible!/rubis
genzo vert;1 helice+/peche bouclier+;2 epee%/acier helice!;apogee epee>>/argent helice=/rubis croix!!
momoo blanc;1 taureau>/peche goutte*5/eau;2 deferle>>/eau taureau!/azur
seigneur_cote abysse;1 croc! deferle^/eau;2 deferle>> cobra!/vert
buggy rubis;1 dague||3/acier main!!;2 bombe! explosion!/magenta;clown roue> astre*6/jaune;prisonnier main>/blanc dague!3/acier;capitaine canon=/or bombe||2 astre!!/azur;corsaire canon= boulet>>4/cuivre explosion!!/jaune
tashigi azur;1 katana%;2 katana>/argent goutte!/eau;apogee katana>>2/noir enso!/azur petales!!/blanc
hina magenta;1 chaine> cage!/noir;2 cage!!/noir;apogee cage##/noir chaine@@/acier cage^^/noir
mr1 acier;1 dague>2 zig!/jaune;2 vis@@ faux@@;prison croises> cisaille! dague~6
mr2 magenta;1 pied>>3/peche cygne!/blanc;2 miroir+/blanc main+;apogee cygne=/blanc cygne>>2/blanc pied!4
mr3 blanc;1 bougie+ porte+;2 bougie^^/peche gateau!;apogee bougie=/azur poing>/peche bougie!!
mr5 feu;1 balle>/noir explosion!;2 bombe||2/noir champignon!!;apogee bombe=/noir champignon@@ explosion~6
miss_valentine jaune;1 parapluie> plumes*4/blanc;2 poids| fissure#/terre;apogee parapluie=/rose poids|/acier explosion!/terre
pell sable;1 aigle> griffe!;2 balle>>5/or aigle!/or;apogee aigle=/or bombe>/noir champignon!/feu
koza sable;1 epee> tourbillon#;2 drapeau+/cuivre poing+;apogee drapeau=/sang epee>3/argent cheval>
laboon indigo;1 baleine= note~6/azur;2 baleine! deferle#/eau
calmar sang;1 goutte>>3/encre nuage!/encre;2 tentacules@ poulpe!
chat_mer eau;1 griffe!/blanc poisson*3/argent;2 chat+/blanc deferle+
`;
if (typeof module !== 'undefined') module.exports = SIGNATURES_ALLIES;
