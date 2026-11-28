import * as THREE from 'three';
import {
  CharacterAppearance,
  CharacterModelType,
  FacialExpressions,
  IKTargets,
} from '../types/character';
import {
  createSkinBumpTexture,
  createIrisTexture,
  createFabricTexture,
} from './proceduralTextures';
import { LimbIKSolver } from './ikSolver';
import {
  LoadedCharacterRig,
  loadHumanoidGLB,
  applyLoadedRigIK,
  applyLoadedRigExpressions,
  updateLoadedRigHairPhysics,
  updateLoadedRigAppearance,
} from './realHumanAndAnimeLoader';
import {
  generatePresetPortraitCanvas,
  buildPortrait3DMeshFromSource,
} from './photoPortraitGenerator';

/**
 * Multi-Mode 3D Female Character Engine:
 * 1. 'real_human'     -> Real 3D Scanned Human Female (Michelle.glb, 16,340 verts, 67 bones, facial morphs, mocap + IK)
 * 2. 'anime_character'-> High-Detail 3D Anime Female Heroine (anime_avatar.glb VRM, 40k+ verts, 57 facial blendshapes, hair physics, IK)
 * 3. 'photo_3d'       -> Real Human / Anime Photo-to-3D Relief Sculpture & Rig (supports any uploaded photo or studio presets)
 * 4. 'procedural_sculpt' -> Parametric Cyber-Athletic Mannequin Rig
 */

export class CharacterModel {
  public group: THREE.Group;
  public proceduralContainer: THREE.Group;
  public glbContainer: THREE.Group;

  private loadedRigs: Map<string, LoadedCharacterRig> = new Map();
  public activeLoadedRig: LoadedCharacterRig | null = null;
  private currentModelType: CharacterModelType = 'anime_character';
  private currentAppearance: CharacterAppearance;
  private currentExpressions: FacialExpressions = {
    smile: 0.2,
    mouthOpen: 0,
    blinkLeft: 0,
    blinkRight: 0,
    eyebrowArch: 0.15,
    surprise: 0,
    pout: 0,
    smirk: 0.25,
    cheekPuff: 0,
    eyeGazeX: 0,
    eyeGazeY: 0,
  };
  private currentIK: IKTargets = {
    leftHand: new THREE.Vector3(0.22, 0.96, 0.08),
    rightHand: new THREE.Vector3(-0.24, 0.90, -0.04),
    leftFoot: new THREE.Vector3(0.13, 0.04, 0.12),
    rightFoot: new THREE.Vector3(-0.13, 0.04, -0.08),
    headLook: new THREE.Vector3(-0.1, 1.52, 2.2),
    pelvis: new THREE.Vector3(0.01, 0.95, 0.0),
  };

  // Materials for procedural & photo_3d modes
  public skinMaterial!: THREE.MeshPhysicalMaterial;
  public hairMaterial!: THREE.MeshStandardMaterial;
  public outfitPrimaryMaterial!: THREE.MeshStandardMaterial;
  public outfitSecondaryMaterial!: THREE.MeshStandardMaterial;
  public glowMaterial!: THREE.MeshStandardMaterial;
  public eyeMaterial!: THREE.MeshStandardMaterial;
  public corneaMaterial!: THREE.MeshPhysicalMaterial;
  public lipMaterial!: THREE.MeshPhysicalMaterial;
  public metalAccentsMaterial!: THREE.MeshStandardMaterial;
  public lashMaterial!: THREE.MeshStandardMaterial;

  // Key Anatomical Meshes & Proxy Joints (also synced when GLB/VRM is active for physics colliders)
  public headGroup!: THREE.Group;
  public faceMesh!: THREE.Mesh;
  public photoReliefMesh: THREE.Mesh | null = null;
  public leftEyeMesh!: THREE.Mesh;
  public rightEyeMesh!: THREE.Mesh;
  public mouthMesh!: THREE.Mesh;
  public hairGroup!: THREE.Group;
  public ponytailNodes: { mesh: THREE.Mesh; pos: THREE.Vector3; prevPos: THREE.Vector3 }[] = [];

  public pelvisGroup!: THREE.Group;
  public spineChestGroup!: THREE.Group;

  public leftShoulderJoint!: THREE.Group;
  public leftUpperArmMesh!: THREE.Mesh;
  public leftElbowJoint!: THREE.Group;
  public leftForearmMesh!: THREE.Mesh;
  public leftHandMesh!: THREE.Mesh;

  public rightShoulderJoint!: THREE.Group;
  public rightUpperArmMesh!: THREE.Mesh;
  public rightElbowJoint!: THREE.Group;
  public rightForearmMesh!: THREE.Mesh;
  public rightHandMesh!: THREE.Mesh;

  public leftHipJoint!: THREE.Group;
  public leftThighMesh!: THREE.Mesh;
  public leftKneeJoint!: THREE.Group;
  public leftCalfMesh!: THREE.Mesh;
  public leftFootMesh!: THREE.Mesh;

  public rightHipJoint!: THREE.Group;
  public rightThighMesh!: THREE.Mesh;
  public rightKneeJoint!: THREE.Group;
  public rightCalfMesh!: THREE.Mesh;
  public rightFootMesh!: THREE.Mesh;

  public readonly upperArmLength = 0.28;
  public readonly forearmLength = 0.25;
  public readonly thighLength = 0.44;
  public readonly calfLength = 0.41;

  public readonly leftShoulderOffset = new THREE.Vector3(0.20, 0.38, 0);
  public readonly rightShoulderOffset = new THREE.Vector3(-0.20, 0.38, 0);
  public readonly leftHipOffset = new THREE.Vector3(0.11, -0.05, 0);
  public readonly rightHipOffset = new THREE.Vector3(-0.11, -0.05, 0);

  private windTime = 0;
  private lastPhotoKey = '';
  public onModelReady?: (modelName: string) => void;

  constructor(appearance: CharacterAppearance, onModelReady?: (modelName: string) => void) {
    this.currentAppearance = appearance;
    this.onModelReady = onModelReady;
    this.group = new THREE.Group();
    this.group.name = 'Character_AURA';

    this.proceduralContainer = new THREE.Group();
    this.proceduralContainer.name = 'Procedural_Container';
    this.group.add(this.proceduralContainer);

    this.glbContainer = new THREE.Group();
    this.glbContainer.name = 'GLB_Humanoid_Container';
    this.group.add(this.glbContainer);

    this.initMaterials(appearance);
    this.buildRiggedModel();
    this.switchModelType(appearance.modelType);
  }

  public async switchModelType(type: CharacterModelType, customGlbUrl?: string) {
    this.currentModelType = type;

    if (type === 'real_human' || type === 'anime_character' || customGlbUrl) {
      const url =
        customGlbUrl ||
        (type === 'real_human' ? '/models/Michelle.glb' : '/models/anime_avatar.glb');

      this.proceduralContainer.visible = false;
      this.glbContainer.visible = true;

      try {
        let rig = this.loadedRigs.get(url);
        if (!rig) {
          rig = await loadHumanoidGLB(url);
          this.loadedRigs.set(url, rig);
        }

        // Clear previous GLB children and attach the active rig
        while (this.glbContainer.children.length > 0) {
          this.glbContainer.remove(this.glbContainer.children[0]);
        }
        this.glbContainer.add(rig.root);
        this.activeLoadedRig = rig;

        // Apply current IK, expressions, appearance, and mocap state
        this.setMocapAnimation(this.currentAppearance.playMocapAnimation);
        if (!this.currentAppearance.playMocapAnimation) {
          applyLoadedRigIK(rig, this.currentIK);
        }
        applyLoadedRigExpressions(rig, this.currentExpressions);
        updateLoadedRigAppearance(rig, this.currentAppearance);
        this.syncProxyJointsFromLoadedRig();

        const label = customGlbUrl
          ? 'Custom 3D Model Loaded'
          : type === 'real_human'
          ? 'Real Human 3D Model (Michelle Scan)'
          : 'Anime 3D Heroine (Sakura VRM)';
        this.onModelReady?.(label);
      } catch (err) {
        console.error('Failed to load GLB model, falling back to procedural rig:', err);
        this.activeLoadedRig = null;
        this.proceduralContainer.visible = true;
        this.glbContainer.visible = false;
      }
    } else if (type === 'photo_3d') {
      this.activeLoadedRig = null;
      this.glbContainer.visible = false;
      this.proceduralContainer.visible = true;
      this.pelvisGroup.position.set(0, 0.96, 0);
      this.headGroup.position.set(0, 0.47, 0.02);
      this.setProceduralBodyMeshesVisible(false);
      this.faceMesh.visible = false;
      this.mouthMesh.visible = false;
      this.leftEyeMesh.parent!.visible = false;
      this.rightEyeMesh.parent!.visible = false;
      this.hairGroup.visible = false;
      this.rebuildPhoto3DMesh();
      this.updateIK(this.currentIK);
      this.setFacialExpressions(this.currentExpressions);
      this.onModelReady?.('Photo-to-3D Relief Portrait Active');
    } else {
      // 'procedural_sculpt'
      this.activeLoadedRig = null;
      this.glbContainer.visible = false;
      this.proceduralContainer.visible = true;
      this.pelvisGroup.position.set(0, 0.96, 0);
      this.headGroup.position.set(0, 0.47, 0.02);
      this.setProceduralBodyMeshesVisible(true);
      this.faceMesh.visible = true;
      this.mouthMesh.visible = true;
      this.leftEyeMesh.parent!.visible = true;
      this.rightEyeMesh.parent!.visible = true;
      this.hairGroup.visible = true;
      if (this.photoReliefMesh) {
        this.photoReliefMesh.visible = false;
      }
      this.updateIK(this.currentIK);
      this.setFacialExpressions(this.currentExpressions);
      this.onModelReady?.('Cyber Sculpt Rig Active');
    }
  }

  private setProceduralBodyMeshesVisible(visible: boolean) {
    this.pelvisGroup.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        // Keep photoReliefMesh untouched here; face/hair/eye meshes are handled explicitly
        if (obj === this.photoReliefMesh) return;
        obj.visible = visible;
      }
    });
  }

  private rebuildPhoto3DMesh() {
    const app = this.currentAppearance;
    const key = `${app.photoPreset}_${app.customPhotoUrl || 'preset'}_${app.photoDepthStrength.toFixed(2)}`;
    if (this.photoReliefMesh && this.lastPhotoKey === key) {
      this.photoReliefMesh.visible = true;
      return;
    }
    this.lastPhotoKey = key;

    const applyCanvasToMesh = (canvas: HTMLCanvasElement) => {
      if (this.photoReliefMesh) {
        this.headGroup.remove(this.photoReliefMesh);
        this.photoReliefMesh.geometry.dispose();
      }
      this.photoReliefMesh = buildPortrait3DMeshFromSource(canvas, app.photoDepthStrength);
      this.photoReliefMesh.position.set(0, -0.26, 0.12);
      this.photoReliefMesh.scale.set(1.55, 1.55, 1.55);
      this.headGroup.add(this.photoReliefMesh);
      this.setFacialExpressions(this.currentExpressions);
    };

    if (app.customPhotoUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = 1024;
        c.height = 1024;
        const ctx = c.getContext('2d')!;
        // Center-crop square
        const minDim = Math.min(img.width, img.height);
        const sx = (img.width - minDim) / 2;
        const sy = (img.height - minDim) / 2;
        ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, 1024, 1024);
        applyCanvasToMesh(c);
      };
      img.src = app.customPhotoUrl;
    } else {
      const presetCanvas = generatePresetPortraitCanvas(app.photoPreset);
      applyCanvasToMesh(presetCanvas);
    }
  }

  public setMocapAnimation(play: boolean) {
    if (!this.activeLoadedRig || !this.activeLoadedRig.danceAction) return;
    if (play) {
      this.activeLoadedRig.danceAction.reset().fadeIn(0.25).play();
    } else {
      this.activeLoadedRig.danceAction.fadeOut(0.2);
      this.activeLoadedRig.danceAction.stop();
      applyLoadedRigIK(this.activeLoadedRig, this.currentIK);
    }
  }

  public updateAnimation(delta: number) {
    if (this.activeLoadedRig && this.currentAppearance.playMocapAnimation && this.activeLoadedRig.mixer) {
      this.activeLoadedRig.mixer.update(delta);
      this.syncProxyJointsFromLoadedRig();
    }
  }

  /**
   * Keeps the proxy joints (headGroup, pelvisGroup, spineChestGroup, elbows, knees)
   * synchronized with the active GLB/VRM's real world bone locations so Cannon-es
   * collision cylinders/spheres track the character's exact limbs!
   */
  private syncProxyJointsFromLoadedRig() {
    if (!this.activeLoadedRig) return;
    const b = this.activeLoadedRig.bones;
    const wp = new THREE.Vector3();

    if (b.hips) {
      b.hips.getWorldPosition(wp);
      this.pelvisGroup.position.copy(wp);
    }
    if (b.head) {
      b.head.getWorldPosition(wp);
      this.headGroup.position.copy(
        this.spineChestGroup.worldToLocal(wp.clone())
      );
    }
    if (b.leftLowerArm) {
      b.leftLowerArm.getWorldPosition(wp);
      this.leftElbowJoint.position.copy(
        this.leftShoulderJoint.worldToLocal(wp.clone())
      );
    }
    if (b.rightLowerArm) {
      b.rightLowerArm.getWorldPosition(wp);
      this.rightElbowJoint.position.copy(
        this.rightShoulderJoint.worldToLocal(wp.clone())
      );
    }
    if (b.leftLowerLeg) {
      b.leftLowerLeg.getWorldPosition(wp);
      this.leftKneeJoint.position.copy(
        this.leftHipJoint.worldToLocal(wp.clone())
      );
    }
    if (b.rightLowerLeg) {
      b.rightLowerLeg.getWorldPosition(wp);
      this.rightKneeJoint.position.copy(
        this.rightHipJoint.worldToLocal(wp.clone())
      );
    }
  }

  private initMaterials(appearance: CharacterAppearance) {
    const skinBump = createSkinBumpTexture();
    const fabricNormal = createFabricTexture();
    const irisTex = createIrisTexture(appearance.eyeColor);

    this.skinMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(appearance.skinTone),
      roughness: appearance.skinRoughness,
      metalness: 0.02,
      sheen: appearance.skinSheen,
      sheenRoughness: 0.35,
      sheenColor: new THREE.Color('#ffbca6'),
      clearcoat: 0.15,
      clearcoatRoughness: 0.3,
      bumpMap: skinBump,
      bumpScale: 0.0015,
    });

    this.lipMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(appearance.lipColor),
      roughness: 0.22,
      metalness: 0.02,
      clearcoat: appearance.lipGloss,
      clearcoatRoughness: 0.12,
      sheen: 0.4,
      sheenColor: new THREE.Color('#ff859c'),
    });

    this.eyeMaterial = new THREE.MeshStandardMaterial({
      map: irisTex,
      roughness: 0.25,
      metalness: 0.0,
    });

    this.corneaMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.95,
      opacity: 1,
      transparent: true,
      roughness: 0.02,
      ior: 1.38,
      clearcoat: 1.0,
      depthWrite: false,
    });

    this.lashMaterial = new THREE.MeshStandardMaterial({
      color: 0x120e10,
      roughness: 0.8,
      metalness: 0.1,
    });

    this.hairMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(appearance.hairColor),
      roughness: appearance.hairRoughness,
      metalness: appearance.hairMetallic,
    });

    this.outfitPrimaryMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(appearance.outfitColorPrimary),
      roughness: appearance.outfitRoughness,
      metalness: appearance.outfitMetallic,
      bumpMap: fabricNormal,
      bumpScale: 0.006,
    });

    this.outfitSecondaryMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(appearance.outfitColorSecondary),
      roughness: 0.28,
      metalness: 0.65,
    });

    this.glowMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(appearance.glowColor),
      emissive: new THREE.Color(appearance.glowColor),
      emissiveIntensity: appearance.glowAccents ? 1.6 : 0.0,
      roughness: 0.2,
      metalness: 0.8,
    });

    this.metalAccentsMaterial = new THREE.MeshStandardMaterial({
      color: 0xdde4ec,
      roughness: 0.18,
      metalness: 0.95,
    });
  }

  private buildRiggedModel() {
    this.pelvisGroup = new THREE.Group();
    this.pelvisGroup.position.set(0, 0.96, 0);
    this.proceduralContainer.add(this.pelvisGroup);

    const hipsGeo = new THREE.CylinderGeometry(0.135, 0.165, 0.15, 24);
    hipsGeo.scale(1.15, 1, 0.9);
    const hipsMesh = new THREE.Mesh(hipsGeo, this.outfitPrimaryMaterial);
    hipsMesh.castShadow = true;
    hipsMesh.receiveShadow = true;
    this.pelvisGroup.add(hipsMesh);

    const beltGeo = new THREE.TorusGeometry(0.175, 0.014, 12, 32);
    beltGeo.scale(1.05, 1, 0.88);
    const beltMesh = new THREE.Mesh(beltGeo, this.outfitSecondaryMaterial);
    beltMesh.rotation.x = Math.PI / 2;
    beltMesh.position.y = 0.05;
    this.pelvisGroup.add(beltMesh);

    const buckleGeo = new THREE.BoxGeometry(0.04, 0.026, 0.018);
    const buckleMesh = new THREE.Mesh(buckleGeo, this.metalAccentsMaterial);
    buckleMesh.position.set(0, 0.05, 0.16);
    this.pelvisGroup.add(buckleMesh);

    this.spineChestGroup = new THREE.Group();
    this.spineChestGroup.position.set(0, 0.08, 0);
    this.pelvisGroup.add(this.spineChestGroup);

    const waistGeo = new THREE.CylinderGeometry(0.125, 0.135, 0.13, 24);
    waistGeo.scale(1.1, 1, 0.85);
    const waistMesh = new THREE.Mesh(waistGeo, this.skinMaterial);
    waistMesh.position.y = 0.065;
    waistMesh.castShadow = true;
    this.spineChestGroup.add(waistMesh);

    const chestGeo = new THREE.CylinderGeometry(0.17, 0.13, 0.21, 24);
    chestGeo.scale(1.15, 1, 0.92);
    const chestMesh = new THREE.Mesh(chestGeo, this.outfitPrimaryMaterial);
    chestMesh.position.y = 0.23;
    chestMesh.castShadow = true;
    chestMesh.receiveShadow = true;
    this.spineChestGroup.add(chestMesh);

    const bustLGeo = new THREE.SphereGeometry(0.078, 20, 20);
    bustLGeo.scale(1.0, 0.9, 1.05);
    const bustL = new THREE.Mesh(bustLGeo, this.outfitPrimaryMaterial);
    bustL.position.set(0.068, 0.21, 0.10);
    bustL.castShadow = true;
    this.spineChestGroup.add(bustL);

    const bustR = bustL.clone();
    bustR.position.x = -0.068;
    this.spineChestGroup.add(bustR);

    const underBandGeo = new THREE.TorusGeometry(0.14, 0.012, 10, 24);
    underBandGeo.scale(1.1, 1, 0.88);
    const underBand = new THREE.Mesh(underBandGeo, this.outfitSecondaryMaterial);
    underBand.rotation.x = Math.PI / 2;
    underBand.position.set(0, 0.135, 0);
    this.spineChestGroup.add(underBand);

    const zipGeo = new THREE.BoxGeometry(0.008, 0.16, 0.01);
    const zipMesh = new THREE.Mesh(zipGeo, this.metalAccentsMaterial);
    zipMesh.position.set(0.015, 0.23, 0.135);
    this.spineChestGroup.add(zipMesh);

    const collarGeo = new THREE.TorusGeometry(0.095, 0.016, 12, 24, Math.PI * 0.9);
    const collarMesh = new THREE.Mesh(collarGeo, this.outfitSecondaryMaterial);
    collarMesh.rotation.x = Math.PI / 2;
    collarMesh.position.set(0, 0.33, 0.01);
    this.spineChestGroup.add(collarMesh);

    const stripeGeo = new THREE.BoxGeometry(0.012, 0.16, 0.01);
    const stripeL = new THREE.Mesh(stripeGeo, this.glowMaterial);
    stripeL.position.set(0.11, 0.23, 0.115);
    stripeL.rotation.z = -0.15;
    this.spineChestGroup.add(stripeL);

    const stripeR = new THREE.Mesh(stripeGeo, this.glowMaterial);
    stripeR.position.set(-0.11, 0.23, 0.115);
    stripeR.rotation.z = 0.15;
    this.spineChestGroup.add(stripeR);

    const neckGeo = new THREE.CylinderGeometry(0.056, 0.07, 0.10, 20);
    const neckMesh = new THREE.Mesh(neckGeo, this.skinMaterial);
    neckMesh.position.set(0, 0.38, 0);
    neckMesh.castShadow = true;
    this.spineChestGroup.add(neckMesh);

    this.headGroup = new THREE.Group();
    this.headGroup.position.set(0, 0.47, 0.02);
    this.spineChestGroup.add(this.headGroup);

    this.buildHeadWithBlendshapes();
    this.buildEyes();
    this.buildHair();
    this.buildArms();
    this.buildLegs();
  }

  private buildHeadWithBlendshapes() {
    const headGeo = new THREE.SphereGeometry(0.12, 32, 28);
    headGeo.scale(0.90, 1.12, 1.02);

    const pos = headGeo.attributes.position;
    const count = pos.count;

    for (let i = 0; i < count; i++) {
      let x = pos.getX(i);
      const y = pos.getY(i);
      let z = pos.getZ(i);

      if (y < -0.03 && z > 0) {
        const factor = (y + 0.13) / 0.1;
        x *= 0.74 + 0.26 * factor;
      }
      if (y > -0.01 && y < 0.05 && Math.abs(x) > 0.055 && z > 0.03) {
        x *= 1.07;
      }
      if (Math.abs(x) < 0.02 && y > -0.025 && y < 0.035 && z > 0.075) {
        z += 0.032 * (1 - Math.abs(x) / 0.02) * Math.sin(((y + 0.025) / 0.06) * Math.PI);
      }
      pos.setXYZ(i, x, y, z);
    }
    headGeo.computeVertexNormals();

    const smilePositions: number[] = [];
    const mouthOpenPositions: number[] = [];
    const blinkLPositions: number[] = [];
    const blinkRPositions: number[] = [];
    const browArchPositions: number[] = [];
    const surprisePositions: number[] = [];
    const poutPositions: number[] = [];
    const smirkPositions: number[] = [];
    const cheekPuffPositions: number[] = [];

    for (let i = 0; i < count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);

      let smX = x, smY = y, smZ = z;
      if (y > -0.075 && y < -0.015 && z > 0.055 && Math.abs(x) > 0.02) {
        smX += Math.sign(x) * 0.018;
        smY += 0.02;
        smZ -= 0.007;
      }
      if (y > -0.015 && y < 0.035 && Math.abs(x) > 0.035 && z > 0.055) {
        smY += 0.012;
      }
      smilePositions.push(smX, smY, smZ);

      let moX = x, moY = y, moZ = z;
      if (y < -0.035 && z > 0.03) {
        moY -= 0.032;
        moZ -= 0.01;
      }
      mouthOpenPositions.push(moX, moY, moZ);

      let blX = x, blY = y, blZ = z;
      if (x > 0.018 && x < 0.07 && y > 0.008 && y < 0.05 && z > 0.065) {
        blY -= 0.022;
      }
      blinkLPositions.push(blX, blY, blZ);

      let brX = x, brY = y, brZ = z;
      if (x < -0.018 && x > -0.07 && y > 0.008 && y < 0.05 && z > 0.065) {
        brY -= 0.022;
      }
      blinkRPositions.push(brX, brY, brZ);

      let ebX = x, ebY = y, ebZ = z;
      if (Math.abs(x) > 0.018 && Math.abs(x) < 0.075 && y > 0.04 && y < 0.08 && z > 0.055) {
        ebY += 0.024;
      }
      browArchPositions.push(ebX, ebY, ebZ);

      let spX = x, spY = y, spZ = z;
      if (Math.abs(x) > 0.018 && Math.abs(x) < 0.075 && y > 0.04 && y < 0.08 && z > 0.055) {
        spY += 0.028;
      }
      if (y < -0.025 && y > -0.075 && z > 0.055 && Math.abs(x) < 0.028) {
        spY -= 0.022;
        spZ += 0.012;
      }
      surprisePositions.push(spX, spY, spZ);

      let ptX = x, ptY = y, ptZ = z;
      if (Math.abs(x) < 0.032 && y > -0.075 && y < -0.015 && z > 0.055) {
        ptZ += 0.022;
        ptX *= 0.86;
      }
      poutPositions.push(ptX, ptY, ptZ);

      let skX = x, skY = y, skZ = z;
      if (x > 0.018 && y > -0.065 && y < -0.015 && z > 0.055) {
        skX += 0.014;
        skY += 0.02;
      }
      smirkPositions.push(skX, skY, skZ);

      let cpX = x, cpY = y, cpZ = z;
      if (Math.abs(x) > 0.03 && Math.abs(x) < 0.085 && y > -0.045 && y < 0.015 && z > 0.035) {
        cpX += Math.sign(x) * 0.022;
        cpZ += 0.018;
      }
      cheekPuffPositions.push(cpX, cpY, cpZ);
    }

    headGeo.morphAttributes.position = [
      new THREE.Float32BufferAttribute(smilePositions, 3),
      new THREE.Float32BufferAttribute(mouthOpenPositions, 3),
      new THREE.Float32BufferAttribute(blinkLPositions, 3),
      new THREE.Float32BufferAttribute(blinkRPositions, 3),
      new THREE.Float32BufferAttribute(browArchPositions, 3),
      new THREE.Float32BufferAttribute(surprisePositions, 3),
      new THREE.Float32BufferAttribute(poutPositions, 3),
      new THREE.Float32BufferAttribute(smirkPositions, 3),
      new THREE.Float32BufferAttribute(cheekPuffPositions, 3),
    ];

    this.faceMesh = new THREE.Mesh(headGeo, this.skinMaterial);
    this.faceMesh.name = 'FaceMesh_Blendshapes';
    this.faceMesh.castShadow = true;
    this.faceMesh.receiveShadow = true;
    this.faceMesh.morphTargetDictionary = {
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
    this.faceMesh.morphTargetInfluences = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    this.headGroup.add(this.faceMesh);

    const lipsGeo = new THREE.TorusGeometry(0.026, 0.008, 12, 24, Math.PI * 0.95);
    lipsGeo.scale(1.2, 0.65, 1);
    this.mouthMesh = new THREE.Mesh(lipsGeo, this.lipMaterial);
    this.mouthMesh.position.set(0, -0.052, 0.102);
    this.mouthMesh.rotation.x = 0.2;
    this.headGroup.add(this.mouthMesh);

    const eyeRimGeo = new THREE.TorusGeometry(0.022, 0.0035, 8, 20, Math.PI);
    const lashL = new THREE.Mesh(eyeRimGeo, this.lashMaterial);
    lashL.position.set(0.042, 0.026, 0.096);
    lashL.rotation.z = 0.05;
    this.headGroup.add(lashL);

    const lashR = new THREE.Mesh(eyeRimGeo, this.lashMaterial);
    lashR.position.set(-0.042, 0.026, 0.096);
    lashR.rotation.z = -0.05;
    this.headGroup.add(lashR);

    const browGeo = new THREE.BoxGeometry(0.038, 0.005, 0.008);
    const browL = new THREE.Mesh(browGeo, this.lashMaterial);
    browL.position.set(0.044, 0.052, 0.10);
    browL.rotation.z = 0.12;
    this.headGroup.add(browL);

    const browR = new THREE.Mesh(browGeo, this.lashMaterial);
    browR.position.set(-0.044, 0.052, 0.10);
    browR.rotation.z = -0.12;
    this.headGroup.add(browR);
  }

  private buildEyes() {
    const eyeRadius = 0.021;
    const eyeGroupL = new THREE.Group();
    eyeGroupL.position.set(0.042, 0.022, 0.088);

    const eyeGeo = new THREE.SphereGeometry(eyeRadius, 24, 24);
    eyeGeo.rotateY(Math.PI / 2);
    this.leftEyeMesh = new THREE.Mesh(eyeGeo, this.eyeMaterial);
    eyeGroupL.add(this.leftEyeMesh);

    const corneaGeo = new THREE.SphereGeometry(eyeRadius * 1.05, 24, 24);
    const corneaMeshL = new THREE.Mesh(corneaGeo, this.corneaMaterial);
    eyeGroupL.add(corneaMeshL);
    this.headGroup.add(eyeGroupL);

    const eyeGroupR = new THREE.Group();
    eyeGroupR.position.set(-0.042, 0.022, 0.088);
    this.rightEyeMesh = new THREE.Mesh(eyeGeo.clone(), this.eyeMaterial);
    eyeGroupR.add(this.rightEyeMesh);
    const corneaMeshR = new THREE.Mesh(corneaGeo.clone(), this.corneaMaterial);
    eyeGroupR.add(corneaMeshR);
    this.headGroup.add(eyeGroupR);
  }

  private buildHair() {
    this.hairGroup = new THREE.Group();
    this.hairGroup.name = 'Hair_Styling';
    this.headGroup.add(this.hairGroup);

    const capGeo = new THREE.SphereGeometry(0.126, 24, 24);
    capGeo.scale(0.96, 1.12, 1.05);
    const capMesh = new THREE.Mesh(capGeo, this.hairMaterial);
    capMesh.position.set(0, 0.028, -0.01);
    capMesh.castShadow = true;
    this.hairGroup.add(capMesh);

    const bangLGeo = new THREE.CylinderGeometry(0.014, 0.004, 0.14, 12);
    bangLGeo.translate(0, -0.07, 0);
    const bangL = new THREE.Mesh(bangLGeo, this.hairMaterial);
    bangL.position.set(0.035, 0.09, 0.08);
    bangL.rotation.z = -0.55;
    bangL.rotation.x = 0.25;
    this.hairGroup.add(bangL);

    const bangR = new THREE.Mesh(bangLGeo.clone(), this.hairMaterial);
    bangR.position.set(-0.035, 0.09, 0.08);
    bangR.rotation.z = 0.55;
    bangR.rotation.x = 0.25;
    this.hairGroup.add(bangR);

    const bandGeo = new THREE.TorusGeometry(0.032, 0.011, 12, 24);
    const bandMesh = new THREE.Mesh(bandGeo, this.outfitSecondaryMaterial);
    bandMesh.position.set(0, 0.11, -0.11);
    bandMesh.rotation.x = 0.6;
    this.hairGroup.add(bandMesh);

    this.ponytailNodes = [];
    const numNodes = 8;
    let prevY = 0.10;
    let prevZ = -0.11;

    for (let i = 0; i < numNodes; i++) {
      const radius = 0.036 * (1 - i / (numNodes + 2));
      const segGeo = new THREE.SphereGeometry(radius, 14, 14);
      segGeo.scale(0.9, 1.4, 0.9);
      const segMesh = new THREE.Mesh(segGeo, this.hairMaterial);
      const localPos = new THREE.Vector3(0, prevY - 0.048, prevZ - 0.026);
      segMesh.position.copy(localPos);
      segMesh.castShadow = true;
      this.hairGroup.add(segMesh);

      this.ponytailNodes.push({
        mesh: segMesh,
        pos: localPos.clone(),
        prevPos: localPos.clone(),
      });
      prevY -= 0.048;
      prevZ -= 0.02;
    }
  }

  private buildArms() {
    this.leftShoulderJoint = new THREE.Group();
    this.leftShoulderJoint.position.copy(this.leftShoulderOffset);
    this.spineChestGroup.add(this.leftShoulderJoint);

    const deltGeo = new THREE.SphereGeometry(0.058, 16, 16);
    const deltL = new THREE.Mesh(deltGeo, this.outfitPrimaryMaterial);
    this.leftShoulderJoint.add(deltL);

    const upperArmGeo = new THREE.CylinderGeometry(0.044, 0.038, this.upperArmLength, 16);
    upperArmGeo.translate(0, -this.upperArmLength / 2, 0);
    this.leftUpperArmMesh = new THREE.Mesh(upperArmGeo, this.skinMaterial);
    this.leftUpperArmMesh.castShadow = true;
    this.leftShoulderJoint.add(this.leftUpperArmMesh);

    this.leftElbowJoint = new THREE.Group();
    this.leftElbowJoint.position.set(0, -this.upperArmLength, 0);
    this.leftShoulderJoint.add(this.leftElbowJoint);

    const elbowCoverGeo = new THREE.SphereGeometry(0.040, 14, 14);
    const elbowL = new THREE.Mesh(elbowCoverGeo, this.outfitSecondaryMaterial);
    this.leftElbowJoint.add(elbowL);

    const forearmGeo = new THREE.CylinderGeometry(0.038, 0.032, this.forearmLength, 16);
    forearmGeo.translate(0, -this.forearmLength / 2, 0);
    this.leftForearmMesh = new THREE.Mesh(forearmGeo, this.skinMaterial);
    this.leftForearmMesh.castShadow = true;
    this.leftElbowJoint.add(this.leftForearmMesh);

    this.leftHandMesh = this.createDetailedHand();
    this.leftHandMesh.position.set(0, -this.forearmLength, 0);
    this.leftElbowJoint.add(this.leftHandMesh);

    this.rightShoulderJoint = new THREE.Group();
    this.rightShoulderJoint.position.copy(this.rightShoulderOffset);
    this.spineChestGroup.add(this.rightShoulderJoint);

    const deltR = new THREE.Mesh(deltGeo.clone(), this.outfitPrimaryMaterial);
    this.rightShoulderJoint.add(deltR);

    this.rightUpperArmMesh = new THREE.Mesh(upperArmGeo.clone(), this.skinMaterial);
    this.rightUpperArmMesh.castShadow = true;
    this.rightShoulderJoint.add(this.rightUpperArmMesh);

    this.rightElbowJoint = new THREE.Group();
    this.rightElbowJoint.position.set(0, -this.upperArmLength, 0);
    this.rightShoulderJoint.add(this.rightElbowJoint);

    const elbowR = new THREE.Mesh(elbowCoverGeo.clone(), this.outfitSecondaryMaterial);
    this.rightElbowJoint.add(elbowR);

    this.rightForearmMesh = new THREE.Mesh(forearmGeo.clone(), this.skinMaterial);
    this.rightForearmMesh.castShadow = true;
    this.rightElbowJoint.add(this.rightForearmMesh);

    this.rightHandMesh = this.createDetailedHand();
    this.rightHandMesh.position.set(0, -this.forearmLength, 0);
    this.rightElbowJoint.add(this.rightHandMesh);
  }

  private createDetailedHand(): THREE.Mesh {
    const handGroup = new THREE.Group();
    const palmGeo = new THREE.BoxGeometry(0.06, 0.07, 0.022);
    palmGeo.translate(0, -0.035, 0);
    const palmMesh = new THREE.Mesh(palmGeo, this.skinMaterial);
    handGroup.add(palmMesh);

    const cuffGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.018, 16);
    const cuffMesh = new THREE.Mesh(cuffGeo, this.metalAccentsMaterial);
    cuffMesh.position.y = 0.01;
    handGroup.add(cuffMesh);

    const fingerOffsets = [-0.02, -0.007, 0.007, 0.02];
    const fingerLengths = [0.042, 0.048, 0.045, 0.036];
    for (let f = 0; f < 4; f++) {
      const fGeo = new THREE.CylinderGeometry(0.006, 0.0045, fingerLengths[f], 8);
      fGeo.translate(0, -fingerLengths[f] / 2, 0);
      const fMesh = new THREE.Mesh(fGeo, this.skinMaterial);
      fMesh.position.set(fingerOffsets[f], -0.07, 0);
      handGroup.add(fMesh);
    }
    return handGroup as unknown as THREE.Mesh;
  }

  private buildLegs() {
    this.leftHipJoint = new THREE.Group();
    this.leftHipJoint.position.copy(this.leftHipOffset);
    this.pelvisGroup.add(this.leftHipJoint);

    const thighGeo = new THREE.CylinderGeometry(0.076, 0.058, this.thighLength, 20);
    thighGeo.translate(0, -this.thighLength / 2, 0);
    this.leftThighMesh = new THREE.Mesh(thighGeo, this.outfitPrimaryMaterial);
    this.leftThighMesh.castShadow = true;
    this.leftHipJoint.add(this.leftThighMesh);

    this.leftKneeJoint = new THREE.Group();
    this.leftKneeJoint.position.set(0, -this.thighLength, 0);
    this.leftHipJoint.add(this.leftKneeJoint);

    const kneeGeo = new THREE.SphereGeometry(0.054, 16, 16);
    const kneeL = new THREE.Mesh(kneeGeo, this.outfitSecondaryMaterial);
    this.leftKneeJoint.add(kneeL);

    const calfGeo = new THREE.CylinderGeometry(0.055, 0.040, this.calfLength, 20);
    calfGeo.translate(0, -this.calfLength / 2, 0);
    this.leftCalfMesh = new THREE.Mesh(calfGeo, this.outfitPrimaryMaterial);
    this.leftCalfMesh.castShadow = true;
    this.leftKneeJoint.add(this.leftCalfMesh);

    this.leftFootMesh = this.createCyberBoot();
    this.leftFootMesh.position.set(0, -this.calfLength, 0.035);
    this.leftKneeJoint.add(this.leftFootMesh);

    this.rightHipJoint = new THREE.Group();
    this.rightHipJoint.position.copy(this.rightHipOffset);
    this.pelvisGroup.add(this.rightHipJoint);

    this.rightThighMesh = new THREE.Mesh(thighGeo.clone(), this.outfitPrimaryMaterial);
    this.rightThighMesh.castShadow = true;
    this.rightHipJoint.add(this.rightThighMesh);

    this.rightKneeJoint = new THREE.Group();
    this.rightKneeJoint.position.set(0, -this.thighLength, 0);
    this.rightHipJoint.add(this.rightKneeJoint);

    const kneeR = new THREE.Mesh(kneeGeo.clone(), this.outfitSecondaryMaterial);
    this.rightKneeJoint.add(kneeR);

    this.rightCalfMesh = new THREE.Mesh(calfGeo.clone(), this.outfitPrimaryMaterial);
    this.rightCalfMesh.castShadow = true;
    this.rightKneeJoint.add(this.rightCalfMesh);

    this.rightFootMesh = this.createCyberBoot();
    this.rightFootMesh.position.set(0, -this.calfLength, 0.035);
    this.rightKneeJoint.add(this.rightFootMesh);
  }

  private createCyberBoot(): THREE.Mesh {
    const bootGroup = new THREE.Group();
    const upperGeo = new THREE.CylinderGeometry(0.044, 0.046, 0.09, 16);
    upperGeo.translate(0, 0.045, 0);
    const upperMesh = new THREE.Mesh(upperGeo, this.outfitSecondaryMaterial);
    bootGroup.add(upperMesh);

    const footGeo = new THREE.BoxGeometry(0.072, 0.055, 0.17);
    footGeo.translate(0, 0, 0.035);
    const footMesh = new THREE.Mesh(footGeo, this.outfitPrimaryMaterial);
    bootGroup.add(footMesh);

    const soleGeo = new THREE.BoxGeometry(0.078, 0.022, 0.18);
    soleGeo.translate(0, -0.038, 0.035);
    const soleMesh = new THREE.Mesh(soleGeo, this.metalAccentsMaterial);
    bootGroup.add(soleMesh);
    return bootGroup as unknown as THREE.Mesh;
  }

  public setFacialExpressions(expr: FacialExpressions) {
    this.currentExpressions = expr;

    if (this.activeLoadedRig) {
      applyLoadedRigExpressions(this.activeLoadedRig, expr);
      return;
    }

    // Apply to procedural faceMesh and photoReliefMesh
    const targets = [this.faceMesh, this.photoReliefMesh].filter(Boolean) as THREE.Mesh[];
    for (const mesh of targets) {
      if (!mesh.morphTargetInfluences || !mesh.morphTargetDictionary) continue;
      const dict = mesh.morphTargetDictionary;
      const infl = mesh.morphTargetInfluences;
      infl[dict['smile']] = THREE.MathUtils.clamp(expr.smile, 0, 1);
      infl[dict['mouthOpen']] = THREE.MathUtils.clamp(expr.mouthOpen, 0, 1);
      infl[dict['blinkLeft']] = THREE.MathUtils.clamp(expr.blinkLeft, 0, 1);
      infl[dict['blinkRight']] = THREE.MathUtils.clamp(expr.blinkRight, 0, 1);
      infl[dict['eyebrowArch']] = THREE.MathUtils.clamp(expr.eyebrowArch, 0, 1);
      infl[dict['surprise']] = THREE.MathUtils.clamp(expr.surprise, 0, 1);
      infl[dict['pout']] = THREE.MathUtils.clamp(expr.pout, 0, 1);
      infl[dict['smirk']] = THREE.MathUtils.clamp(expr.smirk, 0, 1);
      infl[dict['cheekPuff']] = THREE.MathUtils.clamp(expr.cheekPuff, 0, 1);
    }

    if (this.leftEyeMesh && this.rightEyeMesh) {
      const gazeYaw = expr.eyeGazeX * 0.35;
      const gazePitch = expr.eyeGazeY * 0.25;
      this.leftEyeMesh.rotation.y = Math.PI / 2 + gazeYaw;
      this.leftEyeMesh.rotation.x = gazePitch;
      this.rightEyeMesh.rotation.y = Math.PI / 2 + gazeYaw;
      this.rightEyeMesh.rotation.x = gazePitch;
    }

    if (this.mouthMesh) {
      this.mouthMesh.scale.x = 1.2 + expr.smile * 0.3 - expr.pout * 0.2;
      this.mouthMesh.scale.y = 0.65 + expr.mouthOpen * 1.2;
      this.mouthMesh.position.y = -0.052 - expr.mouthOpen * 0.02 + expr.smile * 0.008;
      this.mouthMesh.position.z = 0.102 + expr.pout * 0.02;
    }
  }

  public updateIK(ik: IKTargets) {
    this.currentIK = ik;

    if (this.activeLoadedRig) {
      if (!this.currentAppearance.playMocapAnimation) {
        applyLoadedRigIK(this.activeLoadedRig, ik);
        this.syncProxyJointsFromLoadedRig();
      }
      return;
    }

    // Procedural / Photo3D rig IK
    this.pelvisGroup.position.copy(ik.pelvis);
    this.group.updateMatrixWorld(true);

    const chestWorldQuat = new THREE.Quaternion();
    this.spineChestGroup.getWorldQuaternion(chestWorldQuat);
    const chestInv = chestWorldQuat.clone().invert();

    const pelvisWorldQuat = new THREE.Quaternion();
    this.pelvisGroup.getWorldQuaternion(pelvisWorldQuat);
    const pelvisInv = pelvisWorldQuat.clone().invert();

    const leftShoulderWorld = new THREE.Vector3();
    this.leftShoulderJoint.getWorldPosition(leftShoulderWorld);
    const leftElbowPole = leftShoulderWorld.clone().add(new THREE.Vector3(0.25, -0.1, -0.4));
    const leftArmSol = LimbIKSolver.solve(
      leftShoulderWorld,
      ik.leftHand,
      leftElbowPole,
      this.upperArmLength,
      this.forearmLength,
      false
    );
    this.leftShoulderJoint.quaternion.copy(chestInv.clone().multiply(leftArmSol.baseQuat));
    this.leftShoulderJoint.updateMatrixWorld(true);
    const shoulderWorldQuatL = new THREE.Quaternion();
    this.leftShoulderJoint.getWorldQuaternion(shoulderWorldQuatL);
    this.leftElbowJoint.quaternion.copy(shoulderWorldQuatL.clone().invert().multiply(leftArmSol.midQuat));

    const rightShoulderWorld = new THREE.Vector3();
    this.rightShoulderJoint.getWorldPosition(rightShoulderWorld);
    const rightElbowPole = rightShoulderWorld.clone().add(new THREE.Vector3(-0.25, -0.1, -0.4));
    const rightArmSol = LimbIKSolver.solve(
      rightShoulderWorld,
      ik.rightHand,
      rightElbowPole,
      this.upperArmLength,
      this.forearmLength,
      false
    );
    this.rightShoulderJoint.quaternion.copy(chestInv.clone().multiply(rightArmSol.baseQuat));
    this.rightShoulderJoint.updateMatrixWorld(true);
    const shoulderWorldQuatR = new THREE.Quaternion();
    this.rightShoulderJoint.getWorldQuaternion(shoulderWorldQuatR);
    this.rightElbowJoint.quaternion.copy(shoulderWorldQuatR.clone().invert().multiply(rightArmSol.midQuat));

    const leftHipWorld = new THREE.Vector3();
    this.leftHipJoint.getWorldPosition(leftHipWorld);
    const leftKneePole = leftHipWorld.clone().add(new THREE.Vector3(0, 0, 0.6));
    const leftLegSol = LimbIKSolver.solve(
      leftHipWorld,
      ik.leftFoot,
      leftKneePole,
      this.thighLength,
      this.calfLength,
      true
    );
    this.leftHipJoint.quaternion.copy(pelvisInv.clone().multiply(leftLegSol.baseQuat));
    this.leftHipJoint.updateMatrixWorld(true);
    const hipWorldQuatL = new THREE.Quaternion();
    this.leftHipJoint.getWorldQuaternion(hipWorldQuatL);
    this.leftKneeJoint.quaternion.copy(hipWorldQuatL.clone().invert().multiply(leftLegSol.midQuat));

    const rightHipWorld = new THREE.Vector3();
    this.rightHipJoint.getWorldPosition(rightHipWorld);
    const rightKneePole = rightHipWorld.clone().add(new THREE.Vector3(0, 0, 0.6));
    const rightLegSol = LimbIKSolver.solve(
      rightHipWorld,
      ik.rightFoot,
      rightKneePole,
      this.thighLength,
      this.calfLength,
      true
    );
    this.rightHipJoint.quaternion.copy(pelvisInv.clone().multiply(rightLegSol.baseQuat));
    this.rightHipJoint.updateMatrixWorld(true);
    const hipWorldQuatR = new THREE.Quaternion();
    this.rightHipJoint.getWorldQuaternion(hipWorldQuatR);
    this.rightKneeJoint.quaternion.copy(hipWorldQuatR.clone().invert().multiply(rightLegSol.midQuat));

    const headWorld = new THREE.Vector3();
    this.headGroup.getWorldPosition(headWorld);
    const lookEuler = LimbIKSolver.solveHeadLook(headWorld, ik.headLook);
    this.headGroup.rotation.copy(lookEuler);
  }

  public updateHairPhysics(delta: number, windSpeed: number, windAngle: number) {
    this.windTime += delta * (1.5 + windSpeed * 2.5);

    if (this.activeLoadedRig) {
      updateLoadedRigHairPhysics(this.activeLoadedRig, this.windTime, windSpeed, windAngle);
      return;
    }

    if (!this.ponytailNodes.length) return;
    const windDir = new THREE.Vector3(Math.cos(windAngle), 0.1, Math.sin(windAngle)).normalize();
    const gust =
      (Math.sin(this.windTime * 2.8) * 0.4 + Math.sin(this.windTime * 5.2) * 0.25 + 0.6) *
      windSpeed;
    const gravity = new THREE.Vector3(0, -9.8 * 0.05, 0);
    const windForce = windDir.clone().multiplyScalar(gust * 0.04);
    const force = gravity.add(windForce);
    const rootPos = new THREE.Vector3(0, 0.06, -0.11);

    for (let i = 0; i < this.ponytailNodes.length; i++) {
      const node = this.ponytailNodes[i];
      const prev = node.prevPos.clone();
      const curr = node.pos.clone();
      const velocity = curr.clone().sub(prev).multiplyScalar(0.88);
      const nextPos = curr.clone().add(velocity).add(force);
      node.prevPos.copy(curr);

      const targetAnchor = i === 0 ? rootPos : this.ponytailNodes[i - 1].pos;
      const segLength = 0.05;
      const offset = nextPos.clone().sub(targetAnchor);
      if (offset.length() > segLength) offset.setLength(segLength);
      nextPos.copy(targetAnchor).add(offset);

      if (nextPos.length() < 0.125) nextPos.setLength(0.127);
      node.pos.copy(nextPos);
      node.mesh.position.copy(node.pos);
    }
  }

  public updateAppearance(app: CharacterAppearance) {
    const prevType = this.currentModelType;
    const prevMocap = this.currentAppearance.playMocapAnimation;
    this.currentAppearance = app;

    if (app.modelType !== prevType) {
      this.switchModelType(app.modelType);
      return;
    }

    if (app.playMocapAnimation !== prevMocap) {
      this.setMocapAnimation(app.playMocapAnimation);
    }

    if (app.modelType === 'photo_3d') {
      this.rebuildPhoto3DMesh();
    }

    if (this.activeLoadedRig) {
      updateLoadedRigAppearance(this.activeLoadedRig, app);
    }

    this.skinMaterial.color.set(app.skinTone);
    this.skinMaterial.roughness = app.skinRoughness;
    this.skinMaterial.sheen = app.skinSheen;

    this.lipMaterial.color.set(app.lipColor);
    this.lipMaterial.clearcoat = app.lipGloss;

    this.hairMaterial.color.set(app.hairColor);
    this.hairMaterial.roughness = app.hairRoughness;
    this.hairMaterial.metalness = app.hairMetallic;

    this.outfitPrimaryMaterial.color.set(app.outfitColorPrimary);
    this.outfitPrimaryMaterial.roughness = app.outfitRoughness;
    this.outfitPrimaryMaterial.metalness = app.outfitMetallic;

    this.outfitSecondaryMaterial.color.set(app.outfitColorSecondary);

    this.glowMaterial.color.set(app.glowColor);
    this.glowMaterial.emissive.set(app.glowColor);
    this.glowMaterial.emissiveIntensity = app.glowAccents ? 1.6 : 0.0;

    const newIris = createIrisTexture(app.eyeColor);
    this.eyeMaterial.map = newIris;
    this.eyeMaterial.needsUpdate = true;
  }
}
