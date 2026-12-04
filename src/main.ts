// Khallan Jamal 0807024
import * as THREE from 'three';

// Create the scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

// Create Perspective Camera
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

// Camera Position
camera.position.set(8, 8, 8);
camera.lookAt(0, 0, 0);

//Create Plane
const planeGeo = new THREE.PlaneGeometry(10, 10, 20, 20);
planeGeo.rotateX(Math.PI / 2);
const planeMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide });
const plane = new THREE.Mesh(planeGeo, planeMaterial);
scene.add(plane);

// Calculate colour from geometry
const colours = new Float32Array(planeGeo.attributes.position.count * 3);
planeGeo.setAttribute('color', new THREE.BufferAttribute(colours, 3));

// Lighting
plane.receiveShadow = true;
plane.castShadow = true;
// Add ambient lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

// Add sun (directional light)
const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(8, 8, -5);
sun.castShadow = true;
scene.add(sun);

sun.shadow.bias = -0.001; // Remove self shadowing
sun.shadow.normalBias = 0.02; 
// Increase shadow resoultion
sun.shadow.mapSize.width = 2048; 
sun.shadow.mapSize.height = 2048;

//Determine colours
for (let i = 0; i < colours.length; i += 3) {
  colours[i] = 0.3;
  colours[i + 1] = 0.7;
  colours[i + 2] = 0.2;
}

const positions = planeGeo.attributes.position;

// Use mouse 
const brushX = 0;
const brushZ = 0;

for (let i = 0; i < positions.count; i++) {
  const x = positions.getX(i);
  const z = positions.getZ(i);


  const distance = Math.sqrt((x - brushX) ** 2 + (z - brushZ) ** 2);

  if (distance < 2) {
    const height = 1 - (distance / 2);
    positions.setY(i, height * height * 5);
  }
}
positions.needsUpdate = true;
planeGeo.computeVertexNormals();


// Create the renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth / 1.01, window.innerHeight / 1.06); // Set sizes to my window hieght, avoids scroll bars

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

document.body.appendChild(renderer.domElement);

renderer.render(scene, camera);

// Camera movement 
// WASD = Left, Right, Forward, Back
// Uparrow and Downarrow = Up, down
// Q/E = Angle
const target = new THREE.Vector3(0, 0, 0);
const speed = 1;

// Event listener
window.addEventListener('keydown', (event) => {
  const forward = new THREE.Vector3();
  camera.getWorldDirection(forward);
  forward.y = 0;
  forward.normalize();

  //Ignore scroll wheel inputs
  if (event.key.startsWith('Arrow')) {
    event.preventDefault();
  }

  const right = new THREE.Vector3();
  right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

  // What each key does
  switch (event.key.toLowerCase()) {
    case 'w':
      camera.position.addScaledVector(forward, speed);
      target.addScaledVector(forward, speed);
      break;
    case 's':
      camera.position.addScaledVector(forward, -speed);
      target.addScaledVector(forward, -speed);
      break;
    case 'a':
      camera.position.addScaledVector(right, -speed);
      target.addScaledVector(right, -speed);
      break;
    case 'd':
      camera.position.addScaledVector(right, speed);
      target.addScaledVector(right, speed);
      break;
    case 'arrowup':
      camera.position.y += speed;
      target.y += speed;
      break;
    case 'arrowdown':
      camera.position.y -= speed;
      target.y -= speed;
      break;
    case 'q':
      target.y += 0.5;
      break;
    case 'e':
      target.y -= 0.5;
      break;
    default:
      return;
  }

  camera.lookAt(target);
  renderer.render(scene, camera);
});