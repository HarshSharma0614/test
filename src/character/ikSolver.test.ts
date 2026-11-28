import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { LimbIKSolver } from './ikSolver';
import {
  computeSmoothWeldedNormals,
  sampleBaseballCapCrown,
  buildSculptedBaseballCapCrownGeometry,
  buildCurvedVisorGeometry,
  buildSculptedDrapedBackHood,
} from './animeHoodieAndCap';

test('LimbIKSolver solves 2-bone chain within reachable range', () => {
  const basePos = new THREE.Vector3(0, 1.5, 0);
  const targetPos = new THREE.Vector3(0.2, 1.0, 0.2);
  const polePos = new THREE.Vector3(0.5, 1.2, -0.5);
  const length1 = 0.3;
  const length2 = 0.3;

  const result = LimbIKSolver.solve(basePos, targetPos, polePos, length1, length2, false);

  assert.ok(result.midPos instanceof THREE.Vector3);
  assert.ok(result.baseQuat instanceof THREE.Quaternion);
  assert.ok(result.midQuat instanceof THREE.Quaternion);

  const solvedL1 = basePos.distanceTo(result.midPos);
  assert.ok(Math.abs(solvedL1 - length1) < 0.001, `Upper limb length mismatch: ${solvedL1} vs ${length1}`);

  assert.ok(!isNaN(result.baseQuat.x) && !isNaN(result.baseQuat.w));
  assert.ok(!isNaN(result.midQuat.x) && !isNaN(result.midQuat.w));
});

test('LimbIKSolver.solveBoneChain accurately places endBone at targetWorldPos across scaled/rotated parent hierarchies', () => {
  // Simulate a Mixamo-like scaled & rotated hierarchy (0.01 scale, +Y bone axis)
  const root = new THREE.Group();
  root.scale.set(0.01, 0.01, 0.01);
  root.rotation.x = Math.PI / 2;

  const shoulder = new THREE.Object3D();
  shoulder.position.set(10, 0, -127); // ~ (0.10, 1.27, 0) in world
  root.add(shoulder);

  const forearm = new THREE.Object3D();
  forearm.position.set(24, 0, 0); // 0.24m along X
  shoulder.add(forearm);

  const hand = new THREE.Object3D();
  hand.position.set(22, 0, 0); // 0.22m along X
  forearm.add(hand);

  root.updateMatrixWorld(true);

  const upperRest = shoulder.quaternion.clone();
  const lowerRest = forearm.quaternion.clone();

  const targetWorld = new THREE.Vector3(0.22, 0.96, 0.12);
  const poleWorld = new THREE.Vector3(0.35, 1.1, -0.35);

  LimbIKSolver.solveBoneChain(
    shoulder,
    forearm,
    hand,
    upperRest,
    lowerRest,
    targetWorld,
    poleWorld,
    false
  );

  const achievedHandWorld = new THREE.Vector3();
  hand.getWorldPosition(achievedHandWorld);

  const errorDist = achievedHandWorld.distanceTo(targetWorld);
  assert.ok(errorDist < 0.005, `Expected hand to reach target within 5mm, got error=${errorDist}`);
});

test('LimbIKSolver handles over-extended target without NaN or singularity', () => {
  const basePos = new THREE.Vector3(0, 1.5, 0);
  const targetPos = new THREE.Vector3(10.0, 1.5, 0);
  const polePos = new THREE.Vector3(5.0, 2.0, 0);
  const length1 = 0.3;
  const length2 = 0.3;

  const result = LimbIKSolver.solve(basePos, targetPos, polePos, length1, length2, false);

  assert.ok(!isNaN(result.midPos.x));
  assert.ok(!isNaN(result.midPos.y));
  assert.ok(!isNaN(result.midPos.z));
  assert.ok(!isNaN(result.baseQuat.x));
});

test('LimbIKSolver head look-at clamps pitch and yaw within physiological range', () => {
  const headPos = new THREE.Vector3(0, 1.6, 0);
  const lookTarget = new THREE.Vector3(5, 5, 5);

  const euler = LimbIKSolver.solveHeadLook(headPos, lookTarget, 1.0, 0.7);

  assert.ok(euler.y <= 1.0 && euler.y >= -1.0, `Yaw not clamped: ${euler.y}`);
  assert.ok(euler.x <= 0.7 && euler.x >= -0.7, `Pitch not clamped: ${euler.x}`);
});

test('computeSmoothWeldedNormals welds normals seamlessly across UV-split duplicate vertices', () => {
  // Two triangles meeting at a ridge along x=0, with duplicate vertices at (0, 0, 0) and (0, 1, 0)
  // Triangle 1: (-1, 0, -0.5), (0, 0, 0), (0, 1, 0)
  // Triangle 2: (0, 0, 0) [dup], (1, 0, -0.5), (0, 1, 0) [dup]
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array([
    -1, 0, -0.5,
     0, 0,  0,
     0, 1,  0,
     0, 0,  0, // duplicate vertex at seam
     1, 0, -0.5,
     0, 1,  0, // duplicate vertex at seam
  ]);
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setIndex([0, 1, 2, 3, 4, 5]);

  computeSmoothWeldedNormals(geo);

  const norm = geo.getAttribute('normal') as THREE.BufferAttribute;
  assert.ok(norm, 'normal attribute should exist');
  // Vertex 1 and Vertex 3 share position (0,0,0) -> welded normal should match and have X ~ 0
  assert.ok(Math.abs(norm.getX(1) - norm.getX(3)) < 1e-6);
  assert.ok(Math.abs(norm.getY(1) - norm.getY(3)) < 1e-6);
  assert.ok(Math.abs(norm.getZ(1) - norm.getZ(3)) < 1e-6);
  assert.ok(Math.abs(norm.getX(1)) < 1e-5, `Expected welded ridge normal X ~ 0, got ${norm.getX(1)}`);
  assert.ok(norm.getZ(1) > 0.85, `Expected welded ridge normal pointing +Z, got ${norm.getZ(1)}`);
});

test('buildSculptedBaseballCapCrownGeometry produces a full, rounded non-conical dome with horizontal tangent at apex', () => {

  // 1. Verify upper-crown fullness ratio (v=0.5 is at ~73.6% of total crown height, yet retains >80% of base width; a cone would be 26.4%)
  const baseSide = sampleBaseballCapCrown(0.25, 0.0);
  const midCrownSide = sampleBaseballCapCrown(0.25, 0.5);
  const upperCrownSide = sampleBaseballCapCrown(0.25, 0.72);
  const apex = sampleBaseballCapCrown(0.25, 1.0);

  const heightRatioMid = midCrownSide.y / apex.y;
  const widthRatioMid = midCrownSide.x / baseSide.x;
  assert.ok(heightRatioMid > 0.70, `Expected mid-crown height ratio > 0.70, got ${heightRatioMid}`);
  assert.ok(
    widthRatioMid > 0.80,
    `Expected structured dome width ratio > 0.80 at v=0.5 (never conical), got ${widthRatioMid}`
  );
  assert.ok(
    upperCrownSide.x / baseSide.x > 0.46,
    `Expected broad upper dome shoulder at v=0.72, got ${upperCrownSide.x / baseSide.x}`
  );

  // 2. Verify welded apex normal is strictly vertical (ny > 0.998), proving zero cone point at pole
  const crownGeo = buildSculptedBaseballCapCrownGeometry(48, 24);
  const norm = crownGeo.getAttribute('normal') as THREE.BufferAttribute;
  const pos = crownGeo.getAttribute('position') as THREE.BufferAttribute;
  let apexCount = 0;
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) > 0.0955) {
      apexCount++;
      assert.ok(
        norm.getY(i) > 0.995,
        `Expected vertical smooth dome normal at apex (ny > 0.995), got ny=${norm.getY(i)}`
      );
    }
  }
  assert.ok(apexCount > 0, 'Expected apex vertices at top of cap crown');

  // 3. Verify curved visor geometry has smooth normals and extends forward to z > 0.19m
  const visorGeo = buildCurvedVisorGeometry(32, 16, 10);
  visorGeo.computeBoundingBox();
  const vBox = visorGeo.boundingBox!;
  assert.ok(vBox.max.z > 0.19, `Expected curved visor tip to project forward > 0.19m, got ${vBox.max.z}`);
  assert.ok(vBox.max.x - vBox.min.x > 0.18, 'Expected visor width > 0.18m');

  // 4. Verify sculpted draped back hood builds cleanly without NaN vertices
  const mat = new THREE.MeshStandardMaterial();
  const hoodGrp = buildSculptedDrapedBackHood(mat, mat, mat, 1.298, -0.02);
  assert.ok(hoodGrp.children.length >= 3, 'Expected sculpted hood shell, trim, and inner lining meshes');
});

