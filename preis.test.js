// Ausführen mit: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const { leseZahl, berechnePreis } = require("./preis.js");

const preis = (gramm, stunden, eigenesFilament = false) =>
  berechnePreis({ gramm, minuten: stunden * 60, eigenesFilament }).preisCt;

test("Beispiele vom Aushang", () => {
  assert.equal(preis(20, 1.5), 150);
  assert.equal(preis(100, 6), 700);
  assert.equal(preis(0, 2, true), 100);
});

test("Volle 50 ct werden nicht weiter aufgerundet", () => {
  assert.equal(preis(24, 1), 150); // genau 1,50 €
  assert.equal(preis(24.1, 1), 200); // knapp darüber
  assert.equal(preis(0, 5, true), 150);
  // Alle glatten Beträge aus ganzen Gramm und Minuten exakt gegenrechnen
  for (let g = 1; g <= 400; g++) {
    for (let m = 1; m <= 600; m += 7) {
      const halbeCent = g * 10 + m; // ganzzahlig, daher exakt
      const soll = Math.max(100, Math.floor((halbeCent + 99) / 100) * 50);
      assert.equal(berechnePreis({ gramm: g, minuten: m }).preisCt, soll, `${g} g, ${m} min`);
    }
  }
});

test("Mindestpreis", () => {
  assert.equal(preis(1, 0.1), 100);
  assert.equal(berechnePreis({ gramm: 1, minuten: 6 }).mindestpreisGilt, true);
  assert.equal(berechnePreis({ gramm: 20, minuten: 90 }).mindestpreisGilt, false);
});

test("Eigenes Filament ignoriert das Gewicht", () => {
  assert.equal(preis(500, 2, true), 100);
});

test("Stromrichtwert", () => {
  const e = berechnePreis({ gramm: 100, minuten: 360 });
  assert.equal(e.kwh.toFixed(2), "1.30");
  assert.equal(Math.round(e.stromCt), 47);
});

test("Eingaben lesen", () => {
  assert.equal(leseZahl("12,5"), 12.5);
  assert.equal(leseZahl(" 20 "), 20);
  assert.equal(leseZahl(""), null);
  for (const falsch of ["-5", "abc", "1.000,5", "1e3", ","]) {
    assert.ok(Number.isNaN(leseZahl(falsch)), falsch);
  }
});
