"use strict";
const { calculateEntropy, calculateInformationGain, calculateSplitInfo, calculateGainRatio, buildDecisionTree, predictStudent, buildBreakdown, runC45 } = require("./c45Engine");

let pass = 0, fail = 0;
function assert(cond, msg) { if (cond) { console.log("  PASS:", msg); pass++; } else { console.error("  FAIL:", msg); fail++; } }

// --- Entropy tests ---
console.log("\n=== Entropy ===");
assert(calculateEntropy([], "c") === 0, "empty dataset → 0");
assert(calculateEntropy([{c:"A"},{c:"A"}], "c") === 0, "all same class → 0");
const mixed = [{c:"A"},{c:"B"}];
const h = calculateEntropy(mixed, "c");
assert(Math.abs(h - 1.0) < 0.0001, "50/50 → entropy = 1.0");
assert(!isNaN(h), "no NaN");
assert(isFinite(h), "no Infinity");

// --- Gain & SplitInfo & GainRatio ---
console.log("\n=== Gain / SplitInfo / GainRatio ===");
const ds = [
  {x:"A",y:"p"},{x:"A",y:"n"},{x:"B",y:"p"},{x:"B",y:"p"},{x:"B",y:"n"},
];
const gain = calculateInformationGain(ds, "x", "y");
assert(!isNaN(gain) && isFinite(gain), "gain finite");
const si = calculateSplitInfo(ds, "x");
assert(!isNaN(si) && isFinite(si), "splitInfo finite");
const gr = calculateGainRatio(ds, "x", "y");
assert(!isNaN(gr) && isFinite(gr), "gainRatio finite");
// edge: all same attribute value → SplitInfo = 0 → GainRatio should be 0
const same = [{x:"A",y:"p"},{x:"A",y:"n"}];
assert(calculateSplitInfo(same, "x") === 0, "same attr value → SplitInfo = 0");
assert(calculateGainRatio(same, "x", "y") === 0, "GainRatio = 0 when SplitInfo = 0");

// --- Decision tree & prediction ---
console.log("\n=== Decision Tree ===");
const trainData = [
  {MK1:"A",MK2:"B",Rek:"true"},
  {MK1:"B",MK2:"C",Rek:"false"},
  {MK1:"A",MK2:"A",Rek:"true"},
  {MK1:"C",MK2:"C",Rek:"false"},
];
const tree = buildDecisionTree(trainData, ["MK1","MK2"], "Rek", 3);
assert(tree.type === "node" || tree.type === "leaf", "tree has valid type");
const pred = predictStudent(tree, {MK1:"A", MK2:"B"});
assert(typeof pred.predictedGrade === "string", "prediction returns string grade");
assert(Array.isArray(pred.decisionPath), "decisionPath is array");
assert(!pred.decisionPath.some(s => isNaN(s.gainRatio)), "no NaN in decisionPath gainRatios");

// --- Breakdown ---
console.log("\n=== Breakdown ===");
const bd = buildBreakdown(trainData, ["MK1","MK2"], "Rek");
assert(typeof bd.baseEntropy === "number" && isFinite(bd.baseEntropy), "baseEntropy finite");
assert(typeof bd.rootNode === "string", "rootNode is a string");
assert(bd.rows.every(r => !isNaN(r.gainRatio) && isFinite(r.gainRatio)), "no NaN/Inf in rows");

// --- runC45 on empty ---
console.log("\n=== runC45 edge cases ===");
const r0 = runC45([]);
assert(r0.breakdown.baseEntropy === 0, "empty → baseEntropy 0");
assert(r0.tree === null, "empty → tree null");

// --- runC45 with mock histori data ---
const histori = [
  { Rek: true,  Kelompok: [{ nama_Kel: "Data Science", MK: [{ nama_MK: "Data Mining", hasil: "A" }, { nama_MK: "Machine Learning", hasil: "B" }] }] },
  { Rek: false, Kelompok: [{ nama_Kel: "Data Science", MK: [{ nama_MK: "Data Mining", hasil: "C" }, { nama_MK: "Machine Learning", hasil: "C" }] }] },
  { Rek: true,  Kelompok: [{ nama_Kel: "Data Science", MK: [{ nama_MK: "Data Mining", hasil: "B" }, { nama_MK: "Machine Learning", hasil: "A" }] }] },
];
const result = runC45(histori);
assert(result.dataset.length === 3, "correct dataset count");
assert(result.attributes.length >= 1, "attributes extracted");
assert(!isNaN(result.breakdown.baseEntropy), "breakdown no NaN");
assert(result.tree !== null, "tree built");
console.log("  Breakdown:", JSON.stringify(result.breakdown));

console.log(`\n=== SUMMARY: ${pass} passed, ${fail} failed ===`);
process.exit(fail > 0 ? 1 : 0);
