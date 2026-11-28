// SOURCE ONLY: not parsed, imported or executed. Root reviews the later fixture.
// Independent homogeneous algebra: no THREE, sampler, avatar, recipe, or runtime helper.
// Matrices below are ROW-MAJOR nested arrays; vectors are COLUMN vectors.

export const SAMPLED_JOINTS = Object.freeze([
  'spine', 'chest', 'neck', 'head',
  'shoulderL', 'elbowL', 'handL', 'shoulderR', 'elbowR', 'handR'
]);
export const REFERENCE_BONES = Object.freeze(['root', 'hips', ...SAMPLED_JOINTS]);

export class ReferenceOracleDomainError extends Error {
  constructor(kind, where, detail, findings) {
    super(`Reference oracle ${kind}: ${where}`);
    this.name = 'ReferenceOracleDomainError';
    this.kind = kind;
    this.where = where;
    this.detail = detail;
    this.findings = findings;
  }
}

function arithmetic() {
  const findings = {underflowToZeroProducts: 0, underflowExamples: []};
  const reject = (kind, where, detail = {}) => {
    throw new ReferenceOracleDomainError(kind, where, detail, {
      underflowToZeroProducts: findings.underflowToZeroProducts,
      underflowExamples: findings.underflowExamples.slice()
    });
  };
  const finite = (v, where) => {
    if (typeof v !== 'number' || !Number.isFinite(v)) reject('nonfinite', where, {value: String(v)});
    return v;
  };
  const add = (a, b, where) => finite(a + b, where);
  const subtract = (a, b, where) => finite(a - b, where);
  const multiply = (a, b, where) => {
    const v = finite(a * b, where);
    if (a !== 0 && b !== 0 && v === 0) {
      findings.underflowToZeroProducts++;
      if (findings.underflowExamples.length < 16) findings.underflowExamples.push({where, a, b});
    }
    return v;
  };
  const divide = (a, b, where) => {
    if (b === 0) reject('zero-divisor', where);
    return finite(a / b, where);
  };
  return {findings, reject, finite, add, subtract, multiply, divide};
}

function arrayOf(value, n, where, a) {
  if (!Array.isArray(value) || value.length !== n) a.reject('input-shape', where, {length: n});
  return value.map((v, i) => a.finite(v, `${where}[${i}]`));
}

// This is the declared physical compose polynomial, NOT quaternion conjugation.
// In particular, a slightly non-unit input retains its actual affine matrix.
function localMatrix(position, q, scale, label, a) {
  const [x, y, z, w] = q;
  const times = (u, v) => a.multiply(u, v, label + ' polynomial product');
  const twice = v => times(2, v);
  const diagonal = (u, v) => a.subtract(1, twice(a.add(times(u, u), times(v, v), label + ' diagonal sum')), label + ' diagonal');
  const difference = (u, v, p, r) => twice(a.subtract(times(u, v), times(p, r), label + ' difference'));
  const sum = (u, v, p, r) => twice(a.add(times(u, v), times(p, r), label + ' sum'));
  const rotation = [
    [diagonal(y, z), difference(x, y, z, w), sum(x, z, y, w)],
    [sum(x, y, z, w), diagonal(x, z), difference(y, z, x, w)],
    [difference(x, z, y, w), sum(y, z, x, w), diagonal(x, y)]
  ];
  return rotation.map((row, i) => [
    times(row[0], scale[0]), times(row[1], scale[1]), times(row[2], scale[2]), position[i]
  ]).concat([[0, 0, 0, 1]]);
}

function matrixProduct(left, right, label, a) {
  return Array.from({length: 4}, (_, r) => Array.from({length: 4}, (_, c) => {
    let total = 0;
    for (let k = 0; k < 4; k++) total = a.add(total, a.multiply(left[r][k], right[k][c], label), label);
    return total;
  }));
}

function transform4(matrix, v, label, a) {
  return matrix.map(row => {
    let total = 0;
    for (let c = 0; c < 4; c++) total = a.add(total, a.multiply(row[c], v[c], label), label);
    return total;
  });
}

function cartesian(v, label, a) {
  if (v[3] === 0) a.reject('zero-homogeneous-coordinate', label);
  return v.slice(0, 3).map(c => a.divide(c, v[3], label));
}

// Solve A*x_j = rhs_j together. Partial-pivot elimination is structurally
// independent of THREE's closed-form cofactor inverse. No epsilon is used.
// The identity RHS columns also yield the inverse for diagnostics; references
// themselves use the directly solved point columns, not inverse multiplication.
function solve(matrix, rhs, label, a) {
  const rows = matrix.map((row, r) => row.slice().concat(rhs.map(col => col[r])));
  const originalRows = [0, 1, 2, 3], pivots = [];
  for (let column = 0; column < 4; column++) {
    let pivotRow = column;
    for (let r = column + 1; r < 4; r++) {
      if (Math.abs(rows[r][column]) > Math.abs(rows[pivotRow][column])) pivotRow = r;
    }
    const pivot = a.finite(rows[pivotRow][column], label + ' pivot');
    if (pivot === 0) a.reject('zero-pivot', label, {column, originalRow: originalRows[pivotRow]});
    if (pivotRow !== column) {
      [rows[column], rows[pivotRow]] = [rows[pivotRow], rows[column]];
      [originalRows[column], originalRows[pivotRow]] = [originalRows[pivotRow], originalRows[column]];
    }
    pivots.push({column, originalRow: originalRows[column], value: pivot});
    for (let c = column; c < rows[column].length; c++) rows[column][c] = a.divide(rows[column][c], pivot, label + ' pivot-row division');
    for (let r = 0; r < 4; r++) {
      if (r === column) continue;
      const factor = rows[r][column];
      if (factor === 0) continue;
      for (let c = column; c < rows[r].length; c++) {
        rows[r][c] = a.subtract(rows[r][c], a.multiply(factor, rows[column][c], label + ' eliminate product'), label + ' eliminate difference');
      }
    }
  }
  const columns = rhs.map((_, i) => rows.map(row => row[4 + i]));
  const residuals = columns.map((x, i) => transform4(matrix, x, label + ' residual', a).map((v, j) => a.subtract(v, rhs[i][j], label + ' residual difference')));
  return {columns, pivots, residuals, maxAbsoluteResidual: Math.max(...residuals.flat().map(Math.abs))};
}

function normInfinity(matrix, label, a) {
  return Math.max(...matrix.map(row => row.reduce((s, v) => a.add(s, Math.abs(v), label), 0)));
}

/**
 * metadata: actual JSON value at M.props.can.made.referenceFK.
 * sampledQ: EXACT actual samplePose(t) bundle, copied as ten plain [x,y,z,w]
 * arrays by the separately reviewed fixture, before any target pose/retarget.
 * No time, target avatar, external transform, body name or mutable history input.
 * No input is normalized, rounded, frounded, resampled, or mutated here.
 */
export function evaluateSourceReference(metadata, sampledQ) {
  const a = arithmetic();
  if (!metadata || metadata.version !== 1 || metadata.frame !== 'johansson-game-y-up-z-forward' || metadata.units !== 'metres') a.reject('metadata-contract', 'version/frame/units');
  const k = a.finite(metadata.k, 'source k');
  if (!(k > 0)) a.reject('metadata-contract', 'positive source k');
  const reciprocalK = a.divide(1, k, 'source k reciprocal');
  const lip = arrayOf(metadata.lowerLip, 3, 'source head-local lip', a);
  const boneNames = metadata.bones && Object.keys(metadata.bones);
  if (!boneNames || boneNames.length !== REFERENCE_BONES.length || boneNames.some(n => !REFERENCE_BONES.includes(n))) a.reject('input-shape', 'twelve reference bones');
  if (!sampledQ || Object.keys(sampledQ).length !== SAMPLED_JOINTS.length || Object.keys(sampledQ).some(n => !SAMPLED_JOINTS.includes(n))) a.reject('input-shape', 'complete ten-joint actual sampled bundle');
  const sample = Object.fromEntries(SAMPLED_JOINTS.map(n => [n, arrayOf(sampledQ[n], 4, 'sample ' + n, a)]));
  const bones = Object.fromEntries(REFERENCE_BONES.map(name => {
    const b = metadata.bones[name];
    if (!b || b.parent !== null && !REFERENCE_BONES.includes(b.parent)) a.reject('metadata-contract', 'parent ' + name);
    const position = arrayOf(b.position, 3, 'rest position ' + name, a);
    const quaternion = arrayOf(b.quaternion, 4, 'rest quaternion ' + name, a);
    const scale = arrayOf(b.scale, 3, 'rest scale ' + name, a);
    if (quaternion.some((v, i) => v !== [0, 0, 0, 1][i]) || scale.some(v => v !== 1)) a.reject('metadata-contract', 'v1 identity rest/unit scale ' + name);
    return [name, {parent: b.parent, position, quaternion, scale}];
  }));
  // The production normalizer owns the exact v1 hierarchy/provenance contract.
  // This oracle follows the ACTUAL supplied parent graph independently, rejecting
  // cycles/unresolved nodes rather than substituting a target or inferred rig.
  const local = {}, world = {}, order = [], pending = new Set(REFERENCE_BONES);
  while (pending.size) {
    let progress = false;
    for (const name of [...pending]) {
      const b = bones[name];
      if (b.parent !== null && !Object.hasOwn(world, b.parent)) continue;
      local[name] = localMatrix(b.position, sample[name] || b.quaternion, b.scale, name, a);
      world[name] = b.parent === null ? local[name].map(row => row.slice()) : matrixProduct(world[b.parent], local[name], name + ' parent-first product', a);
      order.push(name);pending.delete(name);progress = true;
    }
    if (!progress) a.reject('unresolved-parent-graph', 'parent-first composition', {pending: [...pending]});
  }
  const wristR = transform4(world.handR, [0, 0, 0, 1], 'right wrist world', a);
  const wristL = transform4(world.handL, [0, 0, 0, 1], 'left wrist world', a);
  const identityColumns = Array.from({length: 4}, (_, c) => Array.from({length: 4}, (_, r) => +(r === c)));
  const chest = solve(world.chest, [wristR, wristL, ...identityColumns], 'chest linear solve', a);
  const head = solve(world.head, [wristR, ...identityColumns], 'head linear solve', a);
  const inverse = (solved, offset) => Array.from({length: 4}, (_, r) => Array.from({length: 4}, (_, c) => solved.columns[offset + c][r]));
  const chestInverse = inverse(chest, 2), headInverse = inverse(head, 1);
  const R = cartesian(chest.columns[0], 'right in chest', a).map(v => a.divide(v, k, 'right/source k'));
  const L = cartesian(chest.columns[1], 'left in chest', a).map(v => a.divide(v, k, 'left/source k'));
  const inHead = cartesian(head.columns[0], 'right in head', a);
  const mouth = inHead.map((v, i) => a.divide(a.subtract(v, lip[i], 'source lip subtraction'), k, 'mouth/source k'));
  const references = {R, L, mouth};
  const squaredLengths = Object.fromEntries(Object.entries(references).map(([n, v]) => [n, v.reduce((s, c) => a.add(s, a.multiply(c, c, n + ' squared component'), n + ' squared length'), 0)]));
  const diagnostics = (m, inv, solved, label) => ({
    pivots: solved.pivots, residuals: solved.residuals, maxAbsoluteResidual: solved.maxAbsoluteResidual,
    matrixInfinityNorm: normInfinity(m, label + ' matrix norm', a),
    inverseInfinityNorm: normInfinity(inv, label + ' inverse norm', a)
  });
  return {
    status: 'FINITE_REFERENCE_ORACLE_RESULT_NOT_MOTION_ACCEPTANCE',
    reference: references,
    sourceK: k,
    reciprocalK,
    squaredLengths,
    matrices: {layout: 'row-major nested arrays; column vectors', parentFirstOrder: order, local, world, chestInverse, headInverse},
    points: {rightWristWorld: wristR, leftWristWorld: wristL,
      physicalSourceLipWorld: transform4(world.head, [...lip, 1], 'physical source lip world', a),
      rightInChest: chest.columns[0], leftInChest: chest.columns[1], rightInHead: head.columns[0]},
    diagnostics: {chest: diagnostics(world.chest, chestInverse, chest, 'chest'), head: diagnostics(world.head, headInverse, head, 'head')},
    inputFacts: {sampledComponentsUnchanged: sample, quaternionNormalizationPerformed: false,
      float32RoundTripExact: Object.fromEntries(SAMPLED_JOINTS.map(n => [n, sample[n].every(v => Math.fround(v) === v)]))},
    arithmeticFindings: a.findings
  };
}

// Reporting convenience only. Unexpected programmer errors are NOT reclassified
// as domain failures; the later fixture must retain them and fail normally.
export function inspectSourceReference(metadata, sampledQ) {
  try { return evaluateSourceReference(metadata, sampledQ); }
  catch (error) {
    if (!(error instanceof ReferenceOracleDomainError)) throw error;
    return {status: 'REFERENCE_ORACLE_DOMAIN_REJECTED', kind: error.kind, where: error.where,
      detail: error.detail, arithmeticFindings: error.findings, reference: null};
  }
}
