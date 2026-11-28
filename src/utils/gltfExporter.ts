import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

/**
 * Exports the 3D female character model with its current pose,
 * blendshapes (morph targets), PBR materials, and geometry to a standard GLB/GLTF file.
 */
export function exportCharacterToGLB(
  characterGroup: THREE.Group,
  filename = 'AURA_Female_Character.glb'
): Promise<void> {
  return new Promise((resolve, reject) => {
    const exporter = new GLTFExporter();

    // Export options: binary GLB, embed all textures and morph targets
    exporter.parse(
      characterGroup,
      (gltf) => {
        try {
          if (gltf instanceof ArrayBuffer) {
            const blob = new Blob([gltf], { type: 'model/gltf-binary' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            resolve();
          } else {
            const output = JSON.stringify(gltf, null, 2);
            const blob = new Blob([output], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename.replace(/\.glb$/, '.gltf');
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            resolve();
          }
        } catch (err) {
          reject(err);
        }
      },
      (error) => {
        console.error('GLTFExporter failed:', error);
        reject(error);
      },
      {
        binary: true,
        embedImages: true,
        truncateDrawRange: true,
        onlyVisible: true,
      }
    );
  });
}
