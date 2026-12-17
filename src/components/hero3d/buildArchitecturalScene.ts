import * as THREE from 'three';
import { createArchitecturalTextures } from './createTextures';

export interface ArchitecturalSceneHandle {
  scene: THREE.Scene;
  architectureRoot: THREE.Group;
  update: (duskMix: number, elapsed: number) => void;
  dispose: () => void;
}

const _dayHorizon = new THREE.Color('#DCE4EE');
const _dayZenith = new THREE.Color('#9CB3CC');
const _dayFog = new THREE.Color('#DCE4EE');

const _duskHorizon = new THREE.Color('#3D3448');
const _duskZenith = new THREE.Color('#0B1324');
const _duskFog = new THREE.Color('#23293B');

const _daySunColor = new THREE.Color('#FFF5E4');
const _duskSunColor = new THREE.Color('#FF9F5A');

const _dayHemiSky = new THREE.Color('#CFE0F5');
const _duskHemiSky = new THREE.Color('#3D4E75');

const _dayHemiGround = new THREE.Color('#B5AFA4');
const _duskHemiGround = new THREE.Color('#191D29');

const _dayPoolColor = new THREE.Color('#1F3B4D');
const _duskPoolColor = new THREE.Color('#0E1B2A');

const _dayWindowEmissive = new THREE.Color('#FFE4B8');
const _duskWindowEmissive = new THREE.Color('#FFAE52');

function createBeveledSlab(
  width: number,
  depth: number,
  thickness: number,
  bevel = 0.04
): THREE.ExtrudeGeometry {
  const hw = width / 2 - bevel;
  const hd = depth / 2 - bevel;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hd);
  shape.lineTo(hw, -hd);
  shape.lineTo(hw, hd);
  shape.lineTo(-hw, hd);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, thickness - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

export function buildArchitecturalScene(
  maxAnisotropy: number,
  isSoftwareGl: boolean
): ArchitecturalSceneHandle {
  const scene = new THREE.Scene();
  const fog = new THREE.FogExp2(_dayFog.getHex(), 0.022);
  scene.fog = fog;
  scene.background = _dayHorizon.clone();

  const textures = createArchitecturalTextures(maxAnisotropy);
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // --- 1. Procedural Gradient Sky Dome ---
  const skyGeo = track(new THREE.SphereGeometry(65, 32, 20));
  const skyMat = track(
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uHorizonColor: { value: _dayHorizon.clone() },
        uZenithColor: { value: _dayZenith.clone() },
        uGlowColor: { value: new THREE.Color('#FFF1DC') },
        uDuskMix: { value: 0 },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        varying vec3 vWorldPos;
        uniform vec3 uHorizonColor;
        uniform vec3 uZenithColor;
        uniform vec3 uGlowColor;
        uniform float uDuskMix;

        void main() {
          vec3 dir = normalize(vWorldPos);
          float h = clamp(dir.y * 1.35 + 0.08, 0.0, 1.0);
          vec3 baseSky = mix(uHorizonColor, uZenithColor, pow(h, 0.65));
          // Subtle warm horizon band especially visible at dusk
          float horizonBand = exp(-abs(dir.y - 0.03) * 9.0);
          vec3 sunsetTint = mix(vec3(1.0, 0.96, 0.9), vec3(0.86, 0.45, 0.28), uDuskMix);
          vec3 finalCol = mix(baseSky, sunsetTint, horizonBand * mix(0.14, 0.34, uDuskMix));
          gl_FragColor = vec4(finalCol, 1.0);
        }
      `,
    })
  );
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  // --- 2. Studio & Atmospheric Lighting Rig ---
  const hemiLight = new THREE.HemisphereLight(_dayHemiSky, _dayHemiGround, 0.85);
  hemiLight.position.set(0, 25, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(_daySunColor, 2.2);
  keyLight.position.set(14, 16, 11);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 42;
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -12;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
    keyLight.shadow.radius = 3;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#B8D0EC', 0.65);
  rimLight.position.set(-12, 8, -10);
  scene.add(rimLight);

  // Warm recessed interior point lights (ramped up smoothly at dusk)
  const interiorLightA = new THREE.PointLight('#FFB366', 0.3, 9, 1.8);
  interiorLightA.position.set(-1.1, 1.35, 0.4);

  const interiorLightB = new THREE.PointLight('#FFAD5C', 0.3, 9, 1.8);
  interiorLightB.position.set(2.1, 3.05, 0.3);

  const interiorLightC = new THREE.PointLight('#FFB870', 0.25, 7, 1.8);
  interiorLightC.position.set(2.3, 1.25, -1.2);

  // --- 3. Architectural Materials ---
  const limestoneGroundMat = track(
    new THREE.MeshStandardMaterial({
      color: '#DCDAD3',
      map: textures.travertineMap,
      roughness: 0.88,
      metalness: 0.02,
    })
  );

  const concreteMat = track(
    new THREE.MeshStandardMaterial({
      color: '#E5E3DD',
      map: textures.concreteMap,
      roughnessMap: textures.concreteRoughness,
      roughness: 0.68,
      metalness: 0.04,
    })
  );

  const darkConcreteMat = track(
    new THREE.MeshStandardMaterial({
      color: '#464C55',
      roughness: 0.72,
      metalness: 0.08,
    })
  );

  const cedarMat = track(
    new THREE.MeshStandardMaterial({
      color: '#BA855C',
      map: textures.cedarMap,
      roughness: 0.78,
      metalness: 0.02,
    })
  );

  const bronzeMetalMat = track(
    new THREE.MeshStandardMaterial({
      color: '#232830',
      roughness: 0.26,
      metalness: 0.86,
    })
  );

  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#CFE0EC',
      roughness: 0.07,
      metalness: 0.08,
      transparent: true,
      opacity: 0.34,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 0.95,
      envMapIntensity: 1.45,
      depthWrite: false,
    })
  );

  const balustradeGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#DCEBF5',
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: 0.26,
      clearcoat: 1.0,
      envMapIntensity: 1.35,
      depthWrite: false,
    })
  );

  const warmGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: '#FFF2DC',
      emissive: _dayWindowEmissive.clone(),
      emissiveIntensity: 0.45,
      roughness: 0.4,
      metalness: 0.0,
    })
  );

  const coveStripMat = track(
    new THREE.MeshStandardMaterial({
      color: '#FFE9C7',
      emissive: new THREE.Color('#FFAE52'),
      emissiveIntensity: 0.35,
      roughness: 0.3,
    })
  );

  const poolWaterMat = track(
    new THREE.MeshPhysicalMaterial({
      color: _dayPoolColor.clone(),
      roughness: 0.06,
      metalness: 0.18,
      normalMap: textures.waterNormalMap,
      normalScale: new THREE.Vector2(0.12, 0.12),
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.75,
    })
  );

  const foliageMat = track(
    new THREE.MeshStandardMaterial({
      color: '#4F6552',
      roughness: 0.85,
      metalness: 0.0,
    })
  );

  // --- 4. Ground Plane & Reflecting Pool Base ---
  const groundGeo = track(new THREE.CircleGeometry(55, 64));
  groundGeo.rotateX(-Math.PI / 2);
  const groundMesh = new THREE.Mesh(groundGeo, limestoneGroundMat);
  groundMesh.position.y = 0;
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);

  const architectureRoot = new THREE.Group();
  scene.add(architectureRoot);
  architectureRoot.add(interiorLightA, interiorLightB, interiorLightC);

  // Raised architectural podium platform
  const podiumGeo = track(createBeveledSlab(13.6, 9.8, 0.16, 0.03));
  const podiumMesh = new THREE.Mesh(podiumGeo, concreteMat);
  podiumMesh.position.set(0.4, 0.08, 0.2);
  podiumMesh.receiveShadow = true;
  podiumMesh.castShadow = true;
  architectureRoot.add(podiumMesh);

  // Dark recessed reflecting pool basin
  const poolBasinGeo = track(new THREE.BoxGeometry(10.6, 0.06, 5.4));
  const poolBasinMesh = new THREE.Mesh(poolBasinGeo, darkConcreteMat);
  poolBasinMesh.position.set(-0.2, 0.16, 1.85);
  poolBasinMesh.receiveShadow = true;
  architectureRoot.add(poolBasinMesh);

  // Sleek reflecting water plane
  const waterGeo = track(new THREE.PlaneGeometry(10.4, 5.2, 1, 1));
  waterGeo.rotateX(-Math.PI / 2);
  const waterMesh = new THREE.Mesh(waterGeo, poolWaterMat);
  waterMesh.position.set(-0.2, 0.195, 1.85);
  waterMesh.receiveShadow = true;
  architectureRoot.add(waterMesh);

  // Floating travertine stepping stones across the reflecting pool
  const paverGeo = track(createBeveledSlab(1.45, 0.85, 0.08, 0.02));
  const paverRimGeo = track(new THREE.BoxGeometry(1.36, 0.025, 0.76));
  for (let i = 0; i < 4; i++) {
    const paver = new THREE.Mesh(paverGeo, concreteMat);
    paver.position.set(-3.1 + i * 1.15, 0.23, 2.35 - i * 0.42);
    paver.castShadow = true;
    paver.receiveShadow = true;
    architectureRoot.add(paver);

    const underGlow = new THREE.Mesh(paverRimGeo, coveStripMat);
    underGlow.position.set(paver.position.x, 0.2, paver.position.z);
    architectureRoot.add(underGlow);
  }

  // --- 5. Ground-Floor Living Pavilion (Left-Center Wing) ---
  // Main concrete floor slab
  const gfSlabGeo = track(createBeveledSlab(8.6, 4.6, 0.22, 0.03));
  const gfSlab = new THREE.Mesh(gfSlabGeo, concreteMat);
  gfSlab.position.set(0.6, 0.27, -1.35);
  gfSlab.castShadow = true;
  gfSlab.receiveShadow = true;
  architectureRoot.add(gfSlab);

  // Back concrete shear wall
  const backWallGeo = track(createBeveledSlab(8.4, 0.34, 2.35, 0.02));
  const backWall = new THREE.Mesh(backWallGeo, concreteMat);
  backWall.position.set(0.7, 1.54, -3.4);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  architectureRoot.add(backWall);

  // Side architectural stone blade wall (left)
  const leftBladeGeo = track(createBeveledSlab(0.38, 4.8, 2.42, 0.02));
  const leftBlade = new THREE.Mesh(leftBladeGeo, concreteMat);
  leftBlade.position.set(-3.55, 1.55, -1.2);
  leftBlade.castShadow = true;
  leftBlade.receiveShadow = true;
  architectureRoot.add(leftBlade);

  // Warm cedar-clad interior feature core
  const cedarCoreGeo = track(new THREE.BoxGeometry(2.8, 2.2, 2.6));
  const cedarCore = new THREE.Mesh(cedarCoreGeo, cedarMat);
  cedarCore.position.set(2.4, 1.48, -1.8);
  cedarCore.castShadow = true;
  cedarCore.receiveShadow = true;
  architectureRoot.add(cedarCore);

  // Warm recessed interior backdrop glow wall (visible behind glass)
  const interiorGlowGeo = track(new THREE.PlaneGeometry(4.9, 1.85));
  const interiorGlowPlane = new THREE.Mesh(interiorGlowGeo, warmGlowMat);
  interiorGlowPlane.position.set(-0.9, 1.45, -2.95);
  architectureRoot.add(interiorGlowPlane);

  // Ground-floor glass curtain wall + slim dark bronze mullions
  const gfGlassGeo = track(new THREE.PlaneGeometry(5.6, 2.15));
  const gfGlass = new THREE.Mesh(gfGlassGeo, glassMat);
  gfGlass.position.set(-0.7, 1.46, 0.55);
  gfGlass.renderOrder = 2;
  architectureRoot.add(gfGlass);

  const mullionGeo = track(new THREE.BoxGeometry(0.055, 2.18, 0.07));
  for (let m = 0; m < 5; m++) {
    const mullion = new THREE.Mesh(mullionGeo, bronzeMetalMat);
    mullion.position.set(-3.3 + m * 1.3, 1.46, 0.56);
    mullion.castShadow = true;
    architectureRoot.add(mullion);
  }

  // Ground-floor side return glass
  const gfSideGlassGeo = track(new THREE.PlaneGeometry(3.4, 2.15));
  const gfSideGlass = new THREE.Mesh(gfSideGlassGeo, glassMat);
  gfSideGlass.rotation.y = Math.PI / 2;
  gfSideGlass.position.set(2.1, 1.46, -1.15);
  gfSideGlass.renderOrder = 2;
  architectureRoot.add(gfSideGlass);

  // --- 6. Cantilevered Upper Terrace & Floating Roof Volume ---
  const upperGroup = new THREE.Group();
  architectureRoot.add(upperGroup);

  // Primary cantilevered terrace deck projecting over the reflecting pool
  const cantileverDeckGeo = track(createBeveledSlab(7.2, 4.9, 0.28, 0.03));
  const cantileverDeck = new THREE.Mesh(cantileverDeckGeo, concreteMat);
  cantileverDeck.position.set(-0.55, 2.68, -0.35);
  cantileverDeck.castShadow = true;
  cantileverDeck.receiveShadow = true;
  upperGroup.add(cantileverDeck);

  // Warm cedar soffit panel underneath the cantilever
  const soffitGeo = track(new THREE.BoxGeometry(6.8, 0.05, 4.5));
  const soffitMesh = new THREE.Mesh(soffitGeo, cedarMat);
  soffitMesh.position.set(-0.55, 2.52, -0.35);
  soffitMesh.receiveShadow = true;
  upperGroup.add(soffitMesh);

  // Warm recessed soffit cove light strip along cantilever front edge
  const soffitGlowGeo = track(new THREE.BoxGeometry(6.4, 0.04, 0.08));
  const soffitGlow = new THREE.Mesh(soffitGlowGeo, coveStripMat);
  soffitGlow.position.set(-0.55, 2.51, 1.75);
  upperGroup.add(soffitGlow);

  // Slim bronze structural columns supporting rear corner
  const colGeo = track(new THREE.BoxGeometry(0.11, 2.25, 0.11));
  const colPositions: Array<[number, number]> = [
    [-3.45, 0.56],
    [1.95, 0.56],
    [4.45, -0.45],
  ];
  for (const [cx, cz] of colPositions) {
    const col = new THREE.Mesh(colGeo, bronzeMetalMat);
    col.position.set(cx, 1.44, cz);
    col.castShadow = true;
    architectureRoot.add(col);
  }

  // Frameless glass terrace balustrade on cantilevered front & left edge
  const railFrontGeo = track(new THREE.PlaneGeometry(5.2, 0.72));
  const railFront = new THREE.Mesh(railFrontGeo, balustradeGlassMat);
  railFront.position.set(-1.5, 3.18, 2.02);
  railFront.renderOrder = 3;
  upperGroup.add(railFront);

  const railCapFrontGeo = track(new THREE.BoxGeometry(5.24, 0.035, 0.045));
  const railCapFront = new THREE.Mesh(railCapFrontGeo, bronzeMetalMat);
  railCapFront.position.set(-1.5, 3.55, 2.02);
  upperGroup.add(railCapFront);

  const railLeftGeo = track(new THREE.PlaneGeometry(3.9, 0.72));
  const railLeft = new THREE.Mesh(railLeftGeo, balustradeGlassMat);
  railLeft.rotation.y = Math.PI / 2;
  railLeft.position.set(-4.08, 3.18, 0.08);
  railLeft.renderOrder = 3;
  upperGroup.add(railLeft);

  const railCapLeftGeo = track(new THREE.BoxGeometry(0.045, 0.035, 3.94));
  const railCapLeft = new THREE.Mesh(railCapLeftGeo, bronzeMetalMat);
  railCapLeft.position.set(-4.08, 3.55, 0.08);
  upperGroup.add(railCapLeft);

  // Upper Penthouse / Studio Volume (Right Side)
  const upperVolumeWallGeo = track(createBeveledSlab(4.6, 3.6, 2.05, 0.02));
  const upperVolumeWall = new THREE.Mesh(upperVolumeWallGeo, concreteMat);
  upperVolumeWall.position.set(2.35, 3.82, -1.35);
  upperVolumeWall.castShadow = true;
  upperVolumeWall.receiveShadow = true;
  upperGroup.add(upperVolumeWall);

  // Recessed glazed penthouse opening (carved appearance via protruding frame + inner warm pane)
  const upperInteriorGlowGeo = track(new THREE.PlaneGeometry(3.4, 1.52));
  const upperInteriorGlow = new THREE.Mesh(upperInteriorGlowGeo, warmGlowMat);
  upperInteriorGlow.position.set(1.7, 3.82, 0.46);
  upperGroup.add(upperInteriorGlow);

  const upperGlassGeo = track(new THREE.PlaneGeometry(3.75, 1.65));
  const upperGlass = new THREE.Mesh(upperGlassGeo, glassMat);
  upperGlass.position.set(1.7, 3.82, 0.56);
  upperGlass.renderOrder = 2;
  upperGroup.add(upperGlass);

  const upperMullionGeo = track(new THREE.BoxGeometry(0.05, 1.68, 0.07));
  for (let m = 0; m < 4; m++) {
    const um = new THREE.Mesh(upperMullionGeo, bronzeMetalMat);
    um.position.set(-0.05 + m * 1.15, 3.82, 0.57);
    upperGroup.add(um);
  }

  // Sleek cantilevered flat roofline canopy
  const roofCanopyGeo = track(createBeveledSlab(6.4, 4.9, 0.2, 0.03));
  const roofCanopy = new THREE.Mesh(roofCanopyGeo, concreteMat);
  roofCanopy.position.set(1.65, 4.95, -0.75);
  roofCanopy.castShadow = true;
  roofCanopy.receiveShadow = true;
  upperGroup.add(roofCanopy);

  // Cedar fascia soffit under top roof overhang
  const upperSoffitGeo = track(new THREE.BoxGeometry(6.0, 0.04, 4.5));
  const upperSoffit = new THREE.Mesh(upperSoffitGeo, cedarMat);
  upperSoffit.position.set(1.65, 4.83, -0.75);
  upperGroup.add(upperSoffit);

  // Warm upper cove light strip
  const upperCoveGeo = track(new THREE.BoxGeometry(5.2, 0.035, 0.06));
  const upperCove = new THREE.Mesh(upperCoveGeo, coveStripMat);
  upperCove.position.set(1.65, 4.82, 1.35);
  upperGroup.add(upperCove);

  // --- 7. Secondary Guest Pavilion Wing (Right Foreground Accent) ---
  const guestBaseGeo = track(createBeveledSlab(3.2, 3.4, 1.85, 0.03));
  const guestBase = new THREE.Mesh(guestBaseGeo, concreteMat);
  guestBase.position.set(4.9, 1.08, 0.75);
  guestBase.castShadow = true;
  guestBase.receiveShadow = true;
  architectureRoot.add(guestBase);

  const guestWindowGeo = track(new THREE.PlaneGeometry(1.9, 1.1));
  const guestWindowGlow = new THREE.Mesh(guestWindowGeo, warmGlowMat);
  guestWindowGlow.rotation.y = -Math.PI / 2;
  guestWindowGlow.position.set(3.29, 1.25, 0.75);
  architectureRoot.add(guestWindowGlow);

  const guestRoofGeo = track(createBeveledSlab(3.7, 3.9, 0.16, 0.025));
  const guestRoof = new THREE.Mesh(guestRoofGeo, darkConcreteMat);
  guestRoof.position.set(4.9, 2.08, 0.75);
  guestRoof.castShadow = true;
  architectureRoot.add(guestRoof);

  // --- 8. Minimalist Architectural Planters & Courtyard Trees ---
  const planterGeo = track(createBeveledSlab(1.8, 0.9, 0.38, 0.02));
  const planter = new THREE.Mesh(planterGeo, darkConcreteMat);
  planter.position.set(-4.7, 0.35, 1.8);
  planter.castShadow = true;
  planter.receiveShadow = true;
  architectureRoot.add(planter);

  // Stylized sculpted olive/cypress foliage cluster inside planter
  const trunkGeo = track(new THREE.CylinderGeometry(0.04, 0.06, 1.1, 8));
  const trunk = new THREE.Mesh(trunkGeo, darkConcreteMat);
  trunk.position.set(-4.7, 0.95, 1.8);
  trunk.castShadow = true;
  architectureRoot.add(trunk);

  const canopyGeo = track(new THREE.IcosahedronGeometry(0.42, 1));
  const canopyOffsets: Array<[number, number, number, number]> = [
    [-4.7, 1.55, 1.8, 1.0],
    [-4.95, 1.38, 1.72, 0.76],
    [-4.45, 1.42, 1.9, 0.72],
  ];
  for (const [fx, fy, fz, scale] of canopyOffsets) {
    const foliage = new THREE.Mesh(canopyGeo, foliageMat);
    foliage.position.set(fx, fy, fz);
    foliage.scale.set(scale * 1.15, scale * 0.85, scale);
    foliage.castShadow = true;
    architectureRoot.add(foliage);
  }

  // Warm architectural pathway bollard lights along pool edge
  const bollardPostGeo = track(new THREE.BoxGeometry(0.08, 0.48, 0.08));
  const bollardHeadGeo = track(new THREE.BoxGeometry(0.09, 0.07, 0.09));
  const bollardPositions: Array<[number, number]> = [
    [-4.4, 3.65],
    [-1.4, 4.15],
    [2.1, 4.15],
  ];
  for (const [bx, bz] of bollardPositions) {
    const post = new THREE.Mesh(bollardPostGeo, bronzeMetalMat);
    post.position.set(bx, 0.4, bz);
    post.castShadow = true;
    architectureRoot.add(post);

    const head = new THREE.Mesh(bollardHeadGeo, coveStripMat);
    head.position.set(bx, 0.62, bz);
    architectureRoot.add(head);
  }

  const update = (duskMix: number, elapsed: number) => {
    // 1. Sky & Fog interpolation
    skyMat.uniforms.uHorizonColor.value.copy(_dayHorizon).lerp(_duskHorizon, duskMix);
    skyMat.uniforms.uZenithColor.value.copy(_dayZenith).lerp(_duskZenith, duskMix);
    skyMat.uniforms.uDuskMix.value = duskMix;

    fog.color.copy(_dayFog).lerp(_duskFog, duskMix);
    fog.density = THREE.MathUtils.lerp(0.019, 0.025, duskMix);
    (scene.background as THREE.Color).copy(fog.color);

    // 2. Key Sun / Twilight Rig
    keyLight.color.copy(_daySunColor).lerp(_duskSunColor, duskMix);
    keyLight.intensity = THREE.MathUtils.lerp(2.25, 0.95, duskMix);
    keyLight.position.set(
      THREE.MathUtils.lerp(14, -10, duskMix),
      THREE.MathUtils.lerp(16, 6.5, duskMix),
      THREE.MathUtils.lerp(11, 13, duskMix)
    );

    hemiLight.color.copy(_dayHemiSky).lerp(_duskHemiSky, duskMix);
    hemiLight.groundColor.copy(_dayHemiGround).lerp(_duskHemiGround, duskMix);
    hemiLight.intensity = THREE.MathUtils.lerp(0.85, 0.42, duskMix);

    rimLight.intensity = THREE.MathUtils.lerp(0.6, 0.85, duskMix);

    // 3. Warm Recessed Interior Glow & Pool Tone
    const interiorIntensity = THREE.MathUtils.lerp(0.25, 3.6, duskMix);
    interiorLightA.intensity = interiorIntensity;
    interiorLightB.intensity = interiorIntensity * 1.05;
    interiorLightC.intensity = interiorIntensity * 0.85;

    warmGlowMat.emissive.copy(_dayWindowEmissive).lerp(_duskWindowEmissive, duskMix);
    warmGlowMat.emissiveIntensity = THREE.MathUtils.lerp(0.45, 2.35, duskMix);
    coveStripMat.emissiveIntensity = THREE.MathUtils.lerp(0.35, 2.6, duskMix);

    poolWaterMat.color.copy(_dayPoolColor).lerp(_duskPoolColor, duskMix);

    // Subtle calm water ripple drift & poetic architectural breathing motion
    textures.waterNormalMap.offset.x = elapsed * 0.012;
    textures.waterNormalMap.offset.y = Math.sin(elapsed * 0.25) * 0.018;

    // Gentle floating/breathing motion on upper cantilevered roof plane & entire cluster drift
    upperGroup.position.y = Math.sin(elapsed * 0.65) * 0.028;
    architectureRoot.position.y = Math.sin(elapsed * 0.45) * 0.018;
  };

  const dispose = () => {
    textures.dispose();
    for (const item of disposables) {
      item.dispose();
    }
  };

  return {
    scene,
    architectureRoot,
    update,
    dispose,
  };
}
