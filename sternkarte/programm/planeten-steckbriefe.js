const planetFmt=new Intl.NumberFormat("de-DE");
function planetHeat(n){return (n<0?"−":n>0?"+":"")+Math.abs(n)+" °C"}
function planetRefs(list){return '<ul class="planet-refs">'+list.map(([name,url])=>'<li><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(name)+'</a></li>').join("")+'</ul>'}
function planetFactsBody(name){
 const p=PLANET_PROFILES[name]; if(!p)return "";
 return '<div class="planet-profile"><p><b>Beschaffenheit und Atmosphäre:</b> '+esc(p.surface)+'</p><p><b>Temperaturen:</b> '+esc(p.weather)+'</p><h4>Was macht '+esc(name)+' besonders?</h4><ul>'+p.facts.map(f=>'<li>'+esc(f)+'</li>').join("")+'</ul><details><summary>Quellen und Messgrundlagen</summary>'+planetRefs([...p.links,...PLANET_CORE_SOURCES])+'<p class="nt">'+esc(PLANET_DATES)+'</p></details></div>';
}
function planetInfoRows(name){
 const p=PLANET_PROFILES[name];if(!p)return [];
 return [["Äquatordurchmesser",planetFmt.format(p.diam)+" km"],["Sonnenabstand (große Halbachse)",p.distance],["Bekannte Monde",String(p.moons)],["Mittlere Temperatur"+(p.type==="Gesteinsplanet"?"":" (bei 1 bar)"),planetHeat(p.temp)]];
}
function planetAtlas(){
 const t=$("planetProfilesBody");
 if(!t||t.dataset.ready)return;t.dataset.ready="1";
 const names=Object.keys(PLANET_PROFILES);
 const table='<div class="planet-table-wrap" tabindex="0" aria-label="Horizontal scrollbarer Planetenvergleich"><table class="planet-table"><caption>Die acht Planeten im Vergleich</caption><thead><tr><th>Planet</th><th>Äquator-Ø</th><th>Sonnenabstand</th><th>Monde</th><th>Temperatur</th></tr></thead><tbody>'+names.map(n=>'<tr><th scope="row">'+esc(n)+'</th>'+planetInfoRows(n).map(([,s])=>'<td>'+esc(s)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
 const cards=names.map(n=>'<details class="know"><summary>'+esc(n)+' · '+esc(PLANET_PROFILES[n].type)+'</summary>'+planetFactsBody(n)+'</details>').join("");
 t.innerHTML=table+'<p class="nt">Der Sonnenabstand bezeichnet die große Halbachse der Bahn. Bei Gas- und Eisriesen gilt die Temperatur am Atmosphärenniveau von 1 bar, nicht am Boden. '+esc(PLANET_DATES)+'.</p>'+cards+
 '<details class="know"><summary>Was man sich merken kann</summary><ul><li>Merkur ist der kleinste Planet, Jupiter der größte und Venus der heißeste.</li><li>Alle vier Riesenplaneten haben Ringe. Saturn hat die auffälligsten Ringe und laut der hier verwendeten JPL-Zählung die meisten bekannten Monde.</li><li>Im NASA-Vergleich bei 1 bar ist Neptun am kältesten. Uranus erreicht in einer anderen Atmosphärenschicht eine niedrigere gemessene Mindesttemperatur. Neptun hat besonders schnelle Winde.</li></ul></details>'+
 '<details class="know"><summary>Wo könnte es Leben geben?</summary><div class="planet-profile"><p>Europa und Enceladus sind wegen ihrer Ozeane unter dem Eis besonders interessant. Auf Titan gibt es Seen aus flüssigen Kohlenwasserstoffen; seine Oberflächenchemie ist ein eigener Untersuchungsfall. Außerhalb der Erde wurde kein Leben nachgewiesen.</p>'+
 planetRefs([["NASA: Bewohnbare Umgebungen jenseits der Erde","https://science.nasa.gov/astrobiology/learning-resources/alp/environments-beyond-earth-habitable/"],["NASA: Titan","https://science.nasa.gov/saturn/moons/titan/facts/"]])+'</div></details>';
}
