import * as THREE from "three";
import { MindARThree } from "mindar-image-three";

const container = document.querySelector("#ar-container");
const intro = document.querySelector("#intro");
const message = document.querySelector("#message");
const status = document.querySelector("#status");
const startButton = document.querySelector("#start");
const replayButton = document.querySelector("#replay");

let mindarThree;
let started = false;

// Soft, stylised golden-retriever puppy lying on its belly on the card.
// The image target uses X/Y as its surface and +Z as height above the card.
function makePuppy() {
  const puppy = new THREE.Group();
  const coat = new THREE.MeshBasicMaterial({ color: 0xf2d99c, toneMapped: false });
  const coatLight = new THREE.MeshBasicMaterial({ color: 0xffe9bd, toneMapped: false });
  const coatShade = new THREE.MeshBasicMaterial({ color: 0xd8b878, toneMapped: false });
  const earMat = new THREE.MeshBasicMaterial({ color: 0xc29b57, toneMapped: false });
  const muzzleMat = new THREE.MeshBasicMaterial({ color: 0xffedcf, toneMapped: false });
  const noseMat = new THREE.MeshBasicMaterial({ color: 0x111318, toneMapped: false });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x14100c, toneMapped: false });
  const irisMat = new THREE.MeshBasicMaterial({ color: 0x4b2e16, toneMapped: false });
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const mouthMat = new THREE.MeshBasicMaterial({ color: 0x49302a, toneMapped: false });
  const collarMat = new THREE.MeshBasicMaterial({ color: 0xc93b3b, toneMapped: false });

  function ellipsoid(parent, material, pos, scale, segments = 24) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, segments, Math.max(12, segments - 4)), material);
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    parent.add(mesh);
    return mesh;
  }

  // Body and chest: low, relaxed pose, aligned along the long axis of the card.
  ellipsoid(puppy, coat, [0, -0.25, 0.37], [0.57, 0.91, 0.34], 32);
  ellipsoid(puppy, coatLight, [0, 0.28, 0.42], [0.49, 0.52, 0.31], 28);
  ellipsoid(puppy, coatShade, [0, -0.48, 0.39], [0.49, 0.54, 0.27], 24);

  // Cute festive red collar around the neck for a clearer dog silhouette.
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.045, 12, 32), collarMat);
  collar.position.set(0, 0.44, 0.47);
  collar.rotation.x = Math.PI / 2 - 0.32;
  puppy.add(collar);

  // Head group: enlarged slightly relative to the body for a cute, expressive look.
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.73, 0.58);
  headGroup.scale.setScalar(1.12);
  puppy.add(headGroup);

  // Cranium, forehead and cheeks (coordinates relative to headGroup pivot [0, 0.73, 0.58]).
  ellipsoid(headGroup, coat, [0, 0, 0], [0.52, 0.49, 0.45], 32);
  ellipsoid(headGroup, coatLight, [0, 0.14, 0.08], [0.40, 0.34, 0.30], 28);

  // Extended dog snout / muzzle pointing forward (+Y).
  ellipsoid(headGroup, muzzleMat, [0, 0.38, -0.05], [0.27, 0.31, 0.21], 28);
  ellipsoid(headGroup, muzzleMat, [-0.11, 0.43, -0.04], [0.16, 0.19, 0.14], 20);
  ellipsoid(headGroup, muzzleMat, [0.11, 0.43, -0.04], [0.16, 0.19, 0.14], 20);
  ellipsoid(headGroup, noseMat, [0, 0.62, 0.03], [0.15, 0.11, 0.105], 24);
  ellipsoid(headGroup, shineMat, [-0.04, 0.68, 0.08], [0.036, 0.02, 0.02], 12);

  // Prominent, expressive dog eyes positioned clearly on the front-upper face (+Y/+Z).
  for (const side of [-1, 1]) {
    // Soft brow ridge above each eye
    const brow = ellipsoid(headGroup, coatShade, [side * 0.21, 0.27, 0.33], [0.09, 0.045, 0.04], 16);
    brow.rotation.z = side * -0.22;

    // Large dark eye ball sitting proud of the face surface so it is always visible
    ellipsoid(headGroup, irisMat, [side * 0.21, 0.31, 0.25], [0.082, 0.082, 0.082], 22);
    ellipsoid(headGroup, eyeMat, [side * 0.215, 0.335, 0.265], [0.068, 0.068, 0.068], 20);

    // Bright primary and secondary catchlights so the eyes sparkle
    ellipsoid(headGroup, shineMat, [side * 0.195, 0.385, 0.305], [0.026, 0.022, 0.026], 12);
    ellipsoid(headGroup, shineMat, [side * 0.235, 0.365, 0.245], [0.013, 0.012, 0.013], 10);
  }

  // A subtle curved-looking smile under the muzzle.
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 8, 24, Math.PI), mouthMat);
  smile.position.set(0, 0.42, -0.17);
  smile.rotation.x = Math.PI;
  headGroup.add(smile);

  // Soft floppy retriever ears framing the sides of the head.
  for (const side of [-1, 1]) {
    const ear = ellipsoid(headGroup, earMat, [side * 0.46, 0.02, -0.04], [0.18, 0.36, 0.17], 24);
    ear.rotation.z = side * -0.26;
    ear.rotation.y = side * 0.18;
    const earInner = ellipsoid(headGroup, coatShade, [side * 0.43, 0.06, 0.05], [0.11, 0.24, 0.05], 20);
    earInner.rotation.z = side * -0.26;
  }

  // Front legs stretched forward with paws resting on the card.
  for (const side of [-1, 1]) {
    const leg = ellipsoid(puppy, coat, [side * 0.31, 0.43, 0.22], [0.17, 0.48, 0.17], 24);
    leg.rotation.z = side * 0.10;
    ellipsoid(puppy, coatLight, [side * 0.34, 0.78, 0.18], [0.19, 0.22, 0.13], 22);
    // Rear legs tucked out to either side.
    const haunch = ellipsoid(puppy, coat, [side * 0.43, -0.72, 0.28], [0.25, 0.37, 0.22], 24);
    haunch.rotation.z = side * 0.42;
    ellipsoid(puppy, coatLight, [side * 0.48, -0.96, 0.17], [0.18, 0.25, 0.13], 20);
  }

  // Raised, clearly visible tail pivot at the rear of the body so it can wag happily!
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, -0.98, 0.48);
  tailPivot.rotation.z = -0.35;
  puppy.add(tailPivot);

  const tailBase = ellipsoid(tailPivot, coat, [0, -0.24, 0.16], [0.15, 0.34, 0.15], 22);
  tailBase.rotation.x = -0.52;
  const tailMid = ellipsoid(tailPivot, coatLight, [0, -0.50, 0.36], [0.14, 0.28, 0.14], 20);
  tailMid.rotation.x = -0.78;
  const tailTip = ellipsoid(tailPivot, coatLight, [0, -0.68, 0.56], [0.13, 0.18, 0.13], 18);
  tailTip.rotation.x = -0.95;

  // Fine tufts along the chest and crown add a soft, fluffy silhouette.
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.075;
    const tuft = ellipsoid(puppy, coatLight, [x, 0.42 - Math.abs(x) * 0.2, 0.68], [0.055, 0.13, 0.08], 14);
    tuft.rotation.z = -x * 0.6;
  }

  puppy.userData.head = headGroup;
  puppy.userData.tail = tailPivot;
  return puppy;
}

function buildScene() {
  const { scene, camera, renderer } = mindarThree;
  scene.background = null;
  scene.fog = null;
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const anchor = mindarThree.addAnchor(0);
  const content = new THREE.Group();
  // Scaled down by 1.5x compared to previous version (0.31 / 1.5 ≈ 0.207).
  content.rotation.z = -Math.PI;
  content.scale.setScalar(0.207);
  content.position.set(0, 0, 0.073);
  anchor.group.add(content);

  const puppy = makePuppy();
  puppy.position.set(0, 0, 0);
  content.add(puppy);

  // Larger, clearly visible snowflakes falling around the puppy without obscuring it.
  const flakes = [];
  const snowMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.78,
    depthTest: true,
    depthWrite: false
  });
  const snowGeo = new THREE.SphereGeometry(1, 8, 6);
  for (let i = 0; i < 78; i++) {
    const radius = 0.036 + Math.random() * 0.044;
    const flake = new THREE.Mesh(snowGeo, snowMaterial);
    flake.scale.setScalar(radius);

    // Keep snowflakes distributed around the puppy rather than directly blocking the face/body center.
    let x = (Math.random() - 0.5) * 5.0;
    let y = (Math.random() - 0.5) * 5.4;
    if (Math.abs(x) < 0.75 && Math.abs(y) < 1.15) {
      x += (x >= 0 ? 0.85 : -0.85);
    }

    flake.position.set(x, y, 0.35 + Math.random() * 1.9);
    flake.renderOrder = 20;
    content.add(flake);
    flakes.push({ mesh: flake, speed: 0.22 + Math.random() * 0.24, sway: Math.random() * Math.PI * 2, radius });
  }

  const clock = new THREE.Clock();
  let elapsed = 0;
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;
    puppy.rotation.z = Math.sin(elapsed * 0.7) * 0.012;
    puppy.position.z = Math.sin(elapsed * 1.1) * 0.012;

    // Gentle, happy tail wagging animation
    if (puppy.userData.tail) {
      puppy.userData.tail.rotation.z = -0.35 + Math.sin(elapsed * 6.5) * 0.42;
    }

    // Subtle affectionate head tilt
    if (puppy.userData.head) {
      puppy.userData.head.rotation.y = Math.sin(elapsed * 1.4) * 0.06;
    }

    for (const item of flakes) {
      const p = item.mesh.position;
      p.z -= item.speed * dt;
      p.x += Math.sin(elapsed * 0.8 + item.sway) * 0.0009;
      p.y += Math.cos(elapsed * 0.55 + item.sway) * 0.0007;
      if (p.z < 0.12) {
        p.z = 2.2 + Math.random() * 0.5;
        let nx = (Math.random() - 0.5) * 5.0;
        let ny = (Math.random() - 0.5) * 5.4;
        if (Math.abs(nx) < 0.75 && Math.abs(ny) < 1.15) {
          nx += (nx >= 0 ? 0.85 : -0.85);
        }
        p.x = nx;
        p.y = ny;
      }
    }
    renderer.render(scene, camera);
  });

  const anchorRef = anchor;
  anchorRef.onTargetFound = () => {
    status.textContent = "Открытка распознана — поздравление запущено!";
    message.classList.remove("hidden");
  };
  anchorRef.onTargetLost = () => {
    status.textContent = "Наведи камеру на открытку, чтобы увидеть поздравление.";
    message.classList.add("hidden");
  };
}

async function startAR() {
  startButton.disabled = true;
  status.textContent = "Запускаем камеру…";
  try {
    if (!mindarThree) {
      mindarThree = new MindARThree({ container, imageTargetSrc: "./targets.mind", uiLoading: "no", uiScanning: "no", uiError: "no" });
      buildScene();
    }
    await mindarThree.start();
    started = true;
    intro.classList.add("hidden");
    status.textContent = "Наведи камеру на лицевую сторону открытки.";
  } catch (error) {
    console.error(error);
    status.textContent = "Не удалось запустить AR. Проверь разрешение камеры и подключение к интернету.";
    startButton.disabled = false;
  }
}

startButton.addEventListener("click", startAR);
replayButton.addEventListener("click", () => {
  message.classList.add("hidden");
  status.textContent = "Наведи камеру на открытку.";
  if (!started) intro.classList.remove("hidden");
});
