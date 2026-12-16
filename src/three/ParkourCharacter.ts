import * as THREE from 'three';
import type { ParkourAction } from './courseTrajectory';
import type { ProceduralTextureSet } from './proceduralTextures';

interface LoftProfile {
  y: number;
  rx: number;
  rz: number;
  ox?: number;
  oz?: number;
  ao?: number; // 0..1 vertex ambient occlusion brightness
}

function createLoftedGeometry(
  profiles: LoftProfile[],
  radialSegments = 20,
  capBottom = true,
  capTop = true,
): THREE.BufferGeometry {
  const rings = profiles.length;
  const cols = radialSegments + 1;
  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r < rings; r++) {
    const p = profiles[r];
    const v = r / Math.max(1, rings - 1);
    const ox = p.ox ?? 0;
    const oz = p.oz ?? 0;
    const ao = p.ao ?? 1.0;

    for (let c = 0; c < cols; c++) {
      const u = c / radialSegments;
      const theta = u * Math.PI * 2;
      const x = ox + Math.cos(theta) * p.rx;
      const z = oz + Math.sin(theta) * p.rz;

      positions.push(x, p.y, z);
      uvs.push(u, v);
      colors.push(ao, ao, ao);
    }
  }

  for (let r = 0; r < rings - 1; r++) {
    for (let c = 0; c < radialSegments; c++) {
      const a = r * cols + c;
      const b = (r + 1) * cols + c;
      const d = (r + 1) * cols + (c + 1);
      const e = r * cols + (c + 1);
      indices.push(a, b, e);
      indices.push(b, d, e);
    }
  }

  if (capBottom && profiles[0].rx > 0.001) {
    const centerIdx = positions.length / 3;
    const p0 = profiles[0];
    positions.push(p0.ox ?? 0, p0.y, p0.oz ?? 0);
    uvs.push(0.5, 0);
    const ao = p0.ao ?? 0.8;
    colors.push(ao, ao, ao);
    for (let c = 0; c < radialSegments; c++) {
      indices.push(centerIdx, c + 1, c);
    }
  }

  if (capTop && profiles[rings - 1].rx > 0.001) {
    const centerIdx = positions.length / 3;
    const pLast = profiles[rings - 1];
    const base = (rings - 1) * cols;
    positions.push(pLast.ox ?? 0, pLast.y, pLast.oz ?? 0);
    uvs.push(0.5, 1);
    const ao = pLast.ao ?? 0.8;
    colors.push(ao, ao, ao);
    for (let c = 0; c < radialSegments; c++) {
      indices.push(centerIdx, base + c, base + c + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

interface JointRig {
  pelvis: THREE.Group;
  spine: THREE.Group;
  chest: THREE.Group;
  neck: THREE.Group;
  head: THREE.Group;
  leftEye: THREE.Mesh;
  rightEye: THREE.Mesh;
  scarfAnchor: THREE.Group;
  hangingStrap: THREE.Group;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  leftWrist: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
  rightWrist: THREE.Group;
  leftHip: THREE.Group;
  leftKnee: THREE.Group;
  leftKneePad: THREE.Group;
  leftAnkle: THREE.Group;
  rightHip: THREE.Group;
  rightKnee: THREE.Group;
  rightKneePad: THREE.Group;
  rightAnkle: THREE.Group;
}

export class ParkourCharacter {
  public readonly root = new THREE.Group();
  public readonly contactShadow: THREE.Mesh;
  private readonly bodyPivot = new THREE.Group();
  private readonly joints: JointRig;
  private readonly scarfGeo: THREE.BufferGeometry;
  private readonly scarfRestLen = 0.88;
  private readonly scarfSegsX = 18;
  private readonly scarfSegsY = 4;

  private readonly materials: THREE.Material[] = [];
  private readonly geometries: THREE.BufferGeometry[] = [];

  private stridePhase = 0;
  private lastArcDist = 0;
  private idleTime = 0;
  private currentYaw = Math.PI;
  private smoothedSpeed = 0;
  private prevY = 2.0;
  private landingCompression = 0;
  private wasAirborne = false;
  private blinkTimer = 2.4;

  constructor(textures: ProceduralTextureSet) {
    this.root.add(this.bodyPivot);

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      this.geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      this.materials.push(m);
      return m;
    };

    // Calibrated PBR Material Palette matching reference image
    const techwearFabric = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x20232a,
        map: textures.techwearAlbedo,
        bumpMap: textures.techwearBump,
        bumpScale: 0.008,
        roughness: 0.78,
        metalness: 0.06,
        sheen: 0.45,
        sheenRoughness: 0.68,
        sheenColor: new THREE.Color(0x454a57),
        vertexColors: true,
      }),
    );

    const compressionMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x13151a,
        roughness: 0.56,
        metalness: 0.14,
        vertexColors: true,
      }),
    );

    const armorShellMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x282b33,
        roughness: 0.36,
        metalness: 0.35,
        clearcoat: 0.25,
        clearcoatRoughness: 0.4,
      }),
    );

    const helmetShellMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x191b20,
        roughness: 0.32,
        metalness: 0.18,
        clearcoat: 0.58,
        clearcoatRoughness: 0.24,
      }),
    );

    const visorGlassMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x060709,
        roughness: 0.07,
        metalness: 0.2,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
      }),
    );

    const vibrantOrangeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf4681c,
        roughness: 0.46,
        metalness: 0.08,
      }),
    );

    const glowingOrangeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xff8c38,
        roughness: 0.15,
        metalness: 0.05,
        emissive: 0xff6b16,
        emissiveIntensity: 2.1,
      }),
    );

    const scarfClothMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map: textures.scarfAlbedo,
        roughness: 0.72,
        metalness: 0.04,
        sheen: 0.55,
        sheenRoughness: 0.65,
        sheenColor: new THREE.Color(0xff9a52),
        side: THREE.DoubleSide,
      }),
    );

    const brushedBuckleMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc2c8d1,
        roughness: 0.22,
        metalness: 0.92,
      }),
    );

    const shoeMidsoleMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe8e5dd,
        roughness: 0.62,
        metalness: 0.04,
      }),
    );

    const makeMesh = (geo: THREE.BufferGeometry, mat: THREE.Material) => {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };

    // Soft contact shadow grounded under character
    const shadowGeo = trackGeo(new THREE.PlaneGeometry(1.18, 1.18));
    const shadowMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        depthWrite: false,
        opacity: 0.56,
      }),
    );
    this.contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    this.contactShadow.rotation.x = -Math.PI / 2;
    this.contactShadow.position.y = 0.025;
    this.root.add(this.contactShadow);

    // =========================================================================
    // PELVIS, WAIST BELT & HANGING ORANGE STRAP (1.84m athletic human rig)
    // =========================================================================
    const pelvis = new THREE.Group();
    pelvis.position.set(0, 0.96, 0);
    this.bodyPivot.add(pelvis);

    const pelvisGeo = trackGeo(
      createLoftedGeometry(
        [
          { y: -0.10, rx: 0.145, rz: 0.11, ao: 0.65 },
          { y: -0.02, rx: 0.158, rz: 0.118, ao: 0.85 },
          { y: 0.06, rx: 0.148, rz: 0.11, ao: 0.95 },
          { y: 0.12, rx: 0.135, rz: 0.102, ao: 0.82 },
        ],
        22,
      ),
    );
    pelvis.add(makeMesh(pelvisGeo, techwearFabric));

    // Tactical Waist Belt + Metallic Buckle
    const beltGeo = trackGeo(
      createLoftedGeometry(
        [
          { y: 0.055, rx: 0.154, rz: 0.116, ao: 0.85 },
          { y: 0.105, rx: 0.156, rz: 0.118, ao: 0.95 },
        ],
        24,
        false,
        false,
      ),
    );
    pelvis.add(makeMesh(beltGeo, armorShellMat));

    const buckleBase = makeMesh(trackGeo(new THREE.BoxGeometry(0.068, 0.056, 0.026)), brushedBuckleMat);
    buckleBase.position.set(0, 0.08, 0.116);
    pelvis.add(buckleBase);

    const buckleCenter = makeMesh(trackGeo(new THREE.BoxGeometry(0.022, 0.044, 0.03)), armorShellMat);
    buckleCenter.position.set(0, 0.08, 0.119);
    pelvis.add(buckleCenter);

    // Belt keeper loops
    [-0.085, 0.085].forEach((lx) => {
      const loop = makeMesh(trackGeo(new THREE.BoxGeometry(0.018, 0.062, 0.024)), vibrantOrangeMat);
      loop.position.set(lx, 0.08, 0.102);
      pelvis.add(loop);
    });

    // Signature Hanging Orange Utility Loop on Right Hip (matches reference)
    const hangingStrap = new THREE.Group();
    hangingStrap.position.set(0.11, 0.07, 0.05);
    pelvis.add(hangingStrap);
    const strapCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, 0.01, 0.04),
      new THREE.Vector3(0.07, -0.14, 0.02),
      new THREE.Vector3(0.06, -0.24, -0.05),
      new THREE.Vector3(0.01, -0.12, -0.11),
      new THREE.Vector3(-0.01, 0.01, -0.08),
    ]);
    const strapMesh = makeMesh(trackGeo(new THREE.TubeGeometry(strapCurve, 22, 0.011, 8, false)), vibrantOrangeMat);
    hangingStrap.add(strapMesh);

    // =========================================================================
    // SPINE, CHEST, TECHWEAR HOODIE, SLING STRAP & CHEST EMBLEM
    // =========================================================================
    const spine = new THREE.Group();
    spine.position.set(0, 0.10, 0);
    pelvis.add(spine);

    const abdomenGeo = trackGeo(
      createLoftedGeometry(
        [
          { y: -0.02, rx: 0.132, rz: 0.098, ao: 0.72 },
          { y: 0.08, rx: 0.138, rz: 0.102, ao: 0.9 },
          { y: 0.19, rx: 0.155, rz: 0.114, ao: 0.96 },
        ],
        22,
      ),
    );
    spine.add(makeMesh(abdomenGeo, techwearFabric));

    // Orange center jacket zipper down lower torso
    const frontZipper = makeMesh(trackGeo(new THREE.BoxGeometry(0.016, 0.22, 0.018)), vibrantOrangeMat);
    frontZipper.position.set(0, 0.09, 0.102);
    spine.add(frontZipper);

    const chest = new THREE.Group();
    chest.position.set(0, 0.18, 0);
    spine.add(chest);

    // Sculpted V-Taper Athletic Hoodie Torso
    const chestGeo = trackGeo(
      createLoftedGeometry(
        [
          { y: -0.03, rx: 0.148, rz: 0.11, ao: 0.85 },
          { y: 0.09, rx: 0.182, rz: 0.126, oz: 0.008, ao: 1.0 },
          { y: 0.20, rx: 0.192, rz: 0.128, oz: 0.004, ao: 1.0 },
          { y: 0.27, rx: 0.145, rz: 0.105, ao: 0.85 },
          { y: 0.31, rx: 0.092, rz: 0.085, ao: 0.72 },
        ],
        24,
      ),
    );
    chest.add(makeMesh(chestGeo, techwearFabric));

    // Continuation of front orange zipper
    const upperZip = makeMesh(trackGeo(new THREE.BoxGeometry(0.015, 0.14, 0.018)), vibrantOrangeMat);
    upperZip.position.set(0, 0.055, 0.116);
    upperZip.rotation.x = -0.14;
    chest.add(upperZip);

    // Diagonal Orange Chest Emblem (/// three slanted bars on right pectoral)
    for (let i = 0; i < 3; i++) {
      const bar = makeMesh(trackGeo(new THREE.BoxGeometry(0.01, 0.032, 0.012)), vibrantOrangeMat);
      bar.position.set(0.068 + i * 0.018, 0.185, 0.122);
      bar.rotation.z = -0.35;
      bar.rotation.y = 0.22;
      chest.add(bar);
    }

    // Crossbody Tactical Sling Strap (from left shoulder to right lower torso)
    const slingCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.11, 0.26, 0.06),
      new THREE.Vector3(-0.04, 0.16, 0.132),
      new THREE.Vector3(0.06, 0.05, 0.13),
      new THREE.Vector3(0.155, -0.04, 0.05),
      new THREE.Vector3(0.11, -0.08, -0.09),
      new THREE.Vector3(-0.04, 0.08, -0.128),
      new THREE.Vector3(-0.11, 0.24, -0.06),
    ]);
    const slingMesh = makeMesh(trackGeo(new THREE.TubeGeometry(slingCurve, 36, 0.02, 8, true)), armorShellMat);
    slingMesh.scale.set(1, 1, 0.96);
    chest.add(slingMesh);

    // Brushed metallic chest sling buckle
    const slingBuckle = makeMesh(trackGeo(new THREE.BoxGeometry(0.052, 0.038, 0.026)), brushedBuckleMat);
    slingBuckle.position.set(-0.065, 0.195, 0.128);
    slingBuckle.rotation.set(-0.2, -0.22, -0.68);
    chest.add(slingBuckle);

    const slingOrangeKeeper = makeMesh(trackGeo(new THREE.BoxGeometry(0.022, 0.032, 0.026)), vibrantOrangeMat);
    slingOrangeKeeper.position.set(0.085, 0.028, 0.126);
    slingOrangeKeeper.rotation.z = -0.7;
    chest.add(slingOrangeKeeper);

    // Layered Charcoal Techwear Hood Draped at Back of Neck
    const hoodDrapeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.11, 0.27, 0.05),
      new THREE.Vector3(-0.135, 0.28, -0.04),
      new THREE.Vector3(0, 0.265, -0.145),
      new THREE.Vector3(0.135, 0.28, -0.04),
      new THREE.Vector3(0.11, 0.27, 0.05),
    ]);
    const hoodMesh = makeMesh(trackGeo(new THREE.TubeGeometry(hoodDrapeCurve, 26, 0.044, 12, false)), techwearFabric);
    chest.add(hoodMesh);

    // Thick Woven Orange Neck Cowl
    const cowlCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.30, 0.095),
      new THREE.Vector3(0.105, 0.31, 0.03),
      new THREE.Vector3(0.09, 0.315, -0.08),
      new THREE.Vector3(0, 0.31, -0.11),
      new THREE.Vector3(-0.09, 0.315, -0.08),
      new THREE.Vector3(-0.105, 0.31, 0.03),
    ]);
    const cowlMesh = makeMesh(trackGeo(new THREE.TubeGeometry(cowlCurve, 28, 0.038, 12, true)), vibrantOrangeMat);
    chest.add(cowlMesh);

    // =========================================================================
    // FLOWING DEFORMABLE ORANGE SCARF TAIL (continuous multi-segment cloth mesh)
    // =========================================================================
    const scarfAnchor = new THREE.Group();
    scarfAnchor.position.set(0.06, 0.295, -0.105);
    chest.add(scarfAnchor);

    this.scarfGeo = trackGeo(new THREE.BufferGeometry());
    const cols = this.scarfSegsX + 1;
    const rows = this.scarfSegsY + 1;
    const scarfPos = new Float32Array(cols * rows * 3);
    const scarfUvs = new Float32Array(cols * rows * 2);
    const scarfIdx: number[] = [];

    for (let ix = 0; ix < cols; ix++) {
      const u = ix / this.scarfSegsX;
      for (let iy = 0; iy < rows; iy++) {
        const v = iy / this.scarfSegsY;
        const idx = ix * rows + iy;
        scarfUvs[idx * 2] = u;
        scarfUvs[idx * 2 + 1] = v;
      }
    }
    for (let ix = 0; ix < this.scarfSegsX; ix++) {
      for (let iy = 0; iy < this.scarfSegsY; iy++) {
        const a = ix * rows + iy;
        const b = (ix + 1) * rows + iy;
        const c = (ix + 1) * rows + (iy + 1);
        const d = ix * rows + (iy + 1);
        scarfIdx.push(a, b, d);
        scarfIdx.push(b, c, d);
      }
    }
    this.scarfGeo.setAttribute('position', new THREE.BufferAttribute(scarfPos, 3));
    this.scarfGeo.setAttribute('uv', new THREE.BufferAttribute(scarfUvs, 2));
    this.scarfGeo.setIndex(scarfIdx);
    const scarfMesh = makeMesh(this.scarfGeo, scarfClothMat);
    scarfMesh.frustumCulled = false;
    scarfAnchor.add(scarfMesh);

    // =========================================================================
    // NECK, SIGNATURE HELMET, EAR MODULES & EXPRESSIVE ORANGE VISOR
    // =========================================================================
    const neck = new THREE.Group();
    neck.position.set(0, 0.30, 0.0);
    chest.add(neck);

    const neckMesh = makeMesh(
      trackGeo(
        createLoftedGeometry(
          [
            { y: -0.02, rx: 0.068, rz: 0.068, ao: 0.65 },
            { y: 0.08, rx: 0.058, rz: 0.06, ao: 0.75 },
          ],
          16,
        ),
      ),
      compressionMat,
    );
    neck.add(neckMesh);

    const head = new THREE.Group();
    head.position.set(0, 0.07, 0.01);
    neck.add(head);

    // Main Satin-Black Sculpted Helmet Shell
    const helmetDome = makeMesh(trackGeo(new THREE.SphereGeometry(0.148, 36, 28)), helmetShellMat);
    helmetDome.position.set(0, 0.135, -0.005);
    helmetDome.scale.set(0.98, 1.03, 1.06);
    head.add(helmetDome);

    // Recessed Glossy Piano-Black Curved Faceplate Visor
    const visorPlate = makeMesh(trackGeo(new THREE.SphereGeometry(0.146, 32, 24)), visorGlassMat);
    visorPlate.position.set(0, 0.128, 0.016);
    visorPlate.scale.set(0.92, 0.94, 0.99);
    head.add(visorPlate);

    // Molded Brow Seam Frame separating helmet shell & visor
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.132, 0.14, 0.03),
      new THREE.Vector3(-0.095, 0.195, 0.115),
      new THREE.Vector3(0, 0.212, 0.146),
      new THREE.Vector3(0.095, 0.195, 0.115),
      new THREE.Vector3(0.132, 0.14, 0.03),
    ]);
    const browTrim = makeMesh(trackGeo(new THREE.TubeGeometry(browCurve, 28, 0.0085, 8, false)), armorShellMat);
    head.add(browTrim);

    // Signature Circular Ear Pods with Glowing Orange Perimeter Halo (Left & Right)
    [-1, 1].forEach((side) => {
      const earGroup = new THREE.Group();
      earGroup.position.set(side * 0.142, 0.132, -0.008);
      earGroup.rotation.z = side * (Math.PI / 2);
      head.add(earGroup);

      // Lathe chamfered ear-cup profile
      const earLathePts = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.056, 0.0),
        new THREE.Vector2(0.058, 0.018),
        new THREE.Vector2(0.048, 0.032),
        new THREE.Vector2(0.0, 0.034),
      ];
      const earCup = makeMesh(trackGeo(new THREE.LatheGeometry(earLathePts, 24)), helmetShellMat);
      earCup.position.y = -0.012;
      earGroup.add(earCup);

      const earGlowRing = makeMesh(
        trackGeo(new THREE.TorusGeometry(0.052, 0.0055, 10, 28)),
        glowingOrangeMat,
      );
      earGlowRing.rotation.x = Math.PI / 2;
      earGlowRing.position.y = 0.012;
      earGroup.add(earGlowRing);
    });

    // Expressive Glowing Orange Crescent Eyes inside the Visor
    const buildVisorEye = (side: -1 | 1) => {
      const eyeCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-0.025, -0.008, -0.008),
        new THREE.Vector3(0, 0.016, 0.004),
        new THREE.Vector3(0.025, -0.008, -0.008),
      );
      const eyeMesh = new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(eyeCurve, 16, 0.0068, 8, false)),
        glowingOrangeMat,
      );
      eyeMesh.position.set(side * 0.048, 0.136, 0.151);
      eyeMesh.rotation.y = side * 0.28;
      head.add(eyeMesh);
      return eyeMesh;
    };
    const leftEye = buildVisorEye(-1);
    const rightEye = buildVisorEye(1);

    // =========================================================================
    // ARTICULATED ARMS, SHOULDER ARMOR, ROLLED SLEEVES & DETAILED GLOVES
    // =========================================================================
    const buildArm = (side: -1 | 1) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.195, 0.225, 0.0);
      chest.add(shoulder);

      // Ergonomic Sculpted Shoulder Armor Pad (deltoid shell)
      const padGeo = trackGeo(
        new THREE.SphereGeometry(0.082, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
      );
      const padMesh = makeMesh(padGeo, armorShellMat);
      padMesh.scale.set(1.02, 1.15, 0.96);
      padMesh.rotation.z = -side * 0.42;
      padMesh.position.set(side * 0.018, 0.012, 0);
      shoulder.add(padMesh);

      // Orange shoulder seam accent bar
      const shoulderAccent = makeMesh(trackGeo(new THREE.BoxGeometry(0.042, 0.014, 0.046)), vibrantOrangeMat);
      shoulderAccent.position.set(-side * 0.015, 0.068, 0.005);
      shoulderAccent.rotation.z = side * 0.35;
      shoulder.add(shoulderAccent);

      // Lofted Techwear Hoodie Upper Sleeve (overlaps cleanly under shoulder pad)
      const upperSleeveGeo = trackGeo(
        createLoftedGeometry(
          [
            { y: -0.28, rx: 0.056, rz: 0.056, ao: 0.8 },
            { y: -0.22, rx: 0.064, rz: 0.064, ao: 0.92 },
            { y: -0.10, rx: 0.072, rz: 0.068, ao: 0.98 },
            { y: 0.01, rx: 0.068, rz: 0.064, ao: 0.78 },
          ],
          18,
        ),
      );
      shoulder.add(makeMesh(upperSleeveGeo, techwearFabric));

      // Vertical orange sleeve stripe
      const sleeveStripe = makeMesh(trackGeo(new THREE.BoxGeometry(0.012, 0.18, 0.014)), vibrantOrangeMat);
      sleeveStripe.position.set(side * 0.064, -0.14, 0.008);
      shoulder.add(sleeveStripe);

      const elbow = new THREE.Group();
      elbow.position.set(0, -0.27, 0);
      shoulder.add(elbow);

      // Rolled Upper-Forearm Fabric Sleeve Cuff (hides elbow seam organically!)
      const rolledCuffGeo = trackGeo(
        createLoftedGeometry(
          [
            { y: -0.115, rx: 0.056, rz: 0.056, ao: 0.72 },
            { y: -0.095, rx: 0.065, rz: 0.065, ao: 0.98 },
            { y: -0.02, rx: 0.062, rz: 0.06, ao: 0.95 },
            { y: 0.035, rx: 0.058, rz: 0.058, ao: 0.82 },
          ],
          18,
        ),
      );
      elbow.add(makeMesh(rolledCuffGeo, techwearFabric));

      const cuffOrangeTag = makeMesh(trackGeo(new THREE.BoxGeometry(0.014, 0.026, 0.016)), vibrantOrangeMat);
      cuffOrangeTag.position.set(side * 0.058, -0.092, 0.012);
      elbow.add(cuffOrangeTag);

      // Tight Matte-Black Compression Undersleeve down to wrist
      const forearmGeo = trackGeo(
        createLoftedGeometry(
          [
            { y: -0.255, rx: 0.034, rz: 0.032, ao: 0.78 },
            { y: -0.18, rx: 0.040, rz: 0.038, ao: 0.94 },
            { y: -0.08, rx: 0.048, rz: 0.046, ao: 0.75 },
          ],
          16,
        ),
      );
      elbow.add(makeMesh(forearmGeo, compressionMat));

      // Tactical Wrist & Detailed Articulated Glove
      const wrist = new THREE.Group();
      wrist.position.set(0, -0.255, 0);
      elbow.add(wrist);

      // Orange-trimmed glove wrist strap
      const wristStrap = makeMesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.041, 0.03, 16)), armorShellMat);
      wristStrap.position.y = 0.006;
      wrist.add(wristStrap);

      const wristOrange = makeMesh(trackGeo(new THREE.TorusGeometry(0.039, 0.0055, 8, 20)), vibrantOrangeMat);
      wristOrange.rotation.x = Math.PI / 2;
      wristOrange.position.y = 0.02;
      wrist.add(wristOrange);

      // Sculpted Palm & Dorsal Glove Armor
      const palm = makeMesh(trackGeo(new THREE.BoxGeometry(0.046, 0.072, 0.068)), armorShellMat);
      palm.position.set(-side * 0.004, -0.042, 0.006);
      wrist.add(palm);

      const dorsalOrange = makeMesh(trackGeo(new THREE.BoxGeometry(0.014, 0.038, 0.034)), vibrantOrangeMat);
      dorsalOrange.position.set(side * 0.02, -0.04, 0.008);
      wrist.add(dorsalOrange);

      // Articulated Curled Fingers (4 fingers + thumb)
      for (let f = 0; f < 4; f++) {
        const zOff = 0.024 - f * 0.016;
        const fingerProx = makeMesh(trackGeo(new THREE.CapsuleGeometry(0.009, 0.024, 6, 8)), compressionMat);
        fingerProx.position.set(side * 0.004, -0.086, zOff);
        fingerProx.rotation.z = side * 0.45;
        wrist.add(fingerProx);

        const fingerDist = makeMesh(trackGeo(new THREE.CapsuleGeometry(0.008, 0.02, 6, 8)), armorShellMat);
        fingerDist.position.set(-side * 0.016, -0.098, zOff);
        fingerDist.rotation.z = side * 1.15;
        wrist.add(fingerDist);
      }

      const thumb = makeMesh(trackGeo(new THREE.CapsuleGeometry(0.01, 0.028, 6, 8)), armorShellMat);
      thumb.position.set(-side * 0.024, -0.056, 0.038);
      thumb.rotation.set(0.5, 0, -side * 0.35);
      wrist.add(thumb);

      return { shoulder, elbow, wrist };
    };

    const leftArm = buildArm(-1);
    const rightArm = buildArm(1);

    // =========================================================================
    // ARTICULATED LEGS, CARGO POCKETS, KNEE PADS & CHUNKY TECHNICAL SNEAKERS
    // =========================================================================
    const buildLeg = (side: -1 | 1) => {
      const hip = new THREE.Group();
      hip.position.set(side * 0.105, -0.02, 0);
      pelvis.add(hip);

      // Sculpted Tapered Cargo Techwear Thigh
      const thighGeo = trackGeo(
        createLoftedGeometry(
          [
            { y: -0.43, rx: 0.068, rz: 0.072, ao: 0.78 },
            { y: -0.32, rx: 0.082, rz: 0.086, ao: 0.94 },
            { y: -0.16, rx: 0.096, rz: 0.102, ao: 1.0 },
            { y: -0.02, rx: 0.102, rz: 0.105, ao: 0.85 },
            { y: 0.06, rx: 0.09, rz: 0.092, ao: 0.72 },
          ],
          20,
        ),
      );
      hip.add(makeMesh(thighGeo, techwearFabric));

      // Outer Cargo Utility Pocket + Flap + Vertical Orange Accent
      const cargoPocket = new THREE.Group();
      cargoPocket.position.set(side * 0.092, -0.22, 0.008);
      cargoPocket.rotation.z = side * 0.06;
      hip.add(cargoPocket);

      const pocketBody = makeMesh(trackGeo(new THREE.BoxGeometry(0.038, 0.145, 0.105)), techwearFabric);
      cargoPocket.add(pocketBody);

      const pocketFlap = makeMesh(trackGeo(new THREE.BoxGeometry(0.043, 0.042, 0.11)), armorShellMat);
      pocketFlap.position.set(side * 0.002, 0.056, 0);
      cargoPocket.add(pocketFlap);

      const pocketStripe = makeMesh(trackGeo(new THREE.BoxGeometry(0.012, 0.095, 0.018)), vibrantOrangeMat);
      pocketStripe.position.set(side * 0.018, -0.015, 0.024);
      cargoPocket.add(pocketStripe);

      // Knee Pivot + Floating Half-Angle Articulated Knee Armor Pad
      const knee = new THREE.Group();
      knee.position.set(0, -0.42, 0);
      hip.add(knee);

      const kneePad = new THREE.Group();
      hip.add(kneePad);
      kneePad.position.set(0, -0.42, 0);

      // Beveled Hexagonal Knee Armor Plate
      const padShape = new THREE.Shape();
      padShape.moveTo(0, 0.068);
      padShape.lineTo(0.054, 0.036);
      padShape.lineTo(0.048, -0.044);
      padShape.lineTo(0, -0.072);
      padShape.lineTo(-0.048, -0.044);
      padShape.lineTo(-0.054, 0.036);
      padShape.closePath();
      const padGeo = trackGeo(
        new THREE.ExtrudeGeometry(padShape, {
          depth: 0.024,
          bevelEnabled: true,
          bevelThickness: 0.01,
          bevelSize: 0.008,
          bevelSegments: 3,
        }),
      );
      const padMesh = makeMesh(padGeo, armorShellMat);
      padMesh.position.set(0, 0, 0.062);
      kneePad.add(padMesh);

      const kneeStrap = makeMesh(
        trackGeo(new THREE.CylinderGeometry(0.074, 0.074, 0.032, 18)),
        compressionMat,
      );
      kneeStrap.position.set(0, 0, -0.004);
      kneePad.add(kneeStrap);

      // Tapered Jogger Calf + Ribbed Elastic Ankle Cuff + Compression Sock
      const calfGeo = trackGeo(
        createLoftedGeometry(
          [
            { y: -0.35, rx: 0.048, rz: 0.05, ao: 0.78 },
            { y: -0.29, rx: 0.058, rz: 0.062, ao: 0.92 },
            { y: -0.14, rx: 0.072, rz: 0.078, oz: -0.008, ao: 1.0 },
            { y: 0.02, rx: 0.068, rz: 0.072, ao: 0.85 },
          ],
          18,
        ),
      );
      knee.add(makeMesh(calfGeo, techwearFabric));

      // Ribbed elastic jogger cuff
      const ankleCuff = makeMesh(trackGeo(new THREE.TorusGeometry(0.048, 0.012, 10, 18)), armorShellMat);
      ankleCuff.rotation.x = Math.PI / 2;
      ankleCuff.position.y = -0.335;
      knee.add(ankleCuff);

      // Slim black athletic sock into sneaker
      const sockGeo = trackGeo(
        createLoftedGeometry(
          [
            { y: -0.45, rx: 0.038, rz: 0.042, ao: 0.72 },
            { y: -0.33, rx: 0.042, rz: 0.045, ao: 0.85 },
          ],
          16,
        ),
      );
      knee.add(makeMesh(sockGeo, compressionMat));

      // =======================================================================
      // CHUNKY SCULPTED TECHNICAL PARKOUR SNEAKER
      // =======================================================================
      const ankle = new THREE.Group();
      ankle.position.set(0, -0.44, 0);
      knee.add(ankle);

      // 1. Sculpted Off-White EVA Midsole Profile (Extruded side silhouette)
      const midsoleShape = new THREE.Shape();
      midsoleShape.moveTo(-0.088, -0.072); // heel bottom
      midsoleShape.lineTo(0.145, -0.072);  // forefoot bottom
      midsoleShape.lineTo(0.175, -0.042);  // toe rocker
      midsoleShape.lineTo(0.142, -0.022);  // toe bumper top
      midsoleShape.lineTo(0.025, -0.028);  // midfoot arch
      midsoleShape.lineTo(-0.065, -0.012); // heel rise
      midsoleShape.lineTo(-0.095, -0.036); // angular heel bevel
      midsoleShape.closePath();

      const midsoleGeo = trackGeo(
        new THREE.ExtrudeGeometry(midsoleShape, {
          depth: 0.102,
          bevelEnabled: true,
          bevelThickness: 0.01,
          bevelSize: 0.008,
          bevelSegments: 2,
        }),
      );
      midsoleGeo.rotateY(-Math.PI / 2);
      midsoleGeo.translate(0.051, 0, 0);
      ankle.add(makeMesh(midsoleGeo, shoeMidsoleMat));

      // 2. Vibrant Orange Outsole & Toe Cap Tread
      const toeCap = makeMesh(trackGeo(new THREE.BoxGeometry(0.108, 0.038, 0.075)), vibrantOrangeMat);
      toeCap.position.set(0, -0.064, 0.142);
      toeCap.rotation.x = -0.22;
      ankle.add(toeCap);

      const heelTread = makeMesh(trackGeo(new THREE.BoxGeometry(0.112, 0.024, 0.082)), vibrantOrangeMat);
      heelTread.position.set(0, -0.074, -0.045);
      ankle.add(heelTread);

      // 3. Matte-Black Paneled Upper & Padded Collar
      const upperMain = makeMesh(trackGeo(new THREE.CapsuleGeometry(0.048, 0.125, 8, 16)), armorShellMat);
      upperMain.rotation.x = Math.PI / 2;
      upperMain.scale.set(1.06, 1.0, 0.86);
      upperMain.position.set(0, -0.002, 0.045);
      ankle.add(upperMain);

      const collarRing = makeMesh(trackGeo(new THREE.TorusGeometry(0.048, 0.016, 10, 18)), techwearFabric);
      collarRing.rotation.x = Math.PI / 2 + 0.25;
      collarRing.position.set(0, 0.022, -0.006);
      ankle.add(collarRing);

      // 4. Tongue + Orange Pull Tabs (tongue & heel)
      const tongueTab = makeMesh(trackGeo(new THREE.BoxGeometry(0.032, 0.042, 0.012)), vibrantOrangeMat);
      tongueTab.position.set(0, 0.048, 0.055);
      tongueTab.rotation.x = -0.35;
      ankle.add(tongueTab);

      const heelTab = makeMesh(trackGeo(new THREE.BoxGeometry(0.022, 0.042, 0.014)), vibrantOrangeMat);
      heelTab.position.set(0, 0.045, -0.072);
      heelTab.rotation.x = 0.28;
      ankle.add(heelTab);

      // 5. Three Slanted Orange Quarter Stripes (///) on outer side of shoe
      for (let sIdx = 0; sIdx < 3; sIdx++) {
        const stripe = makeMesh(trackGeo(new THREE.BoxGeometry(0.008, 0.024, 0.009)), vibrantOrangeMat);
        stripe.position.set(side * 0.053, -0.002, 0.02 + sIdx * 0.016);
        stripe.rotation.x = 0.45;
        ankle.add(stripe);
      }

      return { hip, knee, kneePad, ankle };
    };

    const leftLeg = buildLeg(-1);
    const rightLeg = buildLeg(1);

    this.joints = {
      pelvis,
      spine,
      chest,
      neck,
      head,
      leftEye,
      rightEye,
      scarfAnchor,
      hangingStrap,
      leftShoulder: leftArm.shoulder,
      leftElbow: leftArm.elbow,
      leftWrist: leftArm.wrist,
      rightShoulder: rightArm.shoulder,
      rightElbow: rightArm.elbow,
      rightWrist: rightArm.wrist,
      leftHip: leftLeg.hip,
      leftKnee: leftLeg.knee,
      leftKneePad: leftLeg.kneePad,
      leftAnkle: leftLeg.ankle,
      rightHip: rightLeg.hip,
      rightKnee: rightLeg.knee,
      rightKneePad: rightLeg.kneePad,
      rightAnkle: rightLeg.ankle,
    };

    // Initialize scarf cloth geometry at rest
    this.updateScarfCloth(0.016, 0, 0, false);
  }

  private updateScarfCloth(dt: number, speed: number, verticalVel: number, isMoving: boolean): void {
    const posAttr = this.scarfGeo.getAttribute('position') as THREE.BufferAttribute;
    const rows = this.scarfSegsY + 1;
    const cols = this.scarfSegsX + 1;

    const waveFreq = isMoving ? 10.5 : 2.8;
    const waveAmp = isMoving ? 0.055 + Math.min(0.05, speed * 0.01) : 0.016;
    const droopBase = isMoving ? -0.08 - Math.min(0.18, verticalVel * 0.04) : -0.44;
    const sweepX = isMoving ? 0.08 : 0.34;

    for (let ix = 0; ix < cols; ix++) {
      const u = ix / this.scarfSegsX;
      // Width swells slightly then tapers sharply to an angled chevron tip
      const widthScale = u < 0.72 ? 0.065 + Math.sin(u * Math.PI) * 0.032 : Math.max(0.008, (1 - (u - 0.72) / 0.28) * 0.078);

      const waveY = Math.sin(this.idleTime * waveFreq - u * 5.2) * waveAmp * u;
      const waveX = Math.cos(this.idleTime * (waveFreq * 0.75) - u * 4.0) * (waveAmp * 0.75) * u;

      // Center spine curve trailing in -Z (backwards) and slightly -X
      const cx = sweepX * Math.pow(u, 1.35) + waveX;
      const cy = droopBase * Math.pow(u, 1.45) + waveY;
      const cz = -u * this.scarfRestLen;

      for (let iy = 0; iy < rows; iy++) {
        const v = iy / this.scarfSegsY - 0.5; // -0.5..+0.5
        // Angled cut at the tip matching the reference scarf diagonal tip!
        const tipBias = u > 0.72 ? (v * 0.08 * ((u - 0.72) / 0.28)) : 0;

        const px = cx + v * widthScale * 0.55;
        const py = cy + v * widthScale * 0.85;
        const pz = cz - tipBias;

        const idx = ix * rows + iy;
        posAttr.setXYZ(idx, px, py, pz);
      }
    }

    posAttr.needsUpdate = true;
    this.scarfGeo.computeVertexNormals();
  }

  public update(
    dt: number,
    worldPos: THREE.Vector3,
    groundY: number,
    targetYaw: number,
    targetRoll: number,
    arcDist: number,
    scrollVelocity: number,
    action: ParkourAction,
    onFootstep?: (intensity: number) => void,
  ): void {
    const safeDt = Math.min(dt, 0.05);
    this.idleTime += safeDt;

    const arcDelta = arcDist - this.lastArcDist;
    this.lastArcDist = arcDist;

    const absSpeed = Math.abs(scrollVelocity);
    this.smoothedSpeed = THREE.MathUtils.damp(this.smoothedSpeed, absSpeed, 10, safeDt);
    const isMoving = Math.abs(arcDelta) > 0.0022 || this.smoothedSpeed > 0.02;

    const verticalVel = (worldPos.y - this.prevY) / Math.max(0.005, safeDt);
    this.prevY = worldPos.y;

    // Detect landing from airborne state to trigger natural knee/pelvis absorption compression
    const heightAboveGround = Math.max(0, worldPos.y - groundY);
    const isAirborne = heightAboveGround > 0.18 || action === 'jump' || action === 'vault';
    if (this.wasAirborne && !isAirborne) {
      this.landingCompression = 0.14;
      onFootstep?.(0.95);
    }
    this.wasAirborne = isAirborne;
    this.landingCompression = THREE.MathUtils.damp(this.landingCompression, 0, 12, safeDt);

    // Deterministic distance-locked stride phase
    const prevPhase = this.stridePhase;
    this.stridePhase += arcDelta * 2.15;

    if (
      onFootstep &&
      isMoving &&
      (action === 'run' || action === 'sprint' || action === 'wallRun' || action === 'balance')
    ) {
      if (Math.floor(prevPhase / Math.PI) !== Math.floor(this.stridePhase / Math.PI)) {
        onFootstep(action === 'sprint' ? 0.85 : 0.55);
      }
    }

    // Root world positioning
    this.root.position.copy(worldPos);

    // Grounded contact shadow pinned to groundY
    this.contactShadow.position.y = -heightAboveGround + 0.025;
    const shadowScale = THREE.MathUtils.clamp(1.0 + heightAboveGround * 0.25, 0.9, 1.9);
    this.contactShadow.scale.set(shadowScale, shadowScale, 1);
    (this.contactShadow.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.clamp(
      0.56 - heightAboveGround * 0.14,
      0.12,
      0.56,
    );

    // Smooth orientation along travel direction
    let desiredYaw = targetYaw;
    if (scrollVelocity < -0.045 && action !== 'overlook' && action !== 'rest') {
      desiredYaw = targetYaw + Math.PI;
    }
    const yawDiff = Math.atan2(Math.sin(desiredYaw - this.currentYaw), Math.cos(desiredYaw - this.currentYaw));
    this.currentYaw += yawDiff * (1 - Math.exp(-12 * safeDt));
    this.bodyPivot.rotation.y = this.currentYaw;
    this.bodyPivot.rotation.z = THREE.MathUtils.damp(this.bodyPivot.rotation.z, targetRoll, 10, safeDt);

    const effectiveAction: ParkourAction =
      !isMoving && (action === 'run' || action === 'sprint' || action === 'balance')
        ? 'idle'
        : action;

    const j = this.joints;
    const damp = (cur: number, target: number, lambda = 14) =>
      THREE.MathUtils.damp(cur, target, lambda, safeDt);

    let pelvisY = 0.96 - this.landingCompression;
    let pelvisZRot = 0;
    let pelvisYRot = 0;
    let spineX = 0;
    let chestX = 0;
    let chestY = 0;
    let headX = 0;
    let headY = 0;

    let lHipX = 0, lHipZ = 0.04, lKneeX = 0.08 + this.landingCompression * 2.2, lAnkX = 0;
    let rHipX = 0, rHipZ = -0.04, rKneeX = 0.08 + this.landingCompression * 2.2, rAnkX = 0;
    let lShX = 0, lShZ = -0.18, lElbX = -0.32;
    let rShX = 0, rShZ = 0.18, rElbX = -0.32;

    const s = Math.sin(this.stridePhase);
    const c = Math.cos(this.stridePhase);
    const breath = Math.sin(this.idleTime * 2.1);

    switch (effectiveAction) {
      case 'overlook': {
        // Confident wide stance matching reference silhouette!
        pelvisY = 0.94 + breath * 0.008;
        pelvisYRot = -0.14;
        spineX = 0.04;
        chestY = 0.18;
        headY = -0.12 + Math.sin(this.idleTime * 0.65) * 0.11;
        headX = -0.04 + breath * 0.02;
        lHipX = -0.16;
        lHipZ = 0.16;
        lKneeX = 0.18;
        lAnkX = -0.04;
        rHipX = 0.14;
        rHipZ = -0.16;
        rKneeX = 0.12;
        rAnkX = -0.08;
        lShZ = -0.26;
        rShZ = 0.26;
        lShX = 0.08;
        rShX = -0.06;
        lElbX = -0.32;
        rElbX = -0.38;
        break;
      }

      case 'idle': {
        const sway = Math.sin(this.idleTime * 1.15);
        pelvisY = 0.94 + breath * 0.01;
        pelvisZRot = sway * 0.025;
        chestY = sway * 0.06;
        headY = Math.sin(this.idleTime * 0.7) * 0.14;
        headX = breath * 0.025;
        lHipX = -0.12;
        lHipZ = 0.11;
        rHipX = 0.10;
        rHipZ = -0.11;
        lKneeX = 0.16;
        rKneeX = 0.12;
        lShZ = -0.22;
        rShZ = 0.22;
        lElbX = -0.46 + breath * 0.04;
        rElbX = -0.46 - breath * 0.04;
        break;
      }

      case 'rest': {
        pelvisY = 0.91 + breath * 0.008;
        pelvisYRot = 0.15;
        spineX = -0.04;
        chestY = -0.18;
        headY = 0.16 + Math.sin(this.idleTime * 0.5) * 0.08;
        lHipX = -0.22;
        lHipZ = 0.12;
        lKneeX = 0.28;
        rHipX = 0.1;
        rHipZ = -0.1;
        rKneeX = 0.12;
        lShX = 0.14;
        lElbX = -0.82;
        rShX = -0.05;
        rShZ = 0.24;
        rElbX = -0.32;
        break;
      }

      case 'run':
      case 'sprint':
      case 'wallRun': {
        const isSprint = effectiveAction === 'sprint' || effectiveAction === 'wallRun';
        const strideAmp = isSprint ? 0.96 : 0.74;
        const bounce = Math.abs(c) * (isSprint ? 0.085 : 0.058);
        pelvisY = 0.89 + bounce - this.landingCompression;
        pelvisYRot = s * 0.14; // natural hip rotation into stride
        pelvisZRot = s * 0.055; // pelvic weight drop per footstrike
        spineX = isSprint ? 0.34 : 0.22;
        chestX = isSprint ? 0.14 : 0.08;
        chestY = -s * 0.22; // counter-rotation of upper torso
        headX = -0.26;

        lHipX = -s * strideAmp;
        rHipX = s * strideAmp;
        lKneeX = Math.max(0.12, c * 1.18 + 0.58);
        rKneeX = Math.max(0.12, -c * 1.18 + 0.58);
        lAnkX = s * 0.36;
        rAnkX = -s * 0.36;

        lShX = s * (strideAmp * 0.88);
        rShX = -s * (strideAmp * 0.88);
        lElbX = -1.42 + s * 0.28;
        rElbX = -1.42 - s * 0.28;

        if (effectiveAction === 'wallRun') {
          lShZ = -0.58;
          rShZ = 0.38;
        }
        break;
      }

      case 'jump': {
        pelvisY = 0.93;
        pelvisYRot = 0.12;
        spineX = 0.24;
        chestX = 0.12;
        chestY = -0.14;
        headX = -0.20;
        // High lead-knee tuck, swept trailing leg, dynamic counterbalance arms
        lHipX = -1.12;
        lKneeX = 1.52;
        lAnkX = 0.22;
        rHipX = 0.58;
        rKneeX = 0.88;
        rAnkX = 0.35;
        lShX = 0.68;
        lElbX = -1.15;
        rShX = -1.22;
        rElbX = -0.72;
        lShZ = -0.28;
        rShZ = 0.28;
        break;
      }

      case 'vault': {
        pelvisY = 0.90;
        pelvisYRot = -0.28;
        spineX = 0.72;
        chestX = 0.35;
        chestY = 0.36;
        headX = -0.65;
        lHipX = -0.98;
        lKneeX = 1.65;
        rHipX = -0.68;
        rKneeX = 1.55;
        lHipZ = 0.30;
        rHipZ = 0.18;
        rShX = -1.48;
        rElbX = -0.15;
        lShX = 0.58;
        lElbX = -1.28;
        break;
      }

      case 'climb': {
        const reach = Math.sin(this.stridePhase * 1.4);
        pelvisY = 0.90 + Math.abs(reach) * 0.05;
        pelvisYRot = reach * 0.16;
        spineX = 0.28;
        chestY = -reach * 0.18;
        headX = -0.36;
        lHipX = -0.68 - reach * 0.48;
        rHipX = -0.68 + reach * 0.48;
        lKneeX = 1.25 + reach * 0.42;
        rKneeX = 1.25 - reach * 0.42;
        lShX = -2.12 + reach * 0.68;
        rShX = -2.12 - reach * 0.68;
        lElbX = -0.78;
        rElbX = -0.78;
        break;
      }

      case 'slide': {
        pelvisY = 0.39;
        pelvisYRot = 0.22;
        spineX = -0.58;
        chestX = -0.20;
        headX = 0.54;
        lHipX = -1.28;
        lKneeX = 0.18;
        rHipX = -0.46;
        rKneeX = 1.68;
        lShX = 0.65;
        lShZ = -0.45;
        lElbX = -0.35;
        rShX = -0.65;
        rShZ = 0.45;
        rElbX = -0.85;
        break;
      }

      case 'balance': {
        pelvisY = 0.93 + Math.abs(c) * 0.02;
        pelvisZRot = Math.sin(this.idleTime * 2.5) * 0.04;
        spineX = 0.08;
        chestY = s * 0.08;
        headX = 0.06;
        lHipX = -s * 0.42;
        rHipX = s * 0.42;
        lKneeX = 0.26 + c * 0.24;
        rKneeX = 0.26 - c * 0.24;
        lShZ = -1.28 + Math.sin(this.idleTime * 3.1) * 0.09;
        rShZ = 1.28 - Math.sin(this.idleTime * 3.1) * 0.09;
        lElbX = -0.22;
        rElbX = -0.22;
        break;
      }
    }

    // Apply smooth damped joint transforms
    j.pelvis.position.y = damp(j.pelvis.position.y, pelvisY, 16);
    j.pelvis.rotation.y = damp(j.pelvis.rotation.y, pelvisYRot, 14);
    j.pelvis.rotation.z = damp(j.pelvis.rotation.z, pelvisZRot, 14);
    j.spine.rotation.x = damp(j.spine.rotation.x, spineX, 14);
    j.chest.rotation.x = damp(j.chest.rotation.x, chestX, 14);
    j.chest.rotation.y = damp(j.chest.rotation.y, chestY, 14);
    j.head.rotation.x = damp(j.head.rotation.x, headX, 12);
    j.head.rotation.y = damp(j.head.rotation.y, headY, 12);

    j.leftHip.rotation.x = damp(j.leftHip.rotation.x, lHipX, 16);
    j.leftHip.rotation.z = damp(j.leftHip.rotation.z, lHipZ, 16);
    j.leftKnee.rotation.x = damp(j.leftKnee.rotation.x, lKneeX, 16);
    j.leftKneePad.rotation.x = j.leftKnee.rotation.x * 0.5;
    j.leftAnkle.rotation.x = damp(j.leftAnkle.rotation.x, lAnkX, 16);

    j.rightHip.rotation.x = damp(j.rightHip.rotation.x, rHipX, 16);
    j.rightHip.rotation.z = damp(j.rightHip.rotation.z, rHipZ, 16);
    j.rightKnee.rotation.x = damp(j.rightKnee.rotation.x, rKneeX, 16);
    j.rightKneePad.rotation.x = j.rightKnee.rotation.x * 0.5;
    j.rightAnkle.rotation.x = damp(j.rightAnkle.rotation.x, rAnkX, 16);

    j.leftShoulder.rotation.x = damp(j.leftShoulder.rotation.x, lShX, 16);
    j.leftShoulder.rotation.z = damp(j.leftShoulder.rotation.z, lShZ, 14);
    j.leftElbow.rotation.x = damp(j.leftElbow.rotation.x, lElbX, 16);

    j.rightShoulder.rotation.x = damp(j.rightShoulder.rotation.x, rShX, 16);
    j.rightShoulder.rotation.z = damp(j.rightShoulder.rotation.z, rShZ, 14);
    j.rightElbow.rotation.x = damp(j.rightElbow.rotation.x, rElbX, 16);

    // Secondary motion on hanging belt strap
    j.hangingStrap.rotation.z = damp(
      j.hangingStrap.rotation.z,
      isMoving ? -0.22 + Math.sin(this.stridePhase) * 0.14 : Math.sin(this.idleTime * 1.8) * 0.03,
      10,
    );
    j.hangingStrap.rotation.x = damp(j.hangingStrap.rotation.x, isMoving ? 0.26 : 0.04, 10);

    // Expressive visor eyes: periodic natural blink + focus shift during sprints/vaults
    this.blinkTimer -= safeDt;
    if (this.blinkTimer <= -0.11) {
      this.blinkTimer = 3.2 + Math.random() * 2.2;
    }
    const isBlinking = this.blinkTimer <= 0;
    const isFocused = effectiveAction === 'sprint' || effectiveAction === 'jump' || effectiveAction === 'vault' || effectiveAction === 'wallRun';
    const targetEyeScaleY = isBlinking ? 0.12 : isFocused ? 0.72 : 1.0;
    j.leftEye.scale.y = damp(j.leftEye.scale.y, targetEyeScaleY, 26);
    j.rightEye.scale.y = damp(j.rightEye.scale.y, targetEyeScaleY, 26);
    j.leftEye.rotation.z = damp(j.leftEye.rotation.z, isFocused ? -0.16 : 0.04, 12);
    j.rightEye.rotation.z = damp(j.rightEye.rotation.z, isFocused ? 0.16 : -0.04, 12);

    // Continuous cloth wave physics for flowing orange scarf
    this.updateScarfCloth(safeDt, Math.abs(arcDelta / Math.max(0.005, safeDt)), verticalVel, isMoving);
  }

  public dispose(): void {
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
  }
}
