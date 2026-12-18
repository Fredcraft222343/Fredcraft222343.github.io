/* Quellenwerte für bestätigte Exoplaneten, getrennt von ersatzweisen Modellparametern. */
const EXO_MASS_TYP={
  "Mass":"Masse","Msini":"Mindestmasse (M × sin i)","Msin(i)/sin(i)":"Neigungskorrigierte Masse",
  "M-R relationship":"Modellmasse aus Radius"
};
const exoField=(b,k)=>EXOPLANET_QUELLEN[b[0]]?.fields[k];
const exoAnchor=name=>"exo-"+name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
for(const sys of Object.values(SYS)){
  for(const b of sys.b||[]){
    const q=EXOPLANET_QUELLEN[b[0]];
    if(b[6]!=="p"||!q)continue;
    // Nur bezifferte Archivfelder übernehmen. Der 3D-Modus kann sonst den bisherigen schematischen Platzhalter verwenden.
    for(const [k,i] of [["a",1],["p",2],["e",3],["r",4]])if(q.fields[k])b[i]=q.fields[k][0];
    const mass=q.fields.m;
    b[5]=mass?new Intl.NumberFormat("de-DE",{maximumSignificantDigits:4}).format(mass[0])+" Erdmassen ("+
      (EXO_MASS_TYP[q.mp]||"Archivwert")+")":"Im verwendeten Datenstand nicht angegeben";
  }
}
