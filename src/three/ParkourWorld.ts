import * as THREE from 'three';
import { DISCOVERY_NOTES } from '../data/journeyContent';
import type { ProceduralTextureSet } from './proceduralTextures';

export interface MilestoneLight {
  threshold: number;
  material: THREE.MeshStandardMaterial;
}

export interface DiscoveryBeacon {
  id: string;
  group: THREE.Group;
  coreMesh: THREE.Mesh;
  ringMesh: THREE.Mesh;
  hitProxy: THREE.Mesh;
  worldPos: THREE.Vector3;
  collected: boolean;
}

export class ParkourWorld {
  public readonly group = new THREE.Group();
  public readonly milestoneLights: MilestoneLight[] = [];
  public readonly discoveryBeacons: DiscoveryBeacon[] = [];
  public readonly keyLight: THREE.DirectionalLight;
  public readonly keyLightTarget = new THREE.Object3D();

  private readonly geometries: THREE.BufferGeometry[] = [];
  private readonly materials: THREE.Material[] = [];
  private readonly galleryFrames: { z: number; mat: THREE.MeshStandardMaterial }[] = [];
  private elapsed = 0;

  constructor(scene: THREE.Scene, textures: ProceduralTextureSet, isSoftwareGl: boolean) {
    scene.add(this.group);

    // Horizon-matched atmospheric depth
    const skyColor = new THREE.Color(0xf4f3ef);
    scene.background = skyColor;
    scene.fog = new THREE.FogExp2(0xf4f3ef, 0.0115);

    // 3-Point Architectural Daylight Rig
    const hemiLight = new THREE.HemisphereLight(0xf6f8fc, 0xc9c4ba, 0.95);
    this.group.add(hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff5e6, 1.85);
    this.keyLight.position.set(22, 34, 18);
    this.keyLight.castShadow = !isSoftwareGl;
    this.keyLight.shadow.mapSize.width = 2048;
    this.keyLight.shadow.mapSize.height = 2048;
    this.keyLight.shadow.camera.near = 5;
    this.keyLight.shadow.camera.far = 95;
    const d = 24;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.025;
    this.group.add(this.keyLight);
    this.group.add(this.keyLightTarget);
    this.keyLight.target = this.keyLightTarget;

    const rimLight = new THREE.DirectionalLight(0xd9e6f5, 0.65);
    rimLight.position.set(-24, 18, -32);
    this.group.add(rimLight);

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      this.geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      this.materials.push(m);
      return m;
    };

    // Shared calibrated PBR materials
    const lightConcrete = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe6e4de,
        map: textures.concreteAlbedo,
        bumpMap: textures.concreteBump,
        bumpScale: 0.015,
        roughness: 0.86,
        metalness: 0.04,
      }),
    );

    const midConcrete = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd0cec6,
        map: textures.concreteAlbedo,
        bumpMap: textures.concreteBump,
        bumpScale: 0.018,
        roughness: 0.82,
        metalness: 0.08,
      }),
    );

    const darkSlate = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x262930,
        map: textures.darkConcreteAlbedo,
        bumpMap: textures.concreteBump,
        bumpScale: 0.012,
        roughness: 0.62,
        metalness: 0.25,
      }),
    );

    const brushedSteel = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x454a54,
        roughness: 0.28,
        metalness: 0.88,
      }),
    );

    const reflectionPoolMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x161920,
        roughness: 0.06,
        metalness: 0.92,
      }),
    );

    const floorMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xedece7,
        map: textures.gridFloor,
        roughness: 0.92,
        metalness: 0.02,
      }),
    );

    const addBox = (
      w: number,
      h: number,
      dLen: number,
      x: number,
      topY: number,
      z: number,
      mat: THREE.Material,
      cast = true,
      receive = true,
    ) => {
      const geo = trackGeo(new THREE.BoxGeometry(w, h, dLen));
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, topY - h / 2, z);
      mesh.castShadow = cast;
      mesh.receiveShadow = receive;
      this.group.add(mesh);
      return mesh;
    };

    const addMilestoneStrip = (
      w: number,
      h: number,
      dLen: number,
      x: number,
      y: number,
      z: number,
      threshold: number,
    ) => {
      const mat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x3a3d45,
          roughness: 0.35,
          metalness: 0.5,
          emissive: 0xe8471b,
          emissiveIntensity: 0.0,
        }),
      );
      const mesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, dLen)), mat);
      mesh.position.set(x, y, z);
      this.group.add(mesh);
      this.milestoneLights.push({ threshold, material: mat });
      return mesh;
    };

    // Extensive Architectural Ground Plane (zero floating void)
    const ground = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(420, 420)), floorMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, 0, -68);
    ground.receiveShadow = true;
    this.group.add(ground);

    // Distant Brutalist Skyline Horizon Monoliths (InstancedMesh)
    const towerCount = 56;
    const towerGeo = trackGeo(new THREE.BoxGeometry(1, 1, 1));
    const towerMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd9d7d0,
        roughness: 0.88,
        metalness: 0.05,
      }),
    );
    const horizonTowers = new THREE.InstancedMesh(towerGeo, towerMat, towerCount);
    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();

    for (let i = 0; i < towerCount; i++) {
      const side = i % 2 === 0 ? 1 : -1;
      const distX = 24 + ((i * 17) % 52);
      const posZ = 15 - (i / towerCount) * 185;
      const w = 6 + ((i * 7) % 10);
      const h = 10 + ((i * 13) % 34);
      const dTower = 6 + ((i * 11) % 12);
      dummy.position.set(side * distX, h / 2, posZ);
      dummy.scale.set(w, h, dTower);
      dummy.updateMatrix();
      horizonTowers.setMatrixAt(i, dummy.matrix);

      const shade = 0.84 + ((i * 5) % 10) * 0.012;
      tint.setRGB(shade, shade * 0.995, shade * 0.975);
      horizonTowers.setColorAt(i, tint);
    }
    horizonTowers.instanceMatrix.needsUpdate = true;
    if (horizonTowers.instanceColor) horizonTowers.instanceColor.needsUpdate = true;
    horizonTowers.computeBoundingSphere();
    horizonTowers.receiveShadow = true;
    this.group.add(horizonTowers);

    // =========================================================================
    // 01. HERO — The Starting Point (z: +4.5 -> -8.0, topY = 2.0)
    // =========================================================================
    addBox(6.4, 2.0, 12.8, 0, 2.0, -1.6, lightConcrete);
    addBox(7.0, 0.35, 13.2, 0, 1.85, -1.6, darkSlate);
    // Flanking monumental entrance walls framing the horizon
    addBox(1.4, 9.5, 5.2, -5.2, 9.5, -5.5, midConcrete);
    addBox(1.4, 11.2, 5.2, 5.2, 11.2, -5.5, midConcrete);
    addMilestoneStrip(6.45, 0.08, 0.14, 0, 1.98, -7.95, 0.04);

    // =========================================================================
    // 02. ABOUT US — The Ascent (z: -13.0 -> -32.4, Y: 2.6 -> 4.4 -> 7.4)
    // =========================================================================
    // Plinth I
    addBox(4.8, 2.6, 5.8, 0, 2.6, -15.8, lightConcrete);
    addMilestoneStrip(4.84, 0.07, 0.14, 0, 2.58, -13.0, 0.11);

    // Plinth II (offset left)
    addBox(4.4, 4.4, 5.6, -1.2, 4.4, -22.2, midConcrete);
    addBox(4.7, 0.3, 5.9, -1.2, 4.2, -22.2, darkSlate);
    addMilestoneStrip(4.44, 0.07, 0.14, -1.2, 4.38, -19.5, 0.15);

    // Sheer Vertical Climb Wall & Architectural Mantle Fin
    addBox(4.2, 7.4, 1.6, -0.4, 7.4, -25.4, darkSlate);
    // Horizontal climbing grip ledges on the front face
    addBox(3.4, 0.18, 0.45, -0.4, 5.4, -24.5, brushedSteel);
    addBox(3.4, 0.18, 0.45, -0.4, 6.4, -24.5, brushedSteel);

    // Plinth III (summit of Ascent)
    addBox(5.2, 7.4, 7.2, 0, 7.4, -28.8, lightConcrete);
    addMilestoneStrip(5.24, 0.07, 0.14, 0, 7.38, -26.0, 0.20);

    // =========================================================================
    // 03. SERVICES — Navigate the Possibilities (z: -36 -> -60)
    // =========================================================================
    // Sky-Bridge 1 (Service 01 & 02)
    addBox(3.4, 1.1, 7.6, 1.4, 7.6, -39.8, lightConcrete);
    // Support structural piers going down to ground
    addBox(0.9, 6.6, 1.1, 1.4, 6.6, -37.5, darkSlate);
    addBox(0.9, 6.6, 1.1, 1.4, 6.6, -42.2, darkSlate);
    addMilestoneStrip(3.44, 0.07, 0.14, 1.4, 7.58, -36.1, 0.27);

    // Speed Vault Barrier at z = -41.1
    addBox(2.8, 0.92, 0.42, 1.4, 8.52, -41.1, brushedSteel);
    addMilestoneStrip(2.84, 0.07, 0.45, 1.4, 8.54, -41.1, 0.31);

    // Service 03: Cantilevered Wall-Run Panel (right side x = 3.1, z: -44.2 -> -52.0)
    addBox(0.7, 4.6, 8.2, 3.1, 11.4, -48.1, darkSlate);
    // Structural cantilever ribs
    addBox(1.6, 0.45, 0.5, 2.6, 7.3, -45.5, brushedSteel);
    addBox(1.6, 0.45, 0.5, 2.6, 7.3, -50.6, brushedSteel);
    // Grounding pylon under wall-run
    addBox(1.2, 7.2, 1.8, 3.1, 7.2, -48.1, midConcrete);
    addMilestoneStrip(0.1, 0.12, 8.0, 2.74, 8.45, -48.1, 0.34);

    // Service 04: Precision Balance Beam (x = 0, z: -53.2 -> -60.2, topY = 8.6)
    addBox(0.48, 0.45, 7.6, 0, 8.6, -56.7, brushedSteel);
    addBox(0.9, 8.2, 0.9, 0, 8.2, -54.0, darkSlate);
    addBox(0.9, 8.2, 0.9, 0, 8.2, -59.5, darkSlate);
    addMilestoneStrip(0.52, 0.05, 7.4, 0, 8.61, -56.7, 0.38);

    // =========================================================================
    // 04. OUR PROCESS — Overcoming Complexity (z: -60.5 -> -88.5)
    // =========================================================================
    // 01 Discover: Monolith Gate deck & twin portals
    addBox(4.8, 8.6, 4.8, 0, 8.6, -62.5, lightConcrete);
    addBox(1.4, 6.2, 1.6, -2.0, 14.8, -62.5, darkSlate);
    addBox(1.4, 6.2, 1.6, 2.0, 14.8, -62.5, darkSlate);
    addBox(5.4, 1.1, 1.6, 0, 15.6, -62.5, midConcrete);
    addMilestoneStrip(4.82, 0.08, 0.15, 0, 8.58, -61.8, 0.42);

    // 02 Strategize: Staggered Stepping Plinths
    addBox(2.4, 9.2, 2.4, -1.4, 9.2, -67.0, midConcrete);
    addMilestoneStrip(2.44, 0.07, 0.12, -1.4, 9.18, -65.9, 0.445);
    addBox(2.4, 9.8, 2.4, 1.2, 9.8, -70.4, midConcrete);
    addMilestoneStrip(2.44, 0.07, 0.12, 1.2, 9.78, -69.3, 0.465);

    // 03 Design: Lintel Slide Corridor (floor y = 9.8, suspended beam bottomY = 10.68)
    addBox(4.4, 9.8, 12.2, 0, 9.8, -78.2, lightConcrete);
    // Suspended Brutalist Lintel Beam (at z = -75.4)
    addBox(0.8, 3.2, 1.4, -2.1, 13.0, -75.4, darkSlate);
    addBox(0.8, 3.2, 1.4, 2.1, 13.0, -75.4, darkSlate);
    addBox(5.2, 1.7, 2.2, 0, 12.45, -75.4, midConcrete);
    addMilestoneStrip(4.42, 0.08, 0.15, 0, 10.72, -74.3, 0.49);

    // 04 Develop: Double Hurdle Vaults at z = -79.2 and z = -82.5
    addBox(3.4, 0.92, 0.36, 0, 10.72, -79.1, brushedSteel);
    addMilestoneStrip(3.42, 0.06, 0.38, 0, 10.74, -79.1, 0.515);
    addBox(3.4, 0.92, 0.36, 0, 10.72, -82.5, brushedSteel);
    addMilestoneStrip(3.42, 0.06, 0.38, 0, 10.74, -82.5, 0.535);

    // 05 Deliver: Angled Launch Ramp (y: 9.8 -> 10.8, z: -84.2 -> -88.2)
    const rampGeo = trackGeo(new THREE.BoxGeometry(4.2, 1.2, 4.6));
    const rampMesh = new THREE.Mesh(rampGeo, darkSlate);
    rampMesh.position.set(0, 9.7, -86.2);
    rampMesh.rotation.x = 0.22;
    rampMesh.castShadow = true;
    rampMesh.receiveShadow = true;
    this.group.add(rampMesh);
    addBox(4.2, 9.4, 4.2, 0, 9.4, -86.2, midConcrete);

    // =========================================================================
    // 05. PORTFOLIO — The Achievement Gallery (z: -88.5 -> -108.5, topY = 10.8)
    // =========================================================================
    addBox(6.8, 10.8, 20.5, 0, 10.8, -98.8, lightConcrete);
    // Subtle central elevated runner plinth pad
    addBox(3.4, 0.2, 7.0, 0, 11.0, -100.0, midConcrete);

    // Architectural Colonnade Portals & 3 Monumental Exhibition Frames
    const exhibitionConfigs = [
      { z: -94.0, side: -1 },
      { z: -100.0, side: 1 },
      { z: -106.0, side: -1 },
    ];
    exhibitionConfigs.forEach((cfg, idx) => {
      // Colonnade arch ribs
      addBox(0.65, 6.2, 0.9, -3.5, 17.0, cfg.z, midConcrete);
      addBox(0.65, 6.2, 0.9, 3.5, 17.0, cfg.z, midConcrete);
      addBox(7.65, 0.65, 0.9, 0, 17.65, cfg.z, midConcrete);

      // Exhibition Display Monolith off to the flank
      const monolithX = cfg.side * 4.9;
      addBox(0.8, 4.4, 3.4, monolithX, 15.2, cfg.z, darkSlate);
      const frameMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x202228,
          roughness: 0.22,
          metalness: 0.4,
          emissive: 0xe8471b,
          emissiveIntensity: 0.12,
        }),
      );
      const panel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 3.2, 2.6)), frameMat);
      panel.position.set(monolithX - cfg.side * 0.42, 13.3, cfg.z);
      this.group.add(panel);
      this.galleryFrames.push({ z: cfg.z, mat: frameMat });
      addMilestoneStrip(6.82, 0.06, 0.12, 0, 10.81, cfg.z + 2.0, 0.58 + idx * 0.05);
    });

    // =========================================================================
    // 06. BUSINESS IMPACT — The Summit Ziggurat (z: -109 -> -122, Y: 10.8 -> 21.6)
    // =========================================================================
    // Central monumental ziggurat core
    addBox(6.8, 21.6, 6.8, 0, 21.6, -115.5, darkSlate);
    addBox(9.2, 14.5, 9.2, 0, 14.5, -115.5, midConcrete);

    // Spiraling ascending step terraces anchored directly to waypoints
    addBox(4.2, 13.2, 4.4, 4.2, 13.2, -111.5, lightConcrete);
    addMilestoneStrip(4.24, 0.08, 0.16, 4.2, 13.18, -109.4, 0.74);

    addBox(4.4, 16.4, 4.8, 4.8, 16.4, -117.5, lightConcrete);
    addMilestoneStrip(0.16, 0.08, 4.84, 2.7, 16.38, -117.5, 0.775);

    addBox(5.2, 19.8, 4.4, 0.0, 19.8, -121.2, lightConcrete);
    addMilestoneStrip(5.24, 0.08, 0.16, 0, 19.78, -119.1, 0.805);

    // =========================================================================
    // 07. TESTIMONIALS — The Checkpoint Sanctuary (y = 21.6, z: -118.5 -> -126.5)
    // =========================================================================
    addBox(9.4, 21.6, 8.8, -1.6, 21.6, -122.6, lightConcrete);
    // Calm Reflection Pool Inset
    addBox(3.4, 0.08, 4.6, -4.2, 21.64, -123.0, reflectionPoolMat, false, true);
    // Minimalist Stone Checkpoint Bench
    addBox(2.2, 0.48, 0.75, -3.2, 22.08, -120.2, darkSlate);
    // Sun Louvers casting rhythmic shadows across the courtyard
    for (let i = 0; i < 4; i++) {
      addBox(0.28, 4.2, 0.7, -5.8, 25.8, -120.2 - i * 1.6, midConcrete);
    }
    addMilestoneStrip(9.44, 0.07, 0.14, -1.6, 21.58, -118.3, 0.84);

    // =========================================================================
    // 08. CONTACT — The Final Destination Overlook (y = 23.4, z: -129 -> -136)
    // =========================================================================
    // Ascending approach steps
    addBox(4.8, 22.5, 2.0, 0, 22.5, -127.8, midConcrete);
    // Apex Sky-Deck
    addBox(9.2, 23.4, 7.6, 0, 23.4, -132.4, lightConcrete);
    addBox(9.6, 0.38, 8.0, 0, 23.1, -132.4, darkSlate);
    // Subtle minimalist horizon edge trim & apex beacon spire
    addMilestoneStrip(9.22, 0.09, 0.16, 0, 23.42, -136.15, 0.95);
    addBox(0.22, 4.6, 0.22, 3.8, 28.0, -135.2, brushedSteel);
    addMilestoneStrip(0.26, 0.65, 0.26, 3.8, 28.1, -135.2, 0.96);

    // =========================================================================
    // 3 HIDDEN INTERACTIVE DISCOVERY BEACONS (Layer 1 Raycasting)
    // =========================================================================
    DISCOVERY_NOTES.forEach((note) => {
      const bGroup = new THREE.Group();
      bGroup.position.set(note.position[0], note.position[1], note.position[2]);

      const coreMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xe8471b,
          roughness: 0.2,
          metalness: 0.35,
          emissive: 0xe8471b,
          emissiveIntensity: 0.85,
        }),
      );
      const coreMesh = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.42, 0)), coreMat);
      coreMesh.castShadow = true;
      coreMesh.layers.set(1);
      bGroup.add(coreMesh);

      const ringMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x262930,
          roughness: 0.28,
          metalness: 0.85,
        }),
      );
      const ringMesh = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.68, 0.04, 12, 32)), ringMat);
      ringMesh.layers.set(1);
      bGroup.add(ringMesh);

      // Generous invisible proxy hitbox for effortless pointer clicking
      const hitProxy = new THREE.Mesh(
        trackGeo(new THREE.SphereGeometry(1.15, 10, 10)),
        trackMat(new THREE.MeshBasicMaterial({ visible: false })),
      );
      hitProxy.layers.set(1);
      hitProxy.userData = { discoveryId: note.id };
      coreMesh.userData = { discoveryId: note.id };
      ringMesh.userData = { discoveryId: note.id };
      bGroup.add(hitProxy);

      this.group.add(bGroup);
      this.discoveryBeacons.push({
        id: note.id,
        group: bGroup,
        coreMesh,
        ringMesh,
        hitProxy,
        worldPos: new THREE.Vector3(...note.position),
        collected: false,
      });
    });
  }

  public update(dt: number, scrollProgress: number, characterPos: THREE.Vector3): void {
    this.elapsed += dt;

    // Keep shadow frustum tightly centered on the character as they traverse 135m!
    this.keyLight.position.set(characterPos.x + 20, characterPos.y + 30, characterPos.z + 18);
    this.keyLightTarget.position.copy(characterPos);
    this.keyLightTarget.updateMatrixWorld();

    // Update reactive milestone architectural light strips (100% deterministic & reversible)
    for (let i = 0; i < this.milestoneLights.length; i++) {
      const ml = this.milestoneLights[i];
      const active = scrollProgress >= ml.threshold - 0.01;
      const targetEmissive = active ? 1.35 : 0.0;
      ml.material.emissiveIntensity = THREE.MathUtils.damp(ml.material.emissiveIntensity, targetEmissive, 8, dt);
    }

    // Illuminate Portfolio exhibition panels as character passes
    for (let i = 0; i < this.galleryFrames.length; i++) {
      const gf = this.galleryFrames[i];
      const dist = Math.abs(characterPos.z - gf.z);
      const target = dist < 5.5 ? 0.85 : 0.14;
      gf.mat.emissiveIntensity = THREE.MathUtils.damp(gf.mat.emissiveIntensity, target, 6, dt);
    }

    // Animate Discovery Beacons
    for (let i = 0; i < this.discoveryBeacons.length; i++) {
      const b = this.discoveryBeacons[i];
      b.coreMesh.rotation.y += dt * (b.collected ? 0.6 : 1.7);
      b.coreMesh.position.y = Math.sin(this.elapsed * 2.2 + i) * 0.14;
      b.ringMesh.rotation.x = Math.sin(this.elapsed * 1.1 + i) * 0.45;
      b.ringMesh.rotation.y -= dt * 0.9;

      const mat = b.coreMesh.material as THREE.MeshStandardMaterial;
      const targetScale = b.collected ? 0.65 : 1.0;
      b.group.scale.setScalar(THREE.MathUtils.damp(b.group.scale.x, targetScale, 8, dt));
      mat.emissiveIntensity = THREE.MathUtils.damp(mat.emissiveIntensity, b.collected ? 0.25 : 1.05, 8, dt);
    }
  }

  public markCollected(id: string): void {
    const beacon = this.discoveryBeacons.find((b) => b.id === id);
    if (beacon) {
      beacon.collected = true;
    }
  }

  public dispose(): void {
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
  }
}
