import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import GUI from 'lil-gui'
import { Sky } from 'three/addons/objects/Sky.js';
import { road } from '../components/road';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';



const canvas = document.querySelector('canvas.webgl')

/**
 * Scene
*/
export const scene = new THREE.Scene()
scene.background = new THREE.Color('black')
scene.fog = new THREE.FogExp2(0x59472b, 0.005) 
scene.add(road)


// axes
// const axes = new THREE.AxesHelper(30, 30)
// scene.add(axes)

/**
 * Camera
 */
const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}
window.addEventListener('resize', () =>
    {
        // update sizes
        sizes.width = window.innerWidth
        sizes.height = window.innerHeight
    
        // update camera
        camera.aspect = sizes.width / sizes.height
        camera.updateProjectionMatrix()
    
        // update renderer
        renderer.setSize(sizes.width, sizes.height)
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    })

const cameraRatio = sizes.width / sizes.height
const camera = new THREE.PerspectiveCamera(75, cameraRatio, 0.1, 100)
camera.position.set(50, 15, 0)
// camera.rotation.x = Math.PI * 0.5
// camera.rotation.y = Math.PI * 0.5
// camera.rotation.z = - Math.PI * 0.75
scene.add(camera)

/**
 * Sky
 */
// const sky = new Sky();
// sky.scale.setScalar(100); // to make it bigger
// scene.add(sky);
// sky.material.uniforms['turbidity'].value = 10
// sky.material.uniforms['rayleigh'].value = 3
// sky.material.uniforms['mieCoefficient'].value = 0.1
// sky.material.uniforms['mieDirectionalG'].value = 0.95
// sky.material.uniforms['sunPosition'].value.set(0.3, -0.038, -0.95)



/**
 * Load victorian lamp
 */
const gltfLoader = new GLTFLoader()
loadLampModel('./model/victorian_street_lamp/scene.gltf', 0, 0, 5)
loadLampModel('./model/victorian_street_lamp/scene.gltf', 30, 0, 5)
loadLampModel('./model/victorian_street_lamp/scene.gltf', -30, 0, 5)


// controls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true
controls.enablePan = false;
controls.maxPolarAngle = Math.PI / 2;
controls.minDistance = 3
controls.maxDistance = 60
controls.target.set(0, 1, 0)

/**
 * Lights
 */
// ambient light
const ambientLight = new THREE.AmbientLight('#ffd140', 1)
scene.add(ambientLight)

// dir light
const directionalLight = new THREE.DirectionalLight(0xffffff, 1)
const directionalLightHelper = new THREE.DirectionalLightHelper(directionalLight)
directionalLightHelper.visible = false
directionalLight.castShadow = true
scene.add(directionalLight, directionalLightHelper)

// pointlight
const pointLights = new THREE.Group()
const pointlight1 = new THREE.PointLight('#ffd140', 2)
pointlight1.castShadow = true
const pointlightHelper1 = new THREE.PointLightHelper(pointlight1)
pointlight1.position.set(30, 17, 2.2)

const pointlight2 = new THREE.PointLight('#ffd140', 2)
pointlight2.castShadow = true
const pointlightHelper2 = new THREE.PointLightHelper(pointlight2)
pointlight2.position.set(0, 17, 2.2)

const pointlight3 = new THREE.PointLight('#ffd140', 2)
pointlight3.castShadow = true
const pointlightHelper3 = new THREE.PointLightHelper(pointlight3)
pointlight3.position.set(-30, 17, 2.2)

pointLights.add(pointlight1, pointlight2, pointlight3)

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({canvas: canvas})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap

/**
 * Animation loop
*/
function animate() {
    requestAnimationFrame(animate)
    
    // cube.rotation.x += 0.01
    // cube.rotation.y += 0.01
    
    renderer.render(scene, camera)
}

animate()

// Load lamp model
function loadLampModel(path, x, y, z){
    gltfLoader.load(path, (gltf) => {
        gltf.scene.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
            }
        });
        gltf.scene.position.set(x, y, z)
        gltf.scene.rotation.y = - Math.PI * 0.5
        gltf.scene.scale.setScalar(5)
        scene.add(gltf.scene)
    })
}

/**
 * ===========================================
 */
/**
 * Tweaks
 */
const gui = new GUI()
gui.close()
window.addEventListener('keydown', (event) => {
    if(event.key == 'h'){
        gui.show(gui._hidden)
    }
})

// lights
const lights = gui.addFolder('Lights')
const al = lights.addFolder('Ambient Light')
al.addColor(ambientLight, 'color')
al.add(ambientLight, 'intensity').min(0).max(5).step(0.001)

const dl = lights.addFolder('Directional Light')
dl.addColor(directionalLight, 'color')
dl.add(directionalLight, 'intensity').min(0).max(5).step(0.001)
dl.add(directionalLightHelper, 'visible')

const pl = lights.addFolder('PointLight')
pl.addColor(pointlight1, 'color').name('pl1-color')
pl.add(pointlight1, 'intensity').min(0).max(5).step(0.001).name('pl1-intensity')
pl.addColor(pointlight2, 'color').name('pl2-color')
pl.add(pointlight2, 'intensity').min(0).max(5).step(0.001).name('pl2-intensity')
pl.addColor(pointlight3, 'color').name('pl3-color')
pl.add(pointlight3, 'intensity').min(0).max(5).step(0.001).name('pl3-intensity')



