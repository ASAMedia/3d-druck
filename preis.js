// Preise und Richtwerte: Änderungen nur hier vornehmen.
const PREISE = {
  filamentCtProGramm: 5, // PLA, PETG, TPU; zugleich Mindestpreis für anderes Filament
  aufschlagAnderes: 0.25, // auf den Einkaufspreis bei anderem Filament
  druckzeitCtProStunde: 30,
  druckzeitEigenesCtProStunde: 40,
  rundungCt: 50,
  mindestpreisCt: 100,
};

// Oberer Richtwert für den Stromverbrauch (Herstellerangaben plus Reserve).
const STROM = {
  kwhProStunde: 0.2,
  kwhProDruck: 0.1,
  ctProKwh: 36,
};

// Wandelt eine Eingabe wie "12,5" in eine Zahl um.
// Leeres Feld ergibt null, eine ungültige Eingabe NaN.
function leseZahl(text) {
  const t = String(text).trim().replace(",", ".");
  if (t === "") return null;
  return /^\d+(\.\d*)?$|^\.\d+$/.test(t) ? Number(t) : NaN;
}

// Grammpreis in Cent. art: "standard" (PLA, PETG, TPU), "anderes" oder "eigenes".
function grammpreisCt(art, euroProKg) {
  if (art === "eigenes") return 0;
  if (art === "standard") return PREISE.filamentCtProGramm;
  // 1 € pro kg entspricht 0,1 ct pro Gramm
  const mitAufschlag = (euroProKg / 10) * (1 + PREISE.aufschlagAnderes);
  return Math.max(mitAufschlag, PREISE.filamentCtProGramm);
}

function berechnePreis({ art, gramm, minuten, euroProKg }) {
  const proGrammCt = grammpreisCt(art, euroProKg);
  const proStundeCt =
    art === "eigenes" ? PREISE.druckzeitEigenesCtProStunde : PREISE.druckzeitCtProStunde;
  const filamentCt = art === "eigenes" ? 0 : gramm * proGrammCt;
  const druckzeitCt = (minuten * proStundeCt) / 60;
  const summeCt = filamentCt + druckzeitCt;
  // Kleiner Abzug, damit Rechenungenauigkeiten nicht zu 50 ct zu viel führen.
  const gerundetCt =
    Math.ceil(summeCt / PREISE.rundungCt - 1e-9) * PREISE.rundungCt;
  const preisCt = Math.max(gerundetCt, PREISE.mindestpreisCt);
  const kwh = STROM.kwhProDruck + (minuten / 60) * STROM.kwhProStunde;
  return {
    proGrammCt,
    proStundeCt,
    filamentCt,
    druckzeitCt,
    summeCt,
    preisCt,
    mindestpreisGilt: gerundetCt < PREISE.mindestpreisCt,
    kwh,
    stromCt: kwh * STROM.ctProKwh,
  };
}

if (typeof module !== "undefined") {
  module.exports = { PREISE, STROM, leseZahl, grammpreisCt, berechnePreis };
}
