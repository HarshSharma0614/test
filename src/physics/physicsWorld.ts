import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { CharacterModel } from '../character/characterModel';

export interface DynamicProp {
  body: CANNON.Body;
  mesh: THREE.Mesh;
  type: 'sphere' | 'box';
  color: string;
}

export class PhysicsWorld {
  public world: CANNON.World;
  public props: DynamicProp[] = [];
  public characterBodies: Map<string, CANNON.Body> = new Map();
  public debugGroup: THREE.Group;
  public propsGroup: THREE.Group;

  private scene: THREE.Scene;
  private defaultMaterial: CANNON.Material;
  private bouncyMaterial: CANNON.Material;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.debugGroup = new THREE.Group();
    this.debugGroup.name = 'Physics_Debug_Hulls';
    this.debugGroup.visible = false;
    this.scene.add(this.debugGroup);

    this.propsGroup = new THREE.Group();
    this.propsGroup.name = 'Physics_Props';
    this.scene.add(this.propsGroup);

    // Initialize Cannon-es World
    this.world = new CANNON.World({
      gravity: new CANNON.Vec3(0, -9.82, 0),
    });
    this.world.broadphase = new CANNON.NaiveBroadphase();
    (this.world.solver as CANNON.GSSolver).iterations = 10;

    this.defaultMaterial = new CANNON.Material('default');
    this.bouncyMaterial = new CANNON.Material('bouncy');

    // Contact behavior: good bounce and realistic friction
    const contactMat = new CANNON.ContactMaterial(
      this.defaultMaterial,
      this.bouncyMaterial,
      {
        friction: 0.4,
        restitution: 0.65, // Bouncy reaction
      }
    );
    this.world.addContactMaterial(contactMat);

    this.setupGround();
  }

  private setupGround() {
    const groundBody = new CANNON.Body({
      type: CANNON.Body.STATIC,
      shape: new CANNON.Plane(),
      material: this.defaultMaterial,
    });
    // Cannon Plane faces +Z by default, rotate to face +Y
    groundBody.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI / 2);
    this.world.addBody(groundBody);
  }

  /**
   * Sets up kinematic collision colliders for the character's head, torso, pelvis, arms, and legs.
   */
  public setupCharacterColliders() {
    // 1. Head Collider (Sphere)
    const headBody = new CANNON.Body({
      type: CANNON.Body.KINEMATIC,
      material: this.defaultMaterial,
      shape: new CANNON.Sphere(0.14),
    });
    this.world.addBody(headBody);
    this.characterBodies.set('head', headBody);

    // 2. Torso Collider (Box)
    const torsoBody = new CANNON.Body({
      type: CANNON.Body.KINEMATIC,
      material: this.defaultMaterial,
      shape: new CANNON.Box(new CANNON.Vec3(0.18, 0.22, 0.14)),
    });
    this.world.addBody(torsoBody);
    this.characterBodies.set('torso', torsoBody);

    // 3. Pelvis Collider (Box)
    const pelvisBody = new CANNON.Body({
      type: CANNON.Body.KINEMATIC,
      material: this.defaultMaterial,
      shape: new CANNON.Box(new CANNON.Vec3(0.19, 0.15, 0.15)),
    });
    this.world.addBody(pelvisBody);
    this.characterBodies.set('pelvis', pelvisBody);

    // 4. Limbs (Left/Right Thighs & Calves)
    const legShape = new CANNON.Sphere(0.09);
    const armShape = new CANNON.Sphere(0.07);

    const leftThighBody = new CANNON.Body({ type: CANNON.Body.KINEMATIC, shape: legShape });
    const rightThighBody = new CANNON.Body({ type: CANNON.Body.KINEMATIC, shape: legShape });
    const leftCalfBody = new CANNON.Body({ type: CANNON.Body.KINEMATIC, shape: legShape });
    const rightCalfBody = new CANNON.Body({ type: CANNON.Body.KINEMATIC, shape: legShape });

    const leftArmBody = new CANNON.Body({ type: CANNON.Body.KINEMATIC, shape: armShape });
    const rightArmBody = new CANNON.Body({ type: CANNON.Body.KINEMATIC, shape: armShape });

    this.world.addBody(leftThighBody);
    this.world.addBody(rightThighBody);
    this.world.addBody(leftCalfBody);
    this.world.addBody(rightCalfBody);
    this.world.addBody(leftArmBody);
    this.world.addBody(rightArmBody);

    this.characterBodies.set('leftThigh', leftThighBody);
    this.characterBodies.set('rightThigh', rightThighBody);
    this.characterBodies.set('leftCalf', leftCalfBody);
    this.characterBodies.set('rightCalf', rightCalfBody);
    this.characterBodies.set('leftArm', leftArmBody);
    this.characterBodies.set('rightArm', rightArmBody);

    // Create visual wireframes for debug view
    this.buildDebugHulls();
  }

  private buildDebugHulls() {
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x00ffcc, wireframe: true });

    // Head wireframe
    const headWire = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), wireMat);
    headWire.name = 'debug_head';
    this.debugGroup.add(headWire);

    // Torso wireframe
    const torsoWire = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.28), wireMat);
    torsoWire.name = 'debug_torso';
    this.debugGroup.add(torsoWire);

    // Pelvis wireframe
    const pelvisWire = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.30, 0.30), wireMat);
    pelvisWire.name = 'debug_pelvis';
    this.debugGroup.add(pelvisWire);
  }

  /**
   * Synchronizes kinematic colliders to the character's live bone positions
   */
  public updateCharacterColliders(character: CharacterModel) {
    const tempPos = new THREE.Vector3();
    const tempQuat = new THREE.Quaternion();

    // Head
    character.headGroup.getWorldPosition(tempPos);
    const headB = this.characterBodies.get('head');
    if (headB) {
      headB.position.set(tempPos.x, tempPos.y, tempPos.z);
      const wire = this.debugGroup.getObjectByName('debug_head');
      if (wire) wire.position.copy(tempPos);
    }

    // Torso
    character.spineChestGroup.getWorldPosition(tempPos);
    tempPos.y += 0.2;
    const torsoB = this.characterBodies.get('torso');
    if (torsoB) {
      torsoB.position.set(tempPos.x, tempPos.y, tempPos.z);
      const wire = this.debugGroup.getObjectByName('debug_torso');
      if (wire) wire.position.copy(tempPos);
    }

    // Pelvis
    character.pelvisGroup.getWorldPosition(tempPos);
    const pelvisB = this.characterBodies.get('pelvis');
    if (pelvisB) {
      pelvisB.position.set(tempPos.x, tempPos.y, tempPos.z);
      const wire = this.debugGroup.getObjectByName('debug_pelvis');
      if (wire) wire.position.copy(tempPos);
    }

    // Arms & Legs positions
    character.leftElbowJoint.getWorldPosition(tempPos);
    this.characterBodies.get('leftArm')?.position.set(tempPos.x, tempPos.y, tempPos.z);

    character.rightElbowJoint.getWorldPosition(tempPos);
    this.characterBodies.get('rightArm')?.position.set(tempPos.x, tempPos.y, tempPos.z);

    character.leftKneeJoint.getWorldPosition(tempPos);
    this.characterBodies.get('leftThigh')?.position.set(tempPos.x, tempPos.y + 0.2, tempPos.z);
    this.characterBodies.get('leftCalf')?.position.set(tempPos.x, tempPos.y - 0.2, tempPos.z);

    character.rightKneeJoint.getWorldPosition(tempPos);
    this.characterBodies.get('rightThigh')?.position.set(tempPos.x, tempPos.y + 0.2, tempPos.z);
    this.characterBodies.get('rightCalf')?.position.set(tempPos.x, tempPos.y - 0.2, tempPos.z);
  }

  /**
   * Spawns or throws an interactive physics ball/cube towards the character
   */
  public launchProp(
    origin: THREE.Vector3,
    direction: THREE.Vector3,
    speed = 10,
    type: 'sphere' | 'box' = 'sphere'
  ) {
    const isSphere = type === 'sphere';
    const radius = 0.08 + Math.random() * 0.04;
    const colors = ['#00e5ff', '#ff0077', '#ffea00', '#76ff03', '#d500f9'];
    const color = colors[Math.floor(Math.random() * colors.length)];

    // 1. Three.js Visual Mesh
    let geo: THREE.BufferGeometry;
    if (isSphere) {
      geo = new THREE.SphereGeometry(radius, 20, 20);
    } else {
      geo = new THREE.BoxGeometry(radius * 1.6, radius * 1.6, radius * 1.6);
    }

    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      roughness: 0.2,
      metalness: 0.85,
      emissive: new THREE.Color(color),
      emissiveIntensity: 0.35,
    });

    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.position.copy(origin);
    this.propsGroup.add(mesh);

    // 2. Cannon-es Physics Body
    const shape = isSphere 
      ? new CANNON.Sphere(radius) 
      : new CANNON.Box(new CANNON.Vec3(radius * 0.8, radius * 0.8, radius * 0.8));

    const body = new CANNON.Body({
      mass: 0.8,
      shape: shape,
      material: this.bouncyMaterial,
      position: new CANNON.Vec3(origin.x, origin.y, origin.z),
    });

    const impulse = direction.clone().multiplyScalar(speed);
    body.velocity.set(impulse.x, impulse.y, impulse.z);
    body.angularVelocity.set(
      (Math.random() - 0.5) * 10,
      (Math.random() - 0.5) * 10,
      (Math.random() - 0.5) * 10
    );

    this.world.addBody(body);
    this.props.push({ body, mesh, type, color });

    // Limit maximum active props to 35 for buttery smooth performance
    if (this.props.length > 35) {
      const oldest = this.props.shift();
      if (oldest) {
        this.world.removeBody(oldest.body);
        this.propsGroup.remove(oldest.mesh);
        oldest.mesh.geometry.dispose();
      }
    }
  }

  /**
   * Advance physics world by delta
   */
  public step(delta: number) {
    const fixedTimeStep = 1 / 60;
    this.world.step(fixedTimeStep, Math.min(delta, 0.1), 3);

    // Sync Three.js meshes with Cannon bodies
    for (const prop of this.props) {
      prop.mesh.position.set(
        prop.body.position.x,
        prop.body.position.y,
        prop.body.position.z
      );
      prop.mesh.quaternion.set(
        prop.body.quaternion.x,
        prop.body.quaternion.y,
        prop.body.quaternion.z,
        prop.body.quaternion.w
      );
    }
  }

  public clearProps() {
    for (const prop of this.props) {
      this.world.removeBody(prop.body);
      this.propsGroup.remove(prop.mesh);
      prop.mesh.geometry.dispose();
    }
    this.props = [];
  }

  public setDebugVisible(visible: boolean) {
    this.debugGroup.visible = visible;
  }
}
