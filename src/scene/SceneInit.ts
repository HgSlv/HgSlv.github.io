import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CSS2DRenderer } from "three/addons/renderers/CSS2DRenderer.js";
import { loadColorTexture } from "../loadColorTexture";
import { FIELD_OF_VIEW_DEGREES, type Offset } from "../camera/tween";
import { byId } from "../overlay/dom";

export const STARS_TEXTURE = "2k_stars.jpg";
const FOLLOW_DISTANCE = 8;
const NEAR_CLIP = 0.01;
const MAX_PIXEL_RATIO = 2;
const followedPosition = new THREE.Vector3();
const followShift = new THREE.Vector3();

export default class SceneInit {
  readonly camera = new THREE.PerspectiveCamera(
    FIELD_OF_VIEW_DEGREES,
    1,
    NEAR_CLIP,
  );
  private readonly scene: THREE.Scene;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly labelRenderer = new CSS2DRenderer();
  readonly controls: OrbitControls;

  constructor(content: THREE.Object3D) {
    this.scene = new THREE.Scene();
    this.scene.add(content);
    this.scene.background = loadColorTexture(STARS_TEXTURE);

    this.renderer = new THREE.WebGLRenderer({
      canvas: byId<HTMLCanvasElement>("scene"),
      antialias: true,
    });
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO),
    );
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;

    // Right after the canvas, so the panel stays above the labels.
    this.labelRenderer.domElement.className = "label-layer";
    this.labelRenderer.domElement.setAttribute("aria-hidden", "true");
    this.renderer.domElement.after(this.labelRenderer.domElement);

    this.camera.position.set(0, 0, FOLLOW_DISTANCE);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    // Vertical gestures belong to section navigation, so orbit is horizontal only.
    this.controls.enableZoom = false;
    this.controls.enablePan = false;
    const startPolarAngle = this.controls.getPolarAngle();
    this.controls.minPolarAngle = startPolarAngle;
    this.controls.maxPolarAngle = startPolarAngle;

    this.fitToWindow();
    window.addEventListener("resize", () => this.fitToWindow());
  }

  onEachFrame(update: (timestamp: number) => void): void {
    this.renderer.setAnimationLoop((timestamp) => {
      update(timestamp);
      this.renderer.render(this.scene, this.camera);
      this.labelRenderer.render(this.scene, this.camera);
      this.controls.update();
    });
  }

  // Camera and target move together so that orbiting sticks.
  follow(mesh: THREE.Object3D, aim: Offset): void {
    mesh.getWorldPosition(followedPosition).add(aim);
    followShift.subVectors(followedPosition, this.controls.target);
    this.controls.target.add(followShift);
    this.camera.position.add(followShift);
  }

  private fitToWindow(): void {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.labelRenderer.setSize(window.innerWidth, window.innerHeight);
  }
}
