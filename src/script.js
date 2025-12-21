import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import GUI from 'lil-gui'
import { road } from '../components/road';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { AnimationMixer } from 'three';

const canvas = document.querySelector('canvas.webgl')

/**
 * Scene
*/
const scene = new THREE.Scene()
const fogColor = '#111113'
const fogNear = 15
const fogFar = 70
scene.fog = new THREE.Fog(fogColor, fogNear, fogFar)
scene.background = new THREE.Color(fogColor)

/**
 * Road
 */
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
camera.position.set(50, 20, 150)
scene.add(camera)


/**
 * Load victorian lamp + knight + bat
 */
const gltfLoader = new GLTFLoader()
loadLampModel('./model/victorian_street_lamp/scene.gltf', 0, 0, 5)
loadLampModel('./model/victorian_street_lamp/scene.gltf', 30, 0, 5)
loadLampModel('./model/victorian_street_lamp/scene.gltf', -30, 0, 5)
loadLampModel('./model/victorian_street_lamp/scene.gltf', -60, 0, 5)
loadKnightModel('./model/knight/scene.gltf', 30, 2.5, 2)

let bat = null;
gltfLoader.load('./model/bat/scene.gltf',(gltf) => {
    gltf.scene.traverse((child) => {
        if (child.isMesh) {
            child.castShadow = true;
        }
    });
    setupModel(gltf)
    bat = gltf.scene;
    bat.position.set(0, 30, 0)
    bat.scale.set(2, 2, 2)
    scene.add(bat)
})

// controls
const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true
controls.enablePan = false;
controls.maxPolarAngle = Math.PI *0.5;
controls.minDistance = 1
controls.maxDistance = 45
controls.target.set(0, 1, 0)

/**
 * Lights
 */
// ambient light
const ambientLight = new THREE.AmbientLight('#ffd140', 1)
scene.add(ambientLight)

// // dir light
const directionalLight = new THREE.DirectionalLight(0xffffff, 1)
const directionalLightHelper = new THREE.DirectionalLightHelper(directionalLight)
directionalLightHelper.visible = false
directionalLight.castShadow = true
directionalLight.shadow.camera.left = -100
directionalLight.shadow.camera.right = 100
directionalLight.shadow.camera.top = 100
directionalLight.shadow.camera.bottom = -100
directionalLight.shadow.camera.near = 0.1
directionalLight.shadow.camera.far = 200
directionalLight.shadow.mapSize.width = 4096
directionalLight.shadow.mapSize.height = 4096
directionalLight.position.set(10, 30, 10)
directionalLight.shadow.camera.updateProjectionMatrix()
scene.add(directionalLight, directionalLightHelper)



/**
 * Rain
 */
const nbRainDrops = 10000
const rain = new THREE.Points(
    new THREE.BufferGeometry(),
    new THREE.PointsMaterial({
        size: 0.02,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.6
    })
)

// randomly place rain drops in the sky
const rainPositions = new Float32Array(nbRainDrops * 3)
const rainVelocities = new Float32Array(nbRainDrops)

for(let i = 0; i < nbRainDrops; i++){
    const i3 = i * 3
    // Random x position across the scene
    rainPositions[i3] = (Math.random() - 0.5) * 200 // x pos accros the scene
    // Random y position above the scene
    rainPositions[i3 + 1] = Math.random() * 100 + 20 // x pos above the scene
    // Random z position
    rainPositions[i3 + 2] = (Math.random() - 0.5) * 200 // z pos
    // Random velocity for each drop
    rainVelocities[i] = Math.random() * 0.5 + 0.5 // speed
}

rain.geometry.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3))
scene.add(rain)

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({canvas: canvas})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap


/**
 * Anilation loop and 
 */

/**
 * Bat model
 */
let batModel = null;
const clock = new THREE.Clock();
function setupModel(data) {
    if (data.animations && data.animations.length > 0) {
        const model = data.scene.children[0];
        const clip = data.animations[0];
        const mixer = new AnimationMixer(model);
        const action = mixer.clipAction(clip);
        action.play();
        batModel = { model, mixer };
    }
}

const timer = new THREE.Timer()

function animate() {
    timer.update()
    const elapsedTime = timer.getElapsed()
    const delta = clock.getDelta()

    if (batModel) {
        batModel.mixer.update(delta)
    }

    // bat movement
    if (bat) {
        const batSpeed = elapsedTime * 0.5
        // move along x axis
        bat.position.x = Math.sin(batSpeed) * 90
        bat.position.y = 20
        bat.position.z = 0
        
        const direction = Math.cos(batSpeed) > 0 ? 1 : -1
        bat.rotation.y = direction > 0 ? 0 : Math.PI
    }

    // rain animation
    const rainPositions = rain.geometry.attributes.position.array
    const rainSpeed = delta * 40 // base speed multiplier
    
    for(let i = 0; i < nbRainDrops; i++){
        const i3 = i * 3
        // move rain drop down based on speed
        rainPositions[i3 + 1] -= rainVelocities[i] * rainSpeed
        
        // reset rain drop to top when it falls below ground level
        if(rainPositions[i3 + 1] < -10){
            rainPositions[i3 + 1] = Math.random() * 50 + 100
            rainPositions[i3] = (Math.random() - 0.5) * 200
            rainPositions[i3 + 2] = (Math.random() - 0.5) * 200
        }
    }
    
    rain.geometry.attributes.position.needsUpdate = true

    controls.update()
    renderer.render(scene, camera)
    window.requestAnimationFrame(animate)
    
}

animate()


/**
 *  Function load lamp model
 * @param {*} path: path to model 
 * @param {*} x: x coord 
 * @param {*} y: y coord 
 * @param {*} z: z coord
 */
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
        gltf.scene.scale.setScalar(4)
        scene.add(gltf.scene)
    })
}

/**
 * Function load knight model
 * @param {*} path: path to model 
 * @param {*} x: x coord 
 * @param {*} y: y coord 
 * @param {*} z: z coord
 */
function loadKnightModel(path, x, y, z){
    gltfLoader.load(path, (gltf) => {
        gltf.scene.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
            }
        });
        gltf.scene.position.set(x, y, z)
        gltf.scene.rotation.y = - Math.PI * 0.7
        gltf.scene.scale.setScalar(5)
        scene.add(gltf.scene)
    })
}

/**
 * Function load spooky model
 * @param {*} path: path to model 
 * @param {*} x: x coord 
 * @param {*} y: y coord 
 * @param {*} z: z coord
 */
function loadSpookyModel(path, x, y, z){
    gltfLoader.load(path, (gltf) => {
        gltf.scene.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
            }
        });
        gltf.scene.position.set(x, y, z)
        gltf.scene.rotation.y = - Math.PI * 0.25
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

// fog controls
const fogFolder = gui.addFolder('Fog')
fogFolder.addColor({ color: fogColor }, 'color').onChange((value) => {
    scene.fog.color.set(value)
    scene.background.set(value)
})
fogFolder.add(scene.fog, 'near', 0, 100, 1).name('Near')
fogFolder.add(scene.fog, 'far', 0, 200, 1).name('Far')



