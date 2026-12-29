// Ausführen mit: node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const { leseZahl, berechnePreis } = require("./preis.js");

const preis = (gramm, stunden, eigenesFilament = false) =>
  berechnePreis({ gramm, minuten: stunden * 60, eigenesFilament }).preisCt;

test("Unser Filament: 5 ct pro Gramm und 30 ct pro Stunde", () => {
  assert.equal(preis(20, 1.5), 150);
  assert.equal(preis(100, 6), 700);
});

test("Eigenes Filament: nur Druckzeit, 40 ct pro Stunde", () => {
  assert.equal(preis(0, 2, true), 100); // 0,80 €, Mindestpreis
  assert.equal(preis(0, 5, true), 200); // genau 2,00 €
  assert.equal(preis(0, 6, true), 250); // 2,40 €
  assert.equal(preis(500, 6, true), 250); // Gewicht zählt nicht
});

test("Volle 50 ct werden nicht weiter aufgerundet", () => {
  assert.equal(preis(24, 1), 150); // genau 1,50 €
  assert.equal(preis(24.1, 1), 200); // knapp darüber
  // Mit ganzen Zahlen exakt gegenrechnen
  for (let m = 1; m <= 1500; m++) {
    const soll = Math.max(100, Math.ceil((2 * m) / 150) * 50); // 2/3 ct pro Minute
    assert.equal(berechnePreis({ minuten: m, eigenesFilament: true }).preisCt, soll, `eigenes, ${m} min`);
  }
  for (let g = 1; g <= 400; g++) {
    for (let m = 1; m <= 600; m += 7) {
      const soll = Math.max(100, Math.floor((g * 10 + m + 99) / 100) * 50); // halbe Cent
      const ist = berechnePreis({ gramm: g, minuten: m }).preisCt;
      assert.equal(ist, soll, `${g} g, ${m} min`);
    }
  }
});

test("Mindestpreis", () => {
  assert.equal(preis(1, 0.1), 100);
  assert.equal(berechnePreis({ gramm: 1, minuten: 6 }).mindestpreisGilt, true);
  assert.equal(berechnePreis({ gramm: 20, minuten: 90 }).mindestpreisGilt, false);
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
