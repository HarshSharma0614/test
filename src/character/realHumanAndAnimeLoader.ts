import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { CharacterAppearance, FacialExpressions, IKTargets } from '../types/character';
import { LimbIKSolver } from './ikSolver';
import {
  HoodieAndCapAttachment,
  attachHoodieAndCapToRig,
  updateHoodieCapAndAnimeMaterials,
} from './animeHoodieAndCap';

export interface HumanoidRigBones {
  hips?: THREE.Object3D;
  spine?: THREE.Object3D;
  chest?: THREE.Object3D;
  neck?: THREE.Object3D;
  head?: THREE.Object3D;
  leftEye?: THREE.Object3D;
  rightEye?: THREE.Object3D;
  leftUpperArm?: THREE.Object3D;
  leftLowerArm?: THREE.Object3D;
  leftHand?: THREE.Object3D;
  rightUpperArm?: THREE.Object3D;
  rightLowerArm?: THREE.Object3D;
  rightHand?: THREE.Object3D;
  leftUpperLeg?: THREE.Object3D;
  leftLowerLeg?: THREE.Object3D;
  leftFoot?: THREE.Object3D;
  rightUpperLeg?: THREE.Object3D;
  rightLowerLeg?: THREE.Object3D;
  rightFoot?: THREE.Object3D;
}

export interface LoadedCharacterRig {
  root: THREE.Group;
  bones: HumanoidRigBones;
  restLocalQuats: Map<THREE.Object3D, THREE.Quaternion>;
  restLocalPos: Map<THREE.Object3D, THREE.Vector3>;
  bindWorldQuats: Map<THREE.Object3D, THREE.Quaternion>;
  hipsBindWorldPos: THREE.Vector3;
  morphMeshes: THREE.Mesh[];
  hairPhysicsBones: THREE.Object3D[];
  skinMaterials: THREE.MeshStandardMaterial[];
  hairMaterials: THREE.MeshStandardMaterial[];
  clothMaterials: THREE.MeshStandardMaterial[];
  originalColors: Map<THREE.Material, THREE.Color>;
  mixer?: THREE.AnimationMixer;
  danceAction?: THREE.AnimationAction;
  isVRMAnime: boolean;
  hoodieAndCap?: HoodieAndCapAttachment;
}

const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('/draco/');
const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(dracoLoader);

/**
 * Injects 9 smooth Gaussian-weighted facial blendshapes directly onto
 * Michelle.glb's 3D scanned human head vertices so all facial expression
 * sliders (Smile, Mouth Open, Blink Left/Right, Brow Arch, Surprise, Pout, Smirk, Cheek Puff)
 * deform the real human face smoothly in real time.
 */
function injectHumanFacialBlendshapes(mesh: THREE.Mesh) {
  const geo = mesh.geometry;
  if (!geo || geo.morphAttributes.position) return;

  const pos = geo.attributes.position;
  if (!pos) return;
  const count = pos.count;

  const smilePos = new Float32Array(count * 3);
  const mouthOpenPos = new Float32Array(count * 3);
  const blinkLPos = new Float32Array(count * 3);
  const blinkRPos = new Float32Array(count * 3);
  const browArchPos = new Float32Array(count * 3);
  const surprisePos = new Float32Array(count * 3);
  const poutPos = new Float32Array(count * 3);
  const smirkPos = new Float32Array(count * 3);
  const cheekPuffPos = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    // Initialize all morph targets to base vertex position
    smilePos[i3] = mouthOpenPos[i3] = blinkLPos[i3] = blinkRPos[i3] =
      browArchPos[i3] = surprisePos[i3] = poutPos[i3] = smirkPos[i3] = cheekPuffPos[i3] = x;
    smilePos[i3 + 1] = mouthOpenPos[i3 + 1] = blinkLPos[i3 + 1] = blinkRPos[i3 + 1] =
      browArchPos[i3 + 1] = surprisePos[i3 + 1] = poutPos[i3 + 1] = smirkPos[i3 + 1] = cheekPuffPos[i3 + 1] = y;
    smilePos[i3 + 2] = mouthOpenPos[i3 + 2] = blinkLPos[i3 + 2] = blinkRPos[i3 + 2] =
      browArchPos[i3 + 2] = surprisePos[i3 + 2] = poutPos[i3 + 2] = smirkPos[i3 + 2] = cheekPuffPos[i3 + 2] = z;

    // Only affect front-facing facial vertices (y between 1.34m and 1.53m, z > 0.035m)
    if (y < 1.34 || y > 1.53 || z < 0.035 || Math.abs(x) > 0.085) continue;

    // Anatomical Gaussian weights on Michelle.glb head scan
    // Mouth corners: x = ±0.024, y = 1.398, z = 0.095
    const mouthCornerW = Math.exp(
      -Math.pow((Math.abs(x) - 0.024) / 0.018, 2) -
        Math.pow((y - 1.398) / 0.016, 2) -
        Math.pow((z - 0.092) / 0.03, 2)
    );

    // Lower lip & jaw: x = 0, y = 1.382, z = 0.098
    const lowerJawW =
      y < 1.402
        ? Math.exp(
            -Math.pow(x / 0.034, 2) -
              Math.pow((y - 1.382) / 0.022, 2) -
              Math.pow((z - 0.095) / 0.035, 2)
          )
        : 0;

    // Left upper eyelid: x = +0.031, y = 1.466, z = 0.086
    const leftEyeW = Math.exp(
      -Math.pow((x - 0.031) / 0.016, 2) -
        Math.pow((y - 1.466) / 0.012, 2) -
        Math.pow((z - 0.086) / 0.025, 2)
    );

    // Right upper eyelid: x = -0.031, y = 1.466, z = 0.086
    const rightEyeW = Math.exp(
      -Math.pow((x + 0.031) / 0.016, 2) -
        Math.pow((y - 1.466) / 0.012, 2) -
        Math.pow((z - 0.086) / 0.025, 2)
    );

    // Eyebrows: x = ±0.032, y = 1.488, z = 0.088
    const browW = Math.exp(
      -Math.pow((Math.abs(x) - 0.032) / 0.022, 2) -
        Math.pow((y - 1.488) / 0.014, 2) -
        Math.pow((z - 0.088) / 0.025, 2)
    );

    // Center lips (Pout): x = 0, y = 1.398, z = 0.102
    const lipCenterW = Math.exp(
      -Math.pow(x / 0.024, 2) -
        Math.pow((y - 1.398) / 0.014, 2) -
        Math.pow((z - 0.10) / 0.025, 2)
    );

    // Cheeks: x = ±0.042, y = 1.425, z = 0.082
    const cheekW = Math.exp(
      -Math.pow((Math.abs(x) - 0.042) / 0.022, 2) -
        Math.pow((y - 1.425) / 0.022, 2) -
        Math.pow((z - 0.082) / 0.03, 2)
    );

    // 1. Smile
    smilePos[i3] = x + Math.sign(x) * mouthCornerW * 0.009 + Math.sign(x) * cheekW * 0.004;
    smilePos[i3 + 1] = y + mouthCornerW * 0.011 + cheekW * 0.006;
    smilePos[i3 + 2] = z - mouthCornerW * 0.004 + cheekW * 0.005;

    // 2. Mouth Open
    mouthOpenPos[i3 + 1] = y - lowerJawW * 0.018;
    mouthOpenPos[i3 + 2] = z - lowerJawW * 0.006;

    // 3. Blink Left
    blinkLPos[i3 + 1] = y - leftEyeW * 0.011;
    blinkLPos[i3 + 2] = z + leftEyeW * 0.003;

    // 4. Blink Right
    blinkRPos[i3 + 1] = y - rightEyeW * 0.011;
    blinkRPos[i3 + 2] = z + rightEyeW * 0.003;

    // 5. Eyebrow Arch
    browArchPos[i3 + 1] = y + browW * 0.012;
    browArchPos[i3 + 2] = z + browW * 0.002;

    // 6. Surprise
    surprisePos[i3 + 1] = y + browW * 0.014 - lowerJawW * 0.015;
    surprisePos[i3 + 2] = z + lipCenterW * 0.006;

    // 7. Pout
    poutPos[i3] = x * (1 - lipCenterW * 0.18);
    poutPos[i3 + 2] = z + lipCenterW * 0.014;

    // 8. Smirk (Left corner up)
    const leftCornerW = x > 0 ? mouthCornerW : 0;
    smirkPos[i3] = x + leftCornerW * 0.009;
    smirkPos[i3 + 1] = y + leftCornerW * 0.012;

    // 9. Cheek Puff
    cheekPuffPos[i3] = x + Math.sign(x) * cheekW * 0.011;
    cheekPuffPos[i3 + 2] = z + cheekW * 0.011;
  }

  geo.morphAttributes.position = [
    new THREE.Float32BufferAttribute(smilePos, 3),
    new THREE.Float32BufferAttribute(mouthOpenPos, 3),
    new THREE.Float32BufferAttribute(blinkLPos, 3),
    new THREE.Float32BufferAttribute(blinkRPos, 3),
    new THREE.Float32BufferAttribute(browArchPos, 3),
    new THREE.Float32BufferAttribute(surprisePos, 3),
    new THREE.Float32BufferAttribute(poutPos, 3),
    new THREE.Float32BufferAttribute(smirkPos, 3),
    new THREE.Float32BufferAttribute(cheekPuffPos, 3),
  ];

  mesh.morphTargetDictionary = {
    smile: 0,
    mouthOpen: 1,
    blinkLeft: 2,
    blinkRight: 3,
    eyebrowArch: 4,
    surprise: 5,
    pout: 6,
    smirk: 7,
    cheekPuff: 8,
  };
  mesh.morphTargetInfluences = [0, 0, 0, 0, 0, 0, 0, 0, 0];
}

function findBone(root: THREE.Object3D, patterns: RegExp[]): THREE.Object3D | undefined {
  let found: THREE.Object3D | undefined;
  for (const pat of patterns) {
    root.traverse((obj) => {
      if (!found && obj.name && pat.test(obj.name) && !/Roll|Aim|Sec|End/i.test(obj.name)) {
        found = obj;
      }
    });
    if (found) return found;
  }
  return undefined;
}

export async function loadHumanoidGLB(url: string): Promise<LoadedCharacterRig> {
  return new Promise((resolve, reject) => {
    gltfLoader.load(
      url,
      (gltf) => {
        const root = gltf.scene;
        root.name = 'Loaded_Humanoid_Root';
        root.updateMatrixWorld(true);

        const isVRMAnime = url.includes('anime_avatar');

        const bones: HumanoidRigBones = {
          hips: findBone(root, [/mixamorig:Hips/i, /^J_Bip_C_Hips$/i, /Hips$/i, /Pelvis/i]),
          spine: findBone(root, [/mixamorig:Spine$/i, /^J_Bip_C_Spine$/i, /Spine$/i]),
          chest: findBone(root, [/mixamorig:Spine2/i, /^J_Bip_C_UpperChest$/i, /^J_Bip_C_Chest$/i, /Chest/i, /Spine1/i]),
          neck: findBone(root, [/mixamorig:Neck/i, /^J_Bip_C_Neck$/i, /Neck/i]),
          head: findBone(root, [/mixamorig:Head$/i, /^J_Bip_C_Head$/i, /Head$/i]),
          leftEye: findBone(root, [/^J_Adj_L_FaceEye$/i, /LeftEye/i, /Eye_L/i]),
          rightEye: findBone(root, [/^J_Adj_R_FaceEye$/i, /RightEye/i, /Eye_R/i]),
          leftUpperArm: findBone(root, [/mixamorig:LeftArm$/i, /^J_Bip_L_UpperArm$/i, /LeftArm$/i, /UpperArm_L/i]),
          leftLowerArm: findBone(root, [/mixamorig:LeftForeArm$/i, /^J_Bip_L_LowerArm$/i, /LeftForeArm$/i, /LowerArm_L/i]),
          leftHand: findBone(root, [/mixamorig:LeftHand$/i, /^J_Bip_L_Hand$/i, /LeftHand$/i, /Hand_L/i]),
          rightUpperArm: findBone(root, [/mixamorig:RightArm$/i, /^J_Bip_R_UpperArm$/i, /RightArm$/i, /UpperArm_R/i]),
          rightLowerArm: findBone(root, [/mixamorig:RightForeArm$/i, /^J_Bip_R_LowerArm$/i, /RightForeArm$/i, /LowerArm_R/i]),
          rightHand: findBone(root, [/mixamorig:RightHand$/i, /^J_Bip_R_Hand$/i, /RightHand$/i, /Hand_R/i]),
          leftUpperLeg: findBone(root, [/mixamorig:LeftUpLeg$/i, /^J_Bip_L_UpperLeg$/i, /LeftUpLeg$/i, /UpperLeg_L/i]),
          leftLowerLeg: findBone(root, [/mixamorig:LeftLeg$/i, /^J_Bip_L_LowerLeg$/i, /LeftLeg$/i, /LowerLeg_L/i]),
          leftFoot: findBone(root, [/mixamorig:LeftFoot$/i, /^J_Bip_L_Foot$/i, /LeftFoot$/i, /Foot_L/i]),
          rightUpperLeg: findBone(root, [/mixamorig:RightUpLeg$/i, /^J_Bip_R_UpperLeg$/i, /RightUpLeg$/i, /UpperLeg_R/i]),
          rightLowerLeg: findBone(root, [/mixamorig:RightLeg$/i, /^J_Bip_R_LowerLeg$/i, /RightLeg$/i, /LowerLeg_R/i]),
          rightFoot: findBone(root, [/mixamorig:RightFoot$/i, /^J_Bip_R_Foot$/i, /RightFoot$/i, /Foot_R/i]),
        };

        const restLocalQuats = new Map<THREE.Object3D, THREE.Quaternion>();
        const restLocalPos = new Map<THREE.Object3D, THREE.Vector3>();
        const bindWorldQuats = new Map<THREE.Object3D, THREE.Quaternion>();
        const morphMeshes: THREE.Mesh[] = [];
        const hairPhysicsBones: THREE.Object3D[] = [];
        const skinMaterials: THREE.MeshStandardMaterial[] = [];
        const hairMaterials: THREE.MeshStandardMaterial[] = [];
        const clothMaterials: THREE.MeshStandardMaterial[] = [];
        const originalColors = new Map<THREE.Material, THREE.Color>();

        // In VRM 1.0 models (anime_avatar.glb), sleeve and shorts helper bones (J_Aim_*)
        // are siblings of J_Bip_L/R_UpperArm and UpperLeg. Attach them as children so
        // sleeves and shorts follow IK arm/leg rotations seamlessly.
        const attachSiblingConstraint = (parentBone: THREE.Object3D | undefined, siblingName: RegExp) => {
          if (!parentBone) return;
          const matches: THREE.Object3D[] = [];
          root.traverse((o) => {
            if (o !== parentBone && siblingName.test(o.name)) {
              matches.push(o);
            }
          });
          for (const m of matches) {
            parentBone.attach(m);
          }
        };

        attachSiblingConstraint(bones.leftUpperArm, /^J_Aim_L_(Shoulder|TopsUpperArm)$/i);
        attachSiblingConstraint(bones.rightUpperArm, /^J_Aim_R_(Shoulder|TopsUpperArm)$/i);
        attachSiblingConstraint(bones.leftUpperLeg, /^J_Aim_L_UpperLeg$/i);
        attachSiblingConstraint(bones.rightUpperLeg, /^J_Aim_R_UpperLeg$/i);
        root.updateMatrixWorld(true);

        root.traverse((obj) => {
          restLocalQuats.set(obj, obj.quaternion.clone());
          restLocalPos.set(obj, obj.position.clone());
          const wq = new THREE.Quaternion();
          obj.getWorldQuaternion(wq);
          bindWorldQuats.set(obj, wq);

          if (/^J_Sec_Hair/i.test(obj.name) && !/_end$/i.test(obj.name)) {
            hairPhysicsBones.push(obj);
          }

          if (obj instanceof THREE.Mesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            obj.frustumCulled = false;

            // Inject procedural facial blendshapes into Michelle.glb
            if (!isVRMAnime && (!obj.morphTargetDictionary || Object.keys(obj.morphTargetDictionary).length === 0)) {
              injectHumanFacialBlendshapes(obj);
            }

            if (obj.morphTargetDictionary && obj.morphTargetInfluences) {
              morphMeshes.push(obj);
            }

            const rawMats = Array.isArray(obj.material) ? obj.material : [obj.material];
            const upgradedMats: THREE.Material[] = rawMats.map((rawMat) => {
              // VRM 1.0 uses KHR_materials_unlit which GLTFLoader parses as MeshBasicMaterial.
              // Upgrade to MeshStandardMaterial so studio lighting, shadows, PBR bump maps,
              // Dark Blue Hoodie recoloring, and 2.5D Anime Cel-PBR Rim Shaders work seamlessly!
              if (rawMat instanceof THREE.MeshBasicMaterial) {
                const stdMat = new THREE.MeshStandardMaterial({
                  name: rawMat.name,
                  color: rawMat.color.clone(),
                  map: rawMat.map,
                  transparent: rawMat.transparent,
                  opacity: rawMat.opacity,
                  alphaTest: rawMat.alphaTest,
                  side: rawMat.side,
                  depthWrite: rawMat.depthWrite,
                  roughness: 0.58,
                  metalness: 0.04,
                });
                return stdMat;
              }
              return rawMat;
            });

            obj.material = Array.isArray(obj.material) ? upgradedMats : upgradedMats[0];

            for (const mat of upgradedMats) {
              if (mat instanceof THREE.MeshStandardMaterial) {
                originalColors.set(mat, mat.color.clone());
                if (mat.map) {
                  mat.map.colorSpace = THREE.SRGBColorSpace;
                }
                const mName = mat.name || '';
                if (/Ch03_Body/i.test(mName)) {
                  // Fix legacy specular-in-metalness map on Michelle.glb for natural human skin/cloth shading
                  mat.metalness = 0.03;
                  mat.metalnessMap = null;
                  mat.roughnessMap = null;
                  mat.roughness = 0.52;
                  mat.needsUpdate = true;
                  skinMaterials.push(mat);
                } else if (/SKIN|Face_00|Body_00/i.test(mName)) {
                  mat.metalness = 0.02;
                  mat.roughness = 0.56;
                  skinMaterials.push(mat);
                } else if (/HAIR/i.test(mName)) {
                  mat.metalness = 0.08;
                  mat.roughness = 0.38;
                  hairMaterials.push(mat);
                } else if (/CLOTH|Top|Bottom|Shoe/i.test(mName)) {
                  mat.metalness = 0.05;
                  mat.roughness = 0.62;
                  clothMaterials.push(mat);
                }
              }
            }
          }
        });

        const hipsBindWorldPos = new THREE.Vector3(0, 0.95, 0);
        if (bones.hips) {
          bones.hips.getWorldPosition(hipsBindWorldPos);
        }

        let mixer: THREE.AnimationMixer | undefined;
        let danceAction: THREE.AnimationAction | undefined;
        if (gltf.animations && gltf.animations.length > 0) {
          mixer = new THREE.AnimationMixer(root);
          const danceClip =
            gltf.animations.find((a) => /Dance|Samba/i.test(a.name)) || gltf.animations[0];
          if (danceClip) {
            danceAction = mixer.clipAction(danceClip);
          }
        }

        const loadedRig: LoadedCharacterRig = {
          root,
          bones,
          restLocalQuats,
          restLocalPos,
          bindWorldQuats,
          hipsBindWorldPos,
          morphMeshes,
          hairPhysicsBones,
          skinMaterials,
          hairMaterials,
          clothMaterials,
          originalColors,
          mixer,
          danceAction,
          isVRMAnime,
        };

        loadedRig.hoodieAndCap = attachHoodieAndCapToRig(loadedRig);

        resolve(loadedRig);
      },
      undefined,
      (err) => reject(err)
    );
  });
}

/**
 * Applies full 2-Bone Analytical IK to any LoadedCharacterRig (Real Human Michelle or Anime VRM)
 */
export function applyLoadedRigIK(rig: LoadedCharacterRig, ik: IKTargets) {
  const { bones, restLocalQuats, restLocalPos, bindWorldQuats, hipsBindWorldPos } = rig;

  // 1. Pelvis / Hips World Offset
  if (bones.hips && bones.hips.parent) {
    const restPos = restLocalPos.get(bones.hips);
    const restQuat = restLocalQuats.get(bones.hips);
    if (restPos && restQuat) {
      bones.hips.position.copy(restPos);
      bones.hips.quaternion.copy(restQuat);
      bones.hips.parent.updateMatrixWorld(true);

      // Apply pelvis delta relative to standard 0.95m height
      const deltaWorld = new THREE.Vector3(
        ik.pelvis.x,
        ik.pelvis.y - 0.95,
        ik.pelvis.z
      );
      const desiredWorldHips = hipsBindWorldPos.clone().add(deltaWorld);
      const localTarget = bones.hips.parent.worldToLocal(desiredWorldHips);
      bones.hips.position.copy(localTarget);
      bones.hips.updateMatrixWorld(true);
    }
  }

  rig.root.updateMatrixWorld(true);

  // 2. Left Arm 2-Bone IK
  if (bones.leftUpperArm && bones.leftLowerArm && bones.leftHand) {
    const uRest = restLocalQuats.get(bones.leftUpperArm)!;
    const lRest = restLocalQuats.get(bones.leftLowerArm)!;
    const shoulderWorld = new THREE.Vector3();
    bones.leftUpperArm.getWorldPosition(shoulderWorld);
    const elbowPole = shoulderWorld.clone().add(new THREE.Vector3(0.25, -0.15, -0.45));

    LimbIKSolver.solveBoneChain(
      bones.leftUpperArm,
      bones.leftLowerArm,
      bones.leftHand,
      uRest,
      lRest,
      ik.leftHand,
      elbowPole,
      false
    );
  }

  // 3. Right Arm 2-Bone IK
  if (bones.rightUpperArm && bones.rightLowerArm && bones.rightHand) {
    const uRest = restLocalQuats.get(bones.rightUpperArm)!;
    const lRest = restLocalQuats.get(bones.rightLowerArm)!;
    const shoulderWorld = new THREE.Vector3();
    bones.rightUpperArm.getWorldPosition(shoulderWorld);
    const elbowPole = shoulderWorld.clone().add(new THREE.Vector3(-0.25, -0.15, -0.45));

    LimbIKSolver.solveBoneChain(
      bones.rightUpperArm,
      bones.rightLowerArm,
      bones.rightHand,
      uRest,
      lRest,
      ik.rightHand,
      elbowPole,
      false
    );
  }

  // 4. Left Leg 2-Bone IK
  if (bones.leftUpperLeg && bones.leftLowerLeg && bones.leftFoot) {
    const uRest = restLocalQuats.get(bones.leftUpperLeg)!;
    const lRest = restLocalQuats.get(bones.leftLowerLeg)!;
    const footBindWorldQ = bindWorldQuats.get(bones.leftFoot);
    const hipWorld = new THREE.Vector3();
    bones.leftUpperLeg.getWorldPosition(hipWorld);
    const kneePole = hipWorld.clone().add(new THREE.Vector3(0.02, 0.0, 0.65));

    // Foot target compensated for ankle height (~0.06m above sole)
    const ankleTarget = ik.leftFoot.clone();
    ankleTarget.y = Math.max(0.09, ankleTarget.y + 0.05);

    LimbIKSolver.solveBoneChain(
      bones.leftUpperLeg,
      bones.leftLowerLeg,
      bones.leftFoot,
      uRest,
      lRest,
      ankleTarget,
      kneePole,
      true,
      footBindWorldQ
    );
  }

  // 5. Right Leg 2-Bone IK
  if (bones.rightUpperLeg && bones.rightLowerLeg && bones.rightFoot) {
    const uRest = restLocalQuats.get(bones.rightUpperLeg)!;
    const lRest = restLocalQuats.get(bones.rightLowerLeg)!;
    const footBindWorldQ = bindWorldQuats.get(bones.rightFoot);
    const hipWorld = new THREE.Vector3();
    bones.rightUpperLeg.getWorldPosition(hipWorld);
    const kneePole = hipWorld.clone().add(new THREE.Vector3(-0.02, 0.0, 0.65));

    const ankleTarget = ik.rightFoot.clone();
    ankleTarget.y = Math.max(0.09, ankleTarget.y + 0.05);

    LimbIKSolver.solveBoneChain(
      bones.rightUpperLeg,
      bones.rightLowerLeg,
      bones.rightFoot,
      uRest,
      lRest,
      ankleTarget,
      kneePole,
      true,
      footBindWorldQ
    );
  }

  // 6. Head Look-At IK
  if (bones.head) {
    const hRest = restLocalQuats.get(bones.head)!;
    LimbIKSolver.applyHeadLookToBone(bones.head, hRest, ik.headLook, 0.75, 0.45);
  }
}

/**
 * Applies all 9 facial expression controls & eye gaze to either the Real Human (Michelle.glb)
 * or the Anime VRM (anime_avatar.glb) morph targets!
 */
export function applyLoadedRigExpressions(rig: LoadedCharacterRig, expr: FacialExpressions) {
  for (const mesh of rig.morphMeshes) {
    const dict = mesh.morphTargetDictionary;
    const infl = mesh.morphTargetInfluences;
    if (!dict || !infl) continue;

    if (rig.isVRMAnime) {
      // Map to native 57 VRM blendshapes
      const setVRM = (name: string, val: number) => {
        const idx = dict[name];
        if (idx !== undefined) {
          infl[idx] = THREE.MathUtils.clamp(val, 0, 1);
        }
      };

      const openSmile = Math.max(0, (expr.smile - 0.45) / 0.55);
      setVRM('Face_Blendshape.Fcl_ALL_Joy', 0);
      setVRM('Face_Blendshape.Fcl_EYE_Joy', openSmile * 0.95);
      setVRM('Face_Blendshape.Fcl_MTH_Joy', openSmile * 0.42);
      setVRM('Face_Blendshape.Fcl_MTH_Fun', Math.min(1, expr.smile * (1 - openSmile * 0.55) * 0.65 + expr.smirk * 0.9));
      setVRM('Face_Blendshape.Fcl_MTH_A', expr.mouthOpen * (1 - openSmile * 0.90) * 0.85);
      setVRM('Face_Blendshape.Fcl_EYE_Close_L', expr.blinkLeft);
      setVRM('Face_Blendshape.Fcl_EYE_Close_R', expr.blinkRight);
      setVRM('Face_Blendshape.Fcl_BRW_Surprised', expr.eyebrowArch * 0.9);
      setVRM('Face_Blendshape.Fcl_ALL_Surprised', expr.surprise * 0.65);
      setVRM('Face_Blendshape.Fcl_BRW_Sorrow', expr.surprise > 0.3 && expr.pout > 0.3 ? 0.85 : 0);
      setVRM('Face_Blendshape.Fcl_MTH_Sorrow', expr.surprise > 0.3 && expr.pout > 0.3 ? 0.75 : 0);
      setVRM('Face_Blendshape.Fcl_MTH_U', expr.pout * 0.9);
      setVRM('Face_Blendshape.Fcl_BRW_Angry', expr.pout * 0.35);
      setVRM('Face_Blendshape.Fcl_MTH_O', expr.cheekPuff * 0.85);
    } else {
      // Standard 9 blendshapes on Michelle.glb
      if (dict['smile'] !== undefined) infl[dict['smile']] = THREE.MathUtils.clamp(expr.smile, 0, 1);
      if (dict['mouthOpen'] !== undefined) infl[dict['mouthOpen']] = THREE.MathUtils.clamp(expr.mouthOpen, 0, 1);
      if (dict['blinkLeft'] !== undefined) infl[dict['blinkLeft']] = THREE.MathUtils.clamp(expr.blinkLeft, 0, 1);
      if (dict['blinkRight'] !== undefined) infl[dict['blinkRight']] = THREE.MathUtils.clamp(expr.blinkRight, 0, 1);
      if (dict['eyebrowArch'] !== undefined) infl[dict['eyebrowArch']] = THREE.MathUtils.clamp(expr.eyebrowArch, 0, 1);
      if (dict['surprise'] !== undefined) infl[dict['surprise']] = THREE.MathUtils.clamp(expr.surprise, 0, 1);
      if (dict['pout'] !== undefined) infl[dict['pout']] = THREE.MathUtils.clamp(expr.pout, 0, 1);
      if (dict['smirk'] !== undefined) infl[dict['smirk']] = THREE.MathUtils.clamp(expr.smirk, 0, 1);
      if (dict['cheekPuff'] !== undefined) infl[dict['cheekPuff']] = THREE.MathUtils.clamp(expr.cheekPuff, 0, 1);
    }
  }

  if (rig.hoodieAndCap?.confusedQuestionMark) {
    rig.hoodieAndCap.confusedQuestionMark.visible = expr.surprise > 0.35 && expr.pout > 0.25;
  }

  // Eye bones gaze rotation
  const { leftEye, rightEye } = rig.bones;
  if (leftEye && rightEye) {
    const lRest = rig.restLocalQuats.get(leftEye);
    const rRest = rig.restLocalQuats.get(rightEye);
    if (lRest && rRest) {
      const gazeEuler = new THREE.Euler(expr.eyeGazeY * 0.18, expr.eyeGazeX * 0.25, 0, 'YXZ');
      const gazeQuat = new THREE.Quaternion().setFromEuler(gazeEuler);
      leftEye.quaternion.copy(lRest).multiply(gazeQuat);
      rightEye.quaternion.copy(rRest).multiply(gazeQuat);
    }
  }
}

/**
 * Animates secondary hair bones, Elara's orange front highlight lock,
 * split-front tunic skirt cloth waves, draped back hood, and hanging brass pocket compass pendulum!
 */
const _windEuler = new THREE.Euler();
const _windQuat = new THREE.Quaternion();

export function updateLoadedRigHairPhysics(
  rig: LoadedCharacterRig,
  windTime: number,
  windSpeed: number,
  windAngle: number
) {
  const effWind = Math.max(0.22, windSpeed);
  const gust =
    (Math.sin(windTime * 2.6) * 0.4 + Math.cos(windTime * 4.3) * 0.25 + 0.52) * effWind;
  const rotZ = Math.cos(windAngle) * gust * 0.14;
  const rotX = Math.sin(windAngle) * gust * 0.14;

  // 1. VRM 12-chain Secondary Hair Bone Physics
  for (let i = 0; i < rig.hairPhysicsBones.length; i++) {
    const bone = rig.hairPhysicsBones[i];
    const restQ = rig.restLocalQuats.get(bone);
    if (!restQ) continue;
    // Keep front bangs lively while keeping shortened jaw-length bob tips gentle
    const isFrontBang = /J_Sec_Hair[12]_0[1234]$/i.test(bone.name);
    const amp = isFrontBang ? 0.55 : 0.16;
    const phase = i * 0.35;
    const flutter = Math.sin(windTime * 3.8 + phase) * 0.032 * effWind;
    _windEuler.set((rotX + flutter) * amp, 0, (rotZ + flutter) * amp);
    _windQuat.setFromEuler(_windEuler);
    bone.quaternion.copy(restQ).multiply(_windQuat);
  }

  const hc = rig.hoodieAndCap;
  if (!hc) return;

  // 2. Elara's Signature Vibrant Orange Front Lock Sway Physics
  if (hc.orangeLockGroup) {
    const lockFlutterZ = Math.sin(windTime * 3.8) * 0.018 * effWind;
    const lockFlutterX = Math.cos(windTime * 3.1) * 0.012 * effWind;
    hc.orangeLockGroup.rotation.set(lockFlutterX, 0, lockFlutterZ);
  }

  // 3. Draped Back Adventurer Hood Soft Cloth Sway
  if (hc.drapedHoodDynamicGroup) {
    const hoodPitch = Math.abs(Math.sin(windTime * 2.4)) * 0.032 * effWind;
    const hoodRoll = Math.sin(windTime * 1.9 + 0.7) * 0.020 * effWind;
    hc.drapedHoodDynamicGroup.rotation.set(hoodPitch, 0, hoodRoll);
  }

  // 4. Hanging Brass Pocket Compass Pendulum Swing & Belt Pouch Secondary Motion
  if (hc.compassPendulumGroup) {
    const pendSwingZ = -0.08 + Math.sin(windTime * 3.2) * 0.075 * effWind + Math.cos(windAngle) * gust * 0.04;
    const pendSwingX = -0.06 + Math.cos(windTime * 2.7 + 0.5) * 0.045 * effWind;
    hc.compassPendulumGroup.rotation.set(pendSwingX, 0.22, pendSwingZ);
  }
  if (hc.pouchDynamicGroup) {
    const pouchBounceZ = 0.12 + Math.sin(windTime * 2.9 + 1.2) * 0.025 * effWind;
    hc.pouchDynamicGroup.rotation.set(0.06, -0.32, pouchBounceZ);
  }

  // 5. Real-Time Split-Front Tunic Skirt Vertex Cloth Wave & Leg-Lift Flare
  if (hc.skirtClothTargets && hc.skirtClothTargets.length > 0) {
    let legFlare = 0;
    if (rig.bones.leftUpperLeg && rig.bones.rightUpperLeg) {
      const lRest = rig.restLocalQuats.get(rig.bones.leftUpperLeg);
      const rRest = rig.restLocalQuats.get(rig.bones.rightUpperLeg);
      if (lRest && rRest) {
        const lAngle = lRest.angleTo(rig.bones.leftUpperLeg.quaternion);
        const rAngle = rRest.angleTo(rig.bones.rightUpperLeg.quaternion);
        legFlare = Math.min(0.35, Math.max(lAngle, rAngle) * 0.42);
      }
    }

    const windDirX = Math.cos(windAngle) * gust * 0.014;
    const windDirZ = Math.sin(windAngle) * gust * 0.014;

    for (const target of hc.skirtClothTargets) {
      const geo = target.mesh.geometry;
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const base = target.basePositions;
      const spanY = Math.max(0.005, target.maxY - target.minY);
      const isHemRing = spanY < 0.05;

      for (let i = 0; i < pos.count; i++) {
        const i3 = i * 3;
        const bx = base[i3];
        const by = base[i3 + 1];
        const bz = base[i3 + 2];

        // Weight = 0 at waist belt, 1 at bottom skirt hem
        const hemWeight = isHemRing
          ? 1.0
          : Math.pow(Math.max(0, Math.min(1, (target.maxY - by) / spanY)), 1.35);

        if (hemWeight > 0.01) {
          const theta = Math.atan2(bx, bz);
          const ripple =
            Math.sin(theta * 5.0 + windTime * 3.6) * 0.0055 * effWind +
            Math.cos(theta * 3.0 - windTime * 2.4) * 0.0035 * effWind;

          const radialFlare = 1.0 + legFlare * hemWeight;
          const nx = bx * radialFlare + Math.sin(theta) * ripple * hemWeight + windDirX * hemWeight;
          const nz = bz * radialFlare + Math.cos(theta) * ripple * hemWeight + windDirZ * hemWeight;
          pos.setXYZ(i, nx, by, nz);
        }
      }
      pos.needsUpdate = true;
    }
  }
}

/**
 * Applies subtle PBR roughness/tint customization to loaded human/anime materials
 * without destroying their detailed painted/scanned albedo maps!
 */
export function updateLoadedRigAppearance(rig: LoadedCharacterRig, app: CharacterAppearance) {
  for (const mat of rig.skinMaterials) {
    mat.roughness = app.skinRoughness;
  }
  for (const mat of rig.hairMaterials) {
    mat.roughness = app.hairRoughness;
    mat.metalness = app.hairMetallic;
    const orig = rig.originalColors.get(mat);
    if (orig) {
      mat.color.copy(orig).lerp(new THREE.Color(app.hairColor), 0.55);
    }
  }
  for (const mat of rig.clothMaterials) {
    mat.roughness = app.outfitRoughness;
    mat.metalness = app.outfitMetallic;
  }

  updateHoodieCapAndAnimeMaterials(rig, rig.hoodieAndCap, app);
}
