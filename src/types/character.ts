import * as THREE from 'three';

export type CharacterModelType =
  | 'real_human'
  | 'anime_character'
  | 'photo_3d'
  | 'procedural_sculpt';

export type PhotoPresetType =
  | 'human_portrait'
  | 'anime_portrait'
  | 'cyber_portrait';

export interface FacialExpressions {
  smile: number;
  mouthOpen: number;
  blinkLeft: number;
  blinkRight: number;
  eyebrowArch: number;
  surprise: number;
  pout: number;
  smirk: number;
  cheekPuff: number;
  eyeGazeX: number;
  eyeGazeY: number;
}

export interface CharacterAppearance {
  modelType: CharacterModelType;
  photoPreset: PhotoPresetType;
  customPhotoUrl: string | null;
  photoDepthStrength: number;
  playMocapAnimation: boolean;
  wearHoodie: boolean;
  wearCap: boolean;
  hoodieColor: string;
  capColor: string;
  animeRealismBoost: boolean;
  skinTone: string; // hex
  skinRoughness: number;
  skinSheen: number;
  eyeColor: string; // hex
  lipColor: string; // hex
  lipGloss: number;
  hairStyle: 'high_ponytail' | 'cyber_bob' | 'flowing_twin';
  hairColor: string; // hex
  hairRoughness: number;
  hairMetallic: number;
  outfitColorPrimary: string;
  outfitColorSecondary: string;
  outfitMetallic: number;
  outfitRoughness: number;
  glowAccents: boolean;
  glowColor: string;
}

export interface IKTargets {
  leftHand: THREE.Vector3;
  rightHand: THREE.Vector3;
  leftFoot: THREE.Vector3;
  rightFoot: THREE.Vector3;
  headLook: THREE.Vector3;
  pelvis: THREE.Vector3;
}

export type PosePresetName = 
  | 't_pose'
  | 'relaxed_stand'
  | 'fashion_model'
  | 'action_hero'
  | 'martial_arts'
  | 'zen_meditation'
  | 'walking_stride';

export type EnvironmentPresetName = 
  | 'cyber_neon'
  | 'golden_hour'
  | 'sci_fi_studio'
  | 'noir_dramatic'
  | 'emerald_garden';

export interface LightingConfig {
  preset: EnvironmentPresetName;
  exposure: number;
  keyIntensity: number;
  fillIntensity: number;
  rimIntensity: number;
  lightElevation: number;
  lightAzimuth: number;
  ambientColor: string;
  keyColor: string;
  rimColor: string;
  enableDynamicAdaptive: boolean;
}

export interface PhysicsConfig {
  windSpeed: number;
  windAngle: number;
  hairPhysics: boolean;
  gravity: number;
  showCollisionWireframes: boolean;
}
