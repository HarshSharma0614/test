import * as THREE from 'three';
import { IKTargets, PosePresetName } from '../types/character';

export const POSE_PRESETS: Record<PosePresetName, { name: string; targets: IKTargets }> = {
  fashion_model: {
    name: 'Fashion Runway Model',
    targets: {
      leftHand: new THREE.Vector3(0.22, 0.96, 0.08), // Hand on hip
      rightHand: new THREE.Vector3(-0.24, 0.90, -0.04), // Relaxed drop
      leftFoot: new THREE.Vector3(0.13, 0.04, 0.12), // Step forward
      rightFoot: new THREE.Vector3(-0.13, 0.04, -0.08), // Back planted
      headLook: new THREE.Vector3(-0.1, 1.52, 2.2), // Direct confident eye contact
      pelvis: new THREE.Vector3(0.01, 0.95, 0.0), // Hip tilt
    },
  },
  relaxed_stand: {
    name: 'Elara Reference A-Pose',
    targets: {
      leftHand: new THREE.Vector3(0.35, 0.91, 0.03),
      rightHand: new THREE.Vector3(-0.35, 0.91, 0.03),
      leftFoot: new THREE.Vector3(0.11, 0.04, 0.01),
      rightFoot: new THREE.Vector3(-0.11, 0.04, 0.01),
      headLook: new THREE.Vector3(0, 1.46, 2.2),
      pelvis: new THREE.Vector3(0, 0.95, 0),
    },
  },
  action_hero: {
    name: 'Action Combat Guard',
    targets: {
      leftHand: new THREE.Vector3(0.16, 1.30, 0.32), // High defensive guard
      rightHand: new THREE.Vector3(-0.22, 1.15, 0.38), // Forward ready strike
      leftFoot: new THREE.Vector3(0.20, 0.04, 0.26), // Forward stance
      rightFoot: new THREE.Vector3(-0.20, 0.04, -0.22), // Braced rear
      headLook: new THREE.Vector3(0, 1.48, 2.4),
      pelvis: new THREE.Vector3(0, 0.90, 0.02), // Lower center of gravity
    },
  },
  martial_arts: {
    name: 'Crane Balance Stance',
    targets: {
      leftHand: new THREE.Vector3(0.38, 1.40, 0.12), // Extended high wing
      rightHand: new THREE.Vector3(-0.32, 1.32, 0.18), // Deflection palm
      leftFoot: new THREE.Vector3(0.02, 0.04, 0.04), // Grounded center foot
      rightFoot: new THREE.Vector3(-0.16, 0.42, 0.12), // Chambered high knee
      headLook: new THREE.Vector3(0.2, 1.55, 2.0),
      pelvis: new THREE.Vector3(0.01, 0.96, 0.02),
    },
  },
  t_pose: {
    name: 'Standard T-Pose',
    targets: {
      leftHand: new THREE.Vector3(0.68, 1.35, 0.0),
      rightHand: new THREE.Vector3(-0.68, 1.35, 0.0),
      leftFoot: new THREE.Vector3(0.13, 0.04, 0.0),
      rightFoot: new THREE.Vector3(-0.13, 0.04, 0.0),
      headLook: new THREE.Vector3(0, 1.52, 2.5),
      pelvis: new THREE.Vector3(0, 0.96, 0.0),
    },
  },
  walking_stride: {
    name: 'Catwalk Stride',
    targets: {
      leftHand: new THREE.Vector3(0.24, 0.98, -0.20), // Left arm back
      rightHand: new THREE.Vector3(-0.24, 0.98, 0.20), // Right arm forward
      leftFoot: new THREE.Vector3(0.08, 0.04, 0.28), // Forward leg
      rightFoot: new THREE.Vector3(-0.08, 0.05, -0.28), // Rear leg
      headLook: new THREE.Vector3(0, 1.52, 2.5),
      pelvis: new THREE.Vector3(0, 0.94, 0.0),
    },
  },
  zen_meditation: {
    name: 'Floating Zen Levitation',
    targets: {
      leftHand: new THREE.Vector3(0.28, 1.20, 0.12),
      rightHand: new THREE.Vector3(-0.28, 1.20, 0.12),
      leftFoot: new THREE.Vector3(0.16, 0.40, 0.08),
      rightFoot: new THREE.Vector3(-0.16, 0.40, 0.08),
      headLook: new THREE.Vector3(0, 1.55, 2.0),
      pelvis: new THREE.Vector3(0, 1.10, 0.0),
    },
  },
};
