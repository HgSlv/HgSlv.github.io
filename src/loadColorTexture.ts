import * as THREE from "three";

const textureLoader = new THREE.TextureLoader();

export function loadColorTexture(file: string): THREE.Texture {
  const texture = textureLoader.load(file);
  texture.colorSpace = THREE.SRGBColorSpace;
  // Keeps coastlines sharp where the sphere curves away; three caps it at the GPU's limit.
  texture.anisotropy = 8;
  return texture;
}
