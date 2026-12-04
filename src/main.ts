// Khallan Jamal 0807024
import * as THREE from 'three';

// Create the scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

// Create Perspective Camera
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

// Camera Position
camera.position.set(0, 10, 15);
camera.lookAt(0, 0, 0);

//Create Plane
const planeGeo = new THREE.PlaneGeometry(20, 20, 200, 200);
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

const positions = planeGeo.attributes.position;

// Updates colours as terrian changes ---------------------------------------------------------------
function updateTerrainColours() {
  for (let i = 0; i < positions.count; i++) {
    const height = positions.getY(i);

    if (height < -3) {
      // Blue (Water)
      colours[i * 3] = 0.1;
      colours[i * 3 + 1] = 0.3;
      colours[i * 3 + 2] = 0.8;
    }
    else if (height < -2) {
      // Beige (Sand)
      colours[i * 3] = 0.85;
      colours[i * 3 + 1] = 0.75;
      colours[i * 3 + 2] = 0.5;
    }
    else if (height < -1) {
      // Brown (Dirt)
      colours[i * 3] = 0.45;
      colours[i * 3 + 1] = 0.25; 
      colours[i * 3 + 2] = 0.1;
    }
    else if (height < 2) {
      // Green (Grass)
      colours[i * 3] = 0.3;
      colours[i * 3 + 1] = 0.7;
      colours[i * 3 + 2] = 0.2;
    }
    else if (height < 4) {
      // Grey - Rock
      colours[i * 3] = 0.5;
      colours[i * 3 + 1] = 0.5;
      colours[i * 3 + 2] = 0.5;
    }
    else {
      // White - Snow
      colours[i * 3] = 1.0;
      colours[i * 3 + 1] = 1.0;
      colours[i * 3 + 2] = 1.0;
    }

  }
  planeGeo.attributes.color.needsUpdate = true;
}

// Use mouse 
let brushX = 0;
let brushZ = 0;

let brushRadius = 2;
let brushStrength = 2;

// Sculpt Terraine Function
function sculptTerrain(brushX: number, brushZ: number, direction: number, deltaTime: number) {
  // Size and strength


  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const z = positions.getZ(i);

    const distance = Math.sqrt((x - brushX) ** 2 + (z - brushZ) ** 2);

    // Sculpting
    if (distance < brushRadius) {
      const falloff = 1 - (distance / brushRadius);
      const change = direction * brushStrength * falloff * deltaTime

      positions.setY(i, positions.getY(i) + change);
    }
  }
  positions.needsUpdate = true;
  planeGeo.computeVertexNormals();
  updateTerrainColours();
}
positions.needsUpdate = true;
planeGeo.computeVertexNormals();
updateTerrainColours();


// Create the renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth / 1.01, window.innerHeight / 1.06); // Set sizes to my window hieght, avoids scroll bars

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

document.body.appendChild(renderer.domElement);

// Brush controls
const controls = document.createElement('div');
controls.style.position = 'fixed';
controls.style.top = '10px';
controls.style.left = '10px';
controls.style.background = 'white';
controls.style.padding = '15px';
controls.style.width = '180px';
controls.style.boxSizing = 'border-box';
controls.style.zIndex = '100';
controls.style.fontFamily = 'Arial';

// Brush Sliders
controls.innerHTML = `
  <label>Brush Radius: <span id="radiusValue">2</span></label>
  <input type="range" id="radiusSlider" min="0.5" max="8" step="0.1" value="2">

  <br><br>

  <label>Brush Strength: <span id="strengthValue">2</span></label>
  <input type="range" id="strengthSlider" min="0.5" max="5" step="0.1" value="2">
`;

document.body.appendChild(controls);

// Get sliders
const radiusSlider = document.getElementById('radiusSlider') as HTMLInputElement;
const strengthSlider = document.getElementById('strengthSlider') as HTMLInputElement;

// Get value labels
const radiusValue = document.getElementById('radiusValue')!;
const strengthValue = document.getElementById('strengthValue')!;

// Update brush radius
radiusSlider.addEventListener('input', () => {
  brushRadius = Number(radiusSlider.value);
  radiusValue.textContent = radiusSlider.value;
});

// Update brush strength
strengthSlider.addEventListener('input', () => {
  brushStrength = Number(strengthSlider.value);
  strengthValue.textContent = strengthSlider.value;
});

// Prevents right click option window appearing
renderer.domElement.addEventListener('contextmenu', (event) => {
  event.preventDefault();
});

// Constantly Refresh screen to update brush strokes
function animate() {
  requestAnimationFrame(animate);

  if (isSculpting) {
    sculptTerrain(brushX, brushZ, sculptDirection, 0.016);
  }
  renderer.render(scene, camera);

}

// Raycaster ------------------------------------------------------------------------------------------
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

let isSculpting = false;
let sculptDirection = 0;

// Mouse UP, DOWN and MOVE ----------------------------------------------------------------------------
renderer.domElement.addEventListener('mousedown', (event) => {
  // Detect which mouse buttons are clicked
  if (event.button === 0) {
    sculptDirection = 1; // Left click
    isSculpting = true;
  } else if (event.button === 2) {
    sculptDirection = -1; // Right click
    isSculpting = true;
  }

  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObject(plane);

  if (intersects.length > 0) {
    const point = intersects[0].point;

    brushX = point.x;
    brushZ = point.z;
    console.log("Terraine clicked at: ", point.x, point.z);
  }

})

// Mouse stops when mouse is released
window.addEventListener('mouseup', () => {
  isSculpting = false;
});

// Follow cursor 
renderer.domElement.addEventListener('mousemove', (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObject(plane);

  if (intersects.length > 0) {
    brushX = intersects[0].point.x;
    brushZ = intersects[0].point.z;
  }
})

animate();

// Camera movement --------------------------------------------------------------------------------------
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