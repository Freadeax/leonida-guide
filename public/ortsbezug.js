// Lage und Rolle von Orten: Was fehlt, was hat gar keinen Einzelort, wo beginnt und endet etwas?
// Von Hand gepflegt, Regeln in docs/KARTE.md („Ortsbezug“). Enthält nie Koordinaten.
// lage  (nur bei Einträgen ohne eigene Position):
//   ohne-ort  kein fester Ort im Spiel (Menü, Zufallsereignis)
//   mehrere   mehrere gleichwertige Orte, ein einzelner Pin wäre falsch
//   verweis   derselbe Ort oder dieselbe Anlage ist unter einem anderen Eintrag kartiert (at)
//   offen     Ort existiert, Lage nicht belegt
// wege: rolle start | ziel | zugang | orientierung; at nur, wenn dieser Ort im Bestand kartiert ist.
((L,en)=>{
  const w=(rolle,at,de,eng)=>({rolle,at,text:en?eng:de});
  const e=(lage,at,de,eng,...wege)=>({lage,at,grund:en?eng:de,wege});
  const RANDOM=["Zufallsereignis: erscheint an wechselnden Stellen.","Random event: appears in changing places."];
  const HOME=["In jedem eigenen Zuhause mit Fernseher und Konsole.","In any of your homes with a TV and console."];
  const AMMU=["In jedem Ammu-Nation erhältlich.","Available at any Ammu-Nation."];
  const SHOP=["Die Quelle nennt nur das County, keine Filiale.","The source names only the county, not the branch."];
  const WRECK=["Strand am Wrack der Meerwunder. Die nummerierten Funde #118 bis #125 liegen rund um diese Inseln; welche Nummer gemeint ist, bleibt offen.","Beach by the Wreck of the Meerwunder. Numbered finds #118 to #125 are around these islands; which number is meant remains open."];
  const FEATHER=["Vermutlich einer der nummerierten Flamingos #118 bis #125, die Zuordnung ist nicht belegt.","Probably one of the numbered flamingos #118 to #125, but the match is not confirmed."];
  L.ORTSBEZUG={
    "c-klingelton-wind-chimes":e("ohne-ort",null,"Einstellung im Handy.","Phone setting."),
    "c-pannenfahrzeug-mit-drogentasche":e("ohne-ort",null,...RANDOM),
    "c-liegengebliebenes-auto-mit-drogen":e("ohne-ort",null,...RANDOM),
    "c-unfallopfer-will-sahara-verklagen-jason":e("ohne-ort",null,...RANDOM),
    "c-operation-furball-furry-auf-der-flucht":e("ohne-ort",null,...RANDOM),
    "c-videospiel-tenebrae-lux-konsole-zu-hause":e("mehrere",null,...HOME),
    "c-videospiel-street-trash-iii-konsole-zu-h":e("mehrere",null,...HOME),
    "c-videospiel-time-jackers-rewind-konsole-z":e("mehrere",null,...HOME),
    "waffe-duval-signature-es9":e("mehrere",null,...AMMU),
    "waffe-caminos-signature-k17":e("mehrere",null,...AMMU),
    "c-hawk-little-morgan-revolver":e("mehrere",null,...AMMU),
    "stunts":e("mehrere",null,"Sammelnotiz zu 130 Sprüngen in ganz Leonida.","Summary note for 130 jumps across Leonida."),
    "c-challenge-helipad-flyovers":e("mehrere",null,"41 Helipads in Vice City und Vice Beach.","41 helipads in Vice City and Vice Beach."),
    "c-tyrone-1-take-out-kitty-litter":e("mehrere",null,"Mehrere Labore in verschiedenen Vierteln, im Spiel als lila Suchgebiete markiert.","Several labs in different districts, marked in game as purple search areas."),
    "bret-decks":e("verweis","killtelligence","Abgabe bei Bret.","Hand in to Bret."),
    "n-kokain-flamingo-richard-barebone-state-park-1-2":e("verweis","pp-fl-105","Entspricht nach der Beschreibung (Schiffswrack am Ufer) den Flamingos #105 und #106. Dort abhaken.","By description (ship hull on the shore) these are flamingos #105 and #106. Tick them there."),
    "n-kokain-flamingo-sudwest-hyde-island-1-2":e("verweis","pp-fl-114","Wahrscheinlich die Flamingos #114 und #115 (Höhle südwestlich von Hyde Island). Dort abhaken.","Probably flamingos #114 and #115 (cave south-west of Hyde Island). Tick them there."),
    "v9-266790f6":e("verweis","n-wreck-of-the-meerwunder",...WRECK),
    "v9-5534232d":e("verweis","n-wreck-of-the-meerwunder",...WRECK),
    "v9-5a6a8979":e("verweis","n-wreck-of-the-meerwunder",...WRECK),
    "c-garage-mit-74-vamos-randys-wunschliste":e("verweis","n-moses-auftrag-declasse-vamos","Dieselbe Garage wie beim Moses-Auftrag.","Same garage as the Moses request."),
    "n-prasident-russo-3-iaa-black-site-luke-mit-baum-t":e("verweis","waffe-brainwasher-1992","Derselbe Bunker; der Kartenpunkt zeigt nur das ungefähre Gebiet, nicht die Luke.","Same bunker; the map point only shows the approximate area, not the hatch.",
      w("zugang",null,"Luke im Waldboden südwestlich des Ammu-Nation, Tastenfeld am Baum daneben","Hatch in the forest floor south-west of the Ammu-Nation, keypad on the tree beside it")),
    "c-kyle-2-collect-chemicals-for-kyle":e("verweis","gang-13","Der Kartenpunkt ist der Abholort, nicht die Farm.","The map point is the pick-up, not the farm.",
      w("start","gang-13","Chemie-Van am Farm Fix Meth Lab holen","Get the chemical van at the Farm Fix Meth Lab"),
      w("ziel",null,"Kyles Scheune auf der McKittrick Farm","Kyle's barn at McKittrick Farm")),
    "c-pilot-pete-2-the-last-mile-backseat-pilo":e("verweis","c-karte-34-julia-bronze-nine1nine-dancers","Der Kartenpunkt liegt auf demselben Flugplatz, nicht am Hangar.","The map point is on the same airfield, not at the hangar.",
      w("start","c-karte-34-julia-bronze-nine1nine-dancers","Wild Hog Airfield, Wasserflugzeug","Wild Hog Airfield, seaplane"),
      w("ziel",null,"Zurück zum selben Hangar","Back to the same hangar")),
    "c-kyle-3-buddy-check-on-kyle":e("offen",null,"Lage der Farm nur relativ zum Starlet Motel beschrieben.","Farm described only relative to the Starlet Motel.",
      w("start",null,"McKittrick Farm","McKittrick Farm"),
      w("orientierung","starlet","Etwa eine Meile (nord-)östlich des Starlet Motel","About a mile (north-)east of the Starlet Motel")),
    "c-tyrone-2-spin-on-this":e("offen",null,"Diner und Motel sind im Spiel markiert, die Quellen nennen keine Straße.","Diner and motel are marked in game; the sources name no road.",
      w("start",null,"Diner außerhalb von Grayson","Diner outside Grayson"),
      w("ziel",null,"Motel östlich davon, Labor unter der Falltür","Motel east of it, lab below the trapdoor")),
    "v9-24b18928":e("offen",null,...FEATHER),
    "v9-8fb8f90b":e("offen",null,...FEATHER),
    "v9-d78fb76d":e("offen",null,...FEATHER),
    "n-kokain-flamingo-sud-kelly-county-toilettenhaus":e("offen",null,"Möglicherweise Flamingo #54 (grünes Toilettenhaus), nicht belegt.","Possibly flamingo #54 (green restroom), not confirmed."),
    "n-kokain-flamingo-kanal-westlich-von-key-lento-ver":e("offen",null,"Nur eine Beschreibung, keine Nummer zuzuordnen.","Description only, no matching number."),
    "n-meteorit-east-lummox-county-baumstamm":e("offen",null,"Insel nur über die Kartenbeschriftung beschrieben.","Island described only by a map label."),
    "n-meteoritensplitter-leuchtturm-insel-leonida-bay":e("offen",null,"Die Quelle nennt weder Insel noch Leuchtturm mit Namen.","The source names neither the island nor the lighthouse."),
    "v9-63b3fc36":e("offen",null,"Rampe an der Schnellstraße, genaue Stelle nicht belegt.","Ramp along the freeway, exact spot not confirmed."),
    "c-shahiid-bin-hakim-villa-kaffeebar-in-der":e("offen",null,"Die Quelle nennt den Ort der Villa nicht.","The source does not locate the mansion."),
    "st-bluepearl":e("offen",null,"Nur das Gebiet Outlet Marsh ist genannt.","Only the Outlet Marsh area is named."),
    "g-chiliad":e("offen",null,"Bar während eines frühen Auftrags, Name nicht genannt.","Bar during an early job, name not given."),
    "dienst-247":e("offen",null,...SHOP),
    "dienst-247-gas":e("offen",null,...SHOP),
    "dienst-globe-oil-gas":e("offen",null,...SHOP),
    "dienst-superprecious-market":e("offen",null,...SHOP),
    // Mit eigener Position: der Pin zeigt den Start, das Ziel liegt woanders.
    "c-kyle-1-check-out-mckittrick-farm":{wege:[w("start","starlet","Flyer an der Rezeption","Flyer at the reception"),w("ziel",null,"McKittrick Farm bei Frogswater","McKittrick Farm near Frogswater")]},
    "c-kyle-roter-hulk-pilot-wanted":{wege:[w("start","starlet","Aushang an der Rezeption","Poster at the reception"),w("ziel",null,"Kyles Scheune auf der McKittrick Farm","Kyle's barn at McKittrick Farm")]},
    "c-pilot-pete-1-the-last-mile-passing-the-t":{wege:[w("start",null,"Hangar am Sundown Private Airfield (dieser Punkt)","Hangar at Sundown Private Airfield (this point)"),w("ziel",null,"Landebahn südlich von Port Gellhorn","Airstrip south of Port Gellhorn")]},
    "c-st-lucia-lighthouse":{wege:[w("zugang",null,"Nur per Boot","By boat only")]},
  };
  // Grundwaffen (Batch grundwaffen-2026-12-29): Listeneinträge ohne Karte.
  for(const id of [
    "waffe-grund-scorpio-nipper-38","waffe-grund-klose-k17","waffe-grund-duke-1922","waffe-grund-girardi-es18",
    "waffe-grund-klose-k17-mcd","waffe-grund-schlamm-drx","waffe-grund-fairview-kalinga-50","waffe-grund-hawk-and-little-38",
    "waffe-grund-duke-mustang-357","waffe-grund-wcr1","waffe-grund-scorpio-akulus","waffe-grund-vf5",
    "waffe-grund-wortham-w-10","waffe-grund-zhang-wu-type-9","waffe-grund-deever-tech-dsg","waffe-grund-vf5c",
    "waffe-grund-schlamm-dw-9","waffe-grund-vatra","waffe-grund-adb-pd-90","waffe-grund-mason-and-keen-longshot",
    "waffe-grund-fortune-and-son-moreland-850","waffe-grund-girardi-verro","waffe-grund-girardi-az1200","waffe-grund-fortune-and-son-gorse-425",
    "waffe-grund-shrewsbury-drifter","waffe-grund-shrewsbury-hobo","waffe-grund-mason-and-keen-shortstraw","waffe-grund-goodwin-comshot-12",
    "waffe-grund-girardi-super400","waffe-grund-kozlov-kvga-12","waffe-grund-kozlov-kz-59","waffe-grund-hillinger-heathen",
    "waffe-grund-duke-556","waffe-grund-kozlov-hind","waffe-grund-vf-g1","waffe-grund-adb-fra",
    "waffe-grund-hillinger-m306","waffe-grund-hawk-and-little-mediator","waffe-grund-wortham-w-14","waffe-grund-fairview-ff-sr",
    "waffe-grund-fortune-and-son-laird-350","waffe-grund-fairview-ff-50","waffe-grund-goodwin-lmg-6","waffe-grund-adb-m350",
    "waffe-grund-hillinger-boomer","waffe-grund-h-at","waffe-grund-brass-knuckles","waffe-grund-knife",
    "waffe-grund-switchblade","waffe-grund-flash-grenade","waffe-grund-frag-grenade","waffe-grund-molotov",
    "waffe-grund-sticky-bomb","waffe-grund-hillinger-m306-tmr","waffe-grund-shrewsbury-sms-01","waffe-grund-girardi-es9"
  ])L.ORTSBEZUG[id]=e("mehrere",null,...AMMU);
  for(const id of [
    "waffe-grund-baseball-bat","waffe-grund-hammer","waffe-grund-golf-club","waffe-grund-wrench"
  ])L.ORTSBEZUG[id]=e("offen",null,"Liegt in der Spielwelt; die Quellen nennen keine genaue Stelle.","Found in the game world; the sources give no exact spot.");
  for(const id of [
    "waffe-grund-wortham-w-22"
  ])L.ORTSBEZUG[id]=e("verweis","killtelligence","Über Bret Vogels Jagdaufträge, Abgabe bei Bret.","Through Bret Vogel's hunting jobs, handed in at Bret's.");
  for(const id of [
    "waffe-grund-heavy-duty-blade","waffe-grund-pool-cue"
  ])L.ORTSBEZUG[id]=e("offen",null,"Keine gelesene Quelle beschreibt, wie man die Waffe bekommt.","No source read describes how to get this weapon.");
  for(const o of L.ORTE){
    const b=L.ORTSBEZUG[o.id];
    if(!b)continue;
    if(b.lage){o.lage=b.lage;if(b.at)o.at=b.at;}
    o.wege=b.wege;
  }
})(window.LH,window.LANG==="en");
