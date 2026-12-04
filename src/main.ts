// Khallan Jamal 0807024
import * as THREE from  'three';

// Create the scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

// Create Perspective Camera
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

// Position camera away from origin 
camera.position.z = 5;

// Create the renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth / 1.01, window.innerHeight / 1.06); // Set sizes to my window hieght, avoids scroll wheels

document.body.appendChild(renderer.domElement);

renderer.render(scene, camera);