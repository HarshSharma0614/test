import * as THREE from 'three';

/**
 * 2-Bone Analytical Inverse Kinematics Solver with Pole Vector constraint
 * and Rest-Pose-Agnostic Delta-Quaternion Bone Chain Solver.
 *
 * Works across both procedural rigs and real scanned/skinned GLB/VRM skeletons
 * (Mixamo, VRM 1.0, ReadyPlayerMe) regardless of bone local axis conventions.
 */

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _targetDir = new THREE.Vector3();
const _poleDir = new THREE.Vector3();
const _planeNormal = new THREE.Vector3();
const _xAxis = new THREE.Vector3();
const _yAxis = new THREE.Vector3();
const _zAxis = new THREE.Vector3();
const _basisMat = new THREE.Matrix4();

export class LimbIKSolver {
  /**
   * Pure analytical Law-of-Cosines position solver.
   * Given basePos, targetPos, polePos, and bone lengths length1 & length2,
   * returns the exact world positions of the middle joint (elbow/knee) and end effector (wrist/ankle).
   */
  static solvePositions(
    basePos: THREE.Vector3,
    targetPos: THREE.Vector3,
    polePos: THREE.Vector3,
    length1: number,
    length2: number,
    isLeg: boolean = false
  ): { midPos: THREE.Vector3; endPos: THREE.Vector3; planeNormal: THREE.Vector3 } {
    _targetDir.subVectors(targetPos, basePos);
    let dist = _targetDir.length();
    const maxReach = length1 + length2 - 0.001;
    const minReach = Math.abs(length1 - length2) + 0.001;

    dist = THREE.MathUtils.clamp(dist, minReach, maxReach);
    if (_targetDir.lengthSq() < 0.000001) {
      _targetDir.set(0, -1, 0);
    } else {
      _targetDir.normalize();
    }

    const cosAlpha =
      (length1 * length1 + dist * dist - length2 * length2) / (2 * length1 * dist);
    const alpha = Math.acos(THREE.MathUtils.clamp(cosAlpha, -1, 1));

    _poleDir.subVectors(polePos, basePos);
    _planeNormal.crossVectors(_targetDir, _poleDir);
    if (_planeNormal.lengthSq() < 0.0001) {
      _planeNormal.set(0, 0, isLeg ? 1 : -1).cross(_targetDir);
      if (_planeNormal.lengthSq() < 0.0001) {
        _planeNormal.set(1, 0, 0);
      }
    }
    _planeNormal.normalize();

    const perpInPlane = _v1.crossVectors(_planeNormal, _targetDir).normalize();
    if (perpInPlane.dot(_poleDir) < 0) {
      perpInPlane.negate();
    }

    const baseBoneDir = _v2
      .copy(_targetDir)
      .multiplyScalar(Math.cos(alpha))
      .addScaledVector(perpInPlane, Math.sin(alpha))
      .normalize();

    const midPos = basePos.clone().addScaledVector(baseBoneDir, length1);
    const endPos = basePos.clone().addScaledVector(_targetDir, dist);

    return {
      midPos,
      endPos,
      planeNormal: _planeNormal.clone(),
    };
  }

  /**
   * Solves a 2-bone chain for procedural rigs whose bones align along -Y in rest pose.
   */
  static solve(
    basePos: THREE.Vector3,
    targetPos: THREE.Vector3,
    polePos: THREE.Vector3,
    length1: number,
    length2: number,
    isLeg: boolean = false
  ): { midPos: THREE.Vector3; baseQuat: THREE.Quaternion; midQuat: THREE.Quaternion } {
    const { midPos, endPos, planeNormal } = this.solvePositions(
      basePos,
      targetPos,
      polePos,
      length1,
      length2,
      isLeg
    );

    const baseBoneDir = midPos.clone().sub(basePos).normalize();
    const lowerBoneDir = endPos.clone().sub(midPos).normalize();

    _yAxis.copy(baseBoneDir).negate();
    _zAxis.copy(planeNormal);
    _xAxis.crossVectors(_yAxis, _zAxis).normalize();
    _zAxis.crossVectors(_xAxis, _yAxis).normalize();
    _basisMat.makeBasis(_xAxis, _yAxis, _zAxis);
    const baseQuat = new THREE.Quaternion().setFromRotationMatrix(_basisMat);

    _yAxis.copy(lowerBoneDir).negate();
    _xAxis.crossVectors(_yAxis, _zAxis).normalize();
    _zAxis.crossVectors(_xAxis, _yAxis).normalize();
    _basisMat.makeBasis(_xAxis, _yAxis, _zAxis);
    const midQuat = new THREE.Quaternion().setFromRotationMatrix(_basisMat);

    return {
      midPos,
      baseQuat,
      midQuat,
    };
  }

  /**
   * Rest-Pose-Agnostic Delta-Quaternion 2-Bone IK Solver for arbitrary SkinnedMesh skeletons
   * (Mixamo Michelle.glb, VRM anime_avatar.glb, ReadyPlayerMe, custom GLBs).
   *
   * Rotates upperBone and lowerBone from their bind/rest local quaternions so that
   * lowerBone moves to the solved elbow/knee world position and endBone moves to the
   * solved wrist/ankle world position without bone-axis twist artifacts.
   */
  static solveBoneChain(
    upperBone: THREE.Object3D,
    lowerBone: THREE.Object3D,
    endBone: THREE.Object3D,
    upperRestLocalQuat: THREE.Quaternion,
    lowerRestLocalQuat: THREE.Quaternion,
    targetWorldPos: THREE.Vector3,
    poleWorldPos: THREE.Vector3,
    isLeg: boolean = false,
    endBindWorldQuat?: THREE.Quaternion
  ): void {
    // 1. Reset limb bones to their rest local rotations so skinning twist starts clean
    upperBone.quaternion.copy(upperRestLocalQuat);
    lowerBone.quaternion.copy(lowerRestLocalQuat);
    upperBone.parent?.updateMatrixWorld(true);
    upperBone.updateMatrixWorld(true);

    // 2. Measure current rest-pose world positions and exact world bone segment lengths
    const p0 = new THREE.Vector3();
    const p1 = new THREE.Vector3();
    const p2 = new THREE.Vector3();
    upperBone.getWorldPosition(p0);
    lowerBone.getWorldPosition(p1);
    endBone.getWorldPosition(p2);

    const len1 = p0.distanceTo(p1);
    const len2 = p1.distanceTo(p2);
    if (len1 < 0.0001 || len2 < 0.0001) return;

    // 3. Solve analytical target world positions for mid joint (elbow/knee) & end joint (hand/foot)
    const { midPos, endPos } = this.solvePositions(
      p0,
      targetWorldPos,
      poleWorldPos,
      len1,
      len2,
      isLeg
    );

    // 4. Rotate upperBone in world space so (p1 - p0) aligns with (midPos - p0)
    const curDir1 = p1.clone().sub(p0).normalize();
    const desDir1 = midPos.clone().sub(p0).normalize();
    const deltaWorldQ1 = new THREE.Quaternion().setFromUnitVectors(curDir1, desDir1);

    const upperWorldQ = new THREE.Quaternion();
    upperBone.getWorldQuaternion(upperWorldQ);
    const newUpperWorldQ = deltaWorldQ1.multiply(upperWorldQ);

    const parentWorldQ = new THREE.Quaternion();
    if (upperBone.parent) {
      upperBone.parent.getWorldQuaternion(parentWorldQ);
    }
    upperBone.quaternion.copy(parentWorldQ.invert().multiply(newUpperWorldQ));
    upperBone.updateMatrixWorld(true);

    // 5. Read updated world positions of lowerBone and endBone after upperBone rotation
    const p1After = new THREE.Vector3();
    const p2After = new THREE.Vector3();
    lowerBone.getWorldPosition(p1After);
    endBone.getWorldPosition(p2After);

    const curDir2 = p2After.clone().sub(p1After).normalize();
    const desDir2 = endPos.clone().sub(p1After).normalize();
    const deltaWorldQ2 = new THREE.Quaternion().setFromUnitVectors(curDir2, desDir2);

    const lowerWorldQ = new THREE.Quaternion();
    lowerBone.getWorldQuaternion(lowerWorldQ);
    const newLowerWorldQ = deltaWorldQ2.multiply(lowerWorldQ);

    const upperNowWorldQ = new THREE.Quaternion();
    upperBone.getWorldQuaternion(upperNowWorldQ);
    lowerBone.quaternion.copy(upperNowWorldQ.invert().multiply(newLowerWorldQ));
    lowerBone.updateMatrixWorld(true);

    // 6. Optional: preserve world orientation of foot/hand (e.g., keep feet planted flat)
    if (endBindWorldQuat) {
      const lowerNowWorldQ = new THREE.Quaternion();
      lowerBone.getWorldQuaternion(lowerNowWorldQ);
      endBone.quaternion.copy(lowerNowWorldQ.invert().multiply(endBindWorldQuat));
      endBone.updateMatrixWorld(true);
    }
  }

  /**
   * Head look-at calculation returning clamped Euler angles.
   */
  static solveHeadLook(
    headPos: THREE.Vector3,
    lookTarget: THREE.Vector3,
    maxYaw = 0.9,
    maxPitch = 0.6
  ): THREE.Euler {
    _v1.subVectors(lookTarget, headPos);
    const yaw = Math.atan2(_v1.x, _v1.z);
    const horizDist = Math.hypot(_v1.x, _v1.z);
    const pitch = -Math.atan2(_v1.y, Math.max(0.1, horizDist));

    return new THREE.Euler(
      THREE.MathUtils.clamp(pitch, -maxPitch, maxPitch),
      THREE.MathUtils.clamp(yaw, -maxYaw, maxYaw),
      0,
      'YXZ'
    );
  }

  /**
   * Rest-Pose-Agnostic Head Look-At rotation for arbitrary SkinnedMesh head bones.
   */
  static applyHeadLookToBone(
    headBone: THREE.Object3D,
    headRestLocalQuat: THREE.Quaternion,
    lookTargetWorld: THREE.Vector3,
    maxYaw = 0.85,
    maxPitch = 0.5
  ): void {
    headBone.quaternion.copy(headRestLocalQuat);
    headBone.parent?.updateMatrixWorld(true);
    headBone.updateMatrixWorld(true);

    const headWorldPos = new THREE.Vector3();
    headBone.getWorldPosition(headWorldPos);

    const euler = this.solveHeadLook(headWorldPos, lookTargetWorld, maxYaw, maxPitch);
    const deltaWorldQ = new THREE.Quaternion().setFromEuler(euler);

    const headBindWorldQ = new THREE.Quaternion();
    headBone.getWorldQuaternion(headBindWorldQ);
    const newHeadWorldQ = deltaWorldQ.multiply(headBindWorldQ);

    const parentWorldQ = new THREE.Quaternion();
    if (headBone.parent) {
      headBone.parent.getWorldQuaternion(parentWorldQ);
    }
    headBone.quaternion.copy(parentWorldQ.invert().multiply(newHeadWorldQ));
    headBone.updateMatrixWorld(true);
  }
}
