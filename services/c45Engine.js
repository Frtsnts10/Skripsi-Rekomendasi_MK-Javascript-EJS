"use strict";

// Pure-function C4.5 engine
// dataset  = array of plain objects
// targetKey = string key whose values are the class labels (e.g. "Rek")
// attributeKey = string key whose values are the attribute values (e.g. "hasil")

function calculateEntropy(dataset, targetKey) {
  if (!dataset.length) return 0;
  const counts = {};
  for (const row of dataset) {
    const v = String(row[targetKey]);
    counts[v] = (counts[v] || 0) + 1;
  }
  let entropy = 0;
  for (const v of Object.values(counts)) {
    const p = v / dataset.length;
    if (p > 0) entropy -= p * Math.log2(p);
  }
  return entropy;
}

function calculateInformationGain(dataset, attributeKey, targetKey) {
  const baseEntropy = calculateEntropy(dataset, targetKey);
  const subsets = {};
  for (const row of dataset) {
    const v = String(row[attributeKey]);
    if (!subsets[v]) subsets[v] = [];
    subsets[v].push(row);
  }
  let weightedEntropy = 0;
  for (const subset of Object.values(subsets)) {
    weightedEntropy += (subset.length / dataset.length) * calculateEntropy(subset, targetKey);
  }
  return baseEntropy - weightedEntropy;
}

function calculateSplitInfo(dataset, attributeKey) {
  if (!dataset.length) return 0;
  const counts = {};
  for (const row of dataset) {
    const v = String(row[attributeKey]);
    counts[v] = (counts[v] || 0) + 1;
  }
  let splitInfo = 0;
  for (const v of Object.values(counts)) {
    const p = v / dataset.length;
    if (p > 0) splitInfo -= p * Math.log2(p);
  }
  return splitInfo;
}

function calculateGainRatio(dataset, attributeKey, targetKey) {
  const gain = calculateInformationGain(dataset, attributeKey, targetKey);
  const splitInfo = calculateSplitInfo(dataset, attributeKey);
  if (splitInfo === 0) return 0;
  return gain / splitInfo;
}

// Build a simple decision tree (up to maxDepth levels, greedy on GainRatio)
function buildDecisionTree(dataset, attributes, targetKey, maxDepth) {
  maxDepth = maxDepth || 5;

  function allSameClass(data) {
    if (!data.length) return true;
    const first = String(data[0][targetKey]);
    return data.every(r => String(r[targetKey]) === first);
  }

  function majorityClass(data) {
    const counts = {};
    for (const r of data) {
      const v = String(r[targetKey]);
      counts[v] = (counts[v] || 0) + 1;
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  }

  function buildNode(data, attrs, depth) {
    if (!data.length) return { type: "leaf", label: "unknown", count: 0 };
    if (depth >= maxDepth || allSameClass(data) || !attrs.length) {
      return { type: "leaf", label: majorityClass(data), count: data.length };
    }

    let bestAttr = null, bestGainRatio = -Infinity;
    for (const attr of attrs) {
      const gr = calculateGainRatio(data, attr, targetKey);
      if (gr > bestGainRatio) { bestGainRatio = gr; bestAttr = attr; }
    }
    if (bestGainRatio <= 0 || !bestAttr) {
      return { type: "leaf", label: majorityClass(data), count: data.length };
    }

    const children = {};
    const values = [...new Set(data.map(r => String(r[bestAttr])))];
    const remainingAttrs = attrs.filter(a => a !== bestAttr);
    for (const v of values) {
      const subset = data.filter(r => String(r[bestAttr]) === v);
      children[v] = buildNode(subset, remainingAttrs, depth + 1);
    }
    return { type: "node", attribute: bestAttr, gainRatio: bestGainRatio, children };
  }

  return buildNode(dataset, attributes, 0);
}

function predictStudent(tree, studentProfile) {
  const decisionPath = [];
  let node = tree;
  while (node && node.type === "node") {
    const val = String(studentProfile[node.attribute] || "unknown");
    decisionPath.push({ attribute: node.attribute, value: val, gainRatio: node.gainRatio });
    node = node.children[val] || node.children[Object.keys(node.children)[0]];
  }
  const label = node ? node.label : "unknown";
  const count = node ? (node.count || 0) : 0;
  return { predictedGrade: label, confidence: count, decisionPath };
}

// Build a flat breakdown table for display: one row per attribute
function buildBreakdown(dataset, attributes, targetKey) {
  const baseEntropy = calculateEntropy(dataset, targetKey);
  const rows = attributes.map(attr => {
    const gain = calculateInformationGain(dataset, attr, targetKey);
    const splitInfo = calculateSplitInfo(dataset, attr);
    const gainRatio = splitInfo > 0 ? gain / splitInfo : 0;
    return { attribute: attr, gain: +gain.toFixed(4), splitInfo: +splitInfo.toFixed(4), gainRatio: +gainRatio.toFixed(4) };
  });
  rows.sort((a, b) => b.gainRatio - a.gainRatio);
  const rootNode = rows.length ? rows[0].attribute : null;
  return { baseEntropy: +baseEntropy.toFixed(4), rootNode, rows };
}

// Flatten datahistori documents into a dataset for C4.5
// Each record: one row per student, attributes = course hasil by MK name, target = Rek
function flattenHistoriToDataset(historiDocs) {
  return historiDocs.map(doc => {
    const row = { Rek: doc.Rek ? "true" : "false" };
    for (const kel of (doc.Kelompok || [])) {
      for (const mk of (kel.MK || [])) {
        const key = mk.nama_MK || mk.Kode_MK;
        if (key) row[key] = mk.hasil || mk.Nilai || "unknown";
      }
    }
    return row;
  });
}

// Collect all MK names across all historical documents
function collectAttributes(historiDocs) {
  const attrs = new Set();
  for (const doc of historiDocs) {
    for (const kel of (doc.Kelompok || [])) {
      for (const mk of (kel.MK || [])) {
        const key = mk.nama_MK || mk.Kode_MK;
        if (key) attrs.add(key);
      }
    }
  }
  return [...attrs];
}

// Main entry: given all datahistori docs, return everything the views need
function runC45(historiDocs) {
  if (!historiDocs || !historiDocs.length) {
    return { dataset: [], attributes: [], breakdown: { baseEntropy: 0, rootNode: null, rows: [] }, tree: null };
  }
  const dataset = flattenHistoriToDataset(historiDocs);
  const attributes = collectAttributes(historiDocs);
  const breakdown = buildBreakdown(dataset, attributes, "Rek");
  const tree = buildDecisionTree(dataset, attributes, "Rek", 5);
  return { dataset, attributes, breakdown, tree };
}

module.exports = {
  calculateEntropy,
  calculateInformationGain,
  calculateSplitInfo,
  calculateGainRatio,
  buildDecisionTree,
  predictStudent,
  buildBreakdown,
  flattenHistoriToDataset,
  collectAttributes,
  runC45,
};
