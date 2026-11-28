import React, { useState, useRef } from 'react';
import {
  CharacterAppearance,
  CharacterModelType,
  FacialExpressions,
  IKTargets,
  LightingConfig,
  PhysicsConfig,
  PosePresetName,
  EnvironmentPresetName,
  PhotoPresetType,
} from '../types/character';
import { POSE_PRESETS } from '../character/posePresets';
import { ENVIRONMENT_PRESETS } from '../environment/lightingRig';
import { soundEngine } from '../utils/audioSynth';
import {
  Sparkles,
  User,
  Smile,
  Palette,
  Sun,
  Atom,
  Download,
  ChevronDown,
  ChevronUp,
  Camera,
  RotateCcw,
  Upload,
  Wind,
  Play,
  Square,
  Image as ImageIcon,
} from 'lucide-react';

interface ControlDockProps {
  appearance: CharacterAppearance;
  onUpdateAppearance: (app: CharacterAppearance) => void;
  onUploadFile: (file: File) => void;
  expressions: FacialExpressions;
  onUpdateExpressions: (expr: FacialExpressions) => void;
  ikTargets: IKTargets;
  onUpdateIKTargets: (ik: IKTargets) => void;
  onApplyPosePreset: (presetName: PosePresetName) => void;
  activePose: PosePresetName;
  lighting: LightingConfig;
  onUpdateLighting: (cfg: LightingConfig) => void;
  physics: PhysicsConfig;
  onUpdatePhysics: (phys: PhysicsConfig) => void;
  showGizmos: boolean;
  onToggleGizmos: (val: boolean) => void;
  autoBreathing: boolean;
  onToggleAutoBreathing: (val: boolean) => void;
  onLaunchProp: (type: 'sphere' | 'box') => void;
  onClearProps: () => void;
  onExportGLTF: () => void;
  onTakeSnapshot: () => void;
  onSetCameraPreset: (preset: 'face' | 'full' | 'side' | 'back' | 'top' | 'belt') => void;
  wireframe: boolean;
  onToggleWireframe: (val: boolean) => void;
}

type TabType = 'heroine' | 'pose' | 'face' | 'style' | 'light' | 'physics' | 'export';

export const ControlDock: React.FC<ControlDockProps> = ({
  appearance,
  onUpdateAppearance,
  onUploadFile,
  expressions,
  onUpdateExpressions,
  ikTargets,
  onUpdateIKTargets,
  onApplyPosePreset,
  activePose,
  lighting,
  onUpdateLighting,
  physics,
  onUpdatePhysics,
  showGizmos,
  onToggleGizmos,
  autoBreathing,
  onToggleAutoBreathing,
  onLaunchProp,
  onClearProps,
  onExportGLTF,
  onTakeSnapshot,
  onSetCameraPreset,
  wireframe,
  onToggleWireframe,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('heroine');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const skinPresets = [
    { label: 'Fair Porcelain', hex: '#ffd5c0' },
    { label: 'Warm Honey', hex: '#e8b896' },
    { label: 'Olive Bronze', hex: '#c68a5c' },
    { label: 'Deep Caramel', hex: '#875133' },
    { label: 'Rich Espresso', hex: '#4f2d1d' },
  ];

  const hairColorPresets = [
    { label: 'Platinum', hex: '#f0f0ea' },
    { label: 'Raven Jet', hex: '#161618' },
    { label: 'Cyber Teal', hex: '#00f2fe' },
    { label: 'Crimson Ember', hex: '#d91e36' },
    { label: 'Sakura Pink', hex: '#ff758c' },
    { label: 'Warm Chestnut', hex: '#593319' },
  ];

  const eyePresets = [
    { label: 'Cyber Ice Cyan', hex: '#00e5ff' },
    { label: 'Emerald Jade', hex: '#00e676' },
    { label: 'Amethyst Violet', hex: '#c084fc' },
    { label: 'Amber Hazel', hex: '#e0a96d' },
    { label: 'Deep Topaz', hex: '#2196f3' },
  ];

  const outfitPresets = [
    { label: 'Cyber Obsidian', primary: '#181b22', secondary: '#2e384d' },
    { label: 'Pure Titanium', primary: '#e5e9f0', secondary: '#4c566a' },
    { label: 'Neon Syndicate', primary: '#0f172a', secondary: '#00f0ff' },
    { label: 'Crimson Vanguard', primary: '#2b0a0e', secondary: '#ff1744' },
    { label: 'Emerald Operative', primary: '#0a1d17', secondary: '#10b981' },
  ];

  const expressionPresets = [
    { label: 'Neutral', expr: { smile: 0, mouthOpen: 0, blinkLeft: 0, blinkRight: 0, eyebrowArch: 0, surprise: 0, pout: 0, smirk: 0, cheekPuff: 0, eyeGazeX: 0, eyeGazeY: 0 } },
    { label: 'Warm Smile', expr: { smile: 0.85, mouthOpen: 0.15, blinkLeft: 0.08, blinkRight: 0.08, eyebrowArch: 0.2, surprise: 0, pout: 0, smirk: 0, cheekPuff: 0.2, eyeGazeX: 0, eyeGazeY: 0 } },
    { label: 'Playful Wink', expr: { smile: 0.7, mouthOpen: 0.1, blinkLeft: 0.95, blinkRight: 0, eyebrowArch: 0.35, surprise: 0, pout: 0, smirk: 0.4, cheekPuff: 0.1, eyeGazeX: -0.2, eyeGazeY: 0.1 } },
    { label: 'Confident Smirk', expr: { smile: 0.2, mouthOpen: 0, blinkLeft: 0, blinkRight: 0, eyebrowArch: 0.3, surprise: 0, pout: 0, smirk: 0.85, cheekPuff: 0.1, eyeGazeX: 0.2, eyeGazeY: 0.05 } },
    { label: 'Surprised O', expr: { smile: 0, mouthOpen: 0.75, blinkLeft: 0, blinkRight: 0, eyebrowArch: 0.85, surprise: 0.9, pout: 0.2, smirk: 0, cheekPuff: 0, eyeGazeX: 0, eyeGazeY: 0.2 } },
    { label: 'Subtle Pout', expr: { smile: 0, mouthOpen: 0.05, blinkLeft: 0.1, blinkRight: 0.1, eyebrowArch: -0.1, surprise: 0, pout: 0.8, smirk: 0, cheekPuff: 0.1, eyeGazeX: 0, eyeGazeY: -0.15 } },
  ];

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[96vw] max-w-[1020px] z-30 select-none pointer-events-auto">
      <input
        ref={fileInputRef}
        type="file"
        accept=".png,.jpg,.jpeg,.webp,.glb,.gltf,.vrm"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            onUploadFile(file);
            e.target.value = '';
          }
        }}
      />

      {/* Collapse / Expand Toggle Button */}
      <div className="flex justify-center mb-1.5">
        <button
          onClick={() => {
            soundEngine.playClick();
            setIsCollapsed(!isCollapsed);
          }}
          className="flex items-center gap-1.5 px-4 py-1 rounded-full text-xs font-medium tracking-wide bg-neutral-900/90 text-neutral-300 border border-neutral-700/60 shadow-lg hover:text-white hover:border-cyan-500/60 transition-colors"
        >
          {isCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-cyan-400" />
              <span>Show Studio Controls [H]</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-cyan-400" />
              <span>Hide Controls (Zen Mode)</span>
            </>
          )}
        </button>
      </div>

      {/* Main Dock Container */}
      {!isCollapsed && (
        <div className="bg-neutral-950/95 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden transition-all duration-200">
          {/* Header Tab Bar */}
          <div className="flex items-center justify-between border-b border-neutral-800/80 px-3 py-2 bg-neutral-900/60 overflow-x-auto gap-1">
            <div className="flex items-center gap-1">
              <button
                onClick={() => { soundEngine.playClick(); setActiveTab('heroine'); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold tracking-wide transition-all ${
                  activeTab === 'heroine'
                    ? 'bg-fuchsia-500/25 text-fuchsia-200 border border-fuchsia-500/50 shadow'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" />
                <span>Elara 3D Heroine</span>
              </button>

              <button
                onClick={() => {
                  soundEngine.playClick();
                  setActiveTab('pose');
                  onToggleGizmos(true);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  activeTab === 'pose'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Pose & IK</span>
              </button>

              <button
                onClick={() => { soundEngine.playClick(); setActiveTab('face'); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  activeTab === 'face'
                    ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/50'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50'
                }`}
              >
                <Smile className="w-3.5 h-3.5" />
                <span>Face & Emotion</span>
              </button>

              <button
                onClick={() => { soundEngine.playClick(); setActiveTab('style'); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  activeTab === 'style'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span>Style & PBR</span>
              </button>

              <button
                onClick={() => { soundEngine.playClick(); setActiveTab('light'); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  activeTab === 'light'
                    ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/50'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Lighting</span>
              </button>

              <button
                onClick={() => { soundEngine.playClick(); setActiveTab('physics'); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  activeTab === 'physics'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50'
                }`}
              >
                <Atom className="w-3.5 h-3.5" />
                <span>Physics</span>
              </button>

              <button
                onClick={() => { soundEngine.playClick(); setActiveTab('export'); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                  activeTab === 'export'
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/50'
                    : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/50'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export & GLTF</span>
              </button>
            </div>

            {/* Quick Turnaround Camera & View Controls (Belt, Face, Front, Back, Side, IK, Wire) */}
            <div className="flex items-center gap-1.5 pl-2 border-l border-neutral-800">
              <button
                title="Focus on Waist Belt, Overlapping Straps & Pouch"
                onClick={() => onSetCameraPreset('belt')}
                className="px-2 py-1 text-[11px] font-bold rounded bg-amber-500/25 text-amber-300 border border-amber-500/40 hover:bg-amber-500/35 hover:text-white"
              >
                Waist Belt
              </button>
              <button
                title="Face Close-up View"
                onClick={() => onSetCameraPreset('face')}
                className="px-2 py-1 text-[11px] font-medium rounded bg-neutral-800/60 text-neutral-300 hover:bg-neutral-700 hover:text-white"
              >
                Face
              </button>
              <button
                title="Front View (Reference Sheet)"
                onClick={() => onSetCameraPreset('full')}
                className="px-2 py-1 text-[11px] font-medium rounded bg-neutral-800/60 text-neutral-300 hover:bg-neutral-700 hover:text-white"
              >
                Front
              </button>
              <button
                title="Back View (Reference Sheet)"
                onClick={() => onSetCameraPreset('back')}
                className="px-2 py-1 text-[11px] font-medium rounded bg-neutral-800/60 text-neutral-300 hover:bg-neutral-700 hover:text-white"
              >
                Back
              </button>
              <button
                title="Side View (L/R Reference Sheet)"
                onClick={() => onSetCameraPreset('side')}
                className="px-2 py-1 text-[11px] font-medium rounded bg-neutral-800/60 text-neutral-300 hover:bg-neutral-700 hover:text-white"
              >
                Side
              </button>
              <button
                title="Toggle 3D IK Drag Gizmos"
                onClick={() => onToggleGizmos(!showGizmos)}
                className={`px-2 py-1 text-[11px] font-medium rounded transition-colors ${
                  showGizmos
                    ? 'bg-cyan-500 text-neutral-950 font-semibold'
                    : 'bg-neutral-800/60 text-neutral-300 hover:bg-neutral-700 hover:text-white'
                }`}
              >
                IK
              </button>
              <button
                title="Toggle Wireframe"
                onClick={() => onToggleWireframe(!wireframe)}
                className={`px-2 py-1 text-[11px] font-medium rounded transition-colors ${
                  wireframe ? 'bg-cyan-500 text-black' : 'bg-neutral-800/60 text-neutral-300 hover:bg-neutral-700'
                }`}
              >
                Wire
              </button>
            </div>
          </div>

          {/* Tab Content Body */}
          <div className="p-3.5 max-h-[230px] overflow-y-auto">
            {/* TAB 0: ELARA 3D HEROINE — DESIGN REFERENCE, OVERLAPPING WAIST BELT & OUTFIT CONTROLS */}
            {activeTab === 'heroine' && (
              <div className="space-y-3">
                {/* Elara Heroine Header Banner */}
                <div className="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-fuchsia-950/40 via-blue-950/30 to-neutral-900/40 p-2.5 rounded-xl border border-fuchsia-500/30 shadow-md">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-fuchsia-500/20 border border-fuchsia-400/40 flex items-center justify-center text-fuchsia-300 font-bold text-xs">
                      EL
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white tracking-wide">
                          Elara — Anime Heroine 3D
                        </span>
                        <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.2 rounded bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30">
                          Active Character
                        </span>
                        <span className="text-[10px] uppercase font-semibold tracking-wider px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          Overlapping Dual Belts
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-300">
                        Silver-Ash Bob with Vibrant Orange Highlight Lock • Handcrafted Saddle-Brown Belts & Pouch • Compass Rose Tunic & Dial
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onSetCameraPreset('belt')}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500/25 text-amber-200 border border-amber-500/50 hover:bg-amber-500/35 transition-all shadow-sm"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                      <span>Waist Belt Close-Up</span>
                    </button>
                    <button
                      onClick={() => onSetCameraPreset('face')}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-neutral-800 text-neutral-200 hover:bg-neutral-700 border border-neutral-700 transition-all"
                    >
                      <span>Face Close-Up</span>
                    </button>
                  </div>
                </div>

                {/* Outfit Toggles & Waist Belt Features Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2">
                  {/* Card 1: 6-Panel Cap Toggle */}
                  <button
                    onClick={() => {
                      soundEngine.playClick();
                      onUpdateAppearance({ ...appearance, wearCap: !appearance.wearCap });
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      appearance.wearCap
                        ? 'bg-cyan-500/20 border-cyan-400/80 shadow-md'
                        : 'bg-neutral-900/90 border-neutral-800 hover:border-neutral-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-[10px] font-bold text-cyan-300 tracking-wider">HEADWEAR</span>
                      <span className={`text-[10px] font-bold ${appearance.wearCap ? 'text-cyan-300' : 'text-neutral-500'}`}>
                        {appearance.wearCap ? 'ON' : 'OFF'}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-white">6-Panel Streetwear Cap</div>
                    <div className="text-[10px] text-neutral-400 leading-tight mt-0.5">
                      Curved visor, ventilation eyelets & squatchee button
                    </div>
                  </button>

                  {/* Card 2: Cowl Hood Toggle */}
                  <button
                    onClick={() => {
                      soundEngine.playClick();
                      onUpdateAppearance({ ...appearance, wearHoodie: !appearance.wearHoodie });
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      appearance.wearHoodie
                        ? 'bg-blue-600/25 border-blue-400/80 shadow-md'
                        : 'bg-neutral-900/90 border-neutral-800 hover:border-neutral-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-[10px] font-bold text-blue-300 tracking-wider">COLLAR & HOOD</span>
                      <span className={`text-[10px] font-bold ${appearance.wearHoodie ? 'text-blue-300' : 'text-neutral-500'}`}>
                        {appearance.wearHoodie ? 'ON' : 'OFF'}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-white">Draped Adventurer Hood</div>
                    <div className="text-[10px] text-neutral-400 leading-tight mt-0.5">
                      Open-V neck cowl, brown lining & chest compass star
                    </div>
                  </button>

                  {/* Card 3: Overlapping Waist Belts (Detail & Focus) */}
                  <div
                    onClick={() => onSetCameraPreset('belt')}
                    className="p-2.5 rounded-xl border border-amber-500/40 bg-neutral-900/90 hover:border-amber-400/70 cursor-pointer transition-all text-left"
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-[10px] font-bold text-amber-300 tracking-wider">WAIST ACCESSORIES</span>
                      <span className="text-[10px] font-bold text-amber-400">LAYERED 3D</span>
                    </div>
                    <div className="text-xs font-bold text-white">Dual Overlapping Belts</div>
                    <div className="text-[10px] text-neutral-400 leading-tight mt-0.5">
                      Horizontal waist strap + diagonal cross strap & buckle
                    </div>
                  </div>

                  {/* Card 4: Adventurer Pouch & Brass Compass */}
                  <div
                    onClick={() => onSetCameraPreset('belt')}
                    className="p-2.5 rounded-xl border border-neutral-800 bg-neutral-900/90 hover:border-neutral-700 cursor-pointer transition-all text-left"
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-[10px] font-bold text-orange-300 tracking-wider">EQUIPMENT</span>
                      <span className="text-[10px] font-bold text-neutral-400">PBR GEAR</span>
                    </div>
                    <div className="text-xs font-bold text-white">Side Pouch & Compass</div>
                    <div className="text-[10px] text-neutral-400 leading-tight mt-0.5">
                      Saddle leather flap pouch + brass pocket watch chain
                    </div>
                  </div>
                </div>

                {/* Elara Facial Expressions Quick Strip & Colors */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-neutral-800/80">
                  {/* 3 Reference Expressions from sheet */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-neutral-400 font-semibold">Reference Faces:</span>
                    <button
                      onClick={() => {
                        soundEngine.playClick();
                        onUpdateExpressions({
                          smile: 0.15,
                          mouthOpen: 0,
                          blinkLeft: 0,
                          blinkRight: 0,
                          eyebrowArch: 0.05,
                          surprise: 0,
                          pout: 0,
                          smirk: 0,
                          cheekPuff: 0,
                          eyeGazeX: 0,
                          eyeGazeY: 0,
                        });
                      }}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-neutral-800 text-neutral-200 hover:bg-neutral-700 border border-neutral-700"
                    >
                      Neutral
                    </button>
                    <button
                      onClick={() => {
                        soundEngine.playClick();
                        onUpdateExpressions({
                          smile: 1.0,
                          mouthOpen: 0.45,
                          blinkLeft: 0.98,
                          blinkRight: 0.98,
                          eyebrowArch: 0.35,
                          surprise: 0,
                          pout: 0,
                          smirk: 0.3,
                          cheekPuff: 0.25,
                          eyeGazeX: 0,
                          eyeGazeY: 0,
                        });
                      }}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-amber-500/20 text-amber-200 border border-amber-500/40 hover:bg-amber-500/30"
                    >
                      Smiling ^_^
                    </button>
                    <button
                      onClick={() => {
                        soundEngine.playClick();
                        onUpdateExpressions({
                          smile: 0,
                          mouthOpen: 0.2,
                          blinkLeft: 0,
                          blinkRight: 0,
                          eyebrowArch: 0.65,
                          surprise: 0.65,
                          pout: 0.65,
                          smirk: 0,
                          cheekPuff: 0,
                          eyeGazeX: 0.08,
                          eyeGazeY: 0.06,
                        });
                      }}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-500/40 hover:bg-fuchsia-500/30"
                    >
                      Confused ?
                    </button>
                  </div>

                  {/* Tunic Color Swatches */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-neutral-400 font-semibold">Tunic Color:</span>
                    {[
                      { label: 'Elara Slate', hoodie: '#2b4562', cap: '#243b54' },
                      { label: 'Dark Navy', hoodie: '#132a4f', cap: '#102344' },
                      { label: 'Midnight', hoodie: '#0f172a', cap: '#090d16' },
                      { label: 'Crimson', hoodie: '#7f1d1d', cap: '#450a0a' },
                      { label: 'Obsidian', hoodie: '#18181b', cap: '#09090b' },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        title={preset.label}
                        onClick={() => {
                          soundEngine.playClick();
                          onUpdateAppearance({
                            ...appearance,
                            hoodieColor: preset.hoodie,
                            capColor: preset.cap,
                          });
                        }}
                        className={`px-2 py-0.5 rounded text-[11px] font-medium border transition-all ${
                          appearance.hoodieColor.toLowerCase() === preset.hoodie.toLowerCase()
                            ? 'bg-blue-500/30 text-white border-blue-400'
                            : 'bg-neutral-900 text-neutral-300 border-neutral-700 hover:border-neutral-500'
                        }`}
                      >
                        {preset.label.split(' ')[0]}
                      </button>
                    ))}
                    <input
                      type="color"
                      title="Custom Tunic Color"
                      value={appearance.hoodieColor}
                      onChange={(e) =>
                        onUpdateAppearance({
                          ...appearance,
                          hoodieColor: e.target.value,
                          capColor: e.target.value,
                        })
                      }
                      className="w-6 h-6 rounded cursor-pointer bg-transparent border border-neutral-700"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 1: POSE & INVERSE KINEMATICS */}
            {activeTab === 'pose' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                      Preset Poses
                    </span>
                    <span className="text-[11px] text-cyan-400/90 font-mono">
                      (Universal 2-Bone Analytical IK Solver)
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 text-xs text-neutral-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showGizmos}
                        onChange={(e) => onToggleGizmos(e.target.checked)}
                        className="rounded border-neutral-700 text-cyan-500 focus:ring-0"
                      />
                      <span>Show 3D IK Handles</span>
                    </label>
                  </div>
                </div>

                {/* Pose Preset Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
                  {(Object.keys(POSE_PRESETS) as PosePresetName[]).map((key) => {
                    const preset = POSE_PRESETS[key];
                    const isSelected = activePose === key;
                    return (
                      <button
                        key={key}
                        onClick={() => {
                          soundEngine.playPoseShift();
                          if (appearance.playMocapAnimation) {
                            onUpdateAppearance({ ...appearance, playMocapAnimation: false });
                          }
                          onApplyPosePreset(key);
                        }}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded-lg text-center transition-all truncate ${
                          isSelected
                            ? 'bg-cyan-500 text-neutral-950 font-semibold shadow-md'
                            : 'bg-neutral-900 text-neutral-300 border border-neutral-800 hover:border-neutral-600 hover:text-white'
                        }`}
                      >
                        {preset.name.split(' ')[0]}
                      </button>
                    );
                  })}
                </div>

                {/* Direct Sliders for Hand/Foot IK targets */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-1 border-t border-neutral-800/60">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-cyan-400">Left Hand Height</span>
                      <span className="text-neutral-400 font-mono">{ikTargets.leftHand.y.toFixed(2)}m</span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={1.6}
                      step={0.02}
                      value={ikTargets.leftHand.y}
                      onChange={(e) => {
                        const next = ikTargets.leftHand.clone();
                        next.y = parseFloat(e.target.value);
                        onUpdateIKTargets({ ...ikTargets, leftHand: next });
                      }}
                      className="w-full accent-cyan-400 h-1 bg-neutral-800 rounded cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-fuchsia-400">Right Hand Height</span>
                      <span className="text-neutral-400 font-mono">{ikTargets.rightHand.y.toFixed(2)}m</span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={1.6}
                      step={0.02}
                      value={ikTargets.rightHand.y}
                      onChange={(e) => {
                        const next = ikTargets.rightHand.clone();
                        next.y = parseFloat(e.target.value);
                        onUpdateIKTargets({ ...ikTargets, rightHand: next });
                      }}
                      className="w-full accent-fuchsia-400 h-1 bg-neutral-800 rounded cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-amber-400">Pelvis / Center of Mass</span>
                      <span className="text-neutral-400 font-mono">{ikTargets.pelvis.y.toFixed(2)}m</span>
                    </div>
                    <input
                      type="range"
                      min={0.75}
                      max={1.15}
                      step={0.01}
                      value={ikTargets.pelvis.y}
                      onChange={(e) => {
                        const next = ikTargets.pelvis.clone();
                        next.y = parseFloat(e.target.value);
                        onUpdateIKTargets({ ...ikTargets, pelvis: next });
                      }}
                      className="w-full accent-amber-400 h-1 bg-neutral-800 rounded cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-purple-400">Head Look Azimuth</span>
                      <span className="text-neutral-400 font-mono">{ikTargets.headLook.x.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={-1.5}
                      max={1.5}
                      step={0.05}
                      value={ikTargets.headLook.x}
                      onChange={(e) => {
                        const next = ikTargets.headLook.clone();
                        next.x = parseFloat(e.target.value);
                        onUpdateIKTargets({ ...ikTargets, headLook: next });
                      }}
                      className="w-full accent-purple-400 h-1 bg-neutral-800 rounded cursor-pointer"
                    />
                  </div>
                </div>

                <div className="text-[11px] text-neutral-400 bg-neutral-900/60 px-3 py-1.5 rounded border border-neutral-800/80 flex items-center justify-between">
                  <span>💡 Drag the colored 3D IK spheres directly on the Real Human or Anime character to pose arms, legs, hips, and head!</span>
                  <button
                    onClick={() => onApplyPosePreset('fashion_model')}
                    className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-medium"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset Pose
                  </button>
                </div>
              </div>
            )}

            {/* TAB 2: FACIAL EXPRESSIONS & BLENDSHAPES */}
            {activeTab === 'face' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                    Facial Expression Blendshapes (Active on Real Human, Anime VRM & Photo-3D)
                  </span>
                  <label className="flex items-center gap-1.5 text-xs text-neutral-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoBreathing}
                      onChange={(e) => onToggleAutoBreathing(e.target.checked)}
                      className="rounded border-neutral-700 text-fuchsia-500 focus:ring-0"
                    />
                    <span>Live Micro-Blink & Breathing</span>
                  </label>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                  {expressionPresets.map((item) => (
                    <button
                      key={item.label}
                      onClick={() => {
                        soundEngine.playClick();
                        onUpdateExpressions({ ...expressions, ...item.expr });
                      }}
                      className="px-2.5 py-1 text-xs font-medium rounded-lg bg-neutral-900 text-neutral-300 border border-neutral-800 hover:border-fuchsia-500 hover:text-white transition-all text-center"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-1 border-t border-neutral-800/60">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-neutral-300">Smile / Joy</span>
                      <span className="text-neutral-400 font-mono">{(expressions.smile * 100).toFixed(0)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={expressions.smile}
                      onChange={(e) => onUpdateExpressions({ ...expressions, smile: parseFloat(e.target.value) })}
                      className="w-full accent-fuchsia-400 h-1 bg-neutral-800 rounded cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-neutral-300">Mouth Open (A)</span>
                      <span className="text-neutral-400 font-mono">{(expressions.mouthOpen * 100).toFixed(0)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={expressions.mouthOpen}
                      onChange={(e) => onUpdateExpressions({ ...expressions, mouthOpen: parseFloat(e.target.value) })}
                      className="w-full accent-fuchsia-400 h-1 bg-neutral-800 rounded cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-neutral-300">Blink Eyes</span>
                      <span className="text-neutral-400 font-mono">{(expressions.blinkLeft * 100).toFixed(0)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={expressions.blinkLeft}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        onUpdateExpressions({ ...expressions, blinkLeft: val, blinkRight: val });
                      }}
                      className="w-full accent-fuchsia-400 h-1 bg-neutral-800 rounded cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-neutral-300">Eyebrow Arch</span>
                      <span className="text-neutral-400 font-mono">{(expressions.eyebrowArch * 100).toFixed(0)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={expressions.eyebrowArch}
                      onChange={(e) => onUpdateExpressions({ ...expressions, eyebrowArch: parseFloat(e.target.value) })}
                      className="w-full accent-fuchsia-400 h-1 bg-neutral-800 rounded cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-neutral-300">Surprise</span>
                      <span className="text-neutral-400 font-mono">{(expressions.surprise * 100).toFixed(0)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={expressions.surprise}
                      onChange={(e) => onUpdateExpressions({ ...expressions, surprise: parseFloat(e.target.value) })}
                      className="w-full accent-fuchsia-400 h-1 bg-neutral-800 rounded cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-neutral-300">Pout</span>
                      <span className="text-neutral-400 font-mono">{(expressions.pout * 100).toFixed(0)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={expressions.pout}
                      onChange={(e) => onUpdateExpressions({ ...expressions, pout: parseFloat(e.target.value) })}
                      className="w-full accent-fuchsia-400 h-1 bg-neutral-800 rounded cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-neutral-300">Asymmetrical Smirk</span>
                      <span className="text-neutral-400 font-mono">{(expressions.smirk * 100).toFixed(0)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={expressions.smirk}
                      onChange={(e) => onUpdateExpressions({ ...expressions, smirk: parseFloat(e.target.value) })}
                      className="w-full accent-fuchsia-400 h-1 bg-neutral-800 rounded cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-neutral-300">Eye Gaze Direction</span>
                      <span className="text-neutral-400 font-mono">{expressions.eyeGazeX.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={-1}
                      max={1}
                      step={0.05}
                      value={expressions.eyeGazeX}
                      onChange={(e) => onUpdateExpressions({ ...expressions, eyeGazeX: parseFloat(e.target.value) })}
                      className="w-full accent-fuchsia-400 h-1 bg-neutral-800 rounded cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: STYLE & PBR MATERIALS */}
            {activeTab === 'style' && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-neutral-300">Skin Tone & SSS</span>
                    <div className="flex items-center gap-1.5">
                      {skinPresets.map((item) => (
                        <button
                          key={item.hex}
                          title={item.label}
                          onClick={() => {
                            soundEngine.playClick();
                            onUpdateAppearance({ ...appearance, skinTone: item.hex });
                          }}
                          style={{ backgroundColor: item.hex }}
                          className={`w-6 h-6 rounded-full border transition-all ${
                            appearance.skinTone.toLowerCase() === item.hex.toLowerCase()
                              ? 'border-white scale-110 shadow-lg'
                              : 'border-neutral-700 hover:scale-105'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-[11px] pt-1">
                      <span className="text-neutral-400">Skin Roughness</span>
                      <input
                        type="range"
                        min={0.15}
                        max={0.85}
                        step={0.05}
                        value={appearance.skinRoughness}
                        onChange={(e) => onUpdateAppearance({ ...appearance, skinRoughness: parseFloat(e.target.value) })}
                        className="w-20 accent-amber-400 h-1 bg-neutral-800 rounded"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-neutral-300">Hair Tint & Gloss</span>
                    <div className="flex items-center gap-1.5">
                      {hairColorPresets.map((item) => (
                        <button
                          key={item.hex}
                          title={item.label}
                          onClick={() => {
                            soundEngine.playClick();
                            onUpdateAppearance({ ...appearance, hairColor: item.hex });
                          }}
                          style={{ backgroundColor: item.hex }}
                          className={`w-6 h-6 rounded-full border transition-all ${
                            appearance.hairColor.toLowerCase() === item.hex.toLowerCase()
                              ? 'border-white scale-110 shadow-lg'
                              : 'border-neutral-700 hover:scale-105'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-[11px] pt-1">
                      <span className="text-neutral-400">Hair Metallic Sheen</span>
                      <input
                        type="range"
                        min={0}
                        max={0.8}
                        step={0.05}
                        value={appearance.hairMetallic}
                        onChange={(e) => onUpdateAppearance({ ...appearance, hairMetallic: parseFloat(e.target.value) })}
                        className="w-20 accent-cyan-400 h-1 bg-neutral-800 rounded"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-neutral-300">Eye Iris Pigment</span>
                    <div className="flex items-center gap-1.5">
                      {eyePresets.map((item) => (
                        <button
                          key={item.hex}
                          title={item.label}
                          onClick={() => {
                            soundEngine.playClick();
                            onUpdateAppearance({ ...appearance, eyeColor: item.hex });
                          }}
                          style={{ backgroundColor: item.hex }}
                          className={`w-6 h-6 rounded-full border transition-all ${
                            appearance.eyeColor.toLowerCase() === item.hex.toLowerCase()
                              ? 'border-white scale-110 shadow-lg'
                              : 'border-neutral-700 hover:scale-105'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-[11px] pt-1">
                      <span className="text-neutral-400">Lipstick Gloss</span>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={appearance.lipGloss}
                        onChange={(e) => onUpdateAppearance({ ...appearance, lipGloss: parseFloat(e.target.value) })}
                        className="w-20 accent-pink-400 h-1 bg-neutral-800 rounded"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-medium text-neutral-300">Apparel Finish</span>
                    <div className="flex flex-wrap gap-1">
                      {outfitPresets.map((item) => (
                        <button
                          key={item.label}
                          onClick={() => {
                            soundEngine.playClick();
                            onUpdateAppearance({
                              ...appearance,
                              outfitColorPrimary: item.primary,
                              outfitColorSecondary: item.secondary,
                            });
                          }}
                          className="px-2 py-0.5 text-[10px] rounded bg-neutral-900 border border-neutral-700 text-neutral-300 hover:text-white hover:border-cyan-400"
                        >
                          {item.label.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-[11px] pt-1">
                      <span className="text-neutral-400">Cloth Roughness</span>
                      <input
                        type="range"
                        min={0.1}
                        max={0.9}
                        step={0.05}
                        value={appearance.outfitRoughness}
                        onChange={(e) => onUpdateAppearance({ ...appearance, outfitRoughness: parseFloat(e.target.value) })}
                        className="w-20 accent-cyan-400 h-1 bg-neutral-800 rounded"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: LIGHTING & ENVIRONMENT */}
            {activeTab === 'light' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                    Adaptive Studio Environment & Lighting
                  </span>
                  <label className="flex items-center gap-1.5 text-xs text-neutral-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={lighting.enableDynamicAdaptive}
                      onChange={(e) => onUpdateLighting({ ...lighting, enableDynamicAdaptive: e.target.checked })}
                      className="rounded border-neutral-700 text-yellow-400 focus:ring-0"
                    />
                    <span>Dynamic Camera-Angle Adaptive Rims</span>
                  </label>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {(Object.keys(ENVIRONMENT_PRESETS) as EnvironmentPresetName[]).map((key) => {
                    const preset = ENVIRONMENT_PRESETS[key];
                    const isSelected = lighting.preset === key;
                    return (
                      <button
                        key={key}
                        onClick={() => {
                          soundEngine.playClick();
                          onUpdateLighting({
                            ...lighting,
                            preset: key,
                            exposure: preset.exposure,
                            keyIntensity: preset.keyIntensity,
                            fillIntensity: preset.fillIntensity,
                            rimIntensity: preset.rimIntensity,
                            lightElevation: preset.elevation,
                            lightAzimuth: preset.azimuth,
                          });
                        }}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded-lg text-center transition-all ${
                          isSelected
                            ? 'bg-yellow-500 text-neutral-950 font-semibold shadow-md'
                            : 'bg-neutral-900 text-neutral-300 border border-neutral-800 hover:border-neutral-600 hover:text-white'
                        }`}
                      >
                        {preset.name}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 border-t border-neutral-800/60">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-neutral-300">Exposure</span>
                      <span className="text-neutral-400 font-mono">{lighting.exposure.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={2.0}
                      step={0.05}
                      value={lighting.exposure}
                      onChange={(e) => onUpdateLighting({ ...lighting, exposure: parseFloat(e.target.value) })}
                      className="w-full accent-yellow-400 h-1 bg-neutral-800 rounded cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-neutral-300">Key Intensity</span>
                      <span className="text-neutral-400 font-mono">{lighting.keyIntensity.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={4.0}
                      step={0.1}
                      value={lighting.keyIntensity}
                      onChange={(e) => onUpdateLighting({ ...lighting, keyIntensity: parseFloat(e.target.value) })}
                      className="w-full accent-yellow-400 h-1 bg-neutral-800 rounded cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-neutral-300">Rim Highlights</span>
                      <span className="text-neutral-400 font-mono">{lighting.rimIntensity.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={5.0}
                      step={0.1}
                      value={lighting.rimIntensity}
                      onChange={(e) => onUpdateLighting({ ...lighting, rimIntensity: parseFloat(e.target.value) })}
                      className="w-full accent-yellow-400 h-1 bg-neutral-800 rounded cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-neutral-300">Light Azimuth Angle</span>
                      <span className="text-neutral-400 font-mono">{lighting.lightAzimuth}°</span>
                    </div>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      step={5}
                      value={lighting.lightAzimuth}
                      onChange={(e) => onUpdateLighting({ ...lighting, lightAzimuth: parseInt(e.target.value) })}
                      className="w-full accent-yellow-400 h-1 bg-neutral-800 rounded cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: PHYSICS & COLLISION DETECTION */}
            {activeTab === 'physics' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
                    Rigid Body Physics & Character Collision Detection
                  </span>
                  <label className="flex items-center gap-1.5 text-xs text-neutral-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={physics.showCollisionWireframes}
                      onChange={(e) => onUpdatePhysics({ ...physics, showCollisionWireframes: e.target.checked })}
                      className="rounded border-neutral-700 text-emerald-400 focus:ring-0"
                    />
                    <span>Show Collision Hulls</span>
                  </label>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => {
                      soundEngine.playLaunch();
                      onLaunchProp('sphere');
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30 transition-all"
                  >
                    <Atom className="w-3.5 h-3.5" />
                    Launch Bouncy Kinetic Orb
                  </button>

                  <button
                    onClick={() => {
                      soundEngine.playLaunch();
                      onLaunchProp('box');
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30 transition-all"
                  >
                    <Atom className="w-3.5 h-3.5" />
                    Drop Physics Cube
                  </button>

                  <button
                    onClick={() => {
                      soundEngine.playClick();
                      onClearProps();
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-neutral-900 text-neutral-400 border border-neutral-800 hover:text-white hover:border-neutral-700 transition-all"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Clear Physics Props
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-neutral-800/60">
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-neutral-300 flex items-center gap-1">
                        <Wind className="w-3 h-3 text-cyan-400" />
                        Turbulent Wind Strength (Hair Motion)
                      </span>
                      <span className="text-neutral-400 font-mono">{(physics.windSpeed * 10).toFixed(1)} m/s</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={2.5}
                      step={0.1}
                      value={physics.windSpeed}
                      onChange={(e) => onUpdatePhysics({ ...physics, windSpeed: parseFloat(e.target.value) })}
                      className="w-full accent-emerald-400 h-1 bg-neutral-800 rounded cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-neutral-300">Wind Direction</span>
                      <span className="text-neutral-400 font-mono">{((physics.windAngle * 180) / Math.PI).toFixed(0)}°</span>
                    </div>
                    <input
                      type="range"
                      min={-Math.PI}
                      max={Math.PI}
                      step={0.1}
                      value={physics.windAngle}
                      onChange={(e) => onUpdatePhysics({ ...physics, windAngle: parseFloat(e.target.value) })}
                      className="w-full accent-emerald-400 h-1 bg-neutral-800 rounded cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 6: EXPORT & GLTF */}
            {activeTab === 'export' && (
              <div className="space-y-3">
                <div>
                  <h4 className="text-xs font-semibold text-neutral-200 uppercase tracking-wider">
                    Cross-Platform GLTF / GLB Export
                  </h4>
                  <p className="text-[11px] text-neutral-400 mt-0.5">
                    Exports the active 3D model (Real Human, Anime Heroine, or Photo-to-3D) with current IK pose, facial blendshapes, and textures as a standard binary `.GLB` file.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => {
                      soundEngine.playClick();
                      onExportGLTF();
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-neutral-950 shadow-lg shadow-cyan-500/25 hover:from-cyan-400 hover:to-blue-500 transition-all cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Download Character (.GLB Binary)
                  </button>

                  <button
                    onClick={() => {
                      soundEngine.playClick();
                      onTakeSnapshot();
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-neutral-900 border border-neutral-700 text-neutral-200 hover:text-white hover:border-neutral-500 transition-all cursor-pointer"
                  >
                    <Camera className="w-4 h-4 text-cyan-400" />
                    Capture 4K Snapshot
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
