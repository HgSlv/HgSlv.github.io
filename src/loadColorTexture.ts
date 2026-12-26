import * as THREE from "three";

const textureLoader = new THREE.TextureLoader();
const loadsByFile = new Map<string, Promise<unknown>>();

export function loadColorTexture(file: string): THREE.Texture {
  let texture!: THREE.Texture;
  const load = new Promise((resolve, reject) => {
    texture = textureLoader.load(file, resolve, undefined, () =>
      reject(new Error(`${file} did not load`)),
    );
  });
  // Nobody waits for most textures, so their failure must not go unhandled.
  load.catch(() => {});
  loadsByFile.set(file, load);
  texture.colorSpace = THREE.SRGBColorSpace;
  // Keeps coastlines sharp where the sphere curves away; three caps it at the GPU's limit.
  texture.anisotropy = 8;
  return texture;
}

export async function textureLoaded(file: string): Promise<void> {
  if (!loadsByFile.has(file)) throw new Error(`${file} was never requested`);
  await loadsByFile.get(file);
}
