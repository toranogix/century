import * as THREE from 'three'

const textureLoader = new THREE.TextureLoader()

// road textures
const roadAlphaTexture = textureLoader.load('./stone_pathway/limit.webp')
const roadAOTexture = textureLoader.load('./stone_pathway/cobblestone_pavement_ao_1k.jpg')
const roadARMTexture = textureLoader.load('./stone_pathway/cobblestone_pavement_arm_1k.jpg')
const roadDiffTexture = textureLoader.load('./stone_pathway/cobblestone_pavement_diff_1k.jpg')
const roadDispTexture = textureLoader.load('./stone_pathway/cobblestone_pavement_disp_1k.jpg')
const roadNorTexture = textureLoader.load('./stone_pathway/cobblestone_pavement_nor_gl_1k.jpg')


// Road group
export const road = new THREE.Group()
roadDiffTexture.colorSpace = THREE.SRGBColorSpace

const road1 = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshStandardMaterial({
        transparent: true,
        map: roadDiffTexture,
        alphaMap: roadAlphaTexture,
        normalMap: roadNorTexture,
        aoMap: roadAOTexture,
        roughnessMap: roadARMTexture,
        metalnessMap: roadARMTexture,
        displacementMap: roadDispTexture,
        displacementScale: 0.3,
        displacementBias: -0.2
        
    })
)
const road2 = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshStandardMaterial({
        transparent: true,
        map: roadDiffTexture,
        alphaMap: roadAlphaTexture,
        normalMap: roadNorTexture,
        aoMap: roadAOTexture,
        roughnessMap: roadARMTexture,
        metalnessMap: roadARMTexture,
        displacementMap: roadDispTexture,
        displacementScale: 0.3,
        displacementBias: -0.2
        
    })
)
const road3 = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshStandardMaterial({
        transparent: true,
        map: roadDiffTexture,
        alphaMap: roadAlphaTexture,
        normalMap: roadNorTexture,
        aoMap: roadAOTexture,
        roughnessMap: roadARMTexture,
        metalnessMap: roadARMTexture,
        displacementMap: roadDispTexture,
        displacementScale: 0.3,
        displacementBias: -0.2
        
    })
)

const road4 = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshStandardMaterial({
        transparent: true,
        map: roadDiffTexture,
        alphaMap: roadAlphaTexture,
        normalMap: roadNorTexture,
        aoMap: roadAOTexture,
        roughnessMap: roadARMTexture,
        metalnessMap: roadARMTexture,
        displacementMap: roadDispTexture,
        displacementScale: 0.3,
        displacementBias: -0.2
        
    })
)
road1.receiveShadow = true
road2.receiveShadow = true
road3.receiveShadow = true
road4.receiveShadow = true

road2.position.x = 30
road3.position.x = -30
road4.position.x = -60

road1.rotation.x = - Math.PI * 0.5
road2.rotation.x = - Math.PI * 0.5
road3.rotation.x = - Math.PI * 0.5
road4.rotation.x = - Math.PI * 0.5


road.add(road1, road2, road3, road4)
