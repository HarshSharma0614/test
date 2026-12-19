# ASHES AT 2:13 — MASTER OPENING CINEMATIC SCENE SPECIFICATION (v1.0)

**Document ID:** `ASHES-213-SPEC-OPENING-CINEMATIC-MASTER-v1.0`  
**Target Implementation Agent:** `NEON`  
**Document Authority:** Master Production Direction, Cinematography, Narrative, Character Performance, Environment/PBR, Lighting, Sound Design & Technical Specification  
**Target Engine & Renderer:** Godot Engine `4.6.1.stable.official.14d19694e` | `Vulkan 1.3.260` | `Forward Mobile` | `Jolt Physics`  
**Active Isolated Cinematic Project:** `E:\ASHES_AT_2_13\CUTSCENE_WORK\ashes-at-2-13-opening-flashback`  
**Read-Only Production Game Project:** `E:\ASHES_AT_2_13\GAME_PROJECT\ashes-at-2-13` (**STRICTLY READ-ONLY — ZERO MODIFICATIONS PERMITTED**)  
**Specification Output Path:** `E:\ASHES_AT_2_13\CUTSCENE_WORK\SPECIFICATIONS\ASHES_AT_2_13_MASTER_OPENING_CINEMATIC_SCENE_SPECIFICATION_v1.md`  
**Authoring Date:** 10 December 2026

> **HOW NEON MUST READ VALUE LABELS IN THIS DOCUMENT**
> - **`[ESTABLISHED]`** — Verified factual value, node path, coordinate, hash, or runtime metric currently present and tested in the isolated working project (`OPENING_CINEMATIC_VISUAL_REALISM_PATCH` baseline).
> - **`[PROPOSED]`** — Directed film-quality target value, camera re-framing, shader tuning, or editorial adjustment that NEON must implement and visually validate in Vulkan runtime.
> - **`[UNKNOWN / PENDING]`** — External asset or creative decision not yet supplied (must be preserved cleanly via pre-wired replaceable anchors without fabrication).

---

## 1. Executive Vision

### 1.1 Creative Mandate — Psychological Horror Cinema, Not a Game Cutscene
The opening cinematic of **ASHES AT 2:13** is the emotional and atmospheric threshold of the entire experience. When the player launches the scene and clicks **PLAY**, the sequence must immediately transcend the feeling of a real-time game level and unfold like an intimately directed, theatrical psychological-horror film set at an ancestral Indian haveli in the aftermath of a catastrophic night fire.

Every frame must communicate **irreversible loss, survivor's guilt, dread, memory intrusion, and the unbroken emotional bond between Kavita and her husband Arav** — strictly through visual composition, physical weight, environmental decay, silence, wind, fire contrast, and restrained human performance.

### 1.2 Core Visual & Emotional Pillars
1. **Tactile Diegetic Illusion (Beat 01):** The player believes they are interacting with a clean, austere horror title screen until clicking `PLAY` unlatches a heavy, real `3.8 kg` cast-bronze physical plate (`Opening_PLAY_PhysicalPlate_Final.glb`). Gravity, metallic road impact, micro-bounce, continuous low-angle camera tracking, and a seamless radial dissolve reveal that the `PLAY` plate was never an abstract UI widget — it is an antique house nameplate lying on the damp nocturnal approach road outside the burned haveli, still bearing the exact word `PLAY`.
2. **Spatial & Architectural Reverence:** The burned ancestral haveli dominates the nocturnal horizon beneath a cool, layered indigo-slate cloudy sky. Present-day decay feels cold, damp, soot-stained, and hollowed out — never lit like a bright daytime courtyard and never contaminated by artificial orange firelight.
3. **Human Pacing & Editorial Intelligence:** Kavita moves like a real grieving woman returning to the site of trauma (`0.74–0.80 m/s` cautious pace, natural weight transfer, zero foot sliding). Long distances (`~58.5 m` from outer road/gate `z = 64.2` to inner burned mansion doors `z = 5.67`) are compressed through motivated, invisible film editing rather than forcing the viewer to watch continuous unedited walking or rushing her gait.
4. **Visceral Memory Intrusions (The Three Flashbacks):** Present-day cold silence is ruptured three times by physical memory anchors in locked canonical order:
   - **Trigger 1 — Burned Tree (`z = 47.2`):** Ruptures into the blazing haveli engulfed in active flames, billowing smoke, and spatially distinct human screams.
   - **Trigger 2 — Burned Wooden Bench (`z = 33.6`):** Ruptures into that exact wooden bench burning fiercely amidst panicked crowd cries and a distant approaching fire-brigade siren.
   - **Trigger 3 — Broken Photograph Frame (`z = 6.68` below the inner mansion entrance):** Ruptures into an intimate, agonizing personal memory of Kavita in her crimson Indian Salwar-Kameez suit crying and loudly shouting **`"Arav! Arav!"`**.
5. **Devastating Threshold Climax & Seamless Handoff:** Returning to the cold present porch, Kavita steps forward, places her open right palm flat against the charred inner mansion door, holds in near-total silence for **`1.60 s`** (`1–2 s` canonical window) as wind dies down, and releases one loud, sorrow-broken cry — **`"Arav!"`** (never a whisper) — before the camera settles seamlessly behind her into active player control with zero positional or optical snap.

### 1.3 Honest Photorealism Architecture on Godot 4.6.1 Forward Mobile
Godot 4.6.1's `Forward Mobile` renderer on integrated/laptop Vulkan GPUs does **not** provide hardware ray tracing, SDFGI, SSAO, SSR, volumetric fog shaders, or per-object motion blur, and enforces an `8 OmniLight3D + 8 SpotLight3D` per-mesh limit. Furthermore, the approved `Kavita V04` character (`KAVITA_AURA_MainCharacter_FaceRefined_V04.glb` / `KAVITA_V04_SuitVariant.glb`) uses a locked semi-stylized humanoid facial/hair topology that must not be regenerated.

To achieve **film-grade photorealism** within these physical boundaries, NEON must execute **Grounded Cinema-Lit Realism**:
- **Environment:** High-frequency synchronous normal maps, dual-rotated non-tiling terrain shaders, localized radial char/soot masks, micro-roughness breakup, dark Fresnel glass reflections, and hand-placed ground contact occlusion.
- **Lighting:** Intentional key-to-fill ratios (`4:1` to `6:1`), 4-split blended directional moonlight shadows (`Split 1` dedicated to `0..10 m` character grounding), multi-frequency flickering bounce `OmniLight3D` clusters strictly budgeted under the 8-light ceiling, and soft distanced `SpotLight3D` facial wrap instead of harsh close-range point lights.
- **Character Integration:** Matte-human skin roughness (`0.64–0.68`) with warm subsurface-approximating `backlight`, single-pinpoint wet corneal specular catchlights, satin hair strand normal breakup, relaxed anatomical finger curl, eye-first neuromuscular look-at chains, and unified 4-stage wind dynamics across hair, muffler, tassels, trees, ash, and sound.

---

## 2. Project Authority and Asset Inventory

### 2.1 Directory Hierarchy & Read-Only Governance

| Role | Exact Absolute Path | Access Rule | Notes / Baseline Verification |
| :--- | :--- | :--- | :--- |
| **Workspace Root** | `E:\ASHES_AT_2_13` | Controlled Read/Write | Root container for references, backups, cutscene work, and production game. |
| **Production Game Project** | `E:\ASHES_AT_2_13\GAME_PROJECT\ashes-at-2-13` | **STRICTLY READ-ONLY** | `2,205` baseline files verified via `E:\ASHES_AT_2_13\CUTSCENE_WORK\integrity_baseline.json` (`project.godot` SHA-256: `A6824FAC338876DA31A2022034C501F3D7203E7099E9DB6444553384E252AE02`). **Zero edits, additions, or deletions allowed.** |
| **Active Isolated Cinematic Project** | `E:\ASHES_AT_2_13\CUTSCENE_WORK\ashes-at-2-13-opening-flashback` | **ACTIVE READ/WRITE** | Isolated Godot 4.6.1 copy where NEON performs all cinematic implementation and Vulkan QA. |
| **Canonical Story v1.0** | `E:\ASHES_AT_2_13\DOCUMENTATION\01_STORY\OPENING_CUTSCENE_CANON\ASHES_AT_2_13_OPENING_CUTSCENE_CANONICAL_STORY_v1.md` | **READ-ONLY AUTHORITY** | User-approved 8-beat canonical opening story (6 Dec 2026). |
| **Canonical Story v1.1** | `E:\ASHES_AT_2_13\DOCUMENTATION\01_STORY\OPENING_CUTSCENE_CANON\ASHES_AT_2_13_OPENING_CUTSCENE_CANONICAL_STORY_v1.1.md` | **READ-ONLY AUTHORITY** | Superseding Beat 01 physical `PLAY` plate & main-menu environment reveal clarification; Beats 02–08 identical to v1.0. |
| **Exterior Additive Patch** | `E:\ASHES_AT_2_13\CUTSCENE_WORK\DELIVERY\OPENING_FLASHBACK_ADDITIVE_PATCH` | Preserve Intact | `65` approved exterior environment files (`0` production overlap). |
| **Cinematic Additive Patch** | `E:\ASHES_AT_2_13\CUTSCENE_WORK\DELIVERY\OPENING_CINEMATIC_ADDITIVE_PATCH` | Preserve / Reference | `260` files covering V04 rig, props, wind, blue cloudy sky, and `16` WAVs. |
| **Visual Realism Patch** | `E:\ASHES_AT_2_13\CUTSCENE_WORK\DELIVERY\OPENING_CINEMATIC_VISUAL_REALISM_PATCH` | Preserve / Supersede via v4 Patch | `58` files (`679` env overrides, `64` V04 material upgrades, 4-split shadows, ACES, 24 FPS `.avi` + `38` before/after PNGs). |
| **Pre-Edit Backup Root** | `E:\ASHES_AT_2_13\BACKUPS\` | Write New Timestamped Folder | NEON must back up every modified file into a dedicated subfolder (e.g. `OPENING_CINEMATIC_NEON_MASTER_PASS\`) before editing. |
| **Master Specification Path** | `E:\ASHES_AT_2_13\CUTSCENE_WORK\SPECIFICATIONS\ASHES_AT_2_13_MASTER_OPENING_CINEMATIC_SCENE_SPECIFICATION_v1.md` | **THIS DOCUMENT** | Primary implementation bible for NEON. |

### 2.2 Master Scene & Script Inventory (`res://assets/cutscenes/`)

| Category | Resource Path (`res://...`) | Current Status (`[ESTABLISHED]`) | NEON Action Policy |
| :--- | :--- | :--- | :--- |
| **Master Scene** | `assets/cutscenes/opening_cinematic/scenes/Opening_Cinematic.tscn` | Implemented (`207` lines, `22` load steps) | Modify non-destructively (camera/light helper nodes, FB3 memory haze/particles, porch/gate framing helpers). |
| **Master Director** | `assets/cutscenes/opening_cinematic/scripts/opening_cinematic_master_director.gd` | Implemented (`1,061` lines, `20` `MasterPhase` states) | Primary target for shot framing, reverse-angle reaction cuts, DoF curves, and seamless handoff alignment. |
| **Main Menu UI** | `assets/cutscenes/opening_cinematic/scenes/Opening_MainMenu_Overlay.tscn` + `scripts/opening_main_menu_controller.gd` | Implemented (7 horror menu entries; only `PLAY` functional via 3D raycast) | Verify label alignment (`GRAPHICS` / `GAME SETTINGS` wording check — see Section 18 `DEC-01`) and zero keyboard accidental trigger. |
| **PLAY Plate Scene** | `assets/cutscenes/opening_cinematic/scenes/Final_PLAY_PhysicalPlate.tscn` | Implemented (`RigidBody3D`, `mass = 3.8 kg`, `BoxShape3D(0.44, 0.22, 0.03)`) | Preserve single continuous instance (`verify_plate_continuity()`); refine impact rim lighting only. |
| **Burned Bench Scene** | `assets/cutscenes/opening_cinematic/scenes/Final_Burned_Bench.tscn` | Implemented (`Opening_Bench_Burned_Final.glb` + `4` `BenchFire_VFX` emitters) | Preserve geometry & locators; refine FB2 flame density and bounce falloff if needed. |
| **Broken Photo Scene** | `assets/cutscenes/opening_cinematic/scenes/Final_Broken_PhotoFrame.tscn` | Implemented (`Opening_PhotoFrame_Broken_Final.glb` + `2` small shard clusters + sepia placeholder) | Fix paper normal quilting (`DEF-05`), refine glass shard grazing reflections, preserve replaceable photo texture slot. |
| **Prop PBR Binder** | `assets/cutscenes/opening_cinematic/scripts/final_props_pbr_binder.gd` | Implemented (binds external BaseColor/Normal/Roughness PNGs to final props) | Adjust photo paper normal scale (`<= 0.06`) and glass shard Fresnel parameters here. |
| **Kavita V04 Rig** | `assets/cutscenes/opening_cinematic/scenes/Kavita_V04_CharacterRig.tscn` | Implemented (dual-variant `V04_Present_Variant` + `V04_Suit_Variant` + `Kavita_GroundContactShadow`) | Preserve V04 GLBs untouched; refine tear/eye catchlight helpers or contact shadow modulation if needed. |
| **V04 Body Animator** | `assets/cutscenes/opening_cinematic/scripts/kavita_v04_body_animator.gd` | Implemented (`154`-bone walk cycle, `0.765 m/s` avg, 4-stage look-at, 47-bone hair springs, finger curl, FB3 grief pose, door palm contact) | Preserve cautious walking speed; refine spine/breath micro-motion, FB3 asymmetric sobbing tremor, and Beat 08 return posture transition. |
| **V04 Facial Ctrl** | `assets/cutscenes/opening_cinematic/scripts/kavita_v04_facial_controller.gd` | Implemented (`7` `Face_*` meshes, `57` `Face_Blendshape.*` channels, `7` presets, `"Arav"` phoneme curves, auto-blink) | Refine micro-expression transitions, eyelid moisture squint, post-photo shock curve, and audio-envelope lip-sync hook. |
| **V04 Material Realism** | `assets/cutscenes/opening_cinematic/scripts/kavita_v04_material_realism.gd` | Implemented (`64` runtime material overrides across skin, eyes, hair, leather, wool, denim, suit) | Tune skin tonal consistency between present-day moonlight and FB3 key light; add lower-lid tear sheen in FB3/Beat 08. |
| **Env State Ctrl** | `assets/cutscenes/opening_cinematic/scripts/environment_state_controller.gd` | Implemented (`4` states, ACES tonemapping, 4-split `MoonLight` shadows, `5` flickering fire bounce lights, `0` present fire leak) | Refine FB1 interior window glow cards/bounce placement, FB3 atmospheric depth, and plate-settle rim fill. |
| **Env Realism Overrider** | `assets/cutscenes/opening_cinematic/scripts/environment_realism_overrider.gd` | Implemented (`679` non-destructive `set_surface_override_material` clones with synchronous `ImageTexture` normals) | Refine foreground grass cutout alpha/shading (`DEF-08`), soot gradient grounding, and wet-stone micro-variation. |
| **Wind Controller** | `assets/cutscenes/opening_cinematic/scripts/cinematic_wind_controller.gd` | Implemented (4-stage wind envelope, 46 swaying foliage nodes preserving scale, blowing leaf/ash particles) | Ensure camera-safe particle clearance and consistent wind direction across re-angled portrait/porch shots. |
| **Audio Director** | `assets/cutscenes/opening_cinematic/scripts/opening_cinematic_audio_director.gd` | Implemented (`16` loaded WAVs across `Ambience`/`SFX`/`Voice` buses, stride-locked footsteps, `-5 dB` vocal ducking, `6` replaceable voice nodes) | Preserve all `16` WAVs and `6` replaceable voice nodes; refine spatial reverb/filtering transitions if needed. |
| **Custom Shaders** | `resources/blue_cloudy_horror_sky.gdshader`, `estate_terrain_realism.gdshader`, `menu_floor_reveal.gdshader`, `scarf_wind_flutter.gdshader` | All `4` implemented and Vulkan-verified | Preserve and fine-tune parameters only where directed in Sections 7, 8, and 13. |
| **Exterior Base Scene** | `assets/cutscenes/opening_flashback/scenes/Opening_Flashback.tscn` (+ `6` sub-scenes & `39` exterior GLBs) | Approved & locked (`auto_play = false` when instanced in `Opening_Cinematic.tscn`) | **DO NOT MODIFY APPROVED EXTERIOR GLBs** (`Mansion_Exterior_Burned_Flashback.glb` SHA-256: `1A79061B85563F84C11866918303A2250FC8D148131747FC70ECFC5B0E590064`). Apply changes via runtime overrides in `opening_cinematic/`. |
| **Standalone Launcher** | `E:\ASHES_AT_2_13\CUTSCENE_WORK\ashes-at-2-13-opening-flashback\RUN_OPENING_CINEMATIC.bat` | Implemented (`20/20` preflight checks PASS; launches `Opening_Cinematic.tscn` on Vulkan Forward Mobile) | Keep functional; update preflight list only if new required script/shader files are added. |

### 2.3 Approved 3D Character, Prop & Audio Source Inventory

#### A. Character Models (`res://assets/cutscenes/opening_cinematic/character/final_v04/`)
1. **`KAVITA_AURA_MainCharacter_FaceRefined_V04.glb`** (`[ESTABLISHED]` Present-Day Kavita):
   - `154`-bone humanoid `Skeleton3D`, height `1.615 m`, grounded `y = 0.000`, local forward `+Z`.
   - `7` facial sub-meshes (`Face_1`..`Face_7`), each carrying all `57` `Face_Blendshape.*` morph channels.
   - Outfit meshes: winter aviator pebbled leather jacket, plush wool shearling collar/cuffs, knit inner top, continuous ribbed muffler (`WinterAviator_ContinuousScarfMesh`, `3,213` verts) + `20` fringe tassels (`WinterAviator_ScarfFringe_L/R`), dark indigo denim jeans, weathered leather boots, subtle wristwatch (`Mesh16/17`).
   - Secondary hair rig: `12` `J_Sec_Hair*` bone chains (`47` active rotating hair bones: bangs `01..04`, back locks `05..10`, front shoulder locks `11..12`).
2. **`KAVITA_V04_SuitVariant.glb`** (`[ESTABLISHED]` Flashback 3 Kavita):
   - Complete skinned character variant sharing the exact `154`-bone `Skeleton3D`, `7` facial meshes, and `57` blendshapes, dressed in the approved crimson Indian Salwar-Kameez, draped `IndianSuit_DupattaShawl`, and traditional Juttis.
   - *Note:* `KAVITA_V03_Suit_Outfit.glb` in the reference archive is an unskinned outfit-only reference; `KAVITA_V04_SuitVariant.glb` is the verified active skinned Flashback 3 rig. Original AURA (`01_ORIGINAL_AURA_SOURCE`) and V02/V03 archives remain read-only historical references.

#### B. Canonical Final Props (`res://assets/cutscenes/opening_cinematic/models/final_props/`)
1. **`Opening_PLAY_PhysicalPlate_Final.glb`** + **`PLAYPlate_CollisionProxy.glb`**:
   - `6,192` visible vertices / `2,064` triangles (`PLAYPlate_MainBody`, `PLAYPlate_Lettering`, `PLAYPlate_Fasteners`, plus hidden collision proxy). Dimensions: `0.44 × 0.22 × 0.03 m`. External PBR maps in `textures/final_props/play_plate/`.
2. **`Opening_Bench_Burned_Final.glb`**:
   - `34,872` vertices / `11,624` triangles. Charred wooden slats, scorched frame, weathered cast-iron legs, and `4` embedded fire/smoke locator nodes. External PBR maps in `textures/final_props/bench/`.
3. **`Opening_PhotoFrame_Broken_Final.glb`**:
   - `7,948` vertices / `2,650` triangles. Damaged charred/cracked wooden frame, `PhotoGlass_Remnant`, and dedicated replaceable photo UV surface `Photo_Image_Replaceable` (currently bound to temporary `Photo_Image_Replaceable_Sepia.png`), paired with `2` `Glass_ShardCluster_Small.glb` fallout clusters.

#### C. Exterior Environment Models (`res://assets/cutscenes/opening_flashback/models/`)
- `Mansion_Exterior_Burned_Flashback.glb` (`9,961,264` bytes, selectively burned ancestral Indian haveli with Gothic/colonial conservatory `G07`, upper chhatri/gable, porch columns, and burned inner double entrance doors `FrontDoor_Leaf_West/East`).
- `Mansion_Exterior_Original.glb` (`9,957,608` bytes, read-only unburned baseline SHA-256 `FD4CECE5B4E3C65F7D7A57EF6BF8B1202D732D277A6FA09DE8BC0845AEC56DAF`).
- `39` approved supplementary & damage GLBs: `Tree_PartiallyBurned_Scorched.glb` (Beat 03/04 trigger landmark), estate canopy trees, boundary wrought-iron double gate & stone pillars, dormant octagonal courtyard fountain, `5` broken window frames/shutters/grilles, `5` glass shard clusters, `5` burned furniture fragments (spindle chair, collapsed antique table, cabinet drawers), charred beams, roof tiles, and ash mounds.

#### D. Audio Inventory (`16` Loaded WAVs + `6` Pre-Wired Pending Voice Nodes)
- **Preserved Loaded WAVs (`16/16` in `res://assets/cutscenes/opening_cinematic/audio/sfx/`):**
  `sfx_horror_drone_loop.wav`, `sfx_play_click.wav`, `sfx_plate_metal_impact.wav`, `sfx_road_reveal_swell.wav`, `sfx_footstep_gravel.wav`, `sfx_footstep_stone.wav`, `sfx_cloth_movement.wav`, `sfx_wind_ambient_loop.wav`, `sfx_wind_gust_swell.wav`, `sfx_scarf_cloth_flutter.wav`, `sfx_trees_foliage_wind.wav`, `sfx_flashback_whoosh_drop.wav`, `sfx_fire_house_roar.wav`, `sfx_fire_bench_crackle.wav`, `sfx_fire_brigade_siren.wav`, `sfx_door_hand_contact.wav`.
- **Pending Human Voice Recordings (`6` pre-wired `Voice`-bus nodes — DO NOT FABRICATE):**
  `REPLACEABLE_Voice_Kavita_FB3_Arav`, `REPLACEABLE_Voice_Kavita_Beat08_Arav`, `REPLACEABLE_CrowdVoice_Spatial_01`, `REPLACEABLE_CrowdVoice_Spatial_02`, `REPLACEABLE_CrowdVoice_Spatial_03`, `REPLACEABLE_CrowdVoice_Spatial_04`.

### 2.4 Evidence Inspection Honesty Statement
During specification authoring, the author directly read the canonical story documents (`v1.0` and `v1.1`), all isolated cinematic `.tscn` / `.gd` / `.gdshader` files, all delivery manifests and technical reports, and visually inspected all **`38` rendered Vulkan runtime PNG frames** (`18` `before/` PNGs in `QA_POLISHED_CINEMATIC` and `20` `after/` PNGs in `QA_VISUAL_REALISM`). The `191.78 MB` `.avi` container (`opening_cinematic_visual_realism_runtime.avi`) was verified via runtime frame-capture telemetry (`1,999` frames at `24 FPS`, `81.96 s` post-PLAY), not opened in an external media player; all motion critiques derive from the multi-stride PNG capture pairs, deterministic kinematics in code, and runtime telemetry logs.

---

## 3. Canonical Story Summary

### 3.1 Narrative Context (Subtext Only — Never Staged as Extra Scenes)
- **Setting:** An ancestral Indian haveli estate at night, lying in blackened, quiet ruin after a devastating fire.
- **Protagonist:** **Kavita**, returning on foot to the burned estate where her husband **Arav** perished while asleep during the fire.
- **Emotional Subtext:** On the day of the tragedy, Kavita had cooked, left the haveli for work, and later saw the smoke and flames from afar — arriving too late to reach Arav inside the burning house. Every step she takes from the open outer boundary gate toward the charred inner entrance is weighed down by survivor's guilt, dread, and desperate longing.

### 3.2 Strictly Prohibited Story Inventions (Zero-Tolerance Canon Guardrails)
NEON must **NEVER** add, imply, or stage any of the following:
1. **NO apartment or small urban house setting** (the story takes place exclusively at the ancestral haveli estate).
2. **NO kitchen, cooking, or meal-preparation flashback scene** (backstory context only; never shown in the opening cinematic).
3. **NO office, workplace, or commute scene**.
4. **NO `"3 Years Later"` or any time-jump title card / text overlay**.
5. **NO invented monologue, narration, subtitles, or extra spoken words** beyond `"Arav! Arav!"` (Flashback 3) and `"Arav!"` (Beat 08 final cry).
6. **NO mother's voice** anywhere in the opening cinematic (the mother's voice belongs strictly near the game's final escape sequence).
7. **NO alternative explanation for Arav's death**.
8. **NO whispering of the final `"Arav!"`** — canonical authority explicitly mandates that Kavita **loudly shouts `"Arav!"`** filled with deep sorrow after the `1–2 s` hand-on-door pause.

### 3.3 Authoritative Beat Numbering Cross-Reference (`Canon v1.0/v1.1` vs `Master Spec Beats 01–08` vs `Code Enum`)
Canonical Story `v1.0`/`v1.1` and Section 4 of the Master Specification Prompt describe the **exact same locked chronological sequence** using two slightly different 8-beat groupings (Canon splits `Outer Gate Reveal` and `Enters Property` into `02` and `03` while combining `Return + Hand Contact + Final Arav` in `08`; the Master Prompt combines `Outer Gate + Arrival Walk` into `BEAT 02` and splits `Return to Present` and `Final Door Contact & Handoff` into `BEAT 07` and `BEAT 08`). NEON must use the cross-reference table below so canonical authority and code phases stay 100% synchronized:

| Spec Beat ID | Master Spec Beat Title | Canonical Story `v1.0` / `v1.1` Section | `MasterPhase` Enum State(s) in `opening_cinematic_master_director.gd` | World Location (`Z` Axis) |
| :--- | :--- | :--- | :--- | :--- |
| **`BEAT 01`** | Main Menu & Physical `PLAY` Plate Transformation to Mansion Reveal | `01 — PLAYER CLICKS PLAY` (`v1.1` authoritative update) + establishing reveal into `02` | `BEAT01_MENU_WAITING`, `BEAT01_PLAY_FALL_SETTLE`, `BEAT01_ROAD_REVEAL`, `BEAT01_ESTATE_REVEAL`, `BEAT01_HOUSE_REVEAL` | Country Road (`z = 70.5` → camera `z = 76.8`) |
| **`BEAT 02`** | Outer Boundary Gate, Signature Wind Gust & Kavita's Arrival Walk | `02 — HOUSE REVEAL AND OPEN BOUNDARY GATE` + `03 — KAVITA ENTERS THE PROPERTY` | `BEAT02_KAVITA_AT_OUTER_GATE`, `BEAT02B_WIND_GUST_MOMENT`, `BEAT03_KAVITA_ENTERS_ESTATE` | Open Outer Gate (`z = 64.2 → 61.2`) & Lower Driveway (`z = 51.6 → 48.3`) |
| **`BEAT 03`** | Burned Tree Discovery & Flashback 1 (Active House Fire) | `04 — FIRST FLASHBACK TRIGGER: BURNED TREE` | `BEAT04_TREE_OBSERVE`, `BEAT04_FLASHBACK_1_HOUSE_FIRE` | West Driveway Lawn (`z = 48.3`, Tree at `(-7.4, 0, 47.2)`) → Blazing Haveli (`z = 5..43`) |
| **`BEAT 04`** | Burned Bench Discovery & Flashback 2 (Burning Bench + Siren) | `05 — SECOND FLASHBACK TRIGGER: BURNED BENCH` | `BEAT05_WALK_TO_BENCH`, `BEAT05_BENCH_OBSERVE`, `BEAT05_FLASHBACK_2_BENCH_FIRE` | Courtyard Turnaround (`z = 48.3 → 33.8`, Bench at `(-10.8, 0, 33.6)`) |
| **`BEAT 05`** | Inner Mansion Entrance Approach & Broken Photo Frame Discovery | `06 — BURNED MANSION ENTRANCE AND BROKEN PHOTOGRAPH` | `BEAT06_WALK_TO_INNER_ENTRANCE`, `BEAT06_PHOTO_DISCOVERY` | Forecourt Steps (`z = 28.6 → 25.45`), Porch (`z = 11.45 → 7.80`), Photo (`(0.32, 1.162, 6.68)`) |
| **`BEAT 06`** | Flashback 3 — Kavita in Indian Suit Shouting `"Arav! Arav!"` | `07 — THIRD FLASHBACK TRIGGER: KAVITA IN SUIT CALLING ARAV` | `BEAT07_FLASHBACK_3_SUIT_MEMORY` | Isolated Fire-Night Memory Space (`(0, 0, -90.0)`) |
| **`BEAT 07`** | Return to Present — Emotional & Spatial Re-Grounding on Porch | `08 — RETURN TO PRESENT AND FINAL CALL` (Part A: Return & Porch Step) | `BEAT08_RETURN_AND_HAND_CONTACT` (`0.00 s – 1.45 s` return breath & slow approach step) | Burned Inner Porch (`z = 7.04 → 6.26`, `y = 1.160`) |
| **`BEAT 08`** | Final Door Hand Contact, `1.6 s` Hold, Loud `"Arav!"` & Gameplay Handoff | `08 — RETURN TO PRESENT AND FINAL CALL` (Part B: Contact, Pause, Shout, Gameplay Start) | `BEAT08_RETURN_AND_HAND_CONTACT` (`1.45 s – 2.80 s`), `BEAT08_HOLD_STILLNESS`, `BEAT08_FINAL_ARAV_SHOUT`, `BEAT08_GAMEPLAY_HANDOFF` | Burned Inner Double Doors (`z = 5.67`, Hand Anchor `(0.36, 2.38, 5.68)`) |

### 3.4 Architectural Distinction Between the Two Gates (Critical Continuity Rule)
1. **Outer Property Boundary Gate (`z = 62.0`, `y = 0.022`):** Wrought-iron double driveway gate flanked by weathered stone pillars (`Estate_Boundary_And_Gate.tscn`). **Already standing open** (`left = 56°`, `right = 42°`) before the cinematic begins. Kavita stands just outside/at this threshold (`z = 64.2`) and walks cleanly through it without touching or opening it.
2. **Mansion's Burned Inner Main Entrance (`z = 5.665`, `y = 1.160` porch deck):** Heavy scorched mahogany double doors (`FrontDoor_Leaf_West` / `FrontDoor_Leaf_East`) recessed beneath the stone porch portico (`56.3 m` north and `1.14 m` higher than the outer gate). Both the broken photo frame (`Beat 05`) and Kavita's final palm contact + `"Arav!"` cry (`Beat 08`) occur exclusively at this **burned inner mansion entrance**.

---

## 4. Complete Beat-by-Beat Direction

### BEAT 01 — MAIN MENU AND PHYSICAL `PLAY` PLATE TRANSFORMATION (`SHOT_01_01` – `SHOT_01_05`)
- **Narrative & Emotional Purpose:** Establish psychological dread from frame zero, invite a deliberate player action (`PLAY`), and subvert the boundary between UI and diegetic world through an unbroken physical object transformation where only the world changes around the fallen `PLAY` plate.
- **Opening Main Menu Presentation (`SHOT_01_01`):**
  - Full-screen `16:9` psychological-horror title screen waiting indefinitely (`no autoplay`).
  - **Title Treatment:** Restrained serif horror typography (`ASHES AT 2:13`) positioned in upper-left or upper-center negative space with subtle cold ash-grey tracking, never obscuring the physical 3D `PLAY` plate centered at `(0.0, 1.44, 70.5)`.
  - **Seven Mandatory Visible Entries:**
    1. **`PLAY`** — The real 3D cast-bronze plate (`Opening_PLAY_PhysicalPlate_Final.glb`) suspended in dark space at `(0.0, 1.44, 70.5)`, softly raked by `Menu_Plate_KeySpot`. Interactive via 3D physics raycast (`collision_mask = 2`); subtle warm hover rim (`Menu_Plate_HoverLight`, `energy 0.0 → 1.05`) and pointing-hand cursor on mouseover.
    2. **`SETTINGS`** — Non-functional visual horror-styled typography below `PLAY` (`alpha ~ 0.58`, muted slate-ivory, cursor stays arrow, clicks ignored).
    3. **`GRAPHICS / GAME SETTINGS`** — Non-functional visual entry (currently labelled `GRAPHICS` in `Opening_MainMenu_Overlay.tscn`; see Section 18 `DEC-01` — keep clean single-column typography without opening any panel).
    4. **`AUDIO`** — Non-functional visual entry.
    5. **`CONTROLS`** — Non-functional visual entry.
    6. **`CREDITS`** — Non-functional visual entry.
    7. **`QUIT`** — Non-functional visual entry in this standalone cinematic phase.
  - **Strict Input Guardrail:** Keyboard keys (`Space`, `Enter`, `R`, `Arrows`, `WASD`, `Escape`) must **never** trigger `PLAY`. Only a primary left-mouse click intersecting `PlayPlate_RigidBody` fires `_activate_play_once()` exactly once.
- **Physical Unlatch, Gravity Fall & Impact (`SHOT_01_02`):**
  - On click (`t = 0.00 s`), non-functional 2D menu text & title fade cleanly over `0.26 s`, `sfx_play_click.wav` (`-5.5 dB`) plays like a dry mechanical latch releasing, and `0.09 s` later `PlayPlate_RigidBody.freeze` switches to `false`.
  - Jolt gravity (`9.8 m/s²`), initial unlatch impulse `Vector3(0.16, 0.38, -0.46)`, and angular velocity `Vector3(-1.90, 0.26, -0.14)` pitch the `3.8 kg` bronze plate downward (`1.40 m` drop) so it lands **face-up (`front_dot_up >= 0.98`)** onto `Road_PhysicsFloor` (`y = 0.040 m`), striking with `sfx_plate_metal_impact.wav` (`-4.8 dB`), executing one heavy metallic micro-bounce (`bounce = 0.36` plate / `0.16` road), and settling stationary within `~1.45–1.65 s`.
  - **Camera Follow & Lighting Fix (`DEF-01` `[PROPOSED]`):** The camera tilts and booms smoothly downward with exponential damping (`CAM_MENU_POS (0, 1.43, 71.56)` → low ground angle `(p.x + 0.24, 0.34, p.z + 0.86)`), keeping `PLAY` centered-lower-third and razor-sharp (`DoF = 0.0`). Crucially, NEON must add a restrained cool-slate ground rim/fill (`energy = 0.24`, radius `2.4 m`) during `PLAY_FALL_SETTLE` so the settled plate's cast-bronze bevels, fasteners, contact shadow, and surrounding dark surface never crush into pure black (`min luminance around bevel >= 0.035`).
- **Continuous World Transformation Around Unchanged Plate (`SHOT_01_03` → `SHOT_01_04` → `SHOT_01_05`):**
  - **Absolute Continuity Invariant:** `PlayPlate_RigidBody` (`instance_id`, mesh RIDs `PLAYPlate_MainBody` and `PLAYPlate_Lettering`, `scale = (1,1,1)`, PBR material, exact word `PLAY`, settled position `_settled_plate_pos`, and settled rotation, `drift < 0.005 m`) remains **100% untouched**.
  - **Stage C — Road Emergence (`SHOT_01_03`, `2.7 s`):** `MenuFloor_DissolveVeil` (`menu_floor_reveal.gdshader`) expands `reveal_radius` radially outward from `_settled_plate_pos` (`0.0 m → 15.5 m`, `edge_softness = 2.8 m`), revealing damp normal-mapped weathered asphalt, aggregate grit, and road verge edges right beneath the resting bronze plate while `sfx_road_reveal_swell.wav` (`-8.5 dB`) breathes underneath.
  - **Stage D — Estate & Open Outer Gate Emergence (`SHOT_01_04`, `2.9 s`):** `reveal_radius` expands `15.5 m → 40.0 m` as `veil_opacity` fades to `0.0`; depth fog pushes back (`19.5 m → 68.0 m`) and cool indigo moonlight rises (`0.36 → 0.88`), progressively unveiling the stone boundary walls, weathered gate pillars, **already-open wrought-iron outer gate**, swaying dark trees, and Kavita's silhouette standing quietly at `(0.0, 0.022, 64.2)`.
  - **Stage E — Full Haveli Establishing Crane Rise (`SHOT_01_05`, `4.0 s`):** Camera cranes smoothly upward and backward to `CAM_HOUSE_REVEAL_POS (0.82, 2.95, 76.8)` (`FOV 43° → 48°`, `DoF = 0.0000`), framing the readable `PLAY` plate in the lower-foreground road, Kavita framed inside the open outer boundary gate in the midground, and the entire blackened ancestral haveli silhouette crowned by cool layered blue-indigo clouds in the background.

### BEAT 02 — OUTER GATE, SIGNATURE WIND GUST & KAVITA'S ARRIVAL (`SHOT_02_01` – `SHOT_02_04`)
- **Narrative & Emotional Purpose:** Transition from architectural awe to intimate human vulnerability. Establish that the outer boundary gate was already open, anchor Kavita physically in the cold night wind before she dares step inside, and carry her across the threshold with believable human hesitation.
- **Outer Gate Threshold Glide (`SHOT_02_01`, `2.6 s`):** Smooth push-in from the wide establishing view to a medium-wide 3/4 gate composition (`(1.92, 1.62, 67.2)` looking toward `(-0.10, 1.65, 57.5)`, `FOV = 41°`). Both wrought-iron gate leaves remain stationary (`56°` / `42°` open). Kavita stands grounded (`Kavita_GroundContactShadow` + Split-1 moon shadow) with relaxed curved fingers, slow chest breathing (`0.26 Hz`), and eyes fixed up the cobblestone drive toward the burned house.
- **Signature 4-Stage Wind Gust Portrait (`SHOT_02_02`, `7.0 s` — Critical Re-Framing `DEF-02` `[PROPOSED]`):**
  - *Diagnosis of Current Defect:* Shooting South-East (`+Z`) from `(-1.08, 1.02, 62.92)` currently places unlit shrub blobs in the lower-left corner and an empty flat horizon behind Kavita while `Kavita_CinematicFaceKey` (`0.85 m` omni) flattens her cheek shading.
  - *Directed Re-Framing:* Place camera at **`[PROPOSED] Vector3(1.38, 1.42, 65.28)`** drifting gently to **`Vector3(1.52, 1.45, 65.10)`**, looking North-West toward **`Vector3(-0.06, 1.43, 64.12)`** (`FOV 33.5° → 32.5°`, `DoF dist = 1.85 m`, `amount = 0.046`). Now Kavita is framed in a luminous 3/4 frontal-profile medium close-up against the **out-of-focus stone gate pillar, open wrought-iron scrollwork, swaying estate canopy trees, and layered blue-indigo clouds** — zero flat southern horizon, zero dark corner blobs!
  - *4-Stage Unified Wind Progression (WSW→ENE `Vector3(0.91, 0.08, -0.41)`):*
    - **Stage A (`0.0 – 1.4 s`, Calm):** Ambient breeze (`strength ~ 0.11`), hair/scarf settled, soft chest breath.
    - **Stage B (`1.4 – 2.8 s`, Wind Approaches):** Directional wind swell (`sfx_wind_gust_swell.wav`) rises from screen-right/front-right; outer bangs (`J_Sec_Hair1_01..04`) and scarf fringes lift first; dry leaves & fine ash drift ENE across frame.
    - **Stage C (`2.8 – 4.8 s`, Peak Gust):** `wind_strength` peaks (`~0.88–0.94`); `WinterAviator_ContinuousScarfMesh` develops traveling dual-frequency cloth waves (`~0.20–0.22 m` tail lift toward screen-left/back-left, **never intersecting chin or jacket**), `12` hair chains show staggered phase lag (`up to 32°` tip deflection, zero helmet rigidity), Kavita subtly narrows her eyes (`Fcl_EYE_Close ~ 0.16`, `TREE_CONCERN_SADNESS` onset) and turns her head `6°–8°` slightly away from the cold draft.
    - **Stage D (`4.8 – 7.0 s`, Natural Decay):** Exponential inertia damping settles hair locks, wool muffler, 20 fringes, tree boughs, and wind audio back to calm baseline (`0.14`) without abrupt cutoff.
- **Edited Two-Shot Estate Entry Walk (`SHOT_02_03` & `SHOT_02_04`, `4.4 s + 4.8 s`):**
  - **`SHOT_02_03` (`4.4 s`, Threshold Crossing `z = 64.2 → 61.2`):** Kavita inhales, shifts weight onto her left stance boot, and begins walking slowly (`ramp_in = 0.24`, steady `0.76 m/s`) straight between the open iron gate leaves onto the cobblestone drive (`sfx_footstep_gravel.wav` + subtle `sfx_cloth_movement.wav` locked to each `PI` stride plant).
  - **Editorial Cut (`9.6 m` Travel Compression):** Hard motivated cut on matching left-foot plant (`>30°` angle change + scale shift) to **`SHOT_02_04` (`4.8 s`, Lower Driveway Approach `z = 51.6 → 48.3`)**. Camera tracks from front-right 3/4 medium (`FOV = 39°`) as Kavita decelerates smoothly (`ramp_out = 0.26` down to `0.0 m/s`), her eyes shifting `26°` left during the final `1.05 s` before her boots come to rest.

### BEAT 03 — BURNED TREE AND FLASHBACK 1 (`SHOT_03_01` – `SHOT_03_03`)
- **Narrative & Emotional Purpose:** First traumatic memory rupture. The blackened skeletal branches of `Tree_PartiallyBurned_Scorched.glb` (`(-7.4, 0.0, 47.2)`) pull Kavita's gaze sideways and plunge the screen from blue nocturnal silence into the roaring inferno of the night Arav died.
- **Two-Angle Observation Coverage (`DEF-03` Fix `[PROPOSED]`):**
  - **`SHOT_03_01` (`1.7 s`, Over-Shoulder Landmark Two-Shot):** Camera at `(-0.35, 1.54, 49.40)` (`FOV = 40°`, `DoF = 0.0`) frames Kavita on the right third stopping on the cobbles as her head and upper torso follow toward the gnarled scorched tree on the left third (ensure secondary foreground tree trunk clutter does not split center frame).
  - **`SHOT_03_02` (`1.6 s`, `[PROPOSED]` 3/4 Frontal Reaction Close-Up):** Cut to `(-3.05, 1.52, 47.55)` looking back toward Kavita's face `(-1.62, 1.48, 48.30)` (`FOV = 34°`, `DoF dist = 1.80 m`, `amount = 0.045`). Now the audience **directly sees** the 4-stage neuromuscular chain complete (`J_Adj_L/R_FaceEye` locked toward tree, brow drawing into `TREE_CONCERN_SADNESS` `Fcl_BRW_Sorrow = 0.46`, breath catching) as a faint warm flicker pre-echoes for the final `0.18 s` alongside `sfx_flashback_whoosh_drop.wav`.
- **Flashback 1 — The Haveli Actively Burning (`SHOT_03_03`, `4.6 s`):**
  - **Visual State (`FLASHBACK_1_ACTIVE_HOUSE_FIRE`):** `8` active structural fire systems roar across the mansion porch, ground windows, conservatory, and upper gables; `3` multi-frequency flickering warm bounce `OmniLight3D` clusters bathe charred masonry, pillars, cobbles, and foreground tree trunks in turbulent amber-orange light (`2200K–2800K`) set against deep smoke-veiled night shadows (`fog_density = 0.0046`, `fog_sky_affect = 0.32`).
  - **Defect Fix (`DEF-04` `[PROPOSED]`):** Enforce a `2.5 m` camera-near particle exclusion zone so no stray orange ember billboard clips the lower-right lens corner, and add warm flickering emissive interior fire-glow planes behind `4` shattered mansion window openings so the fire reads as consuming the *interior* rooms where Arav slept, not merely sitting on exterior ledges.
  - **Camera & Sound:** Elevated dramatic crane drift (`(-14.5, 6.2, 43.5)` → `(-10.2, 5.8, 37.5)`, `FOV = 46°`, `DoF = 0.0`). `sfx_fire_house_roar.wav` (`-5.5 dB`) fills the stereo field while **`4` spatially distinct `AudioStreamPlayer3D` crowd anchors** (`REPLACEABLE_CrowdVoice_Spatial_01..04` at west lawn, east conservatory, courtyard, and distant gate — never looping one single voice sample) carry overlapping distant and mid-ground human panic.
  - **Return Transition:** Smooth `0.38 s` exponential decay of fire audio/exposure (`5.4/s` ACES state blend) synced with `sfx_flashback_whoosh_drop.wav` tail — zero flash-to-white, zero hard audio pop — exhaling straight back into cold blue-slate stillness.

### BEAT 04 — BURNED BENCH AND FLASHBACK 2 (`SHOT_04_01` – `SHOT_04_05`)
- **Narrative & Emotional Purpose:** Deepen personal intimacy and urgency. Moving from the architectural scale of the burning house to a domestic garden object — the charred wooden courtyard bench (`Opening_Bench_Burned_Final.glb` at `(-10.8, 0.0, 33.6)`) — brings the tragedy closer while the distant fire-brigade siren underscores help arriving too late.
- **Edited Two-Shot Walk Around Courtyard Turnaround (`SHOT_04_01` & `SHOT_04_02`, `3.8 s + 4.6 s`):**
  - **`SHOT_04_01` (`3.8 s`, Leaving Burned Tree `z = 48.3 → 45.7`):** Kavita recovers her breath, smoothly resets her gaze forward (`reset_look_smooth`), and resumes her cautious `0.76 m/s` walk past the tree.
  - **`SHOT_04_02` (`4.6 s`, Editorial Cut to Fountain Turnaround Approach `z = 36.8 → 33.8`):** Medium tracking shot (`FOV = 39°`) passing the dormant moonlit octagonal fountain on frame right as Kavita decelerates near the west turnaround edge, her eyes leading `28°` left and `6°` down toward the burned wooden bench.
- **Two-Angle Bench Observation (`SHOT_04_03` & `SHOT_04_04`, `1.6 s + 1.6 s`, `DEF-03` Fix `[PROPOSED]`):**
  - **`SHOT_04_03` (`1.6 s`, Profile/Over-Shoulder Two-Shot):** Frames Kavita pivoting her torso `~34°` toward the splintered, soot-blackened wooden slats and cast-iron legs of `Beat05_BurnedBench_Final` (`DoF = 0.0`).
  - **`SHOT_04_04` (`1.6 s`, `[PROPOSED]` Tight Medium Close-Up Reaction):** Reverse 3/4 frontal angle (`(-8.55, 1.44, 32.95)` → Kavita face at `(-7.05, 1.46, 33.80)`, `FOV = 34°`, `DoF dist = 1.90 m`, `amount = 0.046`) capturing `BENCH_ANXIETY_DISTRESS` (`Fcl_BRW_Sorrow = 0.72`, `Fcl_EYE_Sorrow = 0.56`, parted lips `Fcl_MTH_A = 0.12`) before cutting on her sharp inhale into Flashback 2.
- **Flashback 2 — The Same Wooden Bench Actively Burning (`SHOT_04_05`, `4.6 s`):**
  - **Visual Continuity:** Uses the **exact same `Beat05_BurnedBench_Final` node at `(-10.8, 0.0, 33.6)`** — `4` `BenchFire_VFX` emitters ignite along the slats/armrests, `2` dedicated flickering fire-bounce `OmniLight3D`s cast dancing orange reflections across the wet cobblestones and iron scrollwork (`present_fire_leak = 0` outside this beat), while background mansion fire glow flickers in the distance.
  - **Camera & Spatial Sound:** Low slow push-in (`(-7.6, 1.28, 35.4)` → `(-8.25, 1.38, 34.65)`, `FOV = 38°`, `DoF = 0.0`). `sfx_fire_bench_crackle.wav` (`-5.0 dB`) dominates the near field; spatially separated crowd panic anchors (`Spatial_01..04`) cry out across the courtyard; and `Ambience_FireBrigadeSiren_3D` (`sfx_fire_brigade_siren.wav`, `-8.5 dB` at `(-28.0, 4.0, 56.0)`, `unit_size = 24`, `max_distance = 130`) wails from the distant south-west road with authentic air-absorption rolloff.
  - **Return Transition:** Smooth `0.40 s` acoustic & exposure dissolve (`siren` and `crackle` receding exponentially as blue moonlight reclaims the cold, dead bench).

### BEAT 05 — INNER MANSION ENTRANCE AND BROKEN PHOTO FRAME (`SHOT_05_01` – `SHOT_05_04`)
- **Narrative & Emotional Purpose:** Ascend from the estate grounds onto the scorched stone threshold of the haveli itself (distinct from the outer boundary gate) and uncover the most intimate physical relic of Kavita and Arav's life together: a shattered family photograph lying on the porch slabs directly below the burned inner entrance doors.
- **Edited Two-Shot Stone Ascent & Porch Arrival (`SHOT_05_01` & `SHOT_05_02`, `4.8 s + 5.2 s`):**
  - **`SHOT_05_01` (`4.8 s`, Forecourt Steps Ascent `z = 28.6 → 25.45`, `y = 0.020 → 0.926`):** Low-medium diagonal tracking shot (`FOV = 40°`) as Kavita climbs the wide sandstone forecourt steps; footstep foley switches cleanly from `sfx_footstep_gravel.wav` to resonant `sfx_footstep_stone.wav`.
  - **`SHOT_05_02` (`5.2 s`, Editorial Cut to Inner Porch Threshold `z = 11.45 → 7.80`, `y = 0.926 → 1.160`):** Camera inside the scorched portico columns (`(-1.42, 2.18, 11.6)` → `(-1.08, 2.15, 9.65)`, `FOV = 40°`) reveals the towering blackened mahogany double doors (`FrontDoor_Leaf_West/East` at `z = 5.665`) as Kavita climbs the porch steps and halts at `(-0.18, 1.160, 7.80)`. Ambient wind rises slightly (`0.24`) through the portico pillars.
- **Downward Gaze, Macro Broken Photo Insert & Stricken Reaction (`SHOT_05_03` & `SHOT_05_04`, `DEF-05` Fix `[PROPOSED]`):**
  - **`SHOT_05_03` (`3.2 s`, Downward Gaze Follow into Macro Broken Frame Insert):** Begins on Kavita's upper body/face (`(-0.62, 2.28, 8.38)`, `FOV = 37°`) as her **eyes drop downward first** (`pitch 8° → 35°`, `yaw -4° → -16°`), followed `110 ms` later by head and neck; camera tilts and glides smoothly down her sightline into a sharp macro insert (`(0.31, 1.58, 6.94)` → `(0.32, 1.18, 6.68)`, `FOV = 30.5°`, `DoF dist = 1.65 m`, `amount = 0.042`).
  - **Prop & Material Precision (`DEF-05`):** `Opening_PhotoFrame_Broken_Final.glb` shows splintered charred wood miter joints, jagged `PhotoGlass_Remnant` catching a cool diagonal moonlight streak, `2` surrounding `Glass_ShardCluster_Small.glb` clusters glinting with dark specular Fresnel edges (not flat blue discs), and `Photo_Image_Replaceable` displaying the temporary sepia placeholder (`normal_scale <= 0.06` so zero quilted polka-dot artifacts appear; **never invent final family portrait artwork**).
  - **`SHOT_05_04` (`1.2 s`, `[PROPOSED]` Tight Emotional Recognition Close-Up):** Cut back up to a tight low-angle close-up on Kavita's face looking down (`(0.16, 2.18, 6.92)` → `(-0.14, 2.52, 7.72)`, `FOV = 31°`, `DoF dist = 1.45 m`, `amount = 0.052`). Her expression fractures into `PHOTO_SHOCK_GRIEF` (`Fcl_BRW_Sorrow = 0.84`, `Fcl_EYE_Surprised = 0.38`, `Fcl_MTH_O = 0.18`), chest freezing mid-inhale as `Ambience_HorrorDrone` drops to `-20.5 dB` and `sfx_flashback_whoosh_drop.wav` pulls us directly into her memory.

### BEAT 06 — FLASHBACK 3: KAVITA SHOUTS FOR ARAV (`SHOT_06_01` – `SHOT_06_02`)
- **Narrative & Emotional Purpose:** The emotional heart of the opening cinematic. Unlike Flashbacks 1 and 2 (environmental fire memories), Flashback 3 is a raw, intimate human memory of Kavita on the night of the fire, wearing her crimson Indian Salwar-Kameez suit (`V04_Suit_Variant`), crying uncontrollably and shouting her husband's name in helpless desperation: **`"Arav! Arav!"`**.
- **Atmosphere & Staging Upgrade (`DEF-06` Fix `[PROPOSED]`):**
  - Staged in the isolated memory space `(0.0, 0.0, -90.0)` so present-day burned porch props never intrude, **but** NEON must eliminate the sterile "black model-viewer void" look by adding: (a) a soft warm amber-indigo vertical gradient backdrop falloff (`3.5 m` behind Kavita), (b) slow out-of-focus drifting fire-night smoke wisps and `18–24` rising warm embers (`z = -91.5 .. -93.0`, blurred softly by `DoF dist = 2.6 m`, `amount = 0.055`), and (c) subtle pulsing `3.2 ± 0.45` fire-echo rim flicker on `MemoryRimLight_WarmFireEcho` so the viewer feels the burning haveli just off-camera without inventing any prohibited new room or story event.
- **Two-Shot Emotional Coverage (`5.4 s` total `[PROPOSED]`):**
  - **`SHOT_06_01` (`2.6 s`, Medium Crying Suit Performance — First `"Arav!"` Call):** Camera at `(0.08, 1.42, -88.18)` pushing slowly to `(0.05, 1.44, -88.46)` (`FOV = 35°`), clearly showcasing the skinned crimson Indian Salwar-Kameez, draped `IndianSuit_DupattaShawl` with warm fire-rim translucency, and Kavita's inward-drawn pleading hands trembling asymmetrically near her collarbone/chest (`target_crying_body = 0.92`). At `t = 0.78 s`, her diaphragm heaves and she shouts the first **`"Arav!"`** (`DLG_FB3_ARAV_CALL_1`).
  - **`SHOT_06_02` (`2.8 s`, `[PROPOSED]` Intimate Tear-Lit Close-Up — Second `"Arav!"` Call):** Motivated axial cut/push on her ragged breath (`t = 2.60 s`) to `(-0.12, 1.48, -88.88)` → `(-0.08, 1.49, -89.02)` (`FOV = 31°`, `DoF dist = 1.65 m`, `amount = 0.058`). Chiaroscuro `42°` `MemoryKeyLight_Cool` + warm orange fire rim illuminates wet lower-eyelid tear sheen, furrowed grief brows (`SUIT_CRYING`: `Fcl_BRW_Sorrow = 0.94`, `Fcl_EYE_Sorrow = 0.86`, `Fcl_EYE_Close = 0.32`), trembling jaw, and full phonetic viseme articulation (`Fcl_MTH_A = 0.72`, `Fcl_MTH_Large = 0.34` → labiodental `-v`) on the second desperate **`"Arav!"`** (`DLG_FB3_ARAV_CALL_2`). No extra words. No theatrical flailing.

### BEAT 07 — RETURN TO PRESENT (`SHOT_07_01`)
- **Narrative & Emotional Purpose:** Bridge the shattering grief of Flashback 3 back into physical present-day reality on the cold burned porch without any jarring cut or emotional reset. Kavita carries the residue of that scream inside her silent body.
- **Visual, Spatial & Somatic Continuity (`SHOT_07_01`, `1.55 s`):**
  - Instant wardrobe/rig swap back to `V04_Present_Variant` at `(0.05, 1.160, 7.04)` facing `-Z` (`PI`) toward the burned inner double doors (`z = 5.665`), softened across the cut by `0.35 s` ACES exposure/color settle (`warm fire rim → cool indigo moonlight`) and receding reverberant decay (`return_to_present_from_fb3`).
  - **Somatic Transition:** Kavita does **not** snap to a stiff neutral idle. She begins slightly hunched (`spine forward 5.5°`), eyes downcast (`pitch +14° → +2°`) blinking rapidly twice to clear memory tears, shoulders dropping on a heavy silent exhale (`FINAL_RESTRAINED_GRIEF`: `Fcl_BRW_Sorrow = 0.76`, `Fcl_EYE_Sorrow = 0.64`), before taking two slow, deliberate stone-porch steps (`0.05, 1.16, 7.04` → `0.18, 1.16, 6.26`, `sfx_footstep_stone.wav`) up to arm's reach of the scorched mahogany door.
  - **Camera:** Medium profile-three-quarter porch framing (`(1.38, 2.26, 7.36)` gliding to `(1.22, 2.28, 7.04)`, `FOV = 38°`, `DoF = 0.0` ramping gently toward `0.025`), keeping both Kavita's present-day aviator jacket/scarf and the charred inner door panels clearly anchored in space.

### BEAT 08 — FINAL DOOR CONTACT AND GAMEPLAY HANDOFF (`SHOT_08_01` – `SHOT_08_04`)
- **Narrative & Emotional Purpose:** Deliver the quietest and loudest emotional contrast of the cinematic back-to-back, culminating in Kavita's broken cry to Arav through the burned door and passing agency invisibly to the player.
- **Hand Reach & Tactile Door Contact (`SHOT_08_01`, `1.25 s`):**
  - Continuing seamlessly from `SHOT_07_01` (`(1.22, 2.28, 7.04)` → `(1.12, 2.34, 6.68)`, `FOV = 37°`), Kavita raises her right arm slowly from her side — elbow slightly soft, wrist leading, fingers gradually uncurling from their relaxed curve into an open, vulnerable palm — until her palm and fingertips press flat against the blistered, soot-darkened wood of `FrontDoor_Leaf_East` at `InnerEntrance_HandContactAnchor (0.36, 2.38, 5.68)` (**zero mesh penetration, zero floating gap `<= 3 mm`**).
  - Subtle dry wood/leather tactile thud `sfx_door_hand_contact.wav` (`-5.2 dB`) sounds at exact contact; her upper body leans `2.5°` forward into her palm so genuine body weight rests against the door.
- **The Canonical `1.60 s` Stillness Hold (`SHOT_08_02`, `1.60 s` within locked `1–2 s` rule):**
  - Tight golden-ratio medium close-up (`(1.06, 2.38, 6.52)` → `(0.24, 2.40, 5.74)`, `FOV = 36°`, `DoF dist = 2.4 m`, `amount = 0.048`, unobstructed by porch pillar edges).
  - **Acoustic Vacuum:** `enter_final_stillness_hold` drops `Ambience_HorrorDrone` to `-28.0 dB` and wind to near-silence (`0.08`). For **`1.60 seconds`**, Kavita is completely still save for her trembling fingers pressed into the charred grain and a slow, deep chest inhale gathering in the final `0.35 s`.
- **The Final Sorrow-Broken `"Arav!"` Cry (`SHOT_08_03`, `2.80 s`):**
  - Cut to an intimate door-side facial close-up (`(-0.48, 2.54, 5.82)` drifting `6 cm` to `(-0.44, 2.56, 5.85)` looking at `(0.16, 2.56, 6.26)`, `FOV = 33°`, `DoF dist = 2.15 m`, `amount = 0.060`).
  - **Lighting Fix (`DEF-07` `[PROPOSED]`):** Replace close point-light shadow hardness with a soft, broad `48°` porch bounce fill (`3.4 m` distance, `energy = 0.36`, no harsh nose-bridge shadow line) while cool moonlight rims her hair and wet eyelashes.
  - **Vocal & Acting Climax:** At `t = 0.08 s`, Kavita **loudly shouts `"Arav!"`** (`DLG_BEAT08_FINAL_ARAV_SHOUT` via `REPLACEABLE_Voice_Kavita_Beat08_Arav` — **loud, sorrow-broken, emotionally raw, NEVER a whisper**). Her head pitches slightly toward the door seam, neck/shoulders tense (`target_shout_impulse = 1.0`), brows knot in `FINAL_ARAV_SHOUT` (`Fcl_BRW_Sorrow = 0.92`, `Fcl_EYE_Sorrow = 0.78`), and mouth shapes full `"A-r-a-v!"` visemes before exhaling into trembling silence as the echo dies against the stone porch (`1.45 s – 2.80 s`).
- **Seamless Gameplay Handoff (`SHOT_08_04`, `2.00 s`):**
  - **Zero Extra Scene Rule:** Immediately after the `"Arav!"` echo settles, transition directly into gameplay readiness without adding any extra scene, fade-to-black title, or dialogue.
  - **Anti-Snap Camera & Character Blending (`DEF-07` `[PROPOSED]`):** Over `2.00 s`, Kavita gently lowers her right hand (`target_hand_reach 1.0 → 0.0` relaxed at side), her spine levels into upright grounded stance at `(0.18, 1.160, 6.26)` facing `-Z`, `DoF` ramps smoothly to `0.0000`, `Kavita_CinematicFaceKey` fades to `0.0`, and `CinematicCamera` glides smoothly along an S-curve (`smoothstep`) to the exact gameplay handoff anchor **`(0.18, 2.76, 7.55)`** (or matched first-person eye anchor `(0.18, 2.68, 6.26)` when production hookup is later enabled — configurable via `@export var handoff_camera_mode`, defaulting to non-clipping third-person/threshold framing `FOV = 46°`, `DoF = 0.0`) before emitting `gameplay_handoff_requested("OPENING_CINEMATIC_COMPLETE_PASS_CONTROL_TO_PLAYER")`.

---

## 5. Shot-by-Shot Camera Plan

The complete opening cinematic comprises **`24` distinct, editorially motivated shots** across the `8` canonical beats (`~83.5 s` post-PLAY target duration, within `±2 s` of the verified `81.96 s` baseline). Every shot specifies all 16 mandatory cinematographic, lighting, audio, and frame-by-frame acceptance attributes.

### 5.1 Master Shot Index Table (`SHOT_01_01` – `SHOT_08_04`)

| Shot ID | Beat | Shot Scale & Type | Start (`s` post-PLAY) | Dur (`s`) | Camera Position (`Vector3`, `[E]`/`[P]`) | Look-At Target (`Vector3`) | FOV (`°`) | DoF (`dist` / `amt`) | Transition Out |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`SHOT_01_01`** | `B01` | Close-Medium Diegetic Menu Hold | `Pre-Click` | `∞` (Wait) | `(0.00, 1.43, 71.56)` `[E]` | `(0.00, 1.38, 70.50)` | `38.0°` | `Off (0.000)` | Click Unlatch (`0.09s`) |
| **`SHOT_01_02`** | `B01` | Continuous Boom/Tilt Fall Track | `0.00 s` | `1.65 s` | `(0.00, 1.43, 71.56) → (p.x+0.24, 0.34, p.z+0.86)` `[E]` | `Plate Center (p.x, max(0.03,p.y), p.z)` | `38.0→37.0°` | `Off (0.000)` | Continuous Hold (`0 cut`) |
| **`SHOT_01_03`** | `B01` | Low Ground Insert — Road Emergence | `1.65 s` | `2.70 s` | `(p.x+0.24, 0.34, p.z+0.86) → (p.x+0.32, 0.48, p.z+1.24)` `[E]` | `p + (0.0, 0.03, -0.35)` | `37.0→40.0°` | `Off (0.000)` | Continuous Pull (`0 cut`) |
| **`SHOT_01_04`** | `B01` | Low-to-Mid Pull — Estate & Open Gate Emergence | `4.35 s` | `2.90 s` | `→ (0.58, 1.42, 74.20)` `[E]` | `p.lerp((0.0, 1.35, 56.0), 0.48)` | `40.0→43.0°` | `Off (0.000)` | Continuous Crane (`0 cut`) |
| **`SHOT_01_05`** | `B01` | Wide Crane Rise — Full Haveli & Plate Establishing | `7.25 s` | `4.00 s` | `→ (0.82, 2.95, 76.80)` `[E]` | `→ (0.00, 4.10, 34.00)` | `43.0→48.0°` | `Off (0.000)` | Continuous Push (`0 cut`) |
| **`SHOT_02_01`** | `B02` | Medium-Wide 3/4 Push — Open Outer Gate & Kavita | `11.25 s` | `2.60 s` | `→ (1.92, 1.62, 67.20)` `[E]` | `→ (-0.10, 1.65, 57.50)` | `48.0→41.0°` | `Off (0.000)` | Motivated Hard Cut |
| **`SHOT_02_02`** | `B02` | Medium Close-Up — 4-Stage Wind Gust Portrait | `13.85 s` | `7.00 s` | `(1.38, 1.42, 65.28) → (1.52, 1.45, 65.10)` `[P]` | `(-0.06, 1.43, 64.12)` `[P]` | `33.5→32.5°` | `1.85m / 0.046` | Hard Cut on Step Onset |
| **`SHOT_02_03`** | `B02` | Medium Tracking — Crossing Open Outer Gate | `20.85 s` | `4.40 s` | `kp + (1.95→1.65, 1.56, 3.15→2.85)` `[E]` | `kp + (-0.15, 1.24, -2.60)` | `40.0°` | `Off (0.000)` | Editorial Match-Stride Cut |
| **`SHOT_02_04`** | `B02` | Medium 3/4 Front-Right Track — Driveway Deceleration | `25.25 s` | `4.80 s` | `kp + (2.25, 1.58, 2.75)` `[E]` | `kp + (-0.85, 1.26, -1.60)` | `39.0°` | `Off (0.000)` | Hard Cut on Stop/Eye-Lead |
| **`SHOT_03_01`** | `B03` | Medium Over-Shoulder Two-Shot — Burned Tree | `30.05 s` | `1.70 s` | `(-0.35, 1.54, 49.40)` `[E]` | `(-4.80, 1.95, 47.60)` `[P]` | `40.0°` | `Off (0.000)` | Reverse Reaction Cut |
| **`SHOT_03_02`** | `B03` | Medium Close-Up Reverse — Kavita Eye/Head Look-At | `31.75 s` | `1.60 s` | `(-3.05, 1.52, 47.55) → (-2.95, 1.53, 47.62)` `[P]` | `(-1.62, 1.48, 48.30)` `[P]` | `34.0°` | `1.80m / 0.045` | Memory Whoosh Cut (`FB1`) |
| **`SHOT_03_03`** | `B03` | Wide Dramatic Crane Drift — Flashback 1 Blazing Haveli | `33.35 s` | `4.60 s` | `(-14.5, 6.20, 43.5) → (-10.2, 5.80, 37.5)` `[E]` | `(0.0, 6.4, 8.0) → (0.0, 6.6, 6.5)` | `46.0°` | `Off (0.000)` | Acoustic/Exposure Dissolve Cut |
| **`SHOT_04_01`** | `B04` | Medium Tracking — Resuming Walk Past Burned Tree | `37.95 s` | `3.80 s` | `kp + (2.10, 1.68, 3.25)` `[E]` | `kp + (-0.65, 1.24, -2.00)` | `40.0°` | `Off (0.000)` | Editorial Match-Stride Cut |
| **`SHOT_04_02`** | `B04` | Medium Tracking — Turnaround & Bench Approach | `41.75 s` | `4.60 s` | `kp + (2.25, 1.64, 2.70)` `[E]` | `kp + (-1.15, 1.12, -1.20)` | `39.0°` | `Off (0.000)` | Hard Cut on Pivot |
| **`SHOT_04_03`** | `B04` | Medium Two-Shot — Burned Wooden Bench Discovery | `46.35 s` | `1.60 s` | `(-5.65, 1.56, 35.45)` `[E]` | `(-9.40, 0.85, 33.68)` `[P]` | `39.0°` | `Off (0.000)` | Reverse Reaction Cut |
| **`SHOT_04_04`** | `B04` | Medium Close-Up Reverse — Kavita Bench Distress | `47.95 s` | `1.60 s` | `(-8.55, 1.44, 32.95) → (-8.46, 1.45, 33.02)` `[P]` | `(-7.05, 1.46, 33.80)` `[P]` | `34.0°` | `1.90m / 0.046` | Memory Whoosh Cut (`FB2`) |
| **`SHOT_04_05`** | `B04` | Low Medium Push-In — Flashback 2 Burning Bench & Siren | `49.55 s` | `4.60 s` | `(-7.60, 1.28, 35.40) → (-8.25, 1.38, 34.65)` `[E]` | `(-10.80, 0.62, 33.60)` | `38.0°` | `Off (0.000)` | Acoustic/Exposure Dissolve Cut |
| **`SHOT_05_01`** | `B05` | Low-Medium Diagonal Track — Forecourt Stone Steps | `54.15 s` | `4.80 s` | `(2.05→1.55, 1.92→2.24, 29.8→27.4)` `[E]` | `kp + (-0.10, 1.15, -1.60)` | `40.0°` | `Off (0.000)` | Editorial Match-Stride Cut |
| **`SHOT_05_02`** | `B05` | Medium Portico Reveal — Burned Inner Porch Arrival | `58.95 s` | `5.20 s` | `(-1.42→-1.08, 2.18→2.15, 11.6→9.65)` `[E]` | `(0.00, max(1.65,kp.y+1.08), min(kp.z-1.6,5.8))` | `40.0°` | `Off (0.000)` | Continuous Tilt Into Gaze |
| **`SHOT_05_03`** | `B05` | Gaze-Follow Tilt to Macro Insert — Broken Photo Frame | `64.15 s` | `3.20 s` | `(-0.62, 2.28, 8.38) → (0.31, 1.58, 6.94)` `[E]` | `(-0.08, 2.10, 7.30) → (0.32, 1.18, 6.68)` | `37.0→30.5°` | `1.65m / 0.042` | Hard Cut on Shock Inhale |
| **`SHOT_05_04`** | `B05` | Tight Low-Angle Close-Up — Kavita Photo Shock Reaction | `67.35 s` | `1.20 s` | `(0.16, 2.18, 6.92) → (0.14, 2.22, 6.98)` `[P]` | `(-0.14, 2.52, 7.72)` `[P]` | `31.0°` | `1.45m / 0.052` | Match-Emotion Cut (`FB3`) |
| **`SHOT_06_01`** | `B06` | Medium Push-In — FB3 Indian Suit Crying (1st `"Arav!"`) | `68.55 s` | `2.60 s` | `(0.08, 1.42, -88.18) → (0.05, 1.44, -88.46)` `[P]` | `(0.00, 1.36, -90.00)` | `35.0°` | `2.60m / 0.050` | Axial Cut on Sobbing Breath |
| **`SHOT_06_02`** | `B06` | Intimate Chiaroscuro CU — FB3 Tears (2nd `"Arav!"`) | `71.15 s` | `2.80 s` | `(-0.12, 1.48, -88.88) → (-0.08, 1.49, -89.02)` `[P]` | `(0.00, 1.45, -90.00)` | `31.0°` | `1.65m / 0.058` | Reverberant Decay Cut |
| **`SHOT_07_01`** | `B07` | Medium 3/4 Porch Profile — Return to Present & 2 Steps | `73.95 s` | `1.55 s` | `(1.38, 2.26, 7.36) → (1.22, 2.28, 7.04)` `[E/P]` | `(0.20, 2.26, 5.72)` | `38.0°` | `Off→0.020` | Continuous Into Reach (`0 cut`) |
| **`SHOT_08_01`** | `B08` | Medium-Close Profile — Right Palm Contacts Burned Door | `75.50 s` | `1.25 s` | `(1.22, 2.28, 7.04) → (1.12, 2.34, 6.68)` `[E/P]` | `(0.22, 2.32, 5.73)` | `37.0°` | `2.50m / 0.036` | Continuous Settle (`0 cut`) |
| **`SHOT_08_02`** | `B08` | Golden-Ratio Close-Medium — `1.60 s` Silent Hand Hold | `76.75 s` | `1.60 s` | `→ (1.06, 2.38, 6.52)` `[E]` | `→ (0.24, 2.40, 5.74)` | `36.0°` | `2.40m / 0.048` | Hard Cut on Sharp Inhale |
| **`SHOT_08_03`** | `B08` | Intimate Door-Side Close-Up — Loud Sorrowful `"Arav!"` | `78.35 s` | `2.80 s` | `(-0.48, 2.54, 5.82) → (-0.44, 2.56, 5.85)` `[P]` | `(0.16, 2.56, 6.26)` | `33.0°` | `2.15m / 0.060` | Smooth Pull-Back (`0 cut`) |
| **`SHOT_08_04`** | `B08` | Smooth Pull-Back Into Exact Gameplay Handoff Framing | `81.15 s` | `2.00 s` | `→ (0.18, 2.68, 7.42)` `[P]` | `→ (0.18, 2.38, 5.65)` | `33.0→46.0°` | `0.060→0.000` | `gameplay_handoff_requested` |

*(Note: `SHOT_01_02..01_05` form one unbroken virtual one-take across `11.25 s`; `SHOT_07_01..08_02` and `SHOT_08_03..08_04` also flow continuously without hard cuts, yielding `24` distinct camera setups / `28` logical sub-shots in `83.15 s` total post-PLAY runtime.)*

---

### 5.2 Exhaustive Per-Shot Direction & Frame-by-Frame Acceptance Specifications

#### `SHOT_01_01` — Diegetic Main Menu Hold (`BEAT 01`)
- **Story Purpose:** Present a finished, museum-grade psychological-horror main menu whose `PLAY` button is secretly the real 3D bronze nameplate waiting to fall.
- **Exact Location & State:** Country Road (`z = 70.5`), `MENU_VOID` override (`fog_depth_begin = 0.9 m`, `fog_depth_end = 4.6 m`, `fog_sky_affect = 1.0`, `MenuFloor_DissolveVeil` opacity `1.0`).
- **Visible Props & UI:** `PlayPlate_RigidBody` frozen at `(0.0, 1.44, 70.5)` facing `+Z`; 7 menu labels (`PLAY` aligned with 3D plate, `SETTINGS`, `GRAPHICS / GAME SETTINGS`, `AUDIO`, `CONTROLS`, `CREDITS`, `QUIT`) + `ASHES AT 2:13` title.
- **Camera & Lens:** `(0.0, 1.43, 71.56)` (`1.06 m` distance), `FOV = 38.0°` (~50mm full-frame normal portrait lens), subtle `±9 mm` sinusoidal breathing (`0.42 rad/s`), `DoF = 0.0`.
- **Lighting & Materials:** `Menu_Plate_KeySpot` (`(0.38, 2.85, 71.85)`, warm ivory `(0.94, 0.90, 0.84)`, `energy = 2.75–3.15`, `shadow_enabled = true`) rakes across the dark antique bronze (`roughness = 0.78`, `metallic = 0.46`, `normal_scale = 0.12`) and raised brushed-brass `PLAY` lettering (`roughness = 0.42`, `metallic = 0.78`).
- **Audio:** `Ambience_HorrorDrone` at `-17.0 dB` (`Ambience` bus). Hovering `PLAY` adds no UI beep — only silent warm optical hover glow (`Menu_Plate_HoverLight`, `energy -> 1.05`).
- **Frame-by-Frame QA Acceptance:** Zero specular polka-dot fireflies on bronze; all 7 menu entries crisp and non-overlapping; clicking any of the 6 lower items triggers zero action; pressing `Space`/`Enter`/`R` triggers zero action.

#### `SHOT_01_02` — Physical Gravity Fall, Impact & Micro-Bounce (`BEAT 01`)
- **Story Purpose:** Prove visceral physical weight (`3.8 kg` cast metal) through real Jolt physics and continuous camera follow.
- **Location & State:** `(0.0, 1.44 → 0.040, 70.5 → ~70.36)`, `MENU_VOID` transitioning `fog_depth_end 4.6 → 6.8 m`.
- **Action & Physics:** `0.26 s` menu UI fade + `0.09 s` mechanical unlatch delay → Jolt unfreeze, central impulse `(0.16, 0.38, -0.46)`, angular velocity `(-1.90, 0.26, -0.14)` → strikes `Road_PhysicsFloor` at `t ~ 0.63 s`, executes one low heavy bounce (`<= 3.5 cm`), settles flat face-up (`front_dot_up >= 0.98`) by `t ~ 1.45 s`, holds `0.28 s`.
- **Camera & Focus:** Continuous exponentially damped boom/tilt (`k = 5.0/s` pos, `7.5/s` look) down to `(p.x + 0.24, 0.34, p.z + 0.86)` (`34 cm` off ground, `FOV 38° → 37°`, `DoF = 0.0`).
- **Lighting Fix (`DEF-01` `[PROPOSED]`):** Maintain `Menu_Plate_KeySpot` tracking `_cam_look` AND fade in a soft cool-slate grazing bounce light (`PlateSettle_RimFill`, `OmniLight3D` at `(-0.55, 0.42, 69.85)`, `Color(0.58, 0.68, 0.86)`, `energy 0.0 → 0.32`, `range = 2.6 m`) so the dark floor surface, bronze edge bevels, and contact shadow remain unmistakably visible on impact.
- **Audio:** `sfx_play_click.wav` (`-5.5 dB`) at `t = 0.00 s`; `sfx_plate_metal_impact.wav` (`-4.8 dB`) triggered dynamically on first `get_contact_count() > 0`.
- **Frame-by-Frame QA Acceptance:** Zero floor clipping (`min Y >= 0.025 m`); `PLAY` word completely legible at rest; surrounding 0.5 m floor rim clearly distinguishable from background void (fixing `02_plate_fall_and_settle.png` dark crush).

#### `SHOT_01_03` — Stage C: Road Emergence Around Stationary Plate (`BEAT 01`)
- **Story Purpose:** First perceptual shift — the dark menu floor around the unchanged bronze plate materializes into a damp, cracked country asphalt road at night.
- **Location & Continuity:** Centered on `_settled_plate_pos` (`~ (0.04, 0.040, 70.36)`). `verify_plate_continuity()` must report `same_instance_id = true`, `drift_m < 0.005 m`.
- **Camera & Focus:** Low angle pulls gently back and up from `(0.24, 0.34, 0.86)` offset to `(0.32, 0.48, 1.24)` offset (`FOV 37° → 40°`, `DoF = 0.0`), gazing slightly past the plate (`-0.35 m Z`) as the road stretches northward.
- **Lighting & Shader Progression:** `menu_floor_reveal.gdshader` `reveal_radius` expands `0.0 → 15.5 m`; `MoonLight` rises `0.0 → 0.34`; `ambient_light_energy` rises `0.14 → 0.24`; `MainCountryRoad` triplanar asphalt normal relief (`roughness = 0.80`) catches cool slate-blue grazing sheen without white mirror glare.
- **Audio:** `sfx_road_reveal_swell.wav` (`-8.5 dB`) swells beneath the low horror drone.
- **Frame-by-Frame QA Acceptance:** Smooth `2.8 m` feathered shader dissolve edge (no hard circular ring line); `PLAY` lettering crisp and stationary.

#### `SHOT_01_04` — Stage D: Estate Boundary, Open Gate & Kavita Silhouette Reveal (`BEAT 01`)
- **Story Purpose:** Expand the world from the road verge to the ancestral property perimeter, revealing the **already-open** outer iron gate and Kavita waiting silently at the threshold.
- **Visible Elements:** Settled `PLAY` plate in lower foreground; `Estate_Boundary_And_Gate` stone walls, weathered stone pillars, open wrought-iron leaves (`z = 62.0`); `Kavita_V04_CharacterRig` (`V04_Present_Variant`) visible at `(0.0, 0.022, 64.2)` facing `-Z`; asymmetric estate trees swaying lightly.
- **Camera & Focus:** Pulls back/rises to `(0.58, 1.42, 74.20)` (`FOV 40° → 43°`, `DoF = 0.0`), look-at tilting smoothly upward toward `(0.0, 0.68, 63.5)`.
- **Lighting & Wind:** `reveal_radius` `15.5 → 40.0 m`, `veil_opacity → 0.0` (`MenuFloor_DissolveVeil` hidden cleanly at `t = 1.0`); `fog_depth_end` `19.5 → 68.0 m`; `MoonLight` `0.36 → 0.88`; ambient wind (`0.11`) starts swaying outer gate trees.
- **Audio:** `Ambience_OutdoorWindBase` (`-26.0 dB`) and spatial `Ambience_TreesFoliageWind_3D` fade in smoothly.
- **Frame-by-Frame QA Acceptance:** Outer gate is already open (zero gate-swing animation); Kavita does not pop into visibility inside clear camera view (made visible at `t = 0.0` of `SHOT_01_04` while still veiled by `40 m` nocturnal mist).

#### `SHOT_01_05` — Stage E: Full Ancestral Haveli Crane Establishing Shot (`BEAT 01`)
- **Story Purpose:** Deliver the iconic wide title-world tableau uniting foreground `PLAY` plate, midground Kavita at the open outer gate, background burned ancestral haveli, and atmospheric blue-cloudy horror sky.
- **Camera & Composition:** Cranes smoothly to `CAM_HOUSE_REVEAL_POS (0.82, 2.95, 76.80)` looking at `(0.0, 4.10, 34.00)` (`FOV 43° → 48°` ~35mm anamorphic-feel wide establishing, **`DoF = 0.0000`**).
- **Lighting & Atmosphere:** Full `STATE_A` present-day nocturnal balance reached (`MoonLight = 1.16`, `ambient = 0.54`, `fog_sky_affect = 0.14`, ACES `exposure = 1.18`, `saturation = 0.86`). `blue_cloudy_horror_sky.gdshader` displays layered moonlit indigo-blue clouds above the mansion's charred gables and east conservatory (`0` active flames in present-day!).
- **Frame-by-Frame QA Acceptance:** `PLAY` plate still visible at bottom edge of road; both wings and upper chhatri of burned mansion uncropped; zero depth-of-field blur anywhere in frame; zero orange fire leakage.

#### `SHOT_02_01` — Medium-Wide Threshold Push to Open Outer Gate (`BEAT 02`)
- **Story Purpose:** Shift visual gravity from the vast estate onto Kavita standing alone before the open gate.
- **Characters & Action:** Kavita at `(0.0, 0.022, 64.2)`, `yaw = PI` (facing `-Z` toward mansion), subtle breathing (`0.26 Hz`), relaxed fingers, stillness conveying dread before stepping onto the grounds.
- **Camera & Focus:** Smooth `2.60 s` glide from `(0.82, 2.95, 76.80)` down to `(1.92, 1.62, 67.20)` looking at `(-0.10, 1.65, 57.50)` (`FOV 48° → 41°`, `DoF = 0.0`). Frames Kavita slightly left-of-center from rear-three-quarter right, flanked by both stone gate pillars and the distant dark mansion down the cobble axis.
- **Lighting & Shadows:** `MoonLight` Split-1 crisp-soft shadow + `Kavita_GroundContactShadow` firmly plant both leather boots on the gravel/cobble apron.
- **Frame-by-Frame QA Acceptance:** Zero floating boot gap; wrought-iron bars and pillar normal relief crisp; mansion entrance readable down the central axis.

#### `SHOT_02_02` — Signature 4-Stage Wind Gust Medium Close-Up (`BEAT 02`, `[PROPOSED]` Re-Framing)
- **Story Purpose:** Give the audience an unforgettable, intimate look at Kavita's face and tactile clothing/hair physics as a cold night gust sweeps across the haveli threshold before she walks inside.
- **Exact Re-Framed Camera (`DEF-02` Fix `[PROPOSED]`):** Cut to **`Vector3(1.38, 1.42, 65.28)`** drifting `18 cm` to **`Vector3(1.52, 1.45, 65.10)`**, looking North-West at **`Vector3(-0.06, 1.43, 64.12)`** (`height = 1.42 m` just below eye line `1.49 m`, `FOV = 33.5° → 32.5°` ~60mm portrait lens).
- **Focus & Background Separation:** `CameraAttributesPractical` ramps smoothly (`4.0/s`) to `dof_blur_far_distance = 1.85 m`, `dof_blur_amount = 0.046`. Foreground Kavita (eyes, cheekbones, wool muffler, 20 fringes, flowing dark-auburn hair strands) is tack-sharp; background left/center shows softly defocused weathered west gate pillar, wrought-iron bars, swaying dark tree canopy, and blue-indigo clouds (**eliminating the flat empty southern grass horizon and lower-left dark shrub blobs of `05..07`**).
- **Lighting (`DEF-02` Skin Modeling Fix `[PROPOSED]`):** Replace `0.85 m` omni key with `Kavita_PortraitSoftKey` (`SpotLight3D` at `(2.85, 2.15, 66.10)`, aimed at Kavita's head, `Color(0.86, 0.88, 0.96)`, `energy = 0.72`, `spot_angle = 46°`, `spot_attenuation = 1.85`, `range = 6.5 m`). Delivers natural 4:1 nocturnal moonlight wrap across her left/front cheek while her right cheek falls into soft slate shadow and `MoonLight` rims her hair/scarf.
- **4-Stage Wind, Hair, Scarf & Gaze Choreography (`7.00 s`):**
  - `0.0–1.4 s` (Calm): Neutral composed sadness, hair resting, gentle breath.
  - `1.4–2.8 s` (Onset): WSW→ENE wind rises; outer hair bangs and scarf tassels stir; `14–20` small `0.036 m` dry leaves & fine ash drift ENE across mid-ground (`min 0.85 m` from lens).
  - `2.8–4.8 s` (Peak Gust): Scarf lifts `~0.21 m` ENE with traveling fabric waves (`scarf_wind_flutter.gdshader`); `47` hair bones wave with per-strand phase lag (`~28°–33°`); Kavita's eyes narrow slightly against the chill (`TREE_CONCERN_SADNESS`), head turning `-7°` yaw / `+3°` pitch into a poignant pensive profile-3/4.
  - `4.8–7.0 s` (Fade): Wind, cloth waves, hair springs, tree boughs, and wind foley decay organically back to `0.14` baseline as her gaze steadies back toward the mansion.
- **Audio:** `sfx_wind_gust_swell.wav` (peak `-7.9 dB`), `sfx_scarf_cloth_flutter.wav` (peak `-12.1 dB`), spatial `sfx_trees_foliage_wind.wav` (`-10.5 dB`).
- **Frame-by-Frame QA Acceptance:** Zero scarf-through-chin or scarf-through-chest clipping; single clean pinpoint catchlight in each eye; skin tone matches cool moonlit human complexion (neither chalky grey nor plastic orange); rich architectural gate/tree depth behind her.

#### `SHOT_02_03` — Crossing the Open Outer Boundary Gate (`BEAT 02`)
- **Story Purpose:** Show Kavita physically committing to enter the haunted estate grounds.
- **Movement (`_seg_3a_gate_entry`):** `(0.0, 0.022, 64.2) → (-0.08, 0.022, 62.6) → (-0.18, 0.022, 61.2)` (`3.01 m` over `4.40 s`; smooth `ramp_in = 0.24` from standstill to `0.78 m/s` steady cruise, `end_moving = true`).
- **Camera & Focus:** Medium 3/4 rear-right tracking shot (`kp + (1.95→1.65, 1.56, 3.15→2.85)` looking at `kp + (-0.15, 1.24, -2.60)`, `FOV = 40.0°`, `DoF → 0.000`). Passes cleanly beside the east stone gate pillar without clipping.
- **Audio:** `3` gravel/cobble footsteps (`sfx_footstep_gravel.wav` + quiet `sfx_cloth_movement.wav`) locked to exact heel-to-sole contact phases.
- **Frame-by-Frame QA Acceptance:** Stance foot stays locked to ground coordinates (`slip <= 1.5 cm` during single-support stance); smooth hip/shoulder counter-rotation.

#### `SHOT_02_04` — Lower Driveway Walk & Deceleration Near Burned Tree (`BEAT 02`)
- **Story Purpose:** Compress `9.6 m` of straight driveway cleanly via editorial match-cut and bring Kavita to a natural, hesitant stop as something off-left catches her eye.
- **Movement (`_seg_3b_tree_approach`):** `(-1.05, 0.022, 51.6) → (-1.35, 0.022, 49.9) → (-1.62, 0.022, 48.3)` (`3.35 m` over `4.80 s`; `start_moving = true` matching `SHOT_02_03` stride phase, smooth `ramp_out = 0.26` decelerating to `0.0 m/s`). During `3.75–4.80 s`, `target_look_yaw_deg` begins leading `0° → 26°` left.
- **Camera & Focus:** Motivated `>32°` angle shift to front-right 3/4 tracking (`kp + (2.25, 1.58, 2.75)` looking at `kp + (-0.85, 1.26, -1.60)`, `FOV = 39.0°`, `DoF = 0.0`).
- **Frame-by-Frame QA Acceptance:** Cut feels invisible on matching stride rhythm; zero sudden stop snap at `z = 48.3`; foreground lawn tufts show soft nocturnal olive-slate shading rather than harsh black paper cutouts.

#### `SHOT_03_01` — Over-Shoulder Landmark Discovery: Burned Tree (`BEAT 03`)
- **Story Purpose:** Establish spatial geography between stationary Kavita (`(-1.62, 0.022, 48.3)`) and the charred skeletal trunk of `Beat04_BurnedTree_Landmark` (`(-7.4, 0.0, 47.2)`).
- **Character Action:** Full stop balance settle; `target_look_yaw_deg` advances `26° → 56°`, `pitch -4° → -9°`, torso gently pivoting `~22°` left after `0.55 s` lag.
- **Camera & Composition:** `(-0.35, 1.54, 49.40)` looking toward `(-4.80, 1.95, 47.60)` (`FOV = 40.0°`, `DoF = 0.0`, `1.70 s`). Kavita occupies the right vertical third; the scorched tree silhouette rises cleanly on the left vertical third against blue-lit clouds (**check/offset any secondary unburned tree trunk in `Estate_Trees_And_Vegetation` that intrudes into center-left frame as noted in `09_burned_tree_lookat.png`**).
- **Frame-by-Frame QA Acceptance:** Charred bark fissures (`min albedo >= 0.27`, ridged normal relief) and radial ash ground scorch clearly legible under moonlight.

#### `SHOT_03_02` — Reverse 3/4 Frontal Reaction Close-Up: Tree Trigger (`BEAT 03`, `[PROPOSED]`)
- **Story Purpose:** Show the viewer Kavita's actual eyes and face reacting to the burned tree (`DEF-03` fix) so the memory trigger is emotionally earned before cutting to fire.
- **Camera & Focus:** Cut across the 180° eyeline axis (staying strictly on the south-west camera side of her gaze line!) to **`Vector3(-3.05, 1.52, 47.55)`** drifting `10 cm` toward **`Vector3(-2.95, 1.53, 47.62)`**, looking at **`Vector3(-1.62, 1.48, 48.30)`** (`FOV = 34.0°`, `DoF dist = 1.80 m`, `amount = 0.045`, `1.60 s`).
- **Acting & Pre-Flashback Cue:** Eyes locked toward frame-right (toward the tree), brows knitted in `TREE_CONCERN_SADNESS`, breath catching. Over the final `0.22 s`, `sfx_flashback_whoosh_drop.wav` begins (`J-cut`) and a subtle `+0.18` warm amber key pulse grazes her eyes right on the cut frame.
- **Frame-by-Frame QA Acceptance:** Both eyes clearly visible looking along the exact vector toward `(-7.4, 1.8, 47.2)` (zero cross-eyed or wall-eyed divergence); smooth eyebrow/mouth deformation.

#### `SHOT_03_03` — Flashback 1: The Haveli Engulfed in Fire (`BEAT 03`)
- **Story Purpose:** Traumatic wide memory eruption — the quiet ruin transforms instantaneously into the night of the fire, blazing fiercely while people shout and scream in panic around the estate.
- **Location & State:** `FLASHBACK_1_ACTIVE_HOUSE_FIRE` (`STATE_B`). Kavita hidden (`_kavita_rig.visible = false` or behind camera at `z = 48.3`).
- **Camera & Movement:** Sweeping dramatic crane drift from `(-14.5, 6.20, 43.5)` to `(-10.2, 5.80, 37.5)` looking at `(0.0, 6.4, 8.0) → (0.0, 6.6, 6.5)` (`FOV = 46.0°`, `DoF = 0.0`, `4.60 s`).
- **Fire, Smoke & Lighting (`DEF-04` Fix `[PROPOSED]`):**
  - `8` active fire emitters + dense dark-lit rising smoke columns + glowing ember updrafts (with `2.5 m` camera-sphere particle exclusion so **zero oversized orange square/blob clips the bottom-right corner**).
  - Add `4` non-destructive warm emissive interior fire-glow planes (`Color(1.0, 0.42, 0.10)`, emission `2.4–3.2` modulated by `firelight_flicker`) set `0.35 m` inside the burned ground-floor and first-floor window openings so flames visibly rage *inside* the haveli rooms.
  - `3` multi-frequency flickering fire-bounce `OmniLight3D`s illuminate the forecourt sandstone, porch pillars, conservatory ironwork, and nearby tree trunks (`ACES exposure = 1.16`, `saturation = 0.93`).
- **Audio:** `sfx_fire_house_roar.wav` (`-5.5 dB`) + `4` spatially distinct `AudioStreamPlayer3D` crowd scream nodes (`REPLACEABLE_CrowdVoice_Spatial_01..04` — near west wing, east conservatory, courtyard, distant gate).
- **Frame-by-Frame QA Acceptance:** Zero corner particle clipping; unmistakable warm fire bounce on mansion walls and trees; zero blown-out white fire cores (`ACES tonemap_white = 4.5`); smooth `0.38 s` audio/exposure decay out.

#### `SHOT_04_01` — Resuming Walk Past Burned Tree (`BEAT 04`)
- **Story Purpose:** Re-establish present-day cold blue quietude after the fire roar vanishes; Kavita steadies herself and walks onward.
- **Movement (`_seg_5a_leave_tree`):** `(-1.62, 0.022, 48.3) → (-2.22, 0.021, 47.0) → (-2.85, 0.021, 45.7)` (`2.88 m` over `3.80 s`, `ramp_in = 0.24`, `end_moving = true`). Head smoothly returns forward (`reset_look_smooth`).
- **Camera & Focus:** Medium 3/4 tracking (`kp + (2.10, 1.68, 3.25)`, `FOV = 40.0°`, `DoF = 0.0`).
- **Lighting & Audio:** Instant `0` fire emitters (`present_fire_leak = 0`), ACES smoothly settles (`5.4/s`) back to cool slate-indigo; quiet gravel footsteps resume in crisp contrast to the vanished inferno.
- **Frame-by-Frame QA Acceptance:** Zero lingering fire particles or orange light; natural acceleration from standing into stride.

#### `SHOT_04_02` — Courtyard Turnaround & Burned Bench Approach (`BEAT 04`)
- **Story Purpose:** Guide Kavita around the west arc of the dormant octagonal fountain turnaround toward the second memory trigger.
- **Movement (`_seg_5b_bench_approach`):** `(-5.95, 0.018, 36.8) → (-6.55, 0.018, 35.3) → (-7.05, 0.018, 33.8)` (`3.24 m` over `4.60 s`, `start_moving = true`, `ramp_out = 0.26` to full stop). Final `0.95 s`: eyes lead `28°` left, `+6°` downward.
- **Camera & Focus:** `kp + (2.25, 1.64, 2.70)` looking at `kp + (-1.15, 1.12, -1.20)` (`FOV = 39.0°`, `DoF = 0.0`), framing the moonlit fountain basin edge on frame-right and the dark silhouette of the burned wooden bench emerging ahead-left.
- **Frame-by-Frame QA Acceptance:** Dormant fountain water/stone coping clearly readable (not a black hole); smooth deceleration onto both planted boots.

#### `SHOT_04_03` — Two-Shot Discovery: Burned Wooden Bench (`BEAT 04`)
- **Story Purpose:** Frame Kavita turning toward `Opening_Bench_Burned_Final.glb` (`(-10.8, 0.0, 33.6)`), clearly establishing its charred wooden slats and warped iron frame in cold present-day moonlight.
- **Character Action:** `target_look_yaw_deg -> 58°`, `pitch -> +13°`; body pivots smoothly `~34°` toward the bench (`1.60 s`).
- **Camera & Focus:** `(-5.65, 1.56, 35.45)` looking at `(-9.40, 0.85, 33.68)` (`FOV = 39.0°`, `DoF = 0.0`).
- **Frame-by-Frame QA Acceptance:** Bench rests flush on terrain/cobble apron (zero floating legs); unmistakably reads as a **charred wooden garden bench** (never the stone bench prop).

#### `SHOT_04_04` — Reverse 3/4 Frontal Reaction Close-Up: Bench Trigger (`BEAT 04`, `[PROPOSED]`)
- **Story Purpose:** Reveal Kavita's rising anxiety and recognition (`BENCH_ANXIETY_DISTRESS`) on camera before Flashback 2 ignites (`DEF-03` fix).
- **Camera & Focus:** **`Vector3(-8.55, 1.44, 32.95) → Vector3(-8.46, 1.45, 33.02)`** looking at **`Vector3(-7.05, 1.46, 33.80)`** (`FOV = 34.0°`, `DoF dist = 1.90 m`, `amount = 0.046`, `1.60 s`).
- **Acting & Sound:** Eyes widened slightly in sorrow/dread (`Fcl_BRW_Sorrow = 0.72`, `Fcl_BRW_Surprised = 0.26`, lips parted `Fcl_MTH_A = 0.12`), chest breathing quicker (`0.38 Hz`). `sfx_flashback_whoosh_drop.wav` + distant pre-echo of fire siren enters `0.20 s` before cut.
- **Frame-by-Frame QA Acceptance:** Crisp eye alignment toward bench; soft nocturnal portrait wrap lighting (`Kavita_PortraitSoftKey` repositioned to `3.5 m` off-axis).

#### `SHOT_04_05` — Flashback 2: The Same Wooden Bench Burning + Fire-Brigade Siren (`BEAT 04`)
- **Story Purpose:** Show the exact same courtyard wooden bench actively engulfed in flames while panicked voices cry out and a fire-brigade siren wails in the distance.
- **Location & State:** `FLASHBACK_2_ACTIVE_BENCH_FIRE` (`STATE_C`) at `(-10.8, 0.0, 33.6)`.
- **Camera & Movement:** Low slow push-in from `(-7.60, 1.28, 35.40)` to `(-8.25, 1.38, 34.65)` looking at `(-10.80, 0.62, 33.60)` (`FOV = 38.0°`, `DoF = 0.0`, `4.60 s`).
- **Fire & Lighting:** All `4` `BenchFire_VFX` locator emitters burn actively along the wooden slats and backrest, throwing embers and dark smoke upward; `2` flickering `OmniLight3D` bounce lights cast warm orange-amber reflections across nearby cobblestones, iron bench legs, and adjacent boundary foliage.
- **Audio:** `sfx_fire_bench_crackle.wav` (`-5.0 dB` near-field); spatially distinct crowd panic (`REPLACEABLE_CrowdVoice_Spatial_01..04`); and `Ambience_FireBrigadeSiren_3D` (`sfx_fire_brigade_siren.wav`, `-8.5 dB` at `(-28.0, 4.0, 56.0)`) providing unmistakable off-estate emergency perspective.
- **Frame-by-Frame QA Acceptance:** Same bench mesh/position as `SHOT_04_03` (`0.000 m` shift); visible flame licking wooden slats; audible spatial separation between near fire crackle, mid-ground crowd, and distant SW siren.

#### `SHOT_05_01` — Forecourt Stone Steps Ascent (`BEAT 05`)
- **Story Purpose:** Return to quiet present-day stone architecture and carry Kavita up the grand forecourt steps toward the haveli facade.
- **Movement (`_seg_6a_forecourt_steps`):** `(-1.35, 0.020, 28.6) → (-1.12, 0.020, 27.95) → (-0.82, 0.926, 26.95) → (-0.72, 0.926, 25.45)` (`3.62 m` over `4.80 s`, climbing `0.906 m` step rise cleanly).
- **Camera & Focus:** Low-medium diagonal crane-track `(2.05→1.55, 1.92→2.24, 29.8→27.4)` looking at `kp + (-0.10, 1.15, -1.60)` (`FOV = 40.0°`, `DoF = 0.0`).
- **Audio:** Siren and fire crackle decay smoothly over first `0.45 s`; footsteps switch cleanly to resonant `sfx_footstep_stone.wav`.
- **Frame-by-Frame QA Acceptance:** Boots track the sandstone step elevation (`0.020 → 0.926 m`) smoothly without slicing deep through stone risers; broken mansion windows and charred furniture debris visible in forecourt background.

#### `SHOT_05_02` — Inner Mansion Porch Arrival (`BEAT 05`)
- **Story Purpose:** Establish the **burned inner mansion entrance** (`z = 5.665`, distinct from the outer road gate) towering over Kavita as she steps onto the upper porch deck.
- **Movement (`_seg_6b_porch_approach`):** `(-0.22, 0.926, 11.45) → (-0.20, 0.926, 11.12) → (-0.18, 1.160, 10.18) → (-0.18, 1.160, 7.80)` (`3.68 m` over `5.20 s`, `ramp_out = 0.26` to full stop `2.13 m` south of the burned inner doors).
- **Camera & Focus:** Inside west portico (`(-1.42→-1.08, 2.18→2.15, 11.6→9.65)`, `FOV = 40.0°`, `DoF = 0.0`), framing the soot-blackened portico arch, scorched mahogany double doors (`FrontDoor_Leaf_West/East`), and the glinting broken frame lying on the stone slabs ahead of her boots.
- **Frame-by-Frame QA Acceptance:** Clear visual distinction between this heavy burned mansion doorway and the outer wrought-iron gate; stone porch normal relief and soot staining legible.

#### `SHOT_05_03` — Downward Gaze Follow into Macro Broken Photo Frame Insert (`BEAT 05`)
- **Story Purpose:** Direct the audience's eye through Kavita's own downward gaze straight onto the broken family photograph frame and shattered glass below the burned entrance.
- **Camera Choreography (`3.20 s` continuous 3-stage move):**
  - `0.00–0.90 s`: Medium-close on Kavita (`(-0.62, 2.28, 8.38)` → `(-0.08, 2.10, 7.30)`, `FOV = 37°`) as her **eyes drop downward first** (`pitch 8° → 35°`), head and upper spine following smoothly.
  - `0.90–2.00 s`: Smooth downward camera boom/tilt tracking her sightline to `(0.08, 1.64, 7.36)` → `(0.32, 1.18, 6.68)` (`FOV 37° → 33.5°`).
  - `2.00–3.20 s`: Intimate macro push-in to `(0.31, 1.58, 6.94)` looking at `(0.32, 1.18, 6.68)` (`FOV 33.5° → 30.5°`, `DoF dist = 1.65 m`, `amount = 0.042`).
- **Prop, Glass & Lighting Detail (`DEF-05` Fix `[PROPOSED]`):**
  - `Beat06_BrokenPhotoFrame_Final` at `(0.32, 1.162, 6.68)`: cracked charred wooden frame casting crisp contact shadow onto porch stone; subtle cool-ivory moonlight glint (`PhotoFrame_FocusLight`, `energy = 0.38`, `shadow_enabled = true`) grazing across `PhotoGlass_Remnant` and the `2` `Glass_ShardCluster_Small.glb` scatters (`roughness = 0.04`, dark translucent slate-silver with bright grazing edge highlights).
  - `Photo_Image_Replaceable` displays the temporary sepia placeholder (`Photo_Image_Replaceable_Sepia.png`) with **`normal_scale <= 0.06`** (smooth archival photographic paper sheen, **zero quilted polka-dot bump pattern**).
- **Frame-by-Frame QA Acceptance:** Frame, sepia placeholder card, and glass shards 100% tack-sharp inside focal plane; zero quilted bump artifact; zero invented family artwork.

#### `SHOT_05_04` — Tight Emotional Recognition Close-Up on Porch (`BEAT 05`, `[PROPOSED]`)
- **Story Purpose:** Capture the exact instant grief shatters Kavita's composure upon recognizing the broken photograph (`DEF-05` editorial bridge into Flashback 3).
- **Camera & Focus:** Low-angle close-up looking gently upward from near the photo's perspective: **`Vector3(0.16, 2.18, 6.92) → Vector3(0.14, 2.22, 6.98)`** looking at Kavita's tilted face **`Vector3(-0.14, 2.52, 7.72)`** (`FOV = 31.0°`, `DoF dist = 1.45 m`, `amount = 0.052`, `1.20 s`).
- **Acting & Audio:** `PHOTO_SHOCK_GRIEF` peaks (`Fcl_BRW_Sorrow = 0.84`, `Fcl_EYE_Surprised = 0.38`, `Fcl_MTH_O = 0.18`), eyelids trembling, right hand rising `8 cm` slightly in involuntary shock as `Ambience_HorrorDrone` ducks to `-20.5 dB` and `sfx_flashback_whoosh_drop.wav` swells into the memory cut.
- **Frame-by-Frame QA Acceptance:** Unmistakable emotional bridge between seeing the broken frame and erupting into tears in Flashback 3.

#### `SHOT_06_01` — Flashback 3 Medium Suit Performance: First `"Arav!"` Shout (`BEAT 06`)
- **Story Purpose:** Reveal Kavita on the night of the tragedy wearing her approved crimson Indian Salwar-Kameez suit (`V04_Suit_Variant`), overcome by grief and shouting for Arav.
- **Location & Atmospheric Staging (`DEF-06` Fix `[PROPOSED]`):** Isolated memory stage `(0.0, 0.0, -90.0)` upgraded from flat black void to **Fire-Night Chiaroscuro Memory Space**: dark indigo-charcoal backdrop `3.5 m` behind her washed at its lower base by a faint warm amber horizon glow (`energy = 0.28`), `1` slow-drifting translucent smoke layer, and `20` softly defocused rising orange embers (`z = -91.5 .. -93.0`).
- **Character & Acting:** `V04_Suit_Variant` active (`V04_Present_Variant` hidden). Kavita's shoulders hunch inward in raw human anguish (`target_crying_body = 0.92`), hands drawn close to her upper chest/collarbone in an asymmetric pleading tremble (left fingers curled near dupatta over heart, right hand trembling slightly higher, **never robotic mirror symmetry**). At `t = 0.78 s` (`69.33 s` master), chest expands and pitches forward on **`"Arav!"`** (`DLG_FB3_ARAV_CALL_1`).
- **Camera & Focus:** `(0.08, 1.42, -88.18) → (0.05, 1.44, -88.46)` looking at `(0.00, 1.36, -90.00)` (`FOV = 35.0°`, `DoF dist = 2.60 m`, `amount = 0.050`, `2.60 s`).
- **Lighting:** `MemoryKeyLight_Cool` (`42°` off-axis, `energy = 2.05`, `shadow_enabled = true`), pulsing `MemoryRimLight_WarmFireEcho` (`Color(1.0, 0.46, 0.16)`, `energy = 3.2 ± 0.45`), restrained `MemoryFaceFill_Soft` (`energy = 0.34`).
- **Frame-by-Frame QA Acceptance:** Crimson Kameez and Dupatta fabric weave and folds clearly visible with zero skin/arm clipping; background reads as haunted smoky night depth rather than an empty debug box.

#### `SHOT_06_02` — Flashback 3 Intimate Tear-Lit Close-Up: Second `"Arav!"` Shout (`BEAT 06`, `[PROPOSED]`)
- **Story Purpose:** Maximize emotional devastation on the repeated second cry of **`"Arav!"`**, registering every nuance of tears, sorrow brows, and lip-sync articulation.
- **Camera & Focus:** Motivated axial cut on her ragged breath intake (`t = 2.60 s` of FB3) to **`Vector3(-0.12, 1.48, -88.88) → Vector3(-0.08, 1.49, -89.02)`** looking at **`Vector3(0.00, 1.45, -90.00)`** (`FOV = 31.0°` ~65mm close portrait, `DoF dist = 1.65 m`, `amount = 0.058`, `2.80 s`).
- **Facial Acting, Eye Moisture & Lip-Sync:**
  - `SUIT_CRYING` blendshapes (`Fcl_BRW_Sorrow = 0.94`, `Fcl_BRW_Angry = 0.42`, `Fcl_EYE_Sorrow = 0.86`, `Fcl_EYE_Close = 0.32`).
  - Enhanced wet lower-lid/cornea tear sheen (`roughness = 0.03`, `metallic_specular = 0.88` on eye/tear rim during `STATE_D`) catching a warm amber fire-rim pinpoint alongside the cool key catchlight.
  - At `0.00–1.25 s` of this shot (`2.60–3.85 s` of FB3), `DLG_FB3_ARAV_CALL_2` fires and `set_arav_lip_sync` drives full phonetic `"AA - r - aa - v!"` mouth opening (`Fcl_MTH_A` up to `0.72`), followed by `1.55 s` of trembling closed-lip sobbing breathing (`sfx_cloth_movement.wav` soft tremor).
- **Frame-by-Frame QA Acceptance:** Mouth opens convincingly on both syllables of `"A-rav!"` without jaw detachment or teeth clipping; expression conveys genuine human heartbreak, not grotesque distortion (`no morph > 0.95`).

#### `SHOT_07_01` — Return to Present on Burned Porch (`BEAT 07`)
- **Story Purpose:** Visually and emotionally transition Kavita out of the suit memory back onto the cold stone porch before the burned inner entrance.
- **Location & Continuity:** Burned inner porch (`(0.05, 1.160, 7.04) → (0.18, 1.160, 6.26)`), `V04_Present_Variant` active (`V04_Suit_Variant` and `Beat07_SuitMemory_StageBackdrop` hidden cleanly on the exact cut frame).
- **Character Somatic Transition (`1.55 s`):** Starts slightly bowed from the FB3 sob (`spine pitch +5.5° → +1.5°`, gaze `+14° → +2°` lifting up toward the burned inner door panels), double-blink clearing tears, `FINAL_RESTRAINED_GRIEF` expression, taking two slow grounded stone steps (`sfx_footstep_stone.wav`) to stop `0.58 m` before the door.
- **Camera & Lighting:** `(1.38, 2.26, 7.36) → (1.22, 2.28, 7.04)` looking at `(0.20, 2.26, 5.72)` (`FOV = 38.0°`, `DoF 0.0 → 0.020`). ACES exposure/color settles smoothly (`0.35 s`) back to cool present-day moonlight (`present_fire_leak = 0`).
- **Frame-by-Frame QA Acceptance:** Zero single-frame flash where suit appears on porch or aviator outfit appears on memory stage; continuous spatial alignment with `SHOT_05_02..05_04`.

#### `SHOT_08_01` — Right Arm Reach & Palm Contact on Burned Door (`BEAT 08`)
- **Story Purpose:** Translate internal grief into tactile physical connection with the house where Arav died.
- **Action & IK/Skeletal Precision (`1.25 s`):** Continuing without a cut from `SHOT_07_01`, Kavita raises her right hand smoothly (`target_hand_reach 0.0 → 1.0` via cubic S-curve), fingers uncurling naturally until her open right palm and five finger pads press flush onto `FrontDoor_Leaf_East` at `InnerEntrance_HandContactAnchor (0.36, 2.38, 5.68)` (`door Z = 5.665`, palm surface `Z ~ 5.675`, zero mesh intersection). Left arm hangs heavy and relaxed beside her hip.
- **Camera & Audio:** Glides `(1.22, 2.28, 7.04) → (1.12, 2.34, 6.68)` (`FOV = 37.0°`, `DoF dist = 2.50 m`, `amount = 0.036`). `sfx_door_hand_contact.wav` (`-5.2 dB`) triggers at exact physical contact (`t = 1.10 s` of shot).
- **Frame-by-Frame QA Acceptance:** All 5 right-hand fingers make believable planar contact with the weathered mahogany door panel (no fingers buried inside door mesh, no `>5 mm` air gap).

#### `SHOT_08_02` — The Canonical `1.60 s` Silent Hand-on-Door Hold (`BEAT 08`)
- **Story Purpose:** Build unbearable emotional tension through absolute stillness and near-silence (`1–2 s` canonical requirement).
- **Camera & Composition:** Settles smoothly into `(1.06, 2.38, 6.52)` looking at `(0.24, 2.40, 5.74)` (`FOV = 36.0°`, `DoF dist = 2.40 m`, `amount = 0.048`, **`1.60 s` exact hold**). Golden-ratio framing places Kavita's profile on the right third and her open right hand pressed flat against the charred door panel on the left-center focal point, completely clear of porch columns.
- **Audio Vacuum:** `Ambience_HorrorDrone` ducks to `-28.0 dB`; outdoor wind drops to `-34.0 dB`. Only stillness holds for `1.60 s`, broken solely by her chest rising on a deep pre-shout breath in the final `0.35 s`.
- **Frame-by-Frame QA Acceptance:** Hold duration verified between `1.50 s` and `1.75 s` (`1.60 s` target); palm remains 100% locked to door contact point without IK jitter.

#### `SHOT_08_03` — Intimate Facial Close-Up: Final Loud Sorrowful `"Arav!"` (`BEAT 08`)
- **Story Purpose:** The emotional climax of the entire opening sequence — Kavita loudly cries out **`"Arav!"`** with devastating sorrow.
- **Camera & Focus:** Cut to intimate door-side close-up **`Vector3(-0.48, 2.54, 5.82) → Vector3(-0.44, 2.56, 5.85)`** looking across the door plane toward Kavita's face **`Vector3(0.16, 2.56, 6.26)`** (`FOV = 33.0°`, `DoF dist = 2.15 m`, `amount = 0.060`, `2.80 s`).
- **Lighting (`DEF-07` Fix `[PROPOSED]`):** Broad soft porch bounce `SpotLight3D` (`(-1.85, 2.85, 6.85)` aimed at `(0.12, 2.52, 6.26)`, `spot_angle = 50°`, `attenuation = 1.9`, `energy = 0.48`) + cool moonlight rim on hair/cheekbone so nose/jaw shadows feather softly without hard point-light edges.
- **Performance & Dialogue (`t = 0.08 s`):**
  - Fires `DLG_BEAT08_FINAL_ARAV_SHOUT` (`REPLACEABLE_Voice_Kavita_Beat08_Arav` — **LOUD, sorrow-broken cry, NEVER whispered**).
  - `FINAL_ARAV_SHOUT` expression (`Fcl_BRW_Sorrow = 0.92`, `Fcl_EYE_Sorrow = 0.78`, `Fcl_BRW_Angry = 0.36` pain knit) + `1.35 s` `"AA - r - aa - v!"` lip-sync envelope + `target_shout_impulse = 1.0` upper-chest/neck strain, while her right hand remains pressed against the door frame edge. From `1.45–2.80 s`, her lips part in a silent trembling aftermath breath as the cry echoes away into the dark estate.
- **Frame-by-Frame QA Acceptance:** Face sharply focused (`eyes/lips tack-sharp`); clear loud-shout mouth/jaw/brow effort (visually unmistakable from a whisper even before final WAV drop-in); background softly separated (`DoF = 0.060`) without obscuring door frame context.

#### `SHOT_08_04` — Seamless Pull-Back & Gameplay Handoff (`BEAT 08`)
- **Story Purpose:** Dissolve cinematic control invisibly into active player readiness at the mansion threshold with zero camera/character snap and zero added post-shout story scene.
- **Movement & Camera Blend (`2.00 s`):**
  - Kavita slowly releases her right palm from the burned door (`target_hand_reach 1.0 → 0.0` via `smoothstep`), settling into a grounded, composed horror-exploration idle at `(0.18, 1.160, 6.26)` facing `-Z` (`PI`).
  - `CinematicCamera` pulls back along a C1-continuous Hermite/smoothstep curve from `(-0.44, 2.56, 5.85)` around her left shoulder to **`Vector3(0.18, 2.68, 7.42)`** looking at **`Vector3(0.18, 2.38, 5.65)`** (`FOV 33.0° → 46.0°`, `DoF 0.060 → 0.0000`, `PortraitSoftKey → 0.0`).
- **Handoff Signal:** At `t = 2.00 s` (`83.15 s` post-PLAY), `transition_to_gameplay_ambience` restores nocturnal exploration wind/drone balance and `gameplay_handoff_requested.emit("OPENING_CINEMATIC_COMPLETE_PASS_CONTROL_TO_PLAYER")` fires cleanly once (`_handoff_fired = true`). Production startup/room scenes remain disconnected and untouched.
- **Frame-by-Frame QA Acceptance:** Zero single-frame camera jump, FOV pop, exposure jump, or bone pop on final frame; `DoF = 0.0000` verified at handoff.

---

## 6. Character Acting and Animation Bible

### 6.1 Locked Kavita V04 Rig Architecture (Zero-Modification Asset Invariants)
NEON must preserve both approved V04 character GLBs byte-for-byte on disk (`KAVITA_AURA_MainCharacter_FaceRefined_V04.glb` and `KAVITA_V04_SuitVariant.glb`):
- **Skeleton:** `154`-bone humanoid `Skeleton3D`, total standing height `1.615 m`, root feet plane `y = 0.000 m`, model local forward `+Z` (so facing `-Z` north toward the mansion corresponds to root `rotation.y = PI`).
- **Critical Bind-Pose Arm Calibration (`[ESTABLISHED]` Pitfall Prevention):** V04's bind-pose upper arms (`J_Bip_L_UpperArm` / `J_Bip_R_UpperArm`) are already angled `~66°` downward from horizontal (relaxed A-pose, **not** a `0°` horizontal T-pose). Therefore, natural resting arms beside her hips require only **`±11.5°` Z adduction** (`+11.5°` Left, `-11.5°` Right). Never apply `±40°..45°` Z adduction or her forearms/hands will penetrate her leather jacket and crimson Kameez hips.
- **Facial Mesh Components (`7/7` Identical Across Both Variants):** `Face_1`, `Face_2`, `Face_3`, `Face_4`, `Face_5`, `Face_6`, `Face_7`, each carrying all **`57` `Face_Blendshape.*` morph channels**. Every blendshape write in `kavita_v04_facial_controller.gd` must iterate across all `7` active `Face_*` meshes synchronously so brows, lashes, eyeballs, lower lids, skin, teeth, and lips never desynchronize.
- **Secondary Hair & Scarf Topology:**
  - `12` skinned `J_Sec_Hair*` bone chains totaling **`47` active dynamic hair bones** (front bangs `Chains 01..04`, mid/back locks `Chains 05..10`, front shoulder locks `Chains 11..12`).
  - Present-day muffler: `WinterAviator_ContinuousScarfMesh` (`3,213` vertices driven by `scarf_wind_flutter.gdshader`) + `20` skinned/shader-synced tassel meshes (`WinterAviator_ScarfFringe_L/R`).
  - Flashback 3 suit: `V04_Suit_Variant` skinned crimson Salwar-Kameez + `IndianSuit_DupattaShawl` + traditional Juttis.

### 6.2 Natural Human Locomotion & Weight-Transfer Specification
Kavita is not patrolling a game level; she is walking back into the burned home where her sleeping husband died. Her movement must communicate **hesitation, emotional heaviness, physical grounding, and quiet dread**:

| Parameter | Verified / Target Value | Physical & Emotional Justification |
| :--- | :--- | :--- |
| **Cruise Walking Speed** | `0.74 – 0.80 m/s` (`avg 0.765 m/s`, **hard ceiling `<= 0.86 m/s`**) `[ESTABLISHED]` | Cautious, emotionally burdened human pace (~55% of brisk everyday walking speed). **Do not increase.** |
| **Stride Length (`Full Cycle 2π`)** | `1.02 m` (`0.51 m` per single step) `[ESTABLISHED]` | Matches `1.615 m` stature at `~0.75 Hz` cadence (`~1.33 s` per full left-right cycle) for zero foot skating. |
| **Velocity Envelope** | C2-continuous Trapezoidal Profile (`ramp_in = 0.24`, `ramp_out = 0.26`) `[ESTABLISHED]` | Eliminates `smoothstep`'s `1.5×` mid-segment speed surge; creates authentic inertia when starting from stillness and gradual weight absorption when halting. |
| **Pelvis Vertical Bob (`J_Bip_C_Hips.y`)** | `-0.016 m + 0.015 m * cos(2 * walk_phase)` `[ESTABLISHED / REFINE]` | Lowest at double-support weight transfer, highest just past mid-stance; slight `-1.6 cm` base knee flexion prevents stiff straight-leg locking. |
| **Lateral Weight Shift (`J_Bip_C_Hips.x`)** | `±0.016 m * sin(walk_phase)` + `±2.1°` pelvic roll (`list`) `[PROPOSED]` | Shifts center of mass genuinely over the planted stance boot before the swing foot lifts. |
| **Thorax Counter-Rotation** | `Spine/Chest yaw = -3.4° * sin(walk_phase)` opposing `Hips yaw = +3.8° * sin(walk_phase)` | Natural contralateral human gait mechanics; keep upper chest restrained (`<= 3.5°`) to convey grief tension. |
| **Arm Swing Asymmetry** | Left arm `±8.5°` pitch; Right arm `±6.8°` pitch (slightly guarded near coat) `[PROPOSED]` | Subtle human asymmetry feels organic and emotionally guarded compared to identical `±10°` pendulum arms. |
| **Foot Plant & Ankle Roll** | Heel strike (`+11°` dorsiflexion) → flat plant locked to ground (`0°`) → toe push-off (`-16°` plantarflexion) | **Stance-foot world horizontal drift must remain `<= 0.015 m`** throughout single-limb support. |
| **Step Elevation Adaptation** | Smooth vertical trajectory across forecourt steps (`y: 0.020 → 0.926 m`) & porch steps (`0.926 → 1.160 m`) | Add `1.5°` forward torso lean (`J_Bip_C_Spine` pitch) during `SHOT_05_01` and `SHOT_05_02` stair climbs so center of gravity leads the step ascent naturally. |

### 6.3 Four-Stage Neuromuscular Look-At & Turning Hierarchy
Human beings never rotate their torso, neck, head, and eyeballs simultaneously like a turret. Every observation beat (`Burned Tree`, `Burned Bench`, `Broken Photo Frame`, `Wind Gust`, `Final Door`) must preserve and refine the 4-stage cascaded exponential lag system:

1. **Stage 1 — Saccadic Eye Lead (`J_Adj_L_FaceEye`, `J_Adj_R_FaceEye`):**
   - Response rate: `14.0 / s` (`~70 ms` onset). Maximum anatomical eye bone deflection clamped strictly to **`±13.5°` yaw, `-10°..+14°` pitch**, with `0.8°` natural convergence so eyes never appear cross-eyed or wall-eyed in close-ups.
2. **Stage 2 — Head Follow (`J_Bip_C_Head`):**
   - Response rate: `4.6 / s` (`~110 ms` behind eyes). Absorbs `48%` of total target yaw (clamped `<= ±30°`) and `52%` of target pitch (clamped `-22°..+24°`), plus subtle `0.12 * yaw` natural head tilt (`roll`) into turns.
3. **Stage 3 — Cervical Neck Follow (`J_Bip_C_Neck`):**
   - Response rate: `3.4 / s` (`~160 ms` behind eyes). Absorbs `32%` of total target yaw (clamped `<= ±18°`) and `30%` of target pitch.
4. **Stage 4 — Upper-Thorax & Delayed Foot/Root Pivot (`J_Bip_C_UpperChest`, `J_Bip_C_Spine`, `Rig Root`):**
   - Response rate: `2.1 / s` (`~250 ms` behind eyes). Absorbs remaining `20%` yaw in upper chest (`<= ±12°`). Only when total look yaw exceeds `38°` (Tree `56°`, Bench `58°`) does the character root pivot gently (`22°` for Tree, `34°` for Bench) accompanied by subtle weight transfer across the boots so feet never twist while glued flat.

### 6.4 Breathing, Finger Anatomy & Somatic Grief Choreography
- **Continuous Somatic Breathing (`J_Bip_C_Chest` & `J_Bip_C_UpperChest` + `J_Bip_L/R_Shoulder`):**
  - Calm / Threshold Standing (`Beat 02`): `0.26 Hz` (`3.8 s` cycle), `±0.9°` chest expansion, `±0.6°` clavicle lift.
  - Post-Flashback & Bench Distress (`Beats 03–05`): `0.38 Hz` (`2.6 s` cycle), `±1.4°` chest expansion, slight `2.0°` inward protective shoulder hunch.
  - Flashback 3 Suit Crying (`Beat 06`): `0.58 Hz` irregular sobbing double-inhale wave (`sin(t) + 0.35*sin(2.3*t)`), `±2.8°` chest heave coupled to `target_shout_impulse` on both `"Arav!"` cries.
  - Beat 08 `1.60 s` Stillness Hold: Near-arrested shallow breath (`±0.25°`) for `1.25 s`, swelling into one deep `+2.6°` pre-shout inhalation over the final `0.35 s` before `"Arav!"`.
- **Anatomical Finger Relaxation & Contact Poses:**
  - *Natural Idle / Walk:* Progressive phalanx curl staircase (`Proximal 14° → Intermediate 18° → Distal 10°`, increasing `1.0× Index → 1.15× Middle → 1.30× Ring → 1.45× Little`, Thumb relaxed `12°` inward) — zero stiff flat paddle hands.
  - *Flashback 3 Pleading Grief (`SHOT_06_01`–`06_02`):* Asymmetric inward-drawn anguish — left hand hovered `6 cm` off upper sternum/dupatta (`fingers softly curled 32°–48°`), right hand raised slightly toward lower cheek/chin (`24°–36°` trembling curl at `6.5 Hz` `±0.8°` micro-tremor) — deeply human, never theatrical outstretched jazz-hands.
  - *Beat 08 Door Palm Contact (`SHOT_08_01`–`08_03`):* As `target_hand_reach` advances `0.55 → 1.0`, right wrist extends `+26°` dorsiflexion and all five right-hand digits uncurl smoothly (`curl → 2°–4°` micro-flex with `3.5°` natural finger spread) so the palm heel and fingertips press flush onto the `Z = 5.665` vertical mahogany door panel at `(0.36, 2.38, 5.68)`.

### 6.5 Facial Acting Presets & Phonetic Lip-Sync Specification (`57` Channels)

| Preset Name | Active Beats / Shots | Key Calibrated `Face_Blendshape.*` Weights (`<= 0.94` Anatomical Cap) | Emotional Subtext |
| :--- | :--- | :--- | :--- |
| **`NEUTRAL` (Guarded)** | `SHOT_01_04`–`02_01`, `02_03` | `Fcl_BRW_Sorrow: 0.14`, `Fcl_EYE_Sorrow: 0.10`, `Fcl_MTH_Down: 0.06` `[PROPOSED subtle baseline]` | Quiet exhaustion; avoids blank mannequin stare even in "neutral" walk. |
| **`WIND_CHILL_PENSIVE`** | `SHOT_02_02` (`2.4–6.4 s`) | `Fcl_BRW_Sorrow: 0.42`, `Fcl_EYE_Sorrow: 0.30`, `Fcl_EYE_Close: 0.16` (wind squint), `Fcl_MTH_Sorrow: 0.20` | Sensory reaction to cold night gust mingling with dread of the house ahead. |
| **`TREE_CONCERN_SADNESS`** | `SHOT_03_01`–`03_02`, `04_01` | `Fcl_BRW_Sorrow: 0.48`, `Fcl_EYE_Sorrow: 0.36`, `Fcl_MTH_Sorrow: 0.24`, `Fcl_MTH_Down: 0.16` | Painful recognition of the scorched tree landmark. |
| **`BENCH_ANXIETY_DISTRESS`** | `SHOT_04_03`–`04_04`, `05_01` | `Fcl_BRW_Sorrow: 0.72`, `Fcl_BRW_Surprised: 0.26`, `Fcl_BRW_Angry: 0.20`, `Fcl_EYE_Sorrow: 0.56`, `Fcl_MTH_A: 0.12` | Tightening chest, parted breath as personal courtyard memories crowd in. |
| **`PHOTO_SHOCK_GRIEF`** | `SHOT_05_03`–`05_04` | `Fcl_BRW_Sorrow: 0.84`, `Fcl_BRW_Surprised: 0.44`, `Fcl_EYE_Surprised: 0.38`, `Fcl_EYE_Sorrow: 0.48`, `Fcl_MTH_O: 0.18` | Heart-stopping recognition of the shattered family frame below the burned door. |
| **`SUIT_CRYING`** | `SHOT_06_01`–`06_02` | `Fcl_BRW_Sorrow: 0.94`, `Fcl_BRW_Angry: 0.42`, `Fcl_EYE_Sorrow: 0.86`, `Fcl_EYE_Close: 0.32`, `Fcl_MTH_Sorrow: 0.64`, `Fcl_MTH_Down: 0.44` | Raw weeping agony on the night of the fire; paired with `"Arav! Arav!"` visemes. |
| **`FINAL_RESTRAINED_GRIEF`** | `SHOT_07_01`–`08_02`, `08_04` | `Fcl_BRW_Sorrow: 0.76`, `Fcl_BRW_Angry: 0.18`, `Fcl_EYE_Sorrow: 0.64`, `Fcl_EYE_Close: 0.18`, `Fcl_MTH_Sorrow: 0.44` | Drained, trembling stillness as palm presses against the burned inner door. |
| **`FINAL_ARAV_SHOUT`** | `SHOT_08_03` | `Fcl_BRW_Sorrow: 0.92`, `Fcl_BRW_Angry: 0.36`, `Fcl_EYE_Sorrow: 0.78`, `Fcl_EYE_Close: 0.24`, `Fcl_MTH_Sorrow: 0.46` | Sorrow-broken threshold cry `"Arav!"` pouring years of grief into one loud call. |

- **Phonetic `"A - r - a - v!"` Viseme & Audio-Envelope Architecture:**
  - Each `"Arav!"` call (`~1.15–1.35 s`) blends `4` co-articulated phonetic phases over active grief brows/eyes (`18.0/s` mouth blend rate):
    1. **`0.00 – 0.34 s` (`"AA-"` Open Stressed Vowel):** `Fcl_MTH_A = 0.68`, `Fcl_MTH_O = 0.22`, `Fcl_MTH_Large = 0.28`.
    2. **`0.34 – 0.56 s` (`"-r-"` Alveolar Flap Transition):** `Fcl_MTH_A = 0.32`, `Fcl_MTH_U = 0.26`, `Fcl_MTH_O = 0.20`.
    3. **`0.56 – 0.96 s` (`"-aa-"` Sustained Sorrow Peak):** `Fcl_MTH_A = 0.74`, `Fcl_MTH_O = 0.26`, `Fcl_MTH_Large = 0.34`.
    4. **`0.96 – 1.28 s` (`"-v"` Labiodental Lower-Lip Contact & Exhale):** `Fcl_MTH_Small = 0.36`, `Fcl_MTH_E = 0.22`, trailing `Fcl_MTH_A = 0.12` open breath.
  - **Drop-In WAV Envelope Follower Requirement (`[PROPOSED]`):** Ensure `kavita_v04_facial_controller.gd` checks whether `REPLACEABLE_Voice_Kavita_FB3_Arav` or `REPLACEABLE_Voice_Kavita_Beat08_Arav` has an assigned `AudioStream` playing; when present, modulate peak mouth aperture (`0.75× .. 1.15×`) by real-time `AudioServer.get_bus_peak_volume_left_db(voice_bus_idx)` so final recorded vocal dynamics lock frame-accurately without code rewrites.
- **Involuntary Blinking & Micro-Saccades:** `135 ms` natural asymmetric blink every `3.4–4.2 s` (suppressed during peak shout syllable `0.10–0.85 s`, doubled on `SHOT_07_01` return-to-present tear-clearing transition), plus `±0.6°` micro-eye fixation drift every `0.9 s` so eyes always feel alive.

### 6.6 Character Realism — Four-Tier Forward Mobile Engineering Matrix
1. **Ideal Film Visual Target:** Subsurface translucent human dermis, wet tear meniscus pooling along lower eyelids, strand-simulated wind-blown hair, and real cloth collision on the knitted wool muffler.
2. **Practical Forward Mobile Implementation (`NEON Target`):** Matte-skin roughness (`0.66`), subtle `0.12` synchronous pore normal, warm red-amber `backlight = Color(0.22, 0.11, 0.08)` approximating dermal scatter under cool rim light, `roughness = 0.03–0.05` cornea/lower-lid specular catchlights, `47`-bone spring-damped hair chains with staggered phase offsets (`0.35 rad/chain`), and `scarf_wind_flutter.gdshader` vertex wave displacement clamped radially outside a `0.14 m` neck/chin exclusion cylinder.
3. **Performance-Conscious Fallback:** `0` physics-engine cloth colliders (`SoftBody3D` avoided completely — saves `>4 ms/frame` CPU on laptop targets).
4. **Unavoidable Visual Compromise:** V04's underlying mesh topology retains semi-stylized anime facial proportions and card-grouped hair locks; realism is achieved through naturalistic film lighting ratios, non-plastic PBR shading, and restrained human motion rather than reshaping V04's locked facial geometry.

---

## 7. Environment and Material Bible

### 7.1 Non-Destructive PBR Override Architecture
- **Golden Rule:** Never re-export or overwrite `Mansion_Exterior_Burned_Flashback.glb`, `Mansion_Exterior_Original.glb`, the `39` exterior GLBs, or the `3` final prop GLBs. All material upgrades execute non-destructively at scene load via `environment_realism_overrider.gd`, `final_props_pbr_binder.gd`, and `estate_terrain_realism.gdshader` using cloned `StandardMaterial3D` / `ShaderMaterial` instances (`set_surface_override_material`).
- **Mandatory Synchronous Procedural Map Rule (`[ESTABLISHED]` Bug Prevention):** Never instantiate `NoiseTexture2D.new()` asynchronously in `_ready()` with `detail_blend_mode = BLEND_MODE_MUL` (causes `(0,0,0)` black multiplication before worker threads finish) and **never** set `detail_enabled = true` with `detail_albedo = null` (paints surfaces pure white in Forward Mobile). Always generate seamless micro-normal and roughness maps synchronously via `FastNoiseLite.get_seamless_image(256, 256)` → `img.bump_map_to_normal_map(strength)` → `ImageTexture.create_from_image(img)`.

### 7.2 Master Surface & Material Calibration Table (All 16 Environment Categories)

| # | Environment Surface / Prop | Target Albedo / Tint (Linear-Calibrated) | Roughness | Metallic / Specular | Normal Scale & Micro-Detail | Weathering, Burn, Moisture & Grazing Reflection Behavior |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Ancestral Haveli Unburned Lime Plaster & Sandstone** | Desaturated warm buff-slate `(0.34, 0.32, 0.30)` | `0.88 – 0.94` | `Met: 0.00` `Spec: 0.22` | `1.18 – 1.30` weathered masonry grain | Chalky matte nocturnal stone; subtle vertical rainwater streaks & rising damp darkening (`0.72×` albedo in bottom `0.8 m`). |
| **2** | **Burned Mansion Exterior Walls & Soot-Stained Facade** | Multi-tone char gradient `(0.11, 0.10, 0.10)` to `(0.24, 0.22, 0.21)` | `0.90 – 0.96` | `Met: 0.00` `Spec: 0.16` | `1.25 – 1.40` blistered plaster relief | **Never flat uniform black:** feathered upward soot plumes above window lintels with warm grey ash deposit in crevices. |
| **3** | **Charred Structural Beams, Shutters & Boarded West Panels** | Deep carbonized umber `(0.15, 0.13, 0.12)` (`min >= 0.13`) | `0.84 – 0.90` | `Met: 0.02` `Spec: 0.20` | `1.35` alligator-char cracked wood grain | Silky micro-sheen along carbonized charcoal ridges (`roughness 0.84`) contrasting powdery dead-matte ash fissures (`0.96`). |
| **4** | **Burned Inner Mansion Doors (`FrontDoor_Leaf_West/East`)** | Aged scorched mahogany `(0.20, 0.14, 0.12)` with dark char edges | `0.64 – 0.74` | `Met: 0.00` `Spec: 0.28` | `1.20` blistered carved timber + wood pore | Close-up hero surface for Beat 08 palm contact: tactile heat-blistered varnish breakup; brass handles tarnished (`Met: 0.72, Rough: 0.54`). |
| **5** | **Country Approach Road (`MainCountryRoad`)** | Damp nocturnal slate-asphalt `(0.14, 0.15, 0.18)` | `0.78 – 0.84` | `Met: 0.00` `Spec: 0.22` | `0.68` triplanar `0.42 uv/m` aggregate grit | **Eliminates white mirror strip (`wet_asphalt_mirror_fixed`):** subtle damp aggregate sparkle under raking moonlight without mirror glare. |
| **6** | **Cobblestone Driveway, Turnaround & Courtyard Inlay** | Cool damp basalt-granite `(0.24, 0.25, 0.28)` | `0.80 – 0.88` | `Met: 0.00` `Spec: 0.26` | `0.72` cellular stone block + mortar grooves | Individual stone crown catchlights under moonlight and warm orange FB1/FB2 fire bounce; dark damp mortar beds. |
| **7** | **Boundary Walls, Gate Stone Pillars & Forecourt/Porch Steps** | Weathered colonial sandstone `(0.28, 0.27, 0.26)` | `0.84 – 0.91` | `Met: 0.00` `Spec: 0.24` | `0.65` pitted dressed-stone normal | Moss/soot darkening at base courses; worn slightly smoother (`0.78`) along center step treads where generations walked. |
| **8** | **Outer Wrought-Iron Gate & Bent Window Grilles** | Oxidized gunmetal-rust `(0.13, 0.13, 0.14)` | `0.58 – 0.68` | `Met: 0.62` `Spec: 0.42` | `0.45` pitted forged iron normal | Authentic metallic rim catchlights along iron scrollwork against blue clouds; never chrome-bright or plastic grey. |
| **9** | **Dormant Octagonal Courtyard Fountain** | Aged stone basin `(0.30, 0.30, 0.32)` + dark stagnant water `(0.06, 0.09, 0.13)` | Stone `0.86`; Water `0.14` | `Met: 0.00` `Spec: 0.62` (water) | Stone `0.62`; Water `0.08` micro-ripple | Reads clearly in establishing & turnaround shots as an octagonal carved stone basin holding dark moon-reflecting rainwater (not a black ring). |
| **10** | **Terrain Turf, Soil, Gravel & Scorched Zones (`estate_terrain_realism.gdshader`)** | Damp nocturnal olive-slate turf `(0.14, 0.17, 0.13)` + umber soil `(0.16, 0.14, 0.12)` | `0.90 – 0.96` | `Met: 0.00` `Spec: 0.16` | Dual-rotated (`0°` & `37°`) non-tiling micro-bump | Zero grid tiling across `290 m`; smooth gravel verge blend along road/drive; radial ash/char falloff around Mansion, Tree `(-7.4,47.2)`, and Bench `(-10.8,33.6)`. |
| **11** | **Estate Trees, Foreground Grass Tufts & Scorched Landmark Bark** | Nocturnal foliage `* (0.70, 0.74, 0.68)`; Scorched bark `>= (0.27, 0.25, 0.24)` | Foliage `0.88`; Bark `0.86` | `Met: 0.00` `Spec: 0.18` | `1.15` fissured bark; soft vertex normal up-bias on grass | **Foreground Grass Fix (`DEF-08` `[PROPOSED]`):** Bias grass tuft normals `35%` toward `Vector3.UP` + `backlight = Color(0.10, 0.14, 0.12)` so tufts never render as flat black paper cutouts. |
| **12** | **Broken Window Glass & Fallout Glass Shards (`5` GLBs)** | Moody moonlit smoked-silver `Color(0.32, 0.40, 0.52, 0.58)` | `0.04 – 0.08` | `Met: 0.10` `Spec: 0.88` `Clearcoat: 0.85` | `0.10` sharp fracture facet normal | **Fix `DEF-05`:** High grazing specular contrast (`roughness = 0.04`) so shard edges glint like real razor glass against dark porch stone rather than opaque blue chips; `0` physics colliders. |
| **13** | **Broken Photo Frame & Sepia Placeholder (`Opening_PhotoFrame_Broken_Final.glb`)** | Splintered charred walnut `(0.19, 0.14, 0.11)`; Muted archival sepia card `(0.76, 0.70, 0.60)` | Frame `0.80`; Photo `0.62` | `Met: 0.00` `Spec: 0.28` | Frame `1.10` wood; **Photo `<= 0.06` (`DEF-05` Fix)** | Eliminates quilted polka-dot normal artifact on `Photo_Image_Replaceable`; subtle semi-matte silver-gelatin paper sheen beneath jagged `PhotoGlass_Remnant`. |
| **14** | **Burned Wooden Bench (`Opening_Bench_Burned_Final.glb`)** | Carbonized teak slats `(0.16, 0.14, 0.13)` + soot-rusted iron legs `(0.15, 0.14, 0.15)` | Wood `0.86`; Iron `0.66` | Wood `0.0`; Iron `0.58` | `1.25` deep char-crack timber normal | Distinctly wooden slat silhouette in present moonlight; catches fierce orange specular rim along char fissures when `4` `BenchFire_VFX` ignite in FB2. |
| **15** | **Physical `PLAY` Plate (`Opening_PLAY_PhysicalPlate_Final.glb`)** | Patinated dark cast bronze `(0.26, 0.20, 0.14)`; Raised brushed brass `PLAY` `(0.74, 0.60, 0.36)` | Body `0.78`; Letters `0.42` | Body `0.46`; Letters `0.78` | `0.12` restrained cast-foundry micro-grain | Zero specular fireflies; `PLAY` remains high-contrast and legible from `1.06 m` menu close-up all the way to `7.5 m` wide road reveal. |
| **16** | **Fire, Smoke, Embers & Residual Ash Particles** | Present wisps: cool slate `(0.30, 0.34, 0.42, 0.32)`; FB flames: amber-gold `(1.0, 0.48, 0.12)` | Unshaded / Soft Alpha | Additive flames; Alpha-mix smoke | Soft radial procedural billboard (`billboard_keep_scale = true`) | **Zero present-day fire flames (`present_fire_leak = 0`)**; camera-distance alpha fade (`fade < 2.5 m`) prevents giant corner particle artifacts (`DEF-04`). |

### 7.3 Environment Realism — Four-Tier Forward Mobile Engineering Matrix
1. **Ideal Film Visual Target:** 4K UDIM scanned photogrammetry materials with parallax occlusion mapping, ray-traced wet asphalt reflections, and screen-space ambient occlusion in cobble/masonry crevices.
2. **Practical Forward Mobile Implementation (`NEON Target`):** Preserve embedded GLB base maps + overlay synchronous `256×256` seamless micro-normals at calibrated world texel density (`4–8 px/cm`), dual-UV rotated terrain shader with radial scorch zones, grazing-controlled `roughness >= 0.78` on wet asphalt, and baked/vertex crevice darkening.
3. **Performance-Conscious Alternative:** Reuse `6` shared procedural `ImageTexture` normal instances across all `679` surface overrides (`< 1.8 MB` total VRAM cost) instead of allocating unique textures per mesh.
4. **Unavoidable Visual Compromise:** Forward Mobile lacks screen-space reflections (SSR) and SSAO; realistic grounding relies on calibrated roughness specular lobes from `MoonLight`/fire bounce lights plus explicit ground contact shadow discs and radial terrain scorch darkening.

---

## 8. Lighting and Shadow Bible

### 8.1 Forward Mobile Per-Mesh Light Budget Governance (`<= 8 Omni + <= 8 Spot`)
Godot 4.6.1 `Forward Mobile` compiles a hard maximum of **`8 OmniLight3D`** and **`8 SpotLight3D`** per rendered mesh surface. Exceeding `8` overlapping omni lights on `Mansion_Exterior_Burned_Flashback` causes abrupt per-triangle light popping. NEON must strictly enforce this active light budget across every state:

| Lighting State | Active `DirectionalLight3D` | Active `OmniLight3D` Count (`Max 8/mesh`) | Active `SpotLight3D` Count (`Max 8/mesh`) | Present-Day Fire Leak Allowed |
| :--- | :--- | :--- | :--- | :--- |
| **`MENU_VOID` (`SHOT_01_01`–`01_02`)** | `MoonLight` (`energy = 0.0`) | `1–2` (`Menu_Plate_HoverLight`, `[PROPOSED] PlateSettle_RimFill`) | `1` (`Menu_Plate_KeySpot`) | **`0` (Strictly Zero)** |
| **`STATE_A` — Present Aftermath (`Beats 01–05, 07–08`)** | `MoonLight` (`energy = 1.16`, cool `(0.72, 0.84, 1.0)`) | `1` (`PhotoFrame_FocusLight` on porch only, `range = 2.2 m`) | `1–2` (`Menu_Plate_KeySpot` road fade + `[PROPOSED] Kavita_PortraitSoftKey` on close-ups) | **`0` (Strictly Zero)** |
| **`STATE_B` — Flashback 1 Blazing House (`SHOT_03_03`)** | `MoonLight` (`energy = 0.78`, smoky slate-blue) | **`8` Total** (`5` interior/porch fire lights in `Burned_Debris_And_Fire` + `3` exterior fire-bounce lights — **AT EXACT 8-OMNI CEILING; DO NOT ADD 9TH OMNI**) | `0–1` (use emissive window cards instead of extra omnis!) | Active FB1 (`8` fire systems) |
| **`STATE_C` — Flashback 2 Burning Bench (`SHOT_04_05`)** | `MoonLight` (`energy = 0.84`) | **`3–4` Near Bench** (`1–2` bench flame lights + `2` bench cobble/tree bounce lights; `>25 m` isolated from mansion omnis) | `0` | Active FB2 (`4` bench emitters) |
| **`STATE_D` — Flashback 3 Suit Memory (`SHOT_06_01`–`06_02`)** | `MoonLight` (`energy = 0.0` at `z = -90`) | `2` (`MemoryRimLight_WarmFireEcho`, `MemoryFaceFill_Soft`) | `1` (`MemoryKeyLight_Cool`, `42°` off-axis, `shadow_enabled = true`) | Isolated (`z = -90 m`) |

### 8.2 Beat-by-Beat Cinematographic Lighting Plan
1. **Beat 01 (`SHOT_01_01`–`01_05`):**
   - *Menu & Fall:* `Menu_Plate_KeySpot` (`(0.38, 2.85, 71.85)`, `energy = 2.95`, `spot_angle = 44°`, `shadow_enabled = true`) models the bronze bevels. Add **`[PROPOSED] PlateSettle_RimFill`** (`OmniLight3D` at `(-0.55, 0.42, 69.85)`, `Color(0.58, 0.68, 0.86)`, `range = 2.6 m`, ramping `0.0 → 0.32` during fall) so the settled plate and road grit never vanish into pitch black (`DEF-01`).
   - *World Reveal:* Continuous exponential cross-blend (`0` step jumps): `MoonLight` `0.0 → 0.34 → 0.88 → 1.16`; `ambient_light_energy` `0.14 → 0.24 → 0.46 → 0.54` (`sky_contribution = 0.56`); `fog_depth_end` `4.6 m → 19.5 m → 68.0 m → 310.0 m`; `fog_sky_affect` `1.0 → 0.72 → 0.24 → 0.14` (keeping `fog_sky_affect = 0.14` in `STATE_A` so depth fog never paints grey over `blue_cloudy_horror_sky.gdshader`).
2. **Present-Day Estate & Portrait Wrap (`Beats 02, 03, 04, 05, 07, 08`):**
   - *Architectural Separation:* `MoonLight` casts from high North-East/North-West elevation (`4:1` highlight-to-shadow contrast across porch columns, conservatory arches, and tree canopies) while cool indigo sky ambient (`Color(0.24, 0.35, 0.54)`) preserves readable charred wood grain inside shadows (`no shadow region crushed to RGB (0,0,0)`).
   - *Close-Up Facial Lighting Upgrade (`DEF-02` & `DEF-07` `[PROPOSED]`):* Replace or convert `Kavita_CinematicFaceKey` from a close `0.85 m` `OmniLight3D` into **`Kavita_PortraitSoftKey` (`SpotLight3D`)** positioned **`3.4 – 3.8 m` away at `38°–45°` off camera-axis**, `15°` above eye level, `Color(0.84, 0.87, 0.95)`, `energy = 0.48–0.72`, `spot_angle = 48°`, `spot_attenuation = 1.85`, `shadow_enabled = false` (relying on `MoonLight` Split-1 for primary directional shadow so no double nose shadow appears). This creates genuine soft cinema diffusion across Kavita's cheekbones and eyes while matching her present-day nocturnal skin value smoothly across cuts.
3. **Active-Fire Flashbacks (`SHOT_03_03` & `SHOT_04_05`):**
   - Multi-frequency organic Perlin/sine flicker (`2.3 Hz + 5.7 Hz + 11.4 Hz`, amplitude `±22%` energy, `±12 cm` positional jitter) drives the `3` FB1 mansion bounce omnis (`forecourt`, `west wing`, `conservatory`) and `2` FB2 bench bounce omnis (`cobble apron`, `adjacent foliage/wall`).
   - Add `4` unshaded/emissive flickering interior fire cards behind shattered ground/first-floor mansion windows in `STATE_B` (`0` light-slot cost!) so deep orange-gold fire visibly fills the interior haveli rooms (`DEF-04`).
4. **Flashback 3 Chiaroscuro Suit Memory (`SHOT_06_01`–`06_02`):**
   - `MemoryKeyLight_Cool` (`SpotLight3D` `42°` camera-right, `Color(0.92, 0.89, 0.92)`, `energy = 2.05`, `shadow_enabled = true`) + pulsing `MemoryRimLight_WarmFireEcho` (`OmniLight3D` rear-left `(-1.65, 1.85, -90.95)`, `Color(1.0, 0.46, 0.16)`, `energy = 3.2 ± 0.45`) + `MemoryFaceFill_Soft` (`energy = 0.34`, `6:1` key-to-fill dramatic tragedy ratio) + `[PROPOSED]` subtle warm horizon bounce (`energy = 0.26`) illuminating drifting background smoke wisps (`DEF-06`).

### 8.3 Shadow & Contact-Grounding Architecture
- **`MoonLight` 4-Split Blended Directional Shadows (`[ESTABLISHED]`):**
  - `directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS`
  - `directional_shadow_max_distance = 125.0 m`
  - Splits: `split_1 = 0.08` (`0..10.0 m` ultra-crisp character/boot/hand/face cascade), `split_2 = 0.22` (`10..27.5 m` foreground trees/bench/steps), `split_3 = 0.52` (`27.5..65.0 m` mansion facade), `split_4 = 1.00` (`65..125 m` upper gables/perimeter).
  - `directional_shadow_blend_splits = true` (zero cascade seam popping during crane/track shots).
  - `shadow_bias = 0.014`, `shadow_normal_bias = 0.85`, `shadow_blur = 1.65`, `shadow_opacity = 0.76` (cloud-diffused nocturnal penumbra without detached Peter-Pan feet or black ink blotches).
  - Shadow casters verified active across `2,176` exterior meshes plus Kavita's body, clothing, boots, hair, and continuous scarf (`MenuFloor_DissolveVeil` keeps `cast_shadow = OFF`).
- **Dynamic Ground Contact Occlusion (`Kavita_GroundContactShadow`):**
  - Soft radial-falloff darkened decal/quad (`0.72 × 0.72 m`, center opacity `0.44` on cobbles/stone, modulated `±12%` by foot-plant phase) anchored `4 mm` above ground directly beneath Kavita's pelvis/stance feet so her boots feel unmistakably weighted even inside overcast shadow zones where directional sunlight/moonlight is occluded by the porch roof (`SHOT_05_02`–`08_04`).

---

## 9. Camera and Focus Bible

### 9.1 Virtual Cinema Prime Lens Kit (Vertical FOV Mapping at `16:9`)
NEON must restrict `CinematicCamera.fov` strictly to motivated cinema prime equivalents — never wide fisheye (`>55°`) and never flattened surveillance telephoto (`<26°`):
- **`48.0°` Vertical FOV (~28mm Wide Anamorphic Equivalent):** Reserved exclusively for `SHOT_01_05` full estate & haveli establishing composition.
- **`44.0° – 46.0°` Vertical FOV (~32mm–35mm Wide-Medium):** `SHOT_03_03` (`FB1` blazing haveli crane) and `SHOT_08_04` (gameplay handoff settle).
- **`38.0° – 41.0°` Vertical FOV (~40mm–45mm Natural Human Perspective):** Diegetic `PLAY` menu (`38°`), walking coverage (`39°–40°`), landmark two-shots (`39°–40°`), `FB2` burning bench (`38°`), and porch return (`38°`).
- **`33.0° – 36.0°` Vertical FOV (~52mm–58mm Intimate Portrait):** `SHOT_02_02` wind-gust portrait (`33.5°→32.5°`), reverse look-at close-ups (`34°`), `FB3` medium suit (`35°`), `1.60 s` hand-on-door hold (`36°`), and final `"Arav!"` close-up (`33°`).
- **`30.5° – 31.0°` Vertical FOV (~65mm Macro / Emotional Extreme Close-Up):** `SHOT_05_03` broken photo macro insert (`30.5°`), `SHOT_05_04` photo-shock face CU (`31.0°`), and `SHOT_06_02` tear-lit 2nd `"Arav!"` CU (`31.0°`).

### 9.2 Spatial Axis (`180°` Rule), Eyeline Match & Editorial Compression Rules
1. **Consistent Estate Travel Axis:** Kavita travels South-to-North (`+Z → -Z`, from `z = 64.2` to `z = 5.68`). Primary tracking cameras stay on the **East / South-East (`+X, +Z`) side** of her travel vector during `Beats 01–04` so screen direction reads consistently right-to-left / foreground-to-depth without disorienting jumps.
2. **Strict Eyeline Match on Landmark Triggers (`SHOT_03_01→03_02` & `SHOT_04_03→04_04`):**
   - Both the Burned Tree (`x = -7.4`) and Burned Bench (`x = -10.8`) sit **West (`-X`, character-left)** of Kavita (`x = -1.62` and `x = -7.05`).
   - In the over-shoulder two-shot (`SHOT_03_01`, `SHOT_04_03`), the landmark is on **screen-left** and Kavita is on **screen-right** looking **screen-left**.
   - Therefore, the reverse reaction close-up (`SHOT_03_02`, `SHOT_04_04`) **must stay South of her gaze vector** (`z` slightly greater/south of the line connecting Kavita to the landmark, e.g., `(-3.05, 1.52, 47.55)` for Tree, `(-8.55, 1.44, 32.95)` for Bench) so Kavita remains on **screen-right** looking **screen-left**! Never cross North of her eyeline or she will appear to look away from the landmark.
3. **30-Degree / Scale Rule on Walking Cuts:** Whenever compressing travel distance (`SHOT_02_03 → 02_04`, `04_01 → 04_02`, `05_01 → 05_02`), change camera bearing by `>= 28°` or framing distance by `>= 25%` and match `walk_phase` continuously across the cut so stride cadence never stutters.
4. **Zero Artificial Camera Shake:** Psychological dread in *ASHES AT 2:13* comes from stillness and inexorable creeping motion. Use **zero handheld Perlin camera shake** anywhere in present-day shots (only `±6–9 mm` ultra-slow `0.35 rad/s` breathing drift on static holds).

### 9.3 Selective Depth-of-Field (`CameraAttributesPractical`) Specification
- **Absolute Wide-Shot Clarity Invariant:** Every wide, establishing, walking, two-shot, and active-fire flashback shot (`SHOT_01_01..02_01`, `02_03..03_01`, `03_03..04_03`, `04_05..05_02`, `08_04`) **must maintain `dof_blur_amount = 0.0000`** (`dof_blur_far_enabled = false` when `< 0.002`). Never blur the burned haveli silhouette, `PLAY` plate reveal, or active flames.
- **Restrained Portrait & Insert DoF Ceiling:** Enable `dof_blur_far_enabled` strictly on the `8` intimate close-ups/inserts (`SHOT_02_02`, `03_02`, `04_04`, `05_03`, `05_04`, `06_01`, `06_02`, `08_01..08_03`) with `dof_blur_amount` capped strictly within **`0.036 – 0.062`** and `dof_blur_far_transition = 4.5 – 5.5 m` (creamy optical separation without miniature tilt-shift blur).
- **Anti-Focus-Hunting Rule:** On hard editorial cuts between a wide shot (`DoF = 0.0`) and a close-up (`DoF = 0.046`), **snap `_cur_dof_dist` immediately to `_tgt_dof_dist` on the cut frame** while allowing `_cur_dof_amount` to settle smoothly (`k = 6.0/s`, or instant on hard lens cuts and `4.0/s` on continuous moves like `SHOT_05_03` and `SHOT_08_03→08_04`) so the focal plane never visibly racks across Kavita's face mid-shot!

---

## 10. Audio and Dialogue Bible

### 10.1 Five-Bus Routing & Headroom Architecture (`ASHES_Audio_Bus_Layout.tres`)
All audio routes through the verified 5-bus layout (`Master`, `Music`, `SFX`, `Ambience`, `Voice`):
- **Peak Ceiling:** Every individual WAV normalized `<= -3.5 dBFS`; combined `Master` peak strictly `<= -1.5 dBFS` (zero digital clipping even during `FB1`/`FB2` roar + siren + crowd).
- **Automatic Vocal Ducking (`Voice` Bus Priority):** Whenever a dialogue cue triggers (`DLG_FB3_ARAV_CALL_1`, `DLG_FB3_ARAV_CALL_2`, `DLG_BEAT08_FINAL_ARAV_SHOUT`), `Ambience` ducks smoothly by **`-5.0 dB`** (`attack = 0.12 s`, `hold = 1.45 s`, `release = 0.65 s`) so Kavita's voice cuts through with devastating emotional clarity.
- **Zero Hard Audio Cutoffs:** Every flashback entry and return uses exponential dB interpolation (`8.0–12.0 dB/s` tail decay) layered beneath `sfx_flashback_whoosh_drop.wav` — never call bare `.stop()` on roaring fire or siren players without a `0.35–0.50 s` fade-out envelope!

### 10.2 Complete Preserved 16-WAV Asset Utilization Table (`DO NOT REGENERATE`)

| # | Exact Preserved WAV File (`res://.../audio/sfx/`) | Node Name in `AudioDirector` | Bus | Mode (2D / 3D) | Target Level (`dB`) | Exact Cinematic Role & Synchronization Rule |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | `sfx_horror_drone_loop.wav` | `Ambience_HorrorDrone` | `Ambience` | 2D Seamless Loop | `-17.0` (`-28.0` in B08 hold) | Sub-bass psychological dread bed; active on Menu (`-17 dB`), ducks to `-23 dB` in fire FBs, drops to `-28 dB` vacuum during `1.60 s` door hold. |
| **2** | `sfx_play_click.wav` | `SFX_OneShot` | `SFX` | 2D One-Shot | `-5.5 dB` | Fires once on physical `PLAY` mouse click (`t = 0.00 s`); restrained heavy iron latch release, not an arcade UI chime. |
| **3** | `sfx_plate_metal_impact.wav` | `SFX_OneShot` | `SFX` | 2D/Near One-Shot | `-4.8 dB` | Triggered dynamically on first `PlayPlate_RigidBody` contact with `Road_PhysicsFloor` (`t ~ 0.63 s`); optional `-16 dB` secondary micro-settle tap if second bounce `vel > 0.25 m/s`. |
| **4** | `sfx_road_reveal_swell.wav` | `SFX_OneShot` | `SFX` | 2D One-Shot | `-8.5 dB` | Low atmospheric pressure shift entering `SHOT_01_03` (`BEAT01_ROAD_REVEAL`) as the dark veil dissolves into asphalt. |
| **5** | `sfx_wind_ambient_loop.wav` | `Ambience_OutdoorWindBase` | `Ambience` | 2D Seamless Loop | `-26.0 → -13.5 dB` | Continuous nocturnal estate breeze modulated live by `WindController.wind_strength` (`muted` during `MENU_VOID` and `FB3`). |
| **6** | `sfx_trees_foliage_wind.wav` | `Ambience_TreesFoliageWind_3D` | `Ambience` | **3D** `(-5.8, 3.2, 60.5)` | `-44.0 → -10.5 dB` | Spatial rustling canopy leaves anchored in outer gate trees; swells organically with the 4-stage wind gust. |
| **7** | `sfx_wind_gust_swell.wav` | `SFX_WindGustDirectional` | `SFX` | 2D Directional | Peak `-7.9 dB` | Signature `SHOT_02_02` 4-stage wind rush (`pitch_scale 0.92..1.14` tracking `wind_strength`). |
| **8** | `sfx_scarf_cloth_flutter.wav` | `SFX_ScarfClothFlutter` | `SFX` | 2D Close Foley | Peak `-12.1 dB` | Tactile woven-wool muffler & hair flutter synced live to `WindController.wind_flutter` during `SHOT_02_02`. |
| **9** | `sfx_footstep_gravel.wav` | `SFX_Footsteps_Gravel` | `SFX` | 2D Close Foley | `-11.5 dB` (`pitch 0.94..1.06`) | Locked strictly to `floor(walk_phase / PI)` boot-plant events across cobble/gravel walks (`SHOT_02_03`, `02_04`, `04_01`, `04_02` — `~23` steps). |
| **10** | `sfx_footstep_stone.wav` | `SFX_Footsteps_Stone` | `SFX` | 2D Close Foley | `-10.8 dB` (`pitch 0.94..1.06`) | Locked strictly to boot-plant events on forecourt sandstone steps and inner porch slabs (`SHOT_05_01`, `05_02`, `07_01` — `~16` steps). |
| **11** | `sfx_cloth_movement.wav` | `SFX_ClothMovement` | `SFX` | 2D Close Foley | `-19.5 dB` | Subtle leather/wool movement paired softly with footsteps, `SHOT_06_01..02` suit trembling, and `SHOT_08_01` arm raise. |
| **12** | `sfx_flashback_whoosh_drop.wav` | `SFX_TransitionWhoosh` | `SFX` | 2D Transition | `-9.0 dB` (`entry`), `-11.5 dB` (`exit`) | Low psychological memory pressure drop bridging present↔flashback cuts (`J-cut 0.18 s` early so cuts feel visceral, never jarring). |
| **13** | `sfx_fire_house_roar.wav` | `Ambience_FlashbackFireBed` | `Ambience` | 2D Wide Stereo | `-5.5 dB` | Deep structural inferno roar during `SHOT_03_03` (`FB1`); decays smoothly over `0.38 s` into `SHOT_04_01`. |
| **14** | `sfx_fire_bench_crackle.wav` | `Ambience_FlashbackFireBed` | `Ambience` | 2D/Near Stereo | `-5.0 dB` | Crisp timber splitting & flame crackle during `SHOT_04_05` (`FB2`); decays smoothly over `0.42 s` into `SHOT_05_01`. |
| **15** | `sfx_fire_brigade_siren.wav` | `Ambience_FireBrigadeSiren_3D` | `Ambience` | **3D** `(-28.0, 4.0, 56.0)` | `-8.5 dB` (`unit_size=24`, `max=130m`) | Authentic off-estate emergency wail from the SW approach road during `SHOT_04_05` (`FB2`); recedes smoothly on return to present. |
| **16** | `sfx_door_hand_contact.wav` | `SFX_OneShot` | `SFX` | 2D Close Foley | `-5.2 dB` | Soft, hollow wooden-door palm thud at the exact frame (`SHOT_08_01`) Kavita's open right hand presses onto the burned inner door. |

### 10.3 Pre-Wired Pending Human Voice Recordings (`6` Replaceable Nodes — DO NOT FABRICATE)
NEON must preserve all `6` pre-wired `Voice`-bus nodes ready for zero-code WAV drop-in, emit deterministic cue signals/logs when triggered, and **never** mark them complete with synthetic TTS or fabricated audio:

| Pending Node Name | Bus & Type | Spatial 3D Coordinates | Active Shot(s) | Exact Canonical Dialogue & Performance Specification |
| :--- | :--- | :--- | :--- | :--- |
| **`REPLACEABLE_Voice_Kavita_FB3_Arav`** | `Voice` (`AudioStreamPlayer`) | Close Intimate Stereo (`0.0 dB` + subtle night-courtyard slapback tail) | `SHOT_06_01` (`t = 0.78 s`), `SHOT_06_02` (`t = 2.60 s`) | **`"Arav! Arav!"`** — Female adult Indian voice (Kavita), choked with tears, audible ragged sobbing breath intake, loud desperate shouting across two distinct calls (`Call 2` more raw and voice-cracked than `Call 1`). **Zero extra words.** |
| **`REPLACEABLE_Voice_Kavita_Beat08_Arav`** | `Voice` (`AudioStreamPlayer`) | Close Porch Perspective (`+0.5 dB` dry core + `1.4 s` stone portico natural tail) | `SHOT_08_03` (`t = 0.08 s` after `1.60 s` silence) | **`"Arav!"`** — Single loud, emotionally shattered, deeply sorrowful cry breaking the `1.60 s` silence against the burned door. **MUST NOT BE WHISPERED.** Carries profound grief, guilt, and finality, trailing into a broken exhale. |
| **`REPLACEABLE_CrowdVoice_Spatial_01`** | `Voice` (`AudioStreamPlayer3D`) | `(-8.5, 2.2, 12.0)` (Near West Mansion Wing) | `SHOT_03_03` (`FB1`), `SHOT_04_05` (`FB2`) | Distinct human voice stem #1 (urgent panicked shouting / fire alarm cries, no intelligible non-canon plot exposition, never duplicated onto anchors `02..04`). |
| **`REPLACEABLE_CrowdVoice_Spatial_02`** | `Voice` (`AudioStreamPlayer3D`) | `(14.0, 2.8, 10.5)` (East Conservatory Side) | `SHOT_03_03` (`FB1`), `SHOT_04_05` (`FB2`) | Distinct human voice stem #2 (distant higher-pitched screaming/panic from east courtyard). |
| **`REPLACEABLE_CrowdVoice_Spatial_03`** | `Voice` (`AudioStreamPlayer3D`) | `(18.5, 2.0, 19.0)` (Mid-East Forecourt Lawn) | `SHOT_03_03` (`FB1`), `SHOT_04_05` (`FB2`) | Distinct human voice stem #3 (mid-distance overlapping commotion/shouts). |
| **`REPLACEABLE_CrowdVoice_Spatial_04`** | `Voice` (`AudioStreamPlayer3D`) | `(-18.0, 1.8, 34.0)` (West Turnaround / Gate Side) | `SHOT_03_03` (`FB1`), `SHOT_04_05` (`FB2`) | Distinct human voice stem #4 (nearer turnaround/driveway panicked cries, staggered onset `+0.35 s`). |

---

## 11. Color Grading Bible

### 11.1 Unified ACES Filmic Pipeline (`Environment.TONE_MAPPER_ACES`)
All visual states render through Godot 4.6.1's `TONE_MAPPER_ACES` (`tonemap_white = 4.5`) with `adjustment_enabled = true`. ACES naturally compresses hot fire highlights smoothly toward warm ivory-gold instead of harsh digital `[1,1,1]` clipping while giving nocturnal shadows rich cinema-film density — provided exposure is calibrated at `1.12 – 1.18` so midtones never crush.

### 11.2 Per-State Color & Exposure Grading Matrix

| Visual State | Active Shots | `tonemap_exposure` | `adjustment_brightness` | `adjustment_contrast` | `adjustment_saturation` | Dominant Palette & Emotional Psychology |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`MENU_VOID`** | `SHOT_01_01` – `01_02` | `1.18` | `1.01` | `1.08` | `0.84` | Obsidian charcoal void (`#040508`), warm patinated antique bronze (`#4A3828`), muted brushed-brass `PLAY` (`#BC9A5C`). |
| **`STATE_A` — Present Burned Aftermath** | `SHOT_01_03` – `03_02`, `04_01` – `04_04`, `05_01` – `05_04`, `07_01` – `08_04` | `1.18` | `1.03` | `1.07` | `0.86` | **Cold Psychological Desolation:** Deep indigo sky zenith (`#060E27`), moonlit slate clouds (`#16336B`), damp olive-slate grass, soot-stained ash grey, protected natural warm-ivory skin tones (`backlight` subsurface balance prevents corpse-blue skin). |
| **`STATE_B` — Flashback 1 Blazing Haveli** | `SHOT_03_03` | `1.16` | `1.02` | `1.09` | `0.93` | **Catastrophic Night Inferno:** Amber-gold flame cores (`#FF8A24`), warm terracotta masonry bounce, deep smoky indigo-black night sky (`saturation < 1.0` avoids cartoon neon orange-and-teal cliché!). |
| **`STATE_C` — Flashback 2 Burning Bench** | `SHOT_04_05` | `1.16` | `1.02` | `1.08` | `0.92` | **Intimate Courtyard Fire:** Hot ember orange on carbonized teak slats against cool wet cobblestone surrounds. |
| **`STATE_D` — Flashback 3 Suit Memory** | `SHOT_06_01` – `06_02` | `1.13` | `1.02` | `1.06` | `0.90` | **Tragic Chiaroscuro Memory:** Deep crimson Indian Salwar-Kameez, neutral-cool silver key on wet tears, warm fire-echo orange rim on dark-auburn hair, smoky charcoal-amber depth. |

### 11.3 Cross-Cut Visual Continuity & Skin-Tone Consistency Rules
1. **Smooth State Interpolation (`5.4 / s` Exponential Blend):** Whenever transitioning between `STATE_A` and `STATE_B`/`STATE_C`/`STATE_D`, `environment_state_controller.gd` interpolates `tonemap_exposure`, `brightness`, `contrast`, `saturation`, `fog_light_color`, and `ambient_light_color` at `1.0 - exp(-5.4 * dt)` (`~0.35 s` perceptual settle). Cuts feel instant in geometry/camera yet cushioned optically like theatrical film dissolves of light energy.
2. **Present-Day vs. Suit-Memory Skin Luminance Parity (`DEF-02` Check):** In `QA_VISUAL_REALISM`, Kavita's face in present-day close-ups (`05..07`, `15`) read noticeably darker/cooler than in Flashback 3 (`12`, `13`). Calibrating `Kavita_PortraitSoftKey` (`Color(0.86, 0.88, 0.95)`, `energy = 0.68` in `SHOT_02_02` / `03_02` / `04_04` / `05_04` / `08_03`) ensures her facial key-side midtone luminance stays consistently within **`L* 46 – 56` (`sRGB ~ 115–142`)** across both timelines while background color temperature unmistakably distinguishes cold blue present from fire-rimmed memory.

---

## 12. Master Timeline

The master timeline below anchors every beat, shot, location, camera setup, character action, lighting state, audio cue, transition, and asset dependency across the complete sequence. Total post-`PLAY` click runtime is **`83.15 seconds`** (`~1,996` frames at `24 FPS`), preserving the verified `~82 s` pacing baseline while incorporating the critical reverse-angle reaction close-ups (`SHOT_03_02`, `SHOT_04_04`, `SHOT_05_04`, `SHOT_06_02`) by tightening non-acting dead frames cleanly.

| Beat ID | Shot ID | Start (`s`) | Dur (`s`) | Location (`World Z`) | Camera Setup & FOV / DoF | Character / Prop Action | Lighting State | Audio Cue(s) | Transition Out | Required Assets |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`BEAT 01`** | `SHOT_01_01` | `Pre-Click` | `Wait (∞)` | Country Road (`z=70.5`) | Close-Medium Menu Hold `38°`, `DoF=0` | `PLAY` bronze plate frozen at `y=1.44m`; 7 menu items visible; awaits mouse click on `PLAY` | `MENU_VOID` (`KeySpot 2.95`) | `sfx_horror_drone_loop` (`-17 dB`) | Click Unlatch (`0.26s` UI fade) | `Final_PLAY_PhysicalPlate`, `Opening_MainMenu_Overlay` |
| **`BEAT 01`** | `SHOT_01_02` | `0.00 s` | `1.65 s` | Road Surface (`z=70.5→70.36`) | Continuous Boom/Tilt Track to `y=0.34m`, `38→37°`, `DoF=0` | `3.8 kg` `PLAY` plate falls under Jolt gravity, strikes road, micro-bounces, settles face-up (`y=0.04m`) | `MENU_VOID` + `PlateSettle_RimFill` | `sfx_play_click` (`-5.5 dB`), `sfx_plate_metal_impact` (`-4.8 dB`) | Continuous One-Take | `PlayPlate_RigidBody`, `Road_PhysicsFloor` |
| **`BEAT 01`** | `SHOT_01_03` | `1.65 s` | `2.70 s` | Country Road (`z=70.36`) | Low Ground Pull `y=0.34→0.48m`, `37→40°`, `DoF=0` | Plate 100% unchanged; dark floor dissolves radially (`0→15.5m`) into damp weathered asphalt | `MENU_VOID → STATE_A` (`0–38%`) | `sfx_road_reveal_swell` (`-8.5 dB`) | Continuous One-Take | `menu_floor_reveal.gdshader`, `Estate_Driveway_And_Road` |
| **`BEAT 01`** | `SHOT_01_04` | `4.35 s` | `2.90 s` | Road to Outer Gate (`z=74→62`) | Low-to-Mid Pull `y=0.48→1.42m`, `40→43°`, `DoF=0` | Dissolve expands (`15.5→40m`); open outer iron gate, stone pillars & Kavita (`z=64.2`) emerge | `MENU_VOID → STATE_A` (`38–92%`) | `sfx_wind_ambient_loop` (`-26 dB`), `sfx_trees_foliage_wind` | Continuous One-Take | `Estate_Boundary_And_Gate`, `Kavita_V04_CharacterRig` |
| **`BEAT 01`** | `SHOT_01_05` | `7.25 s` | `4.00 s` | Full Estate Vista (`z=76.8→5.6`) | Wide Crane Rise `y=2.95m`, `43→48°`, `DoF=0.0000` | Full burned haveli, cloudy blue sky, open gate, Kavita & foreground `PLAY` plate revealed together | `STATE_A` (`MoonLight 1.16`, ACES `1.18`) | Drone + calm night wind + distant foliage | Continuous Glide | `Burned_Mansion_Exterior`, `blue_cloudy_horror_sky` |
| **`BEAT 02`** | `SHOT_02_01` | `11.25 s` | `2.60 s` | Open Outer Gate (`z=67.2→62.0`) | Medium-Wide 3/4 Push `48→41°`, `DoF=0` | Kavita stands quietly before already-open iron gate; subtle `0.26 Hz` breathing, grounded shadow | `STATE_A` | Calm outdoor wind (`-25 dB`) | Hard Cut to Portrait | `Estate_Boundary_And_Gate`, `V04_Present_Variant` |
| **`BEAT 02`** | `SHOT_02_02` | `13.85 s` | `7.00 s` | Outer Gate Threshold (`z=64.2`) | NW 3/4 Medium Close-Up `33.5→32.5°`, `DoF 1.85m/0.046` | **4-Stage Wind Gust** (`Calm → Onset → Peak → Settle`): wool scarf waves `0.21m`, `47` hair bones flow, wind squint | `STATE_A` + `Kavita_PortraitSoftKey` | `sfx_wind_gust_swell` (`-7.9 dB`), `sfx_scarf_cloth_flutter` (`-12.1 dB`) | Hard Cut on Step Onset | `cinematic_wind_controller`, `scarf_wind_flutter.gdshader` |
| **`BEAT 02`** | `SHOT_02_03` | `20.85 s` | `4.40 s` | Gate Crossing (`z=64.2→61.2`) | Medium 3/4 Rear-Right Track `40°`, `DoF=0` | Kavita accelerates smoothly (`0→0.78 m/s`) walking between open outer iron gate leaves | `STATE_A` | `sfx_footstep_gravel` + `sfx_cloth_movement` (stride-locked) | Editorial Match-Stride Cut | `kavita_v04_body_animator`, `Estate_Driveway_And_Road` |
| **`BEAT 02`** | `SHOT_02_04` | `25.25 s` | `4.80 s` | Lower Driveway (`z=51.6→48.3`) | Medium 3/4 Front-Right Track `39°`, `DoF=0` | Travel compressed cleanly; Kavita decelerates (`0.78→0 m/s`), eyes shifting `26°` left toward tree | `STATE_A` | `sfx_footstep_gravel` slowing naturally | Hard Cut on Full Stop | `V04_Present_Variant`, `estate_terrain_realism` |
| **`BEAT 03`** | `SHOT_03_01` | `30.05 s` | `1.70 s` | West Driveway (`z=48.3`) | Over-Shoulder Two-Shot `40°`, `DoF=0` | Head, neck & upper torso (`22°`) follow gaze toward `Tree_PartiallyBurned_Scorched` (`(-7.4,0,47.2)`) | `STATE_A` | Quiet eerie breeze + drone tension | Reverse Eyeline Cut | `Tree_PartiallyBurned_Scorched.glb` |
| **`BEAT 03`** | `SHOT_03_02` | `31.75 s` | `1.60 s` | West Driveway (`z=48.3`) | Reverse 3/4 Frontal CU `34°`, `DoF 1.80m/0.045` | Audience sees Kavita's eyes locked on tree, brows drawing into `TREE_CONCERN_SADNESS`, sharp breath | `STATE_A` + `0.18s` pre-fire pulse | `J-cut` `sfx_flashback_whoosh_drop` (`-9 dB`) | Memory Rupture Cut | `kavita_v04_facial_controller` |
| **`BEAT 03`** | `SHOT_03_03` | `33.35 s` | `4.60 s` | Mansion Forecourt Vista (`z=43.5→6.5`) | Elevated Crane Drift `46°`, `DoF=0` | **Flashback 1:** Haveli blazing across `8` fire zones + `4` glowing room windows, billowing smoke & embers | `STATE_B` (`8` omnis: `5` fire + `3` bounce) | `sfx_fire_house_roar` (`-5.5 dB`) + `4` spatial crowd anchors `01..04` | `0.38s` Smooth Decay Cut | `Burned_Debris_And_Fire`, `CrowdVoice_Spatial_01..04` |
| **`BEAT 04`** | `SHOT_04_01` | `37.95 s` | `3.80 s` | Mid-Driveway (`z=48.3→45.7`) | Medium 3/4 Track `40°`, `DoF=0` | Present cold stillness (`0` fire); Kavita resets gaze forward smoothly and resumes `0.76 m/s` walk | `STATE_A` (`5.4/s` ACES settle) | Fire roar decays; `sfx_footstep_gravel` resumes | Editorial Match-Stride Cut | `V04_Present_Variant`, `EnvironmentStateController` |
| **`BEAT 04`** | `SHOT_04_02` | `41.75 s` | `4.60 s` | Fountain Turnaround (`z=36.8→33.8`) | Medium Track Past Fountain `39°`, `DoF=0` | Passes dormant octagonal fountain; decelerates to stop at `z=33.8`, eyes leading `28°` left to bench | `STATE_A` | `sfx_footstep_gravel` + soft wind | Hard Cut on Body Pivot | `Estate_Driveway_And_Road`, `Final_Burned_Bench` |
| **`BEAT 04`** | `SHOT_04_03` | `46.35 s` | `1.60 s` | West Turnaround (`z=33.8`) | Medium Two-Shot `39°`, `DoF=0` | Kavita pivots `34°` toward charred wooden slats & iron legs of `Opening_Bench_Burned_Final.glb` | `STATE_A` | Quiet wind through turnaround trees | Reverse Eyeline Cut | `Opening_Bench_Burned_Final.glb` |
| **`BEAT 04`** | `SHOT_04_04` | `47.95 s` | `1.60 s` | West Turnaround (`z=33.8`) | Reverse 3/4 Frontal CU `34°`, `DoF 1.90m/0.046` | Face shows `BENCH_ANXIETY_DISTRESS` (`BRW_Sorrow 0.72`, parted lips), quicker `0.38 Hz` breathing | `STATE_A` + `PortraitSoftKey` | `J-cut` `sfx_flashback_whoosh_drop` + faint siren pre-echo | Memory Rupture Cut | `kavita_v04_facial_controller` |
| **`BEAT 04`** | `SHOT_04_05` | `49.55 s` | `4.60 s` | Burned Bench (`(-10.8,0,33.6)`) | Low Slow Push-In `38°`, `DoF=0` | **Flashback 2:** Exact same wooden bench burning across `4` `BenchFire_VFX` locators, embers & smoke | `STATE_C` (`2` bench bounce omnis) | `sfx_fire_bench_crackle` (`-5 dB`), `Crowd 01..04`, **3D `sfx_fire_brigade_siren` (`-8.5 dB`)** | `0.42s` Smooth Decay Cut | `Final_Burned_Bench`, `Ambience_FireBrigadeSiren_3D` |
| **`BEAT 05`** | `SHOT_05_01` | `54.15 s` | `4.80 s` | Forecourt Stone Steps (`z=28.6→25.45`) | Low-Medium Diagonal Crane-Track `40°`, `DoF=0` | Return to quiet blue night; Kavita climbs sandstone forecourt steps (`y=0.020→0.926m`) | `STATE_A` | Siren/crackle recede; switches to `sfx_footstep_stone` | Editorial Match-Stride Cut | `Burned_Mansion_Exterior`, `sfx_footstep_stone.wav` |
| **`BEAT 05`** | `SHOT_05_02` | `58.95 s` | `5.20 s` | Burned Inner Porch (`z=11.45→7.80`) | Medium Portico Interior Reveal `40°`, `DoF=0` | Climbs porch steps (`y=0.926→1.160m`) below burned inner mahogany doors (`z=5.665`), halts at `z=7.80` | `STATE_A` | `sfx_footstep_stone` + portico wind (`0.24`) | Continuous Gaze Tilt | `Burned_Mansion_Exterior`, `Final_Broken_PhotoFrame` |
| **`BEAT 05`** | `SHOT_05_03` | `64.15 s` | `3.20 s` | Inner Porch Floor (`(0.32,1.162,6.68)`) | Gaze-Follow Tilt to Macro Insert `37→30.5°`, `DoF 1.65m/0.042` | Eyes drop downward first (`35°`); camera glides to broken wooden frame, glinting shards & sepia placeholder | `STATE_A` + `PhotoFrame_FocusLight` | Drone drops `-20.5 dB`; subtle portico breeze | Hard Cut on Shock Inhale | `Opening_PhotoFrame_Broken_Final.glb`, `Glass_ShardCluster_Small.glb` |
| **`BEAT 05`** | `SHOT_05_04` | `67.35 s` | `1.20 s` | Inner Porch (`z=7.80`) | Tight Low-Angle Facial CU `31°`, `DoF 1.45m/0.052` | Kavita's face fractures into `PHOTO_SHOCK_GRIEF` (`BRW_Sorrow 0.84`, breath frozen, hand twitch) | `STATE_A` + `PortraitSoftKey` | `sfx_flashback_whoosh_drop` (`-8.8 dB`) | Match-Emotion Cut (`FB3`) | `kavita_v04_facial_controller` |
| **`BEAT 06`** | `SHOT_06_01` | `68.55 s` | `2.60 s` | Fire-Night Memory Space (`z=-90.0`) | Medium Push-In `35°`, `DoF 2.60m/0.050` | **Flashback 3:** `V04_Suit_Variant` crimson suit, trembling inward hands, sobbing, **1st loud `"Arav!"`** (`0.78s`) | `STATE_D` (`42°` Key + Pulsing Fire Rim + Smoke/Embers) | `DLG_FB3_ARAV_CALL_1` (`REPLACEABLE_Voice_Kavita_FB3_Arav`), `-5 dB` duck | Axial Cut on Sob Breath | `KAVITA_V04_SuitVariant.glb`, `Beat07_SuitMemory_StageBackdrop` |
| **`BEAT 06`** | `SHOT_06_02` | `71.15 s` | `2.80 s` | Fire-Night Memory Space (`z=-90.0`) | Intimate Tear-Lit CU `31°`, `DoF 1.65m/0.058` | Wet lower-lid tear sheen, `SUIT_CRYING`, full lip-sync on **2nd desperate `"Arav!"`** (`0.00–1.25s`), ragged exhale | `STATE_D` (`6:1` chiaroscuro + tear specular) | `DLG_FB3_ARAV_CALL_2` (`REPLACEABLE_Voice_Kavita_FB3_Arav`) + soft cloth tremor | Reverberant Decay Cut | `KAVITA_V04_SuitVariant.glb`, `kavita_v04_facial_controller` |
| **`BEAT 07`** | `SHOT_07_01` | `73.95 s` | `1.55 s` | Burned Inner Porch (`z=7.04→6.26`) | Medium 3/4 Porch Profile `38°`, `DoF 0→0.020` | **Return to Present:** `V04_Present_Variant`, bowed shoulders exhale, double-blink, 2 slow stone steps to door | `STATE_D → STATE_A` (`0.35s` settle) | Memory reverb tail fades; `2` quiet `sfx_footstep_stone` | Continuous Into Reach | `V04_Present_Variant`, `Burned_Mansion_Exterior` |
| **`BEAT 08`** | `SHOT_08_01` | `75.50 s` | `1.25 s` | Burned Inner Door (`z=6.26→5.68`) | Medium-Close Profile Glide `37°`, `DoF 2.50m/0.036` | Right arm rises slowly; fingers uncurl so open palm presses flush onto burned door `(0.36, 2.38, 5.68)` | `STATE_A` | `sfx_door_hand_contact` (`-5.2 dB`) + soft jacket rustle | Continuous Settle | `InnerEntrance_HandContactAnchor`, `sfx_door_hand_contact.wav` |
| **`BEAT 08`** | `SHOT_08_02` | `76.75 s` | `1.60 s` | Burned Inner Door (`z=5.68`) | Golden-Ratio Hand-on-Door Hold `36°`, `DoF 2.40m/0.048` | **`1.60 s` Canonical Stillness Hold:** absolute quiet, palm pressed into charred grain, deep pre-shout inhale (`1.25–1.60s`) | `STATE_A` | **Acoustic Vacuum:** Drone `-28 dB`, Wind `-34 dB` | Hard Cut on Sharp Inhale | `V04_Present_Variant`, `FrontDoor_Leaf_East` |
| **`BEAT 08`** | `SHOT_08_03` | `78.35 s` | `2.80 s` | Burned Inner Door (`z=5.68`) | Intimate Door-Side Facial CU `33°`, `DoF 2.15m/0.060` | **Final Loud Sorrowful `"Arav!"`** (`t=0.08s`, NEVER a whisper); `FINAL_ARAV_SHOUT` + full visemes + trembling aftermath | `STATE_A` + soft `50°` porch bounce key | `DLG_BEAT08_FINAL_ARAV_SHOUT` (`REPLACEABLE_Voice_Kavita_Beat08_Arav`) | Continuous Pull-Back | `kavita_v04_facial_controller`, `REPLACEABLE_Voice_Kavita_Beat08_Arav` |
| **`BEAT 08`** | `SHOT_08_04` | `81.15 s` | `2.00 s` | Inner Porch Threshold (`z=6.26`) | Smooth S-Curve Pull-Back `33→46°`, `DoF 0.060→0.000` | Right hand lowers gently from door to grounded stance; camera aligns to gameplay anchor with zero snap | `STATE_A` (`PortraitSoftKey → 0`) | `transition_to_gameplay_ambience` (`-18 dB` night bed) | `gameplay_handoff_requested` (`83.15s`) | `opening_cinematic_master_director.gd` |

---

## 13. Detailed NEON Implementation Blueprint

> **MANDATORY PRE-EXECUTION PROTOCOL FOR NEON**
> 1. **Do NOT re-audit the whole repository.** Every scene, script, shader, coordinate, and defect is cataloged below.
> 2. **Create Pre-Edit Backups First:** Copy every existing isolated file slated for modification into `E:\ASHES_AT_2_13\BACKUPS\OPENING_CINEMATIC_NEON_MASTER_PASS\` preserving relative folder structure.
> 3. **Zero Asset Regeneration & Zero Production Edits:** Never modify or re-export any `.glb` or `.wav` file, and never write a single byte inside `E:\ASHES_AT_2_13\GAME_PROJECT\ashes-at-2-13`.

---

### 13.1 `P0` — Critical Story & Visual Defects (Must Complete First)

#### `NEON-P0-01` — Re-Frame Wind Gust Portrait Away From Empty Horizon & Soften Portrait Key (`DEF-02`)
1. **Inspect:** `res://assets/cutscenes/opening_cinematic/scripts/opening_cinematic_master_director.gd` (`BEAT02B_WIND_GUST_MOMENT`, lines `682–716`) and `res://assets/cutscenes/opening_cinematic/scenes/Opening_Cinematic.tscn` (`Kavita_CinematicFaceKey`).
2. **Required Modification:**
   - Re-orient `SHOT_02_02` camera from South-facing `(-1.08, 1.02, 62.92)` to North-West 3/4 frontal-profile **`Vector3(1.38, 1.42, 65.28) → Vector3(1.52, 1.45, 65.10)`**, looking at **`Vector3(-0.06, 1.43, 64.12)`** (`FOV 33.5° → 32.5°`, `_tgt_dof_dist = 1.85`, `_tgt_dof_amount = 0.046`).
   - Replace/convert close `0.85 m` `OmniLight3D` `Kavita_CinematicFaceKey` into a distanced soft-cone `SpotLight3D` (`Kavita_PortraitSoftKey`, `3.4–3.8 m` from subject, `spot_angle = 48°`, `spot_attenuation = 1.85`, `Color(0.86, 0.88, 0.95)`, `energy = 0.68`, `shadow_enabled = false`) aimed smoothly at Kavita's head center across close-ups.
   - Adjust Kavita's gust head reaction to `-7.0°` yaw / `+3.0°` pitch so WSW→ENE wind (`(0.91, 0.08, -0.41)`) blows scarf waves and `47`-bone hair strands cleanly toward screen-right/back-right without crossing her face.
3. **Expected Visual Result:** Eliminates the dark foreground shrub blobs and flat empty southern horizon in `05..07`; frames Kavita's face, fluttering wool muffler, and layered hair against softly defocused weathered stone gate pillars, open iron scrollwork, swaying dark trees, and indigo clouds with natural 4:1 cinema cheek modeling.
4. **Dependencies:** Existing `cinematic_wind_controller.gd` and `scarf_wind_flutter.gdshader` (no asset changes).
5. **Change Type:** Modifies existing isolated files (`Opening_Cinematic.tscn`, `opening_cinematic_master_director.gd`).
6. **Cross-Beat Risk:** Low — `Kavita_PortraitSoftKey` helper is shared with `SHOT_03_02`, `04_04`, `05_04`, and `08_03`; verify smooth `5.0/s` energy fade to `0.0` in all wide shots.
7. **Validation Method:** Capture `SHOT_02_02` frames at Stage A (`0.8 s`), Stage B (`2.1 s`), Stage C (`3.8 s`), and Stage D (`6.2 s`); inspect directly via `read_file`.
8. **Acceptance Criteria:** Zero unlit foreground shrub blobs; stone pillar/gate/tree silhouette visible in soft bokeh background; zero scarf-face intersection; facial key-side skin luminance `sRGB 115–142`.

#### `NEON-P0-02` — Add Reverse 3/4 Frontal Reaction Close-Ups for Burned Tree, Burned Bench & Broken Photo (`DEF-03`, `DEF-05`)
1. **Inspect:** `opening_cinematic_master_director.gd` (`BEAT04_TREE_OBSERVE` lines `761–777`, `BEAT05_BENCH_OBSERVE` lines `828–843`, `BEAT06_PHOTO_DISCOVERY` lines `891–920`).
2. **Required Modification:**
   - Split `BEAT04_TREE_OBSERVE` (`3.30 s`) into `SHOT_03_01` (`0.00–1.70 s` over-shoulder two-shot establishing tree landmark, checking/offsetting any competing center-left foreground trunk) + **`SHOT_03_02` (`1.70–3.30 s` reverse 3/4 frontal CU `(-3.05, 1.52, 47.55) → (-1.62, 1.48, 48.30)`, `FOV = 34°`, `DoF = 1.80 m / 0.045`)**.
   - Split `BEAT05_BENCH_OBSERVE` (`3.20 s`) into `SHOT_04_03` (`0.00–1.60 s` bench two-shot) + **`SHOT_04_04` (`1.60–3.20 s` reverse 3/4 frontal CU `(-8.55, 1.44, 32.95) → (-7.05, 1.46, 33.80)`, `FOV = 34°`, `DoF = 1.90 m / 0.046`)**.
   - Extend `BEAT06_PHOTO_DISCOVERY` (`4.40 s` total: `3.20 s` downward gaze glide + macro photo insert `SHOT_05_03`, followed by **`1.20 s` `SHOT_05_04` tight low-angle facial shock CU `(0.16, 2.18, 6.92) → (-0.14, 2.52, 7.72)`, `FOV = 31°`, `DoF = 1.45 m / 0.052`**).
   - Snap `_cur_dof_dist` instantaneously on each hard lens cut so zero focus-hunting occurs.
3. **Expected Visual Result:** Viewer directly witnesses Kavita's eye-first look-at acting, sorrow brow progression, and emotional recognition before every single flashback cut instead of staring at the back of her jacket/hair.
4. **Dependencies:** `NEON-P0-01` (`Kavita_PortraitSoftKey`).
5. **Change Type:** Modifies `opening_cinematic_master_director.gd`.
6. **Cross-Beat Risk:** Adds `~0.7 s` net duration (`81.96 s → ~83.15 s`); update QA capture timestamps in `qa_visual_realism_cinematic.gd` to match.
7. **Validation Method:** Capture dedicated PNGs for `SHOT_03_01`, `SHOT_03_02`, `SHOT_04_03`, `SHOT_04_04`, `SHOT_05_03`, and `SHOT_05_04`; inspect eyeline direction across each pair.
8. **Acceptance Criteria:** Strict `180°` eyeline match (Kavita looks screen-left in both two-shot and reverse CU for Tree and Bench; downward for Photo); eyes and eyebrows clearly readable and sharp.

#### `NEON-P0-03` — Fix `SHOT_01_02` Settled `PLAY` Plate Dark Crush Without Breaking Continuity (`DEF-01`)
1. **Inspect:** `Opening_Cinematic.tscn` (`Menu_Plate_KeySpot`) and `opening_cinematic_master_director.gd` (`BEAT01_PLAY_FALL_SETTLE`, lines `597–609`).
2. **Required Modification:**
   - Add an additive helper `OmniLight3D` node `PlateSettle_RimFill` at `(-0.55, 0.42, 69.85)` (`Color(0.58, 0.68, 0.86)`, `omni_range = 2.8 m`, `omni_attenuation = 1.45`, initial `light_energy = 0.0`).
   - During `BEAT01_PLAY_FALL_SETTLE`, ramp `PlateSettle_RimFill.light_energy` smoothly from `0.0 → 0.34` as the plate drops below `y = 0.65 m`, keep `Menu_Plate_KeySpot` (`spot_angle = 48°`, `energy = 3.15`) tracking `_plate.global_position`, and fade `PlateSettle_RimFill` back to `0.0` across `BEAT01_ESTATE_REVEAL` once `MoonLight` takes over.
3. **Expected Visual Result:** Upon road impact and micro-bounce (`02_plate_fall_and_settle.png`), the bronze plate's bevels, fasteners, raised `PLAY` lettering, contact shadow, and surrounding `0.6 m` floor texture read with crisp theatrical clarity instead of sinking into near-black.
4. **Dependencies:** None (`PlayPlate_RigidBody` untouched).
5. **Change Type:** Modifies isolated `Opening_Cinematic.tscn` and `opening_cinematic_master_director.gd`.
6. **Cross-Beat Risk:** None — light range is `2.8 m` at `z = 70.36` and fades to `0.0` by `t = 7.25 s`.
7. **Validation Method:** Inspect `02_plate_fall_and_settle.png` and verify `verify_plate_continuity()["ok"] == true`.
8. **Acceptance Criteria:** `PLAY` lettering and all 4 bronze plate edges clearly distinguishable from floor (`edge contrast >= 3:1`); `drift_m < 0.005 m`.

#### `NEON-P0-04` — Fix Flashback 1 Corner Particle Artifact & Deepen Interior Window Inferno (`DEF-04`)
1. **Inspect:** `environment_state_controller.gd` (`FLASHBACK_1_ACTIVE_HOUSE_FIRE`) and `Burned_Debris_And_Fire` runtime overrides.
2. **Required Modification:**
   - Clamp or suppress particle emission / apply camera-near distance alpha fade (`proximity_fade` or emitter position check `dist_to_cam > 2.8 m`) on foreground ember/fire emitters near `(-14.5.. -10.2, 5.8..6.2, 43.5..37.5)` so no stray billboard clips the lower-right lens corner.
   - Add `4` lightweight additive/unshaded flickering `MeshInstance3D` interior fire-glow planes (`QuadMesh` placed `0.35 m` behind shattered ground-floor and first-floor mansion window frames, `StandardMaterial3D` `shading_mode = SHADING_MODE_UNSHADED` or `emission_enabled = true`, `Color(1.0, 0.44, 0.11)`, modulated by multi-frequency flame flicker, visible **strictly** during `STATE_B` and `STATE_C` — **`0` extra `OmniLight3D` cost**, keeping total mansion omnis `<= 8`!).
3. **Expected Visual Result:** Eliminates the bright orange corner square artifact in `09b_flashback_1_house_fire.png` and makes the fire visibly rage deep inside the haveli rooms through the broken windows rather than appearing only as small exterior roof/porch spots.
4. **Dependencies:** Strict `8 OmniLight3D` per-mesh Forward Mobile limit (Section 8.1).
5. **Change Type:** Additive runtime child nodes inside `environment_state_controller.gd` (leaves `opening_flashback/` scenes untouched).
6. **Cross-Beat Risk:** Must enforce `visible = false` in `STATE_A`, `MENU_VOID`, and `STATE_D` so `present_fire_leak == 0` stays guaranteed.
7. **Validation Method:** Inspect `09b_flashback_1_house_fire.png` and assert `present_fire_leak == 0` in `STATE_A`.
8. **Acceptance Criteria:** Zero corner particle clipping; glowing active interior flames visible through `>= 4` broken mansion windows in `FB1`; `present_fire_leak == 0`.

#### `NEON-P0-05` — Eliminate Quilted Paper Normal on Photo Placeholder & Sharpen Glass Shard Fresnel (`DEF-05`)
1. **Inspect:** `res://assets/cutscenes/opening_cinematic/scripts/final_props_pbr_binder.gd` and `Final_Broken_PhotoFrame.tscn`.
2. **Required Modification:**
   - Reduce `normal_scale` on `Photo_Image_Replaceable` material override to **`0.04 – 0.06`** (down from coarse procedural bump) and set `roughness = 0.62`, `metallic_specular = 0.28` so `Photo_Image_Replaceable_Sepia.png` renders like smooth aged silver-gelatin photo paper without repeating dimpled/quilted dots at `0.45 m` macro distance.
   - Refine `PhotoGlass_Remnant` and the `2` porch `Glass_ShardCluster_Small` material overrides: `albedo_color = Color(0.26, 0.34, 0.44, 0.52)`, `roughness = 0.04`, `metallic = 0.12`, `metallic_specular = 0.92`, `clearcoat_enabled = true`, `clearcoat = 0.95`, `clearcoat_roughness = 0.03`, paired with an angled `PhotoFrame_FocusLight` (`SpotLight3D` or `OmniLight3D` positioned at `(0.72, 1.62, 7.12)` for grazing specular incidence).
3. **Expected Visual Result:** In `SHOT_05_03` (`11_photo_frame_discovery.png`), the sepia placeholder card looks genuinely photographic (zero polka-dot quilting), and shattered glass shards catch razor-sharp silver-blue specular highlights clearly distinct from dark porch sandstone.
4. **Dependencies:** Preserves `Photo_Image_Replaceable` texture slot for future final family photograph drop-in.
5. **Change Type:** Modifies isolated `final_props_pbr_binder.gd` and `Final_Broken_PhotoFrame.tscn`.
6. **Cross-Beat Risk:** None (`0` physics colliders kept on glass shards).
7. **Validation Method:** Inspect macro capture `11_photo_frame_discovery.png` via `read_file`.
8. **Acceptance Criteria:** Zero visible normal-map quilting on sepia insert; crisp specular edge glints on both `PhotoGlass_Remnant` and scattered glass shards.

---

### 13.2 `P1` — Major Realism & Cinematic Improvements

#### `NEON-P1-01` — Upgrade Flashback 3 From Bare Black Void to Atmospheric Fire-Night Memory Space & Two-Shot Coverage (`DEF-06`)
1. **Inspect:** `Opening_Cinematic.tscn` (`Beat07_SuitMemory_StageBackdrop` at `(0, 0, -90)`), `opening_cinematic_master_director.gd` (`BEAT07_FLASHBACK_3_SUIT_MEMORY`), and `kavita_v04_material_realism.gd`.
2. **Required Modification:**
   - Split `BEAT07_FLASHBACK_3_SUIT_MEMORY` (`5.40 s`) into **`SHOT_06_01` (`0.00–2.60 s`, Medium Suit Crying `FOV = 35°`, `DoF = 2.60 m / 0.050`, 1st `"Arav!"`)** and **`SHOT_06_02` (`2.60–5.40 s`, Intimate Tear-Lit Close-Up `FOV = 31°`, `DoF = 1.65 m / 0.058`, 2nd `"Arav!"`)**.
   - Add subtle out-of-focus fire-night atmosphere `2.0–3.5 m` behind Kavita inside `Beat07_SuitMemory_StageBackdrop`: a low warm-amber horizon bounce light (`OmniLight3D` at `(0.0, 0.55, -93.1)`, `Color(1.0, 0.38, 0.10)`, `energy = 0.42`, `range = 5.5 m`) grazing a dark smoky backdrop gradient, plus a lightweight `GPUParticles3D` (`20` softly defocused rising warm embers + `8` slow dark smoke puffs at `z = -91.8 .. -93.0`, `billboard_keep_scale = true`).
   - Modulate `MemoryRimLight_WarmFireEcho.light_energy` with subtle organic fire pulse (`3.2 ± 0.42`) and enhance lower-eyelid/cornea wet specular (`roughness = 0.03`, `metallic_specular = 0.88`) during `STATE_D`.
3. **Expected Visual Result:** Transforms `12` & `13` from a sterile black character-viewer room into a haunting, cinema-grade night-of-the-fire memory while keeping 100% focus on Kavita's crimson Indian Suit performance (zero invented rooms or non-canon props).
4. **Dependencies:** Approved `KAVITA_V04_SuitVariant.glb`.
5. **Change Type:** Modifies `Opening_Cinematic.tscn`, `opening_cinematic_master_director.gd`, and `kavita_v04_material_realism.gd`.
6. **Cross-Beat Risk:** Low — isolated at `z = -90.0` and hidden (`visible = false`) outside `BEAT07_FLASHBACK_3_SUIT_MEMORY`.
7. **Validation Method:** Inspect updated `SHOT_06_01` and `SHOT_06_02` PNG captures at peak `"Arav!"` vowel (`Fcl_MTH_A >= 0.65`).
8. **Acceptance Criteria:** Soft out-of-focus ember/smoke atmospheric depth visible behind crimson suit; wet corneal/lid catchlights legible in `SHOT_06_02`; zero prohibited setting elements.

#### `NEON-P1-02` — Refine Somatic Return-to-Present Transition, Door Palm Contact & Soft Porch Close-Up Key (`DEF-07`)
1. **Inspect:** `opening_cinematic_master_director.gd` (`BEAT08_RETURN_AND_HAND_CONTACT` .. `BEAT08_GAMEPLAY_HANDOFF`, lines `945–1013`) and `kavita_v04_body_animator.gd`.
2. **Required Modification:**
   - In `SHOT_07_01` (`0.00–1.55 s` of `BEAT08_RETURN_AND_HAND_CONTACT`), start Kavita with a decaying post-flashback grief bow (`spine forward +5.5° → +1.5°`, double tear-clearing blink, heavy chest exhale) so she carries emotional weight out of FB3 rather than snapping upright.
   - Verify right palm planar contact at `InnerEntrance_HandContactAnchor (0.36, 2.38, 5.68)` against `FrontDoor_Leaf_East` (`Z = 5.665`): zero finger penetration, `<= 3 mm` surface clearance, `+2.5°` upper-body weight lean into the door during `SHOT_08_02` (`1.60 s` hold).
   - In `SHOT_08_03` (`BEAT08_FINAL_ARAV_SHOUT`), position `Kavita_PortraitSoftKey` (`SpotLight3D` at `(-1.85, 2.85, 6.85)`, `50°` soft cone, `energy = 0.48`) so her sorrow-broken `"Arav!"` close-up has soft feathered cheek/nose shadows without harsh point-light edges (`15_final_arav_moment.png`).
3. **Expected Visual Result:** Seamless emotional and physical arc from FB3 tears → bowed porch steps → tactile palm-on-charred-door `1.60 s` silence → devastating cinema-lit `"Arav!"` close-up.
4. **Dependencies:** `NEON-P0-01` (`Kavita_PortraitSoftKey`).
5. **Change Type:** Modifies `opening_cinematic_master_director.gd` and `kavita_v04_body_animator.gd`.
6. **Cross-Beat Risk:** Low — isolated to Beats 07–08 (`73.95–83.15 s`).
7. **Validation Method:** Capture `SHOT_07_01`, `SHOT_08_01`, `SHOT_08_02` (`1.60 s` hold), and `SHOT_08_03` (`"Arav!"` peak).
8. **Acceptance Criteria:** Palm contact flush within `3 mm`; hold equals `1.60 s ± 0.05 s`; soft shadow penumbra across nose/cheek in `SHOT_08_03`.

#### `NEON-P1-03` — Zero-Snap Gameplay Handoff Camera & Posture Alignment (`SHOT_08_04`)
1. **Inspect:** `opening_cinematic_master_director.gd` (`BEAT08_GAMEPLAY_HANDOFF`, lines `1005–1013`).
2. **Required Modification:**
   - Expose `@export var handoff_camera_offset := Vector3(0.0, 1.52, 1.16)` and `@export var handoff_fov := 46.0` so the final `2.00 s` pull-back settles smoothly (`C1` cubic Hermite ease-in-out with zero terminal velocity) behind/at Kavita's grounded porch transform `(0.18, 1.160, 6.26)` while `target_hand_reach` eases `1.0 → 0.0`, `_tgt_dof_amount` reaches `0.0000`, and `Kavita_PortraitSoftKey` fades to `0.0`.
   - Hold the clean settled frame stably after `gameplay_handoff_requested` emits (no abrupt camera reset or idle twitch).
3. **Expected Visual Result:** Smooth, unhurried camera settle into gameplay readiness with zero optical, focal, or skeletal pop at `t = 83.15 s`.
4. **Dependencies:** Production startup/player scenes remain strictly unconnected and untouched.
5. **Change Type:** Modifies `opening_cinematic_master_director.gd`.
6. **Cross-Beat Risk:** None (terminal phase).
7. **Validation Method:** Inspect consecutive frames across `82.80 s – 83.50 s` (`t_handoff - 0.35 s` to `+0.35 s`).
8. **Acceptance Criteria:** Max inter-frame camera delta `< 0.02 m` at handoff frame; `DoF == 0.0000`; signal emitted exactly once.

#### `NEON-P1-04` — Upgrade Foreground Grass Tuft Normals & Bark/Soot Grounding (`DEF-08`)
1. **Inspect:** `res://assets/cutscenes/opening_cinematic/scripts/environment_realism_overrider.gd`.
2. **Required Modification:**
   - For low grass/weed/fern tuft materials in `Estate_Trees_And_Vegetation`, enable soft nocturnal `backlight = Color(0.10, 0.14, 0.12, 1.0)`, `roughness = 0.90`, `alpha_scissor_threshold = 0.42` (clean silhouette edges without harsh dark halo fringes), and lift base albedo floor slightly (`min >= (0.09, 0.11, 0.08)`) so foreground tufts along the driveway (`08`, `09`) integrate smoothly into `estate_terrain_realism.gdshader` instead of reading as dark flat cutouts.
3. **Expected Visual Result:** Natural nocturnal botanical blending between lawn turf and 3D grass tufts across all low-angle driveway tracking shots.
4. **Dependencies:** Non-destructive `set_surface_override_material` architecture.
5. **Change Type:** Modifies `environment_realism_overrider.gd`.
6. **Cross-Beat Risk:** Low — test across both cool `STATE_A` and orange fire-bounce `STATE_B`/`STATE_C`.
7. **Validation Method:** Compare `08_walking_speed_and_gait.png` and `09_burned_tree_lookat.png` before/after.
8. **Acceptance Criteria:** Zero stark black paper-cutout grass silhouettes; `679+` overrides apply in `< 120 ms` at `_ready()`.

#### `NEON-P1-05` — Add Real-Time `Voice`-Bus WAV Envelope Lip-Sync Hook (`kavita_v04_facial_controller.gd`)
1. **Inspect:** `res://assets/cutscenes/opening_cinematic/scripts/kavita_v04_facial_controller.gd` (`set_arav_lip_sync`, lines `126–174`) and `opening_cinematic_audio_director.gd`.
2. **Required Modification:**
   - Keep the deterministic phonetic `"AA - r - aa - v!"` curve active whenever `REPLACEABLE_Voice_Kavita_*` has no stream assigned (`stream == null`), **and** add an automatic real-time `Voice`-bus RMS/peak amplitude follower (`AudioServer.get_bus_peak_volume_left_db`) that scales jaw/mouth aperture (`0.70× .. 1.18×`) dynamically when final recorded WAVs are dropped onto `REPLACEABLE_Voice_Kavita_FB3_Arav` or `REPLACEABLE_Voice_Kavita_Beat08_Arav`.
3. **Expected Visual Result:** Guarantees believable phonetic `"Arav"` mouth articulation today AND zero-code lip-sync locking the moment final human voice recordings arrive.
4. **Dependencies:** `ASHES_Audio_Bus_Layout.tres` (`Voice` bus).
5. **Change Type:** Modifies `kavita_v04_facial_controller.gd`.
6. **Cross-Beat Risk:** None (`Fcl_MTH_*` channels clamped `<= 0.85`).
7. **Validation Method:** Automated viseme curve QA check in `SHOT_06_01`, `06_02`, and `08_03`.
8. **Acceptance Criteria:** Dual peak mouth openings (`Fcl_MTH_A >= 0.60`) verified on `"AA-"` and `"-aa-"` syllables with clean labiodental `"-v"` closure.

#### `NEON-P1-06` — Subtle Lateral Pelvis Weight Transfer, Asymmetric Arm Guard & Stair-Ascent Lean (`kavita_v04_body_animator.gd`)
1. **Inspect:** `res://assets/cutscenes/opening_cinematic/scripts/kavita_v04_body_animator.gd`.
2. **Required Modification:**
   - Add subtle `±0.015 m` lateral pelvis shift (`J_Bip_C_Hips.x`) and `±2.0°` pelvic list over the stance leg, slight asymmetric right-arm emotional restraint (`0.80×` left arm swing amplitude), and `+1.6°` forward spine pitch when climbing forecourt/porch steps (`dy/dt > 0.05 m/s`), while **strictly preserving `avg 0.765 m/s` (`<= 0.86 m/s`) walking speed and `±11.5°` bind-pose arm Z calibration**.
3. **Expected Visual Result:** Even more organic, human-weighted gait across `SHOT_02_03`, `02_04`, `04_01`, `04_02`, `05_01`, and `05_02`.
4. **Dependencies:** None.
5. **Change Type:** Modifies `kavita_v04_body_animator.gd`.
6. **Cross-Beat Risk:** Must verify zero Kameez/jacket hip clipping and `<= 1.5 cm` stance-foot drift.
7. **Validation Method:** Multi-stride frame comparison (`08` vs `08b`) and automated speed/foot-contact telemetry.
8. **Acceptance Criteria:** `avg_walk_speed_mps` within `0.73–0.80 m/s`, `max <= 0.86 m/s`, zero torso-arm intersection.

---

### 13.3 `P2` — Secondary Polish

#### `NEON-P2-01` — Flashback Entry/Exit `J-Cut` Acoustic Pre-Roll & Reverberant Tail Smoothing
- **Inspect:** `opening_cinematic_audio_director.gd` and `opening_cinematic_master_director.gd`.
- **Modification:** Trigger `sfx_flashback_whoosh_drop.wav` `0.18 s` *before* the visual cut into `FB1`, `FB2`, and `FB3` (`J-cut`), and ensure `Ambience_FlashbackFireBed` / `Ambience_FireBrigadeSiren_3D` fade exponentially (`-14 dB/s`) across `0.40 s` after returning to present (`L-cut` memory echo) instead of instant mute.
- **Type / Risk:** Isolated script edit; Low risk.
- **Validation & Acceptance:** Zero audio clicks/pops across all 6 flashback boundaries; smooth dB telemetry curves.

#### `NEON-P2-02` — Micro-Saccade Eye Aliveness & Double Tear-Clearing Blink on Return to Present
- **Inspect:** `kavita_v04_facial_controller.gd` and `kavita_v04_body_animator.gd`.
- **Modification:** Add `±0.55°` slow organic eye micro-fixation drift during sustained close-ups (`SHOT_02_02`, `06_02`, `08_02`) and trigger a deterministic `2`-blink sequence (`t = 0.12 s` and `t = 0.44 s`) entering `SHOT_07_01`.
- **Type / Risk:** Isolated script edit; Zero cross-beat risk.
- **Validation & Acceptance:** Eyes feel moist and alive in `31°–34°` close-ups without twitchiness.

#### `NEON-P2-03` — Main Menu Typography & Entry Label Audit (`GRAPHICS` / `GAME SETTINGS`)
- **Inspect:** `Opening_MainMenu_Overlay.tscn` and `opening_main_menu_controller.gd`.
- **Modification:** Confirm crisp visual hierarchy across all 7 required menu entries (`PLAY`, `SETTINGS`, `GRAPHICS`, `AUDIO`, `CONTROLS`, `CREDITS`, `QUIT`), subtle horror vignette framing around the 3D `PLAY` plate, and strict non-functionality of the 6 lower items (arrow cursor, zero hover highlight on disabled entries so player never thinks the menu is broken when clicking them).
- **Type / Risk:** Isolated UI scene edit; Zero 3D impact.
- **Validation & Acceptance:** Visual inspection of `01_main_menu_waiting.png`; click-test on non-PLAY items confirms zero state change.

#### `NEON-P2-04` — Secondary Plate Micro-Bounce Foley Tap
- **Inspect:** `opening_cinematic_master_director.gd` (`_physics_process`, line `442`).
- **Modification:** After the primary `sfx_plate_metal_impact.wav` (`-4.8 dB`), detect the second ground contact after short airborne micro-bounce (`t + 0.14..0.38 s`) and play a quiet `-16.5 dB`, `pitch_scale = 1.12` settle clink using the same preserved `sfx_plate_metal_impact.wav`.
- **Type / Risk:** Isolated script edit (`0` new WAV files); Low risk.
- **Validation & Acceptance:** Audible, tactile two-stage cast-bronze impact + settle matching Jolt bounce physics.

---

### 13.4 `P3` — Optional Refinements (Execute Only If GPU Frame Time Stays `<= 25.0 ms`)

#### `NEON-P3-01` — Subtle Portico Secondary Breeze Swell Before Broken Photo Discovery (`DEC-02` Bridge)
- **Inspect:** `opening_cinematic_master_director.gd` (`SHOT_05_02` arrival on porch, `z = 7.80`).
- **Modification:** Swell `WindController` ambient strength briefly from `0.16 → 0.34 → 0.20` over `1.8 s` as Kavita halts outside the burned inner entrance before looking down at the broken photo frame, stirring her muffler tassels and porch ash gently in homage to the inner-entrance wind atmosphere without duplicating the `7.0 s` `SHOT_02_02` portrait.
- **Validation & Acceptance:** Gentle scarf/hair stir on porch (`0.04–0.07 m`), zero timeline bloat.

#### `NEON-P3-02` — Dormant Fountain Water Micro-Normal Moon Shimmer
- **Inspect:** `environment_realism_overrider.gd` (fountain water surface).
- **Modification:** Animate subtle `UV1` offset (`0.006 uv/s`) on the dormant octagonal fountain water normal map so moonlight glints faintly as Kavita walks past in `SHOT_04_02`.
- **Validation & Acceptance:** GPU delta `< 0.15 ms`; readable dark water reflection in `SHOT_04_02`.

#### `NEON-P3-03` — Optional `16:9` Subtle Letterbox Framing Guide Toggle for QA Review
- **Inspect:** `qa_visual_realism_cinematic.gd`.
- **Modification:** Keep runtime clean full-bleed `1280×720` (`16:9`), and add automated rule-of-thirds / headroom telemetry logging in QA script verifying Kavita's eyes sit within `[0.32..0.46]` normalized vertical screen Y across all close-ups.
- **Validation & Acceptance:** Automated headroom assertion `PASS` across all portrait shots.

---

## 14. Priority Matrix

NEON must execute tasks strictly in the ordered sequence below, validating each tier before advancing:

| Order | Task ID | Priority | Target Isolated File(s) | Affected Beats / Shots | Est. GPU Delta | Regression Risk | Verification Gate |
| :---: | :--- | :---: | :--- | :--- | :---: | :---: | :--- |
| **1** | `NEON-P0-03` | **`P0`** | `Opening_Cinematic.tscn`, `opening_cinematic_master_director.gd` | `B01` (`SHOT_01_02`) | `+0.10 ms` | Low | `02_plate_fall_and_settle.png` + `verify_plate_continuity()` |
| **2** | `NEON-P0-01` | **`P0`** | `Opening_Cinematic.tscn`, `opening_cinematic_master_director.gd` | `B02` (`SHOT_02_02`) + CU key | `+0.15 ms` | Low | `05..07` wind portrait frames + skin luminance check |
| **3** | `NEON-P0-02` | **`P0`** | `opening_cinematic_master_director.gd` | `B03`, `B04`, `B05` (`03_02`, `04_04`, `05_04`) | `0.00 ms` | Medium (timing `+1.2s`) | Eyeline & sharp focus PNG inspection on all 3 triggers |
| **4** | `NEON-P0-04` | **`P0`** | `environment_state_controller.gd` | `B03` (`SHOT_03_03` `FB1`) | `+0.25 ms` | Low (`<=8` omnis kept) | `09b` corner-clear & glowing windows + `present_fire_leak==0` |
| **5** | `NEON-P0-05` | **`P0`** | `final_props_pbr_binder.gd`, `Final_Broken_PhotoFrame.tscn` | `B05` (`SHOT_05_03`) | `0.00 ms` | Minimal | `11_photo_frame_discovery.png` zero quilting + glass glints |
| **6** | `NEON-P1-01` | **`P1`** | `Opening_Cinematic.tscn`, `master_director.gd`, `kavita_v04_material_realism.gd` | `B06` (`SHOT_06_01`, `06_02` `FB3`) | `+0.35 ms` | Low (`z=-90` isolated) | `12`, `13` smoky ember depth + wet tear catchlights |
| **7** | `NEON-P1-02` | **`P1`** | `opening_cinematic_master_director.gd`, `kavita_v04_body_animator.gd` | `B07`, `B08` (`07_01`..`08_03`) | `0.00 ms` | Low | Bowed return, `<3mm` palm door contact, `1.60s` hold, soft CU key |
| **8** | `NEON-P1-03` | **`P1`** | `opening_cinematic_master_director.gd` | `B08` (`SHOT_08_04`) | `0.00 ms` | Low | Zero-snap handoff frame strip (`82.8s–83.5s`) |
| **9** | `NEON-P1-04` | **`P1`** | `environment_realism_overrider.gd` | `B02`–`B04` driveway turf | `+0.05 ms` | Low | `08`, `09` natural grass tuft shading |
| **10** | `NEON-P1-05` | **`P1`** | `kavita_v04_facial_controller.gd` | `B06`, `B08` dialogue shots | `0.00 ms` | Minimal | `"Arav"` dual-peak viseme telemetry + WAV RMS hook |
| **11** | `NEON-P1-06` | **`P1`** | `kavita_v04_body_animator.gd` | `B02`, `B04`, `B05` walks | `0.00 ms` | Low | `avg 0.765 m/s` preserved + zero clothing clip |
| **12** | `NEON-P2-01..04` | **`P2`** | `audio_director.gd`, `facial_controller.gd`, `MainMenu_Overlay.tscn` | All flashback cuts, menu, plate | `0.00 ms` | Minimal | Click-free audio logs, double-blink, menu UI check |
| **13** | `NEON-P3-01..03` | **`P3`** | `master_director.gd`, `overrider.gd`, `qa_visual_realism_cinematic.gd` | Porch breeze, fountain, QA | `<0.15 ms` | Minimal | Execute only if avg GPU remains `<= 25.0 ms/frame` |

---

## 15. Dependencies and Missing Assets

### 15.1 Verified Present & Locked Assets (Ready in Working Project — Do Not Recreate)
- **Approved Exterior & Damage GLBs (`41` Models):** `Mansion_Exterior_Burned_Flashback.glb`, `Mansion_Exterior_Original.glb`, `24` supplementary estate/tree/gate/debris GLBs (`Tree_PartiallyBurned_Scorched.glb` included), and `15` missing-damage GLBs (`5` broken windows, `5` glass shard clusters, `5` burned furniture fragments).
- **Approved Final Cinematic Prop GLBs (`4` Models):** `Opening_PLAY_PhysicalPlate_Final.glb`, `PLAYPlate_CollisionProxy.glb`, `Opening_Bench_Burned_Final.glb`, `Opening_PhotoFrame_Broken_Final.glb` + external PBR textures.
- **Approved Final Character GLBs (`2` Active Variants):** `KAVITA_AURA_MainCharacter_FaceRefined_V04.glb` (Present-day aviator/scarf) and `KAVITA_V04_SuitVariant.glb` (Flashback 3 skinned crimson Indian Salwar-Kameez).
- **Approved Audio SFX & Ambience (`16/16` WAVs):** All `16` environmental, wind, cloth, footstep, fire, siren, plate, and transition WAVs verified present in `res://assets/cutscenes/opening_cinematic/audio/sfx/`.

### 15.2 Pending External Assets (`7` Pre-Wired Replaceable Slots — Do Not Fabricate)

| # | Pending Asset ID / Node | Current Placeholder / State | Required Final Delivery Format | Drop-In Target Path / Node | Blocking Rules for NEON |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | **`REPLACEABLE_Voice_Kavita_FB3_Arav`** | Pre-wired `AudioStreamPlayer` (`Voice` bus, `stream = null`), cue & lip-sync active | `48 kHz`, `24-bit` Mono/Stereo WAV, peak `-3.5 dBFS`, ~`3.6 s` (`"Arav! Arav!"` loud crying desperation) | `res://assets/cutscenes/opening_cinematic/audio/voice/vo_kavita_fb3_arav.wav` → `AudioDirector/REPLACEABLE_Voice_Kavita_FB3_Arav` | **DO NOT synthesize TTS or fake voice.** Leave `stream = null` and report `PENDING_RECORDED_AUDIO` until official WAV is supplied. |
| **2** | **`REPLACEABLE_Voice_Kavita_Beat08_Arav`** | Pre-wired `AudioStreamPlayer` (`Voice` bus, `stream = null`), cue & lip-sync active | `48 kHz`, `24-bit` WAV, peak `-3.0 dBFS`, ~`1.5 s` (`"Arav!"` **loud sorrow-broken shout, NOT a whisper**) | `res://assets/cutscenes/opening_cinematic/audio/voice/vo_kavita_beat08_arav.wav` → `AudioDirector/REPLACEABLE_Voice_Kavita_Beat08_Arav` | **DO NOT synthesize TTS or whisper.** Preserve loud-shout facial/body impulse and `-5 dB` ambience ducking. |
| **3** | **`REPLACEABLE_CrowdVoice_Spatial_01`** | Pre-wired `AudioStreamPlayer3D` at `(-8.5, 2.2, 12.0)` (`stream = null`) | `48 kHz` Mono WAV, peak `-6.0 dBFS`, `5–8 s` distinct human fire-panic stem #1 | `.../audio/voice/vo_crowd_panic_01.wav` → `REPLACEABLE_CrowdVoice_Spatial_01` | Must be a distinct human recording (never copy `01` onto `02..04`). |
| **4** | **`REPLACEABLE_CrowdVoice_Spatial_02`** | Pre-wired `AudioStreamPlayer3D` at `(14.0, 2.8, 10.5)` (`stream = null`) | `48 kHz` Mono WAV, peak `-6.0 dBFS`, `5–8 s` distinct human fire-panic stem #2 | `.../audio/voice/vo_crowd_panic_02.wav` → `REPLACEABLE_CrowdVoice_Spatial_02` | Distinct stem #2 (east conservatory spatial perspective). |
| **5** | **`REPLACEABLE_CrowdVoice_Spatial_03`** | Pre-wired `AudioStreamPlayer3D` at `(18.5, 2.0, 19.0)` (`stream = null`) | `48 kHz` Mono WAV, peak `-6.0 dBFS`, `5–8 s` distinct human fire-panic stem #3 | `.../audio/voice/vo_crowd_panic_03.wav` → `REPLACEABLE_CrowdVoice_Spatial_03` | Distinct stem #3 (forecourt lawn spatial perspective). |
| **6** | **`REPLACEABLE_CrowdVoice_Spatial_04`** | Pre-wired `AudioStreamPlayer3D` at `(-18.0, 1.8, 34.0)` (`stream = null`) | `48 kHz` Mono WAV, peak `-6.0 dBFS`, `5–8 s` distinct human fire-panic stem #4 | `.../audio/voice/vo_crowd_panic_04.wav` → `REPLACEABLE_CrowdVoice_Spatial_04` | Distinct stem #4 (turnaround/gate spatial perspective). |
| **7** | **Final Approved Family Photograph (`Photo_Image_Replaceable`)** | Bound to clean temporary sepia card `Photo_Image_Replaceable_Sepia.png` | `1024×1024` (or `2048×2048`) `sRGB` PNG matching `Opening_PhotoFrame_Broken_Final.glb` photo UV | `res://assets/cutscenes/opening_cinematic/textures/final_props/photo_frame/Photo_Family_Final.png` via `final_props_pbr_binder.gd` | **NEVER invent Kavita/Arav family portrait artwork.** Keep clean sepia placeholder free of normal-map quilting (`NEON-P0-05`). |

---

## 16. Technical Constraints

### 16.1 Locked Engine, Renderer & Hardware Envelope
- **Godot Binary:** `D:\Godot System\Godot_v4.6.1-stable_win64_console.exe` (`4.6.1.stable.official.14d19694e`).
- **Graphics API & Renderer:** `Vulkan 1.3.260` — **`Forward Mobile`** (`--rendering-method mobile`). Never switch `project.godot` to `Forward+` or `Compatibility`.
- **Physics Engine:** `Jolt Physics` (configured in `project.godot`; `PlayPlate_RigidBody` tuned specifically for Jolt solver steps).
- **Reference Hardware & Performance Budgets (`AMD Radeon (TM) Graphics` iGPU, `16 GB` system RAM laptop):**
  - **Recording Resolution & Frame Rate:** **`1280×720` at deterministic `24 FPS`** (`--fixed-fps 24 --write-movie`). (`1280×720` matches `project.godot` viewport settings and sustains `23.30 ms` avg GPU frame time safely inside the `33.3 ms` 30 FPS / `41.6 ms` 24 FPS real-time budget on integrated graphics).
  - **Average CPU Frame Time Ceiling:** **`<= 8.00 ms/frame`** (current verified baseline: `5.97 ms/frame`).
  - **Average GPU Frame Time Ceiling:** **`<= 26.50 ms/frame`** (current verified baseline: `23.30 ms/frame`).
  - **`Performance.MEMORY_STATIC` Ceiling:** **`<= 195.0 MB`** (current verified baseline: `165.14 MB`).
  - **Peak Process Working Set RAM:** **`<= 950.0 MB`** (`0` of the `21` interior mansion gameplay room GLBs may be loaded during the opening cinematic!).
  - **Draw Calls / Objects in Frame:** **`<= 1,350` draw calls** (current exterior baseline: `933–1,120`).

### 16.2 Six Proven Godot 4.6.1 Forward Mobile Pitfalls NEON Must Never Re-Introduce
1. **`Environment.fog_sky_affect` Washout:** Never leave `fog_sky_affect` at `1.0` outside `MENU_VOID`; keep `fog_sky_affect = 0.14` in `STATE_A` (`0.30–0.34` in `STATE_B`/`STATE_C`) or depth fog paints solid slate over the cloudy sky shader.
2. **Particle Billboard Oversizing:** Every `StandardMaterial3D` with `BILLBOARD_PARTICLES` (wind leaves, ash, FB3 embers) **must** set `billboard_keep_scale = true` with `QuadMesh` dimensions specified directly in meters (`0.02–0.04 m`).
3. **White-Material `detail_albedo = null` Bug:** Never set `detail_enabled = true` on a `StandardMaterial3D` unless a non-null `detail_albedo` texture is assigned (`detail_albedo = null` with `BLEND_MODE_MIX` paints Kavita's hair or props pure white). Apply micro-relief exclusively via `normal_texture`.
4. **Async `NoiseTexture2D` Black Multiplier Bug:** Never assign `NoiseTexture2D.new()` in `_ready()` for runtime overrides; generate `FastNoiseLite.get_seamless_image()` → `ImageTexture.create_from_image()` synchronously.
5. **Non-Unit Foliage Scale Overwrite:** When animating tree/shrub wind lean, cache `base_basis = node.basis` (which includes non-unit editor scales) and compute `node.basis = Basis(lean_axis, angle) * base_basis`.
6. **GDScript 4.6 Strict Static Typing:** Explicitly type every dictionary/array loop variable (`for key_name: String in dict.keys():`) and store QA counters as script member variables rather than mutating local primitives inside `Callable` lambdas (`--headless` / strict parser fails otherwise).

---

## 17. QA and Acceptance Checklist

NEON must verify **every single item below in actual Vulkan Forward Mobile runtime** (`0` items may be marked verified based solely on code inspection or headless runs):

### 17.1 Story, Canon & Continuity Gates
- [ ] **All 8 Canonical Beats Present in Exact Order:** `Menu/PLAY Fall & Reveal` → `Open Outer Gate & Wind Gust + Entry Walk` → `Burned Tree + FB1` → `Burned Bench + FB2` → `Inner Porch & Broken Photo` → `FB3 Suit "Arav! Arav!"` → `Return to Present` → `Door Palm Contact + 1.60s Hold + Loud "Arav!" + Gameplay Handoff`.
- [ ] **Zero Prohibited Story Inventions:** Zero apartment, zero kitchen/cooking scene, zero office scene, zero `"3 Years Later"` card, zero extra dialogue, zero mother's voice, zero whispered final `"Arav!"`.
- [ ] **Two Distinct Gates Preserved:** Outer wrought-iron boundary gate (`z = 62.0`) is already open and untouched by Kavita; broken photo frame and final palm contact occur strictly at the burned inner mansion double doors (`z = 5.665`).
- [ ] **Single Continuous `PLAY` Plate (`verify_plate_continuity()`):** `same_instance_id == true`, `same_body_mesh == true`, `same_letter_mesh == true`, `drift_m < 0.005 m`, `front_dot_up >= 0.98`, exact word `PLAY` legible throughout fall and house reveal.

### 17.2 Visual Realism, Cinematography & Acting Gates (Frame-by-Frame PNG Inspection)
- [ ] **`SHOT_01_01`–`01_02` (Menu & Fall):** All 7 menu entries visible; only `PLAY` clickable (keyboard keys ignored); settled plate bevels and surrounding road surface clearly visible without black crush (`NEON-P0-03`).
- [ ] **`SHOT_01_05` (Establishing Reveal):** Wide haveli silhouette, open gate, Kavita, `PLAY` plate, dormant octagonal fountain, and layered blue-indigo clouds all razor-sharp (`wide_shot_dof_max == 0.0000`).
- [ ] **`SHOT_02_02` (Re-Framed Wind Gust Portrait):** Framed against soft bokeh gate pillar/ironwork/trees/blue clouds (zero flat southern horizon, zero dark corner blobs); 4-stage scarf wave (`~0.20 m`) and 47-bone hair lag free of face/chest clipping; natural soft-key facial modeling (`NEON-P0-01`).
- [ ] **Walking Coverage (`SHOT_02_03`, `02_04`, `04_01`, `04_02`, `05_01`, `05_02`):** `avg_walk_speed_mps` within `0.73–0.80 m/s`, `max_walk_speed_mps <= 0.86 m/s`; stance-foot horizontal slip `<= 1.5 cm`; `Kavita_GroundContactShadow` + Split-1 moon shadow ground boots on every surface; foreground grass tufts smoothly shaded (`NEON-P1-04`).
- [ ] **Landmark Triggers & Reverse Reaction CUs (`SHOT_03_01..02`, `SHOT_04_03..04`):** Consistent `180°` eyeline match; viewer clearly sees Kavita's eyes lead head/neck/torso and sorrow blendshapes activate before `FB1` and `FB2` (`NEON-P0-02`).
- [ ] **Flashbacks 1 & 2 (`SHOT_03_03`, `SHOT_04_05`):** Zero lower-right corner particle artifact; glowing flames visible inside `>= 4` shattered mansion windows (`NEON-P0-04`); same burned wooden bench burning across `4` locators in `FB2`; **`present_fire_leak == 0`** across all present-day frames; active omnis per mesh `<= 8`.
- [ ] **Broken Photo Sequence (`SHOT_05_03`, `05_04`):** Eye-first downward gaze; zero quilted polka-dot bump on sepia placeholder; sharp specular glints on shattered glass shards (`NEON-P0-05`); dedicated facial shock close-up (`SHOT_05_04`) bridges cleanly into `FB3`.
- [ ] **Flashback 3 Suit Performance (`SHOT_06_01`, `06_02`):** `V04_Suit_Variant` crimson Indian Salwar-Kameez & Dupatta active; out-of-focus drifting smoke/embers eliminate empty black void (`NEON-P1-01`); asymmetric trembling grief hands; wet tear catchlights and dual `"Arav! Arav!"` phonetic viseme peaks verified.
- [ ] **Return, Door Contact, `1.60 s` Hold, Final `"Arav!"` & Handoff (`SHOT_07_01`–`08_04`):** Bowed somatic return in `V04_Present_Variant`; right palm flush on burned door (`<= 3 mm` tolerance); `1.60 s ± 0.05 s` acoustic-vacuum hold; soft-key facial close-up with loud-shout visemes/strain; smooth zero-snap pull-back to `DoF = 0.0000` emitting `gameplay_handoff_requested` once (`NEON-P1-02`, `NEON-P1-03`).

### 17.3 Audio, Standalone Launcher, Performance & Production Integrity Gates
- [ ] **All `16` Preserved WAVs Active & Click-Free:** Verified across `Ambience` and `SFX` buses (`gravel` & `stone` footsteps stride-locked, wind/scarf synced, fire roar/crackle & 3D SW siren smoothly decayed with `J/L-cuts`).
- [ ] **All `6` Pending Voice Nodes Intact & Honest:** `REPLACEABLE_Voice_Kavita_FB3_Arav`, `REPLACEABLE_Voice_Kavita_Beat08_Arav`, and `REPLACEABLE_CrowdVoice_Spatial_01..04` pre-wired on `Voice` bus with `-5.0 dB` ducking and honestly reported as `PENDING_RECORDED_AUDIO`.
- [ ] **Standalone `RUN_OPENING_CINEMATIC.bat` Smoke Test:** Launches `Opening_Cinematic.tscn` directly on Vulkan 1.3.260 Forward Mobile, passes all preflight checks, waits on Main Menu without autoplay, exits cleanly with `0` Godot script/shader errors.
- [ ] **Performance Telemetry Within Budget:** `CPU avg <= 8.0 ms`, `GPU avg <= 26.5 ms`, `Static RAM <= 195 MB` across full `24 FPS` continuous movie capture.
- [ ] **Read-Only Production SHA-256 Audit:** `E:\ASHES_AT_2_13\GAME_PROJECT\ashes-at-2-13` matches `integrity_baseline.json` (`BASELINE = 2205 | CURRENT = 2205 | MODIFIED = 0 | ADDED = 0 | DELETED = 0`).

---

## 18. Known Risks and Unresolved Decisions

### 18.1 Documented Decisions & Safe Defaults for NEON

| ID | Decision / Source Discrepancy | Competing References | Directed Resolution for NEON (No User Interruption Needed) |
| :--- | :--- | :--- | :--- |
| **`DEC-01`** | **Third Menu Item Wording (`GRAPHICS` vs `GRAPHICS / GAME SETTINGS`)** | Task 8 & 9 prompts specified `GRAPHICS`; Master Spec prompt Section 4 bullet wrote `GRAPHICS / GAME SETTINGS`. | **`[PROPOSED DEFAULT]`:** Keep the clean single-word horror menu label **`GRAPHICS`** currently implemented in `Opening_MainMenu_Overlay.tscn` (matches sibling single-word entries `PLAY / SETTINGS / GRAPHICS / AUDIO / CONTROLS / CREDITS / QUIT`), OR expose `@export var graphics_label_text := "GRAPHICS"` on `opening_main_menu_controller.gd` so it can be toggled in 1 line if desired. Remains visual-only either way. |
| **`DEC-02`** | **Signature 4-Stage Wind Gust Location (Outer Gate vs. Inner Porch)** | Task 10 prompt described a wind gust outside the mansion's inner entrance before the next movement; current working build placed the 7s `BEAT02B_WIND_GUST_MOMENT` at the outer gate (`z = 64.2`) and `0.24` wind on the porch. | **`[PROPOSED DEFAULT]`:** Preserve the dramatic `7.0 s` 4-stage portrait `SHOT_02_02` at the outer gate threshold (upgraded via `NEON-P0-01` to frame against gate pillars/trees/blue clouds) **AND** add the concise `1.8 s` porch gust swell (`NEON-P3-01`, `strength 0.16 → 0.34 → 0.20`) as Kavita halts outside the burned inner entrance in `SHOT_05_02`, satisfying both moments organically without bloating runtime. |
| **`DEC-03`** | **Exact Gameplay Handoff Camera Mode (1st-Person vs. 3rd-Person Threshold)** | Production `ashes-at-2-13` `PlayerController` architecture is strictly disconnected during isolated cutscene work. | **`[PROPOSED DEFAULT]`:** End `SHOT_08_04` at the non-clipping over-shoulder threshold anchor `(0.18, 2.68, 7.42)` (`FOV = 46°`, `DoF = 0.0`) with `@export var handoff_first_person_eye_mode: bool = false` pre-wired (`(0.18, 2.68, 6.26)` eye anchor when `true`) so future production integration can choose either 1st-person or 3rd-person match-frame with zero code rewrite. |
| **`DEC-04`** | **Movie Recording Resolution (`1280×720` vs `1920×1080`)** | Project `project.godot` viewport is `1280×720` (`23.30 ms` GPU on AMD iGPU); `1080p` (`2.25×` pixel fill) risks `>42 ms` iGPU spikes without modifying `project.godot`. | **`[ESTABLISHED DEFAULT]`:** Maintain `1280×720` at `24 FPS` (preserving `project.godot` untouched and guaranteeing smooth iGPU performance). Enable `VIEWPORT_MSAA_2X` or `SCREEN_SPACE_AA_FXAA` at runtime on `get_viewport()` only if measured GPU frame time remains `<= 26.0 ms`. |
| **`DEC-05`** | **Pending Human Voice Recordings & Final Family Photo** | `6` human voice WAVs and `1` final family photo texture are external creative assets not yet supplied. | Keep pre-wired `Voice`-bus nodes and `Photo_Image_Replaceable_Sepia.png` clean and honest (`PENDING`), never fabricating voices or inventing family portraits. |

### 18.2 Technical Risk Register
- **`RISK-01` — Forward Mobile 8-OmniLight Culling Flicker in Flashback 1:** Mitigated by `NEON-P0-04` using emissive interior window fire-glow cards (`0` light-slot cost) instead of adding a 9th `OmniLight3D` (`5` existing fire omnis + `3` bounce omnis = `8` exact).
- **`RISK-02` — DoF Focal Plane Hunting Across Hard Cuts:** Mitigated in Section 9.3 / `NEON-P0-02` by snapping `_cur_dof_dist = _tgt_dof_dist` instantaneously on hard camera cuts while damping smoothly only during continuous camera glides.
- **`RISK-03` — Scarf-to-Chin Intersection After Portrait Re-Framing:** Mitigated by keeping world wind vector WSW→ENE `(0.91, 0.08, -0.41)` pushing muffler vertices `+X / -Z` away from Kavita's chest/jaw outside a `0.14 m` radial neck guard.
- **`RISK-04` — QA Timestamp Drift After Adding Reverse Reaction Close-Ups:** Adding `SHOT_03_02`, `04_04`, `05_04`, and `06_02` shifts downstream shot timestamps by `+0.4 s .. +1.2 s`; NEON must update `qa_visual_realism_cinematic.gd` capture triggers to lock directly to `(current_phase, _phase_elapsed)` phase-relative offsets rather than brittle absolute wall-clock seconds!

---

## 19. Final Delivery Requirements

When NEON executes this specification in a subsequent implementation session, NEON's delivery will be judged complete **only** when all nine deliverables below are produced and verified:

1. **Pre-Edit Backup Archive:**
   - All modified isolated project files backed up prior to editing inside `E:\ASHES_AT_2_13\BACKUPS\OPENING_CINEMATIC_NEON_MASTER_PASS\`.
2. **New Non-Destructive Additive Delivery Patch:**
   - Packaged at `E:\ASHES_AT_2_13\CUTSCENE_WORK\DELIVERY\OPENING_CINEMATIC_MASTER_FINAL_PATCH\` (leaving `OPENING_FLASHBACK_ADDITIVE_PATCH`, `OPENING_CINEMATIC_ADDITIVE_PATCH`, and `OPENING_CINEMATIC_VISUAL_REALISM_PATCH` intact).
3. **Exact Cryptographic File Manifest (`MANIFEST.json`):**
   - Complete relative path, byte size, SHA-256 hash, and `0` production-overlap proof for every file in the additive patch.
4. **Full Continuous 24 FPS Vulkan Runtime Recording:**
   - `RUNTIME_RECORDING/opening_cinematic_master_final_runtime.avi` (`1280×720`, `24 FPS`, full uninterrupted run from `PLAY` click unlatch through `gameplay_handoff_requested`).
5. **Complete 24-Shot Before/After Vulkan Runtime PNG Suite (`BEFORE_AFTER_SCREENSHOTS/`):**
   - Direct Vulkan-captured PNGs covering every beat, all `4` new reverse/emotional reaction close-ups (`SHOT_03_02`, `04_04`, `05_04`, `06_02`), the re-framed 4-stage wind portrait (`SHOT_02_02`), the lit settled `PLAY` plate (`SHOT_01_02`), glowing interior `FB1` windows (`SHOT_03_03`), macro non-quilted photo frame (`SHOT_05_03`), multi-stride foot-plant pair, and handoff continuity strip — every single PNG visually opened and inspected before sign-off.
6. **Standalone Launcher Verification Log:**
   - Timestamped execution log from `E:\ASHES_AT_2_13\CUTSCENE_WORK\LOGS\OPENING_CINEMATIC\` proving `RUN_OPENING_CINEMATIC.bat` passes preflight and boots `Opening_Cinematic.tscn` cleanly on Vulkan Forward Mobile with zero errors.
7. **Comprehensive Technical & Visual QA Report (`MASTER_QA_AND_REALISM_REPORT.md`):**
   - Reporting exact pass/fail assertions, CPU/GPU/RAM telemetry, walking speed telemetry, `verify_plate_continuity()` output, `present_fire_leak == 0` proof, and honest `PENDING` status for the `6` replaceable voice WAVs and `1` final family photograph.
8. **Approved Source Asset Hash Verification:**
   - Confirming unchanged SHA-256 hashes for `Mansion_Exterior_Original.glb`, `Mansion_Exterior_Burned_Flashback.glb`, both `Kavita V04` GLBs, all `3` final prop GLBs, and all `16` SFX/ambience WAVs.
9. **2,205-File Read-Only Production Integrity Proof:**
   - Full SHA-256 verification of `E:\ASHES_AT_2_13\GAME_PROJECT\ashes-at-2-13` against `E:\ASHES_AT_2_13\CUTSCENE_WORK\integrity_baseline.json` proving **`BASELINE = 2205 | CURRENT = 2205 | MODIFIED = 0 | ADDED = 0 | DELETED = 0`**.
