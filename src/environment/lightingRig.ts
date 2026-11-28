import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EnvironmentPresetName, LightingConfig } from '../types/character';
import { createFloorGridTexture, createSoftContactShadowTexture } from '../character/proceduralTextures';

export interface EnvironmentPresetData {
  name: string;
  keyColor: string;
  fillColor: string;
  rimColor: string;
  groundColor: string;
  skyColor: string;
  fogColor: string;
  fogDensity: number;
  exposure: number;
  keyIntensity: number;
  fillIntensity: number;
  rimIntensity: number;
  elevation: number;
  azimuth: number;
}

export const ENVIRONMENT_PRESETS: Record<EnvironmentPresetName, EnvironmentPresetData> = {
  cyber_neon: {
    name: 'Cyber Neon City',
    keyColor: '#00e5ff',
    fillColor: '#9c27b0',
    rimColor: '#ff007f',
    groundColor: '#050811',
    skyColor: '#0a192f',
    fogColor: '#070913',
    fogDensity: 0.035,
    exposure: 1.15,
    keyIntensity: 2.2,
    fillIntensity: 1.2,
    rimIntensity: 3.5,
    elevation: 35,
    azimuth: 45,
  },
  golden_hour: {
    name: 'Golden Hour Sunset',
    keyColor: '#ffaa44',
    fillColor: '#4a154b',
    rimColor: '#ffdd88',
    groundColor: '#1a0d00',
    skyColor: '#ff7733',
    fogColor: '#1a0d14',
    fogDensity: 0.025,
    exposure: 1.2,
    keyIntensity: 2.8,
    fillIntensity: 1.0,
    rimIntensity: 2.6,
    elevation: 20,
    azimuth: -40,
  },
  sci_fi_studio: {
    name: 'Sci-Fi Clean Studio',
    keyColor: '#f0f5ff',
    fillColor: '#607d8b',
    rimColor: '#80d8ff',
    groundColor: '#101318',
    skyColor: '#cfd8dc',
    fogColor: '#0e1117',
    fogDensity: 0.02,
    exposure: 1.1,
    keyIntensity: 2.4,
    fillIntensity: 1.4,
    rimIntensity: 2.0,
    elevation: 50,
    azimuth: 30,
  },
  noir_dramatic: {
    name: 'Moody Noir',
    keyColor: '#ffffff',
    fillColor: '#1a1f2c',
    rimColor: '#8899aa',
    groundColor: '#020305',
    skyColor: '#0c0f14',
    fogColor: '#05070a',
    fogDensity: 0.045,
    exposure: 1.0,
    keyIntensity: 3.2,
    fillIntensity: 0.4,
    rimIntensity: 2.8,
    elevation: 65,
    azimuth: 80,
  },
  emerald_garden: {
    name: 'Emerald Cyber Garden',
    keyColor: '#f4ffcc',
    fillColor: '#004d40',
    rimColor: '#00e676',
    groundColor: '#021812',
    skyColor: '#26a69a',
    fogColor: '#04140f',
    fogDensity: 0.03,
    exposure: 1.15,
    keyIntensity: 2.5,
    fillIntensity: 1.3,
    rimIntensity: 2.9,
    elevation: 40,
    azimuth: -60,
  },
};

export class LightingRig {
  public scene: THREE.Scene;
  public renderer: THREE.WebGLRenderer;
  
  // Lights
  public keyLight!: THREE.DirectionalLight;
  public fillLight!: THREE.HemisphereLight;
  public rimLightLeft!: THREE.DirectionalLight;
  public rimLightRight!: THREE.DirectionalLight;
  public softBackLight!: THREE.PointLight;

  // Floor & Shadow Ground
  public floorMesh!: THREE.Mesh;
  public contactShadowMesh!: THREE.Mesh;

  private currentPreset: EnvironmentPresetData;
  private isSoftwareGl: boolean;

  constructor(scene: THREE.Scene, renderer: THREE.WebGLRenderer, isSoftwareGl: boolean) {
    this.scene = scene;
    this.renderer = renderer;
    this.isSoftwareGl = isSoftwareGl;
    this.currentPreset = ENVIRONMENT_PRESETS.cyber_neon;

    this.initStudioEnvironment();
    this.initLights();
    this.initFloor();
  }

  private initStudioEnvironment() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = envTexture;
    pmrem.dispose();
  }

  private initLights() {
    // 1. Key Light with high-quality soft shadows
    this.keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    this.keyLight.castShadow = !this.isSoftwareGl;
    if (!this.isSoftwareGl) {
      this.keyLight.shadow.mapSize.width = 2048;
      this.keyLight.shadow.mapSize.height = 2048;
      this.keyLight.shadow.camera.near = 0.5;
      this.keyLight.shadow.camera.far = 15;
      this.keyLight.shadow.camera.left = -1.5;
      this.keyLight.shadow.camera.right = 1.5;
      this.keyLight.shadow.camera.top = 2.5;
      this.keyLight.shadow.camera.bottom = -0.5;
      this.keyLight.shadow.bias = -0.0005;
      this.keyLight.shadow.normalBias = 0.02;
    }
    this.scene.add(this.keyLight);

    // 2. Cool/Warm Sky & Ground Fill (HemisphereLight)
    this.fillLight = new THREE.HemisphereLight(0x607d8b, 0x050811, 1.2);
    this.scene.add(this.fillLight);

    // 3. Rim Lights (Back-Left & Back-Right) for hair edge separation & silhouette highlights
    this.rimLightLeft = new THREE.DirectionalLight(0xff007f, 2.5);
    this.rimLightLeft.position.set(2.5, 2.5, -2.5);
    this.scene.add(this.rimLightLeft);

    this.rimLightRight = new THREE.DirectionalLight(0x00e5ff, 2.5);
    this.rimLightRight.position.set(-2.5, 2.2, -2.2);
    this.scene.add(this.rimLightRight);

    // 4. Subtle center backlight
    this.softBackLight = new THREE.PointLight(0xffffff, 1.0, 6, 1.5);
    this.softBackLight.position.set(0, 1.2, -1.8);
    this.scene.add(this.softBackLight);

    // 5. Scene Fog matching horizon
    this.scene.fog = new THREE.FogExp2(0x070913, 0.035);

    this.applyPreset('cyber_neon');
  }

  private initFloor() {
    // Ground Studio Floor with circular futuristic markings
    const floorGeo = new THREE.CircleGeometry(10, 64);
    const floorTex = createFloorGridTexture();
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.45,
      metalness: 0.6,
      depthWrite: true,
    });
    this.floorMesh = new THREE.Mesh(floorGeo, floorMat);
    this.floorMesh.rotation.x = -Math.PI / 2;
    this.floorMesh.position.y = 0;
    this.floorMesh.receiveShadow = !this.isSoftwareGl;
    this.scene.add(this.floorMesh);

    // Soft Contact Shadow grounding mesh right under the character's feet
    const shadowGeo = new THREE.PlaneGeometry(1.6, 1.6);
    const shadowTex = createSoftContactShadowTexture();
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    this.contactShadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    this.contactShadowMesh.rotation.x = -Math.PI / 2;
    this.contactShadowMesh.position.set(0, 0.005, 0); // Offset by 0.005 to prevent Z-fighting
    this.scene.add(this.contactShadowMesh);
  }

  public applyPreset(presetKey: EnvironmentPresetName) {
    const data = ENVIRONMENT_PRESETS[presetKey];
    if (!data) return;
    this.currentPreset = data;

    this.renderer.toneMappingExposure = data.exposure;

    // Key light
    this.keyLight.color.set(data.keyColor);
    this.keyLight.intensity = data.keyIntensity;

    // Position key light from elevation and azimuth angles
    const radElev = THREE.MathUtils.degToRad(data.elevation);
    const radAzim = THREE.MathUtils.degToRad(data.azimuth);
    const radius = 5.0;
    const x = radius * Math.cos(radElev) * Math.sin(radAzim);
    const y = radius * Math.sin(radElev);
    const z = radius * Math.cos(radElev) * Math.cos(radAzim);
    this.keyLight.position.set(x, y, z);
    this.keyLight.target.position.set(0, 1.0, 0);
    this.scene.add(this.keyLight.target);

    // Fill light
    this.fillLight.color.set(data.skyColor);
    this.fillLight.groundColor.set(data.groundColor);
    this.fillLight.intensity = data.fillIntensity;

    // Rim lights
    this.rimLightLeft.color.set(data.rimColor);
    this.rimLightLeft.intensity = data.rimIntensity;

    this.rimLightRight.color.set(data.keyColor);
    this.rimLightRight.intensity = data.rimIntensity * 0.75;

    // Fog & Background
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.set(data.fogColor);
      this.scene.fog.density = data.fogDensity;
    }
    this.scene.background = new THREE.Color(data.fogColor);
  }

  /**
   * Adapts the lighting dynamically in response to camera angle and position,
   * preserving dramatic contours, skin subsurface glow, and hair specular sheen.
   */
  public updateAdaptiveLighting(camera: THREE.Camera, enabled: boolean) {
    if (!enabled) return;

    // Camera azimuth angle
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);

    // Adjust rim light intensity as camera swings to backlight or front
    const facingRatio = Math.abs(camDir.z); // 1 when viewing front/back, 0 from sides
    const adaptiveRimMult = 0.8 + 0.6 * (1 - facingRatio);

    this.rimLightLeft.intensity = this.currentPreset.rimIntensity * adaptiveRimMult;
    this.rimLightRight.intensity = this.currentPreset.rimIntensity * 0.85 * adaptiveRimMult;
  }

  public updateManualConfig(cfg: LightingConfig) {
    this.renderer.toneMappingExposure = cfg.exposure;
    this.keyLight.intensity = cfg.keyIntensity;
    this.fillLight.intensity = cfg.fillIntensity;
    this.rimLightLeft.intensity = cfg.rimIntensity;
    this.rimLightRight.intensity = cfg.rimIntensity * 0.8;

    const radElev = THREE.MathUtils.degToRad(cfg.lightElevation);
    const radAzim = THREE.MathUtils.degToRad(cfg.lightAzimuth);
    const radius = 5.0;
    this.keyLight.position.set(
      radius * Math.cos(radElev) * Math.sin(radAzim),
      radius * Math.sin(radElev),
      radius * Math.cos(radElev) * Math.cos(radAzim)
    );
  }
}
