import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  CharacterAppearance,
  CharacterModelType,
  FacialExpressions,
  IKTargets,
  LightingConfig,
  PhysicsConfig,
  PosePresetName,
} from '../types/character';
import { CharacterModel } from '../character/characterModel';
import { LightingRig } from '../environment/lightingRig';
import { PhysicsWorld } from '../physics/physicsWorld';
import { IKGizmos, GizmoDragEvent } from '../character/ikGizmos';
import { POSE_PRESETS } from '../character/posePresets';
import { exportCharacterToGLB } from '../utils/gltfExporter';
import { ControlDock } from './ControlDock';
import { Camera } from 'lucide-react';

export const SceneViewport: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  // Character & Scene State — Defaults to Elara (Anime Heroine 3D Reference Outfit & Hair)
  const [appearance, setAppearance] = useState<CharacterAppearance>({
    modelType: 'anime_character',
    photoPreset: 'human_portrait',
    customPhotoUrl: null,
    photoDepthStrength: 0.14,
    playMocapAnimation: false,
    wearHoodie: true,
    wearCap: false,
    hoodieColor: '#2b4562',
    capColor: '#243b54',
    animeRealismBoost: true,
    skinTone: '#ffdcc8',
    skinRoughness: 0.46,
    skinSheen: 0.45,
    eyeColor: '#5b82ab',
    lipColor: '#c93a55',
    lipGloss: 0.65,
    hairStyle: 'cyber_bob',
    hairColor: '#b6c5db',
    hairRoughness: 0.34,
    hairMetallic: 0.1,
    outfitColorPrimary: '#2b4562',
    outfitColorSecondary: '#4a6988',
    outfitMetallic: 0.15,
    outfitRoughness: 0.62,
    glowAccents: true,
    glowColor: '#93c5fd',
  });

  const [activePose, setActivePose] = useState<PosePresetName>('relaxed_stand');
  const [ikTargets, setIkTargets] = useState<IKTargets>(POSE_PRESETS.relaxed_stand.targets);

  const [expressions, setExpressions] = useState<FacialExpressions>({
    smile: 0.15,
    mouthOpen: 0.0,
    blinkLeft: 0.0,
    blinkRight: 0.0,
    eyebrowArch: 0.05,
    surprise: 0.0,
    pout: 0.0,
    smirk: 0.0,
    cheekPuff: 0.0,
    eyeGazeX: 0.0,
    eyeGazeY: 0.0,
  });

  const [lighting, setLighting] = useState<LightingConfig>({
    preset: 'sci_fi_studio',
    exposure: 1.15,
    keyIntensity: 2.5,
    fillIntensity: 1.5,
    rimIntensity: 2.2,
    lightElevation: 45,
    lightAzimuth: 30,
    ambientColor: '#0e1117',
    keyColor: '#f0f5ff',
    rimColor: '#80d8ff',
    enableDynamicAdaptive: true,
  });

  const [physics, setPhysics] = useState<PhysicsConfig>({
    windSpeed: 0.6,
    windAngle: 0.5,
    hairPhysics: true,
    gravity: -9.82,
    showCollisionWireframes: false,
  });

  const [showGizmos, setShowGizmos] = useState<boolean>(false);
  const [autoBreathing, setAutoBreathing] = useState<boolean>(true);
  const [wireframe, setWireframe] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('Loading Elara — Anime Heroine 3D...');

  // Internal Three.js references
  const refs = useRef<{
    renderer?: THREE.WebGLRenderer;
    scene?: THREE.Scene;
    camera?: THREE.PerspectiveCamera;
    controls?: OrbitControls;
    character?: CharacterModel;
    lightingRig?: LightingRig;
    physicsWorld?: PhysicsWorld;
    ikGizmos?: IKGizmos;
    clock?: THREE.Clock;
    isSoftwareGl?: boolean;
    cameraTargetPos?: THREE.Vector3;
    cameraLookAtTarget?: THREE.Vector3;
  }>({});

  const stateRef = useRef({
    appearance,
    expressions,
    ikTargets,
    lighting,
    physics,
    autoBreathing,
    wireframe,
  });
  stateRef.current = {
    appearance,
    expressions,
    ikTargets,
    lighting,
    physics,
    autoBreathing,
    wireframe,
  };

  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();
    refs.current.isSoftwareGl = isSoftwareGl;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    refs.current.scene = scene;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 50);
    camera.position.set(0, 0.96, 3.05);
    refs.current.camera = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = lighting.exposure;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.appendChild(renderer.domElement);
    refs.current.renderer = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.05;
    controls.target.set(0, 0.68, 0);
    controls.minDistance = 0.45;
    controls.maxDistance = 6.0;
    controls.maxPolarAngle = Math.PI / 2 + 0.02;
    refs.current.controls = controls;

    const lightingRig = new LightingRig(scene, renderer, isSoftwareGl);
    lightingRig.applyPreset('sci_fi_studio');
    refs.current.lightingRig = lightingRig;

    const character = new CharacterModel(stateRef.current.appearance, (readyLabel) => {
      setStatusMessage(readyLabel);
    });
    scene.add(character.group);
    refs.current.character = character;
    character.updateIK(stateRef.current.ikTargets);
    character.setFacialExpressions(stateRef.current.expressions);

    const physicsWorld = new PhysicsWorld(scene);
    physicsWorld.setupCharacterColliders();
    refs.current.physicsWorld = physicsWorld;

    const ikGizmos = new IKGizmos(camera, renderer.domElement);
    scene.add(ikGizmos.group);
    ikGizmos.updatePositions(stateRef.current.ikTargets);
    ikGizmos.setVisible(showGizmos);
    refs.current.ikGizmos = ikGizmos;

    ikGizmos.onDragStartCallback = () => {
      controls.enabled = false;
    };
    ikGizmos.onDragEndCallback = () => {
      controls.enabled = true;
    };
    ikGizmos.onDragCallback = (e: GizmoDragEvent) => {
      const current = { ...stateRef.current.ikTargets };
      current[e.key] = e.position.clone();
      setIkTargets(current);
      character.updateIK(current);
      ikGizmos.updatePositions(current);
    };

    const clock = new THREE.Clock();
    refs.current.clock = clock;

    let frameId = 0;
    let breathTime = 0;
    let blinkTimer = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      const delta = clock.getDelta();
      const state = stateRef.current;

      if (refs.current.cameraTargetPos && refs.current.cameraLookAtTarget) {
        camera.position.lerp(refs.current.cameraTargetPos, 0.12);
        controls.target.lerp(refs.current.cameraLookAtTarget, 0.12);
        if (camera.position.distanceTo(refs.current.cameraTargetPos) < 0.01) {
          refs.current.cameraTargetPos = undefined;
          refs.current.cameraLookAtTarget = undefined;
        }
      }

      // Advance motion-capture animation if active
      character.updateAnimation(delta);

      // Natural breathing & micro-blink simulation
      if (state.autoBreathing) {
        breathTime += delta * 1.8;
        const breathRise = Math.sin(breathTime) * 0.012;
        character.spineChestGroup.scale.set(1 + breathRise * 0.5, 1 + breathRise, 1 + breathRise * 0.8);

        blinkTimer += delta;
        if (blinkTimer > 3.5) {
          const blinkProgress = (blinkTimer - 3.5) / 0.2;
          if (blinkProgress <= 1.0) {
            const blinkValue = Math.sin(blinkProgress * Math.PI);
            character.setFacialExpressions({
              ...state.expressions,
              blinkLeft: Math.max(state.expressions.blinkLeft, blinkValue),
              blinkRight: Math.max(state.expressions.blinkRight, blinkValue),
            });
          } else {
            blinkTimer = Math.random() * 0.8;
            character.setFacialExpressions(state.expressions);
          }
        }
      }

      if (state.physics.hairPhysics) {
        character.updateHairPhysics(delta, state.physics.windSpeed, state.physics.windAngle);
      }

      physicsWorld.updateCharacterColliders(character);
      physicsWorld.step(delta);

      lightingRig.updateAdaptiveLighting(camera, state.lighting.enableDynamicAdaptive);

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    const handleResize = () => {
      if (!mountRef.current) return;
      const newWidth = mountRef.current.clientWidth;
      const newHeight = mountRef.current.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleUpdateAppearance = useCallback((app: CharacterAppearance) => {
    setAppearance(app);
    refs.current.character?.updateAppearance(app);
  }, []);

  const handleUploadFile = useCallback(
    (file: File) => {
      const lower = file.name.toLowerCase();
      const url = URL.createObjectURL(file);

      if (lower.endsWith('.glb') || lower.endsWith('.gltf') || lower.endsWith('.vrm')) {
        setStatusMessage(`Loading 3D model ${file.name}...`);
        const nextApp: CharacterAppearance = {
          ...stateRef.current.appearance,
          modelType: 'real_human',
          playMocapAnimation: false,
        };
        setAppearance(nextApp);
        refs.current.character?.switchModelType('real_human', url);
      } else {
        // Image file (.png, .jpg, .webp) -> switch to Photo-to-3D Relief Mode
        setStatusMessage(`Converting picture ${file.name} to 3D Relief Model...`);
        const nextApp: CharacterAppearance = {
          ...stateRef.current.appearance,
          modelType: 'photo_3d',
          customPhotoUrl: url,
          playMocapAnimation: false,
        };
        setAppearance(nextApp);
        refs.current.character?.updateAppearance(nextApp);
      }
    },
    []
  );

  const handleUpdateExpressions = useCallback((expr: FacialExpressions) => {
    setExpressions(expr);
    refs.current.character?.setFacialExpressions(expr);
  }, []);

  const handleUpdateIKTargets = useCallback((targets: IKTargets) => {
    setIkTargets(targets);
    refs.current.character?.updateIK(targets);
    refs.current.ikGizmos?.updatePositions(targets);
  }, []);

  const handleApplyPosePreset = useCallback((presetName: PosePresetName) => {
    setActivePose(presetName);
    const preset = POSE_PRESETS[presetName];
    if (preset) {
      setIkTargets(preset.targets);
      refs.current.character?.updateIK(preset.targets);
      refs.current.ikGizmos?.updatePositions(preset.targets);
      setStatusMessage(`Pose: ${preset.name}`);
    }
  }, []);

  const handleUpdateLighting = useCallback((cfg: LightingConfig) => {
    setLighting(cfg);
    if (refs.current.lightingRig) {
      refs.current.lightingRig.applyPreset(cfg.preset);
      refs.current.lightingRig.updateManualConfig(cfg);
    }
  }, []);

  const handleUpdatePhysics = useCallback((phys: PhysicsConfig) => {
    setPhysics(phys);
    refs.current.physicsWorld?.setDebugVisible(phys.showCollisionWireframes);
  }, []);

  const handleToggleGizmos = useCallback((val: boolean) => {
    setShowGizmos(val);
    refs.current.ikGizmos?.setVisible(val);
  }, []);

  const handleLaunchProp = useCallback((type: 'sphere' | 'box') => {
    if (!refs.current.physicsWorld || !refs.current.camera) return;
    const cam = refs.current.camera;
    const camPos = cam.position.clone();
    const target = new THREE.Vector3(
      (Math.random() - 0.5) * 0.25,
      1.1 + (Math.random() - 0.5) * 0.35,
      (Math.random() - 0.5) * 0.15
    );
    const dir = target.sub(camPos).normalize();
    refs.current.physicsWorld.launchProp(camPos.clone().addScaledVector(dir, 0.4), dir, 8.5, type);
    setStatusMessage(`Kinetic ${type} launched with collision response`);
  }, []);

  const handleClearProps = useCallback(() => {
    refs.current.physicsWorld?.clearProps();
    setStatusMessage('Physics props cleared');
  }, []);

  const handleSetCameraPreset = useCallback(
    (preset: 'face' | 'full' | 'side' | 'back' | 'top' | 'belt') => {
    if (!refs.current.camera || !refs.current.controls) return;
    let pos = new THREE.Vector3(0, 0.96, 3.05);
    let look = new THREE.Vector3(0, 0.68, 0);
    switch (preset) {
      case 'belt':
        pos = new THREE.Vector3(0, 0.94, 0.60);
        look = new THREE.Vector3(0, 0.91, 0);
        setStatusMessage('View: Elara Overlapping Dual Waist Belts, Pouch & Compass');
        break;
      case 'face':
        pos = new THREE.Vector3(0, 1.44, 0.62);
        look = new THREE.Vector3(0, 1.42, 0);
        setStatusMessage('View: Elara Face & Hood Close-up');
        break;
      case 'full':
        pos = new THREE.Vector3(0, 0.96, 3.05);
        look = new THREE.Vector3(0, 0.68, 0);
        setStatusMessage('View: Elara Front Turnaround');
        break;
      case 'side':
        pos = new THREE.Vector3(2.85, 0.96, 0.05);
        look = new THREE.Vector3(0, 0.68, 0);
        setStatusMessage('View: Elara Side Profile');
        break;
      case 'back':
        pos = new THREE.Vector3(0, 0.96, -3.05);
        look = new THREE.Vector3(0, 0.68, 0);
        setStatusMessage('View: Elara Back Turnaround');
        break;
      case 'top':
        pos = new THREE.Vector3(0, 3.2, 1.6);
        look = new THREE.Vector3(0, 0.85, 0);
        setStatusMessage('View: Aerial Studio Angle');
        break;
    }
    refs.current.cameraTargetPos = undefined;
    refs.current.cameraLookAtTarget = undefined;
    refs.current.camera.position.copy(pos);
    refs.current.controls.target.copy(look);
    refs.current.controls.update();
  }, []);

  const handleToggleWireframe = useCallback((val: boolean) => {
    setWireframe(val);
    if (!refs.current.character) return;
    refs.current.character.group.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach((m) => (m.wireframe = val));
        } else {
          child.material.wireframe = val;
        }
      }
    });
  }, []);

  const handleExportGLTF = useCallback(async () => {
    if (!refs.current.character) return;
    try {
      setStatusMessage('Preparing GLTF/GLB export...');
      await exportCharacterToGLB(refs.current.character.group, 'AURA_Female_Character.glb');
      setStatusMessage('Export complete! Download started');
    } catch (err) {
      console.error(err);
      setStatusMessage('Export failed');
    }
  }, []);

  const handleTakeSnapshot = useCallback(() => {
    if (!refs.current.renderer || !refs.current.scene || !refs.current.camera) return;
    refs.current.renderer.render(refs.current.scene, refs.current.camera);
    const dataUrl = refs.current.renderer.domElement.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `AURA_3D_${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
    setStatusMessage('Snapshot captured and downloaded');
  }, []);

  return (
    <div className="relative w-full h-screen bg-neutral-950 overflow-hidden font-sans">
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* Top Header Overlay with Elara Heroine Studio branding & quick view tools */}
      <header className="absolute top-4 left-4 right-4 z-20 pointer-events-none select-none flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 pointer-events-auto">
          <div className="bg-neutral-950/90 px-3.5 py-2 rounded-xl border border-neutral-800/80 shadow-xl flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-fuchsia-400 animate-pulse" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold tracking-tight text-white">ELARA 3D</h1>
                <span className="text-[10px] uppercase font-semibold tracking-wider px-1.5 py-0.5 rounded bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30">
                  Anime Heroine 3D Studio
                </span>
              </div>
              <p className="text-[11px] text-neutral-400">
                Overlapping Dual Waist Belts • Pouch & Compass • 6-Panel Cap • VRM Hair Physics & IK
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center px-3 py-1.5 rounded-lg bg-neutral-900/90 border border-neutral-800 text-[11px] text-cyan-300 font-medium">
            <span>{statusMessage}</span>
          </div>
        </div>

        {/* Quick Elara View & Outfit Toggles */}
        <div className="flex items-center gap-1.5 bg-neutral-950/90 p-1.5 rounded-xl border border-neutral-800 shadow-xl pointer-events-auto">
          <button
            onClick={() => {
              const next = { ...appearance, wearCap: !appearance.wearCap };
              handleUpdateAppearance(next);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              appearance.wearCap
                ? 'bg-cyan-500 text-neutral-950 shadow'
                : 'text-neutral-300 hover:text-white hover:bg-neutral-800'
            }`}
          >
            {appearance.wearCap ? '✓ Cap: ON' : 'Cap: OFF'}
          </button>
          <button
            onClick={() => handleSetCameraPreset('belt')}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 transition-all"
          >
            Waist Belt Focus
          </button>
          <button
            onClick={() => handleSetCameraPreset('face')}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-neutral-300 hover:text-white hover:bg-neutral-800 transition-all"
          >
            Face
          </button>
          <button
            onClick={() => handleSetCameraPreset('full')}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-neutral-300 hover:text-white hover:bg-neutral-800 transition-all"
          >
            Turnaround
          </button>
          <button
            onClick={handleTakeSnapshot}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-neutral-800 text-neutral-200 hover:bg-neutral-700 hover:text-white transition-all flex items-center gap-1"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Snapshot</span>
          </button>
        </div>
      </header>

      <ControlDock
        appearance={appearance}
        onUpdateAppearance={handleUpdateAppearance}
        onUploadFile={handleUploadFile}
        expressions={expressions}
        onUpdateExpressions={handleUpdateExpressions}
        ikTargets={ikTargets}
        onUpdateIKTargets={handleUpdateIKTargets}
        onApplyPosePreset={handleApplyPosePreset}
        activePose={activePose}
        lighting={lighting}
        onUpdateLighting={handleUpdateLighting}
        physics={physics}
        onUpdatePhysics={handleUpdatePhysics}
        showGizmos={showGizmos}
        onToggleGizmos={handleToggleGizmos}
        autoBreathing={autoBreathing}
        onToggleAutoBreathing={setAutoBreathing}
        onLaunchProp={handleLaunchProp}
        onClearProps={handleClearProps}
        onExportGLTF={handleExportGLTF}
        onTakeSnapshot={handleTakeSnapshot}
        onSetCameraPreset={handleSetCameraPreset}
        wireframe={wireframe}
        onToggleWireframe={handleToggleWireframe}
      />
    </div>
  );
};
