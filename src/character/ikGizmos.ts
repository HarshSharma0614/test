import * as THREE from 'three';
import { IKTargets } from '../types/character';

export type IKHandleKey = 'leftHand' | 'rightHand' | 'leftFoot' | 'rightFoot' | 'headLook' | 'pelvis';

export interface GizmoDragEvent {
  key: IKHandleKey;
  position: THREE.Vector3;
}

export class IKGizmos {
  public group: THREE.Group;
  public handles: Map<IKHandleKey, THREE.Mesh> = new Map();
  private raycaster = new THREE.Raycaster();
  private mouse = new THREE.Vector2();
  private camera: THREE.Camera;
  private domElement: HTMLElement;
  private dragPlane = new THREE.Plane();
  private planeIntersect = new THREE.Vector3();
  
  public activeHandleKey: IKHandleKey | null = null;
  public hoveredHandleKey: IKHandleKey | null = null;
  public onDragCallback?: (e: GizmoDragEvent) => void;
  public onDragStartCallback?: () => void;
  public onDragEndCallback?: () => void;

  private isPointerDown = false;

  constructor(camera: THREE.Camera, domElement: HTMLElement) {
    this.camera = camera;
    this.domElement = domElement;
    this.group = new THREE.Group();
    this.group.name = 'IK_Gizmos_Group';

    this.createHandles();
    this.attachEventListeners();
  }

  private createHandles() {
    const handleConfigs: { key: IKHandleKey; color: number; size: number }[] = [
      { key: 'leftHand', color: 0x00e5ff, size: 0.055 },
      { key: 'rightHand', color: 0xff007f, size: 0.055 },
      { key: 'leftFoot', color: 0x00e676, size: 0.06 },
      { key: 'rightFoot', color: 0xffea00, size: 0.06 },
      { key: 'headLook', color: 0x7c4dff, size: 0.045 },
      { key: 'pelvis', color: 0xff9100, size: 0.065 },
    ];

    for (const cfg of handleConfigs) {
      const geo = new THREE.SphereGeometry(cfg.size, 16, 16);
      const ringGeo = new THREE.TorusGeometry(cfg.size * 1.3, 0.006, 10, 24);

      const mat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.color,
        emissiveIntensity: 0.8,
        roughness: 0.2,
        metalness: 0.9,
        transparent: true,
        opacity: 0.85,
        depthTest: false, // Always visible through body
      });

      const handleGroup = new THREE.Group();
      const sphere = new THREE.Mesh(geo, mat);
      sphere.renderOrder = 999;
      handleGroup.add(sphere);

      const ring = new THREE.Mesh(ringGeo, mat);
      ring.renderOrder = 999;
      handleGroup.add(ring);

      const hitBox = new THREE.Mesh(
        new THREE.SphereGeometry(cfg.size * 1.8, 8, 8),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      handleGroup.add(hitBox);

      handleGroup.userData = { key: cfg.key };
      this.handles.set(cfg.key, handleGroup as unknown as THREE.Mesh);
      this.group.add(handleGroup);
    }
  }

  public updatePositions(targets: IKTargets) {
    this.handles.get('leftHand')?.position.copy(targets.leftHand);
    this.handles.get('rightHand')?.position.copy(targets.rightHand);
    this.handles.get('leftFoot')?.position.copy(targets.leftFoot);
    this.handles.get('rightFoot')?.position.copy(targets.rightFoot);
    this.handles.get('headLook')?.position.copy(targets.headLook);
    this.handles.get('pelvis')?.position.copy(targets.pelvis);
  }

  private attachEventListeners() {
    const el = this.domElement;

    const onPointerMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (this.isPointerDown && this.activeHandleKey) {
        // Drag active handle along plane facing camera
        this.raycaster.setFromCamera(this.mouse, this.camera);
        if (this.raycaster.ray.intersectPlane(this.dragPlane, this.planeIntersect)) {
          this.onDragCallback?.({
            key: this.activeHandleKey,
            position: this.planeIntersect.clone(),
          });
        }
        return;
      }

      // Check hover
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const intersects = this.raycaster.intersectObjects(this.group.children, true);
      if (intersects.length > 0) {
        let rootGroup = intersects[0].object;
        while (rootGroup.parent && rootGroup.parent !== this.group) {
          rootGroup = rootGroup.parent;
        }
        const key = rootGroup.userData?.key as IKHandleKey;
        if (key) {
          this.hoveredHandleKey = key;
          el.style.cursor = 'grab';
          return;
        }
      }
      this.hoveredHandleKey = null;
      if (!this.isPointerDown) {
        el.style.cursor = 'default';
      }
    };

    const onPointerDown = (e: MouseEvent) => {
      if (e.button !== 0) return; // Left click only
      const rect = el.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.mouse, this.camera);
      const intersects = this.raycaster.intersectObjects(this.group.children, true);
      if (intersects.length > 0) {
        let rootGroup = intersects[0].object;
        while (rootGroup.parent && rootGroup.parent !== this.group) {
          rootGroup = rootGroup.parent;
        }
        const key = rootGroup.userData?.key as IKHandleKey;
        if (key) {
          this.activeHandleKey = key;
          this.isPointerDown = true;
          el.style.cursor = 'grabbing';

          // Set plane through handle position parallel to camera plane
          const handlePos = rootGroup.position;
          const camDir = new THREE.Vector3();
          this.camera.getWorldDirection(camDir);
          this.dragPlane.setFromNormalAndCoplanarPoint(camDir.negate(), handlePos);

          this.onDragStartCallback?.();
        }
      }
    };

    const onPointerUp = () => {
      if (this.isPointerDown) {
        this.isPointerDown = false;
        this.activeHandleKey = null;
        el.style.cursor = 'default';
        this.onDragEndCallback?.();
      }
    };

    el.addEventListener('mousemove', onPointerMove);
    el.addEventListener('mousedown', onPointerDown);
    window.addEventListener('mouseup', onPointerUp);
  }

  public setVisible(visible: boolean) {
    this.group.visible = visible;
  }
}
