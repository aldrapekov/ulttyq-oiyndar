/**
 * Shared 2.5D Low-Poly Three.js Scenes for ÚLY DALA OIYNDARY
 * All characters, steppe landscapes, yurts, horses, asyks, and ropes are built
 * procedurally from Three.js geometry (ExtrudeGeometry, LatheGeometry, THREE.Group)
 * without flat background photos or videos.
 */
(function (global) {
    'use strict';

    const PALETTE = {
        skyTop: 0x6ec6ff,
        skyHorizon: 0xffe8b3,
        sun: 0xfff3b0,
        cloud: 0xffffff,
        hillFar: 0x7fb069,
        hillMid: 0x5c9e4f,
        hillNear: 0x45863d,
        ground: 0x6ab04c,
        trackDirt: 0xd4a373,
        trackBorder: 0xfefae0,
        yurtWall: 0xfaf7ef,
        yurtRoof: 0xf0ead8,
        yurtDoor: 0x7f4f24,
        wood: 0x8b5a2b,
        woodDark: 0x5c3a1e,
        gold: 0xffda44,
        blue: 0x00b1c1,
        red: 0xe30a17,
        green: 0x2ecc71,
        orange: 0xe67e22,
        skin: 0xf1c27d,
        hair: 0x222021,
        horseBay: 0x7c3f1d,
        horseChestnut: 0xa0522d,
        horseWhite: 0xf4f1ea,
        horseBlack: 0x2f2d30,
        rope: 0xd2a679,
        asykBone: 0xf5ebd6,
        feltMat: 0xe9dec8,
        feltBorder: 0x8e24aa
    };

    function clamp(v, min, max) {
        return Math.max(min, Math.min(max, v));
    }

    function lerp(a, b, t) {
        return a + (b - a) * t;
    }

    function mat(color, opts) {
        return new THREE.MeshStandardMaterial(Object.assign({
            color: color,
            flatShading: true,
            roughness: 0.72,
            metalness: 0.06
        }, opts || {}));
    }

    /**
     * Builds a beveled 2.5D extruded mesh centered on Z from a 2D shape callback.
     */
    function makeExtruded(drawShapeFn, depth, bevel, material) {
        const shape = new THREE.Shape();
        drawShapeFn(shape);
        const bSize = bevel !== undefined ? bevel : 0.08;
        const geo = new THREE.ExtrudeGeometry(shape, {
            depth: depth,
            bevelEnabled: bSize > 0,
            bevelThickness: bSize,
            bevelSize: bSize,
            bevelSegments: 2,
            curveSegments: 8
        });
        geo.translate(0, 0, -depth * 0.5);
        const mesh = new THREE.Mesh(geo, material);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        return mesh;
    }

    function createRenderer(container) {
        const renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance'
        });
        // Cap DPR to 2 for smooth performance on school PCs
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        if (THREE.sRGBEncoding !== undefined) {
            renderer.outputEncoding = THREE.sRGBEncoding;
        }
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.06;

        renderer.domElement.style.position = 'absolute';
        renderer.domElement.style.inset = '0';
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        renderer.domElement.style.display = 'block';
        container.appendChild(renderer.domElement);
        return renderer;
    }

    function observeResize(container, onResize) {
        let pending = 0;
        const ro = new ResizeObserver(() => {
            if (pending) cancelAnimationFrame(pending);
            pending = requestAnimationFrame(() => {
                pending = 0;
                onResize();
            });
        });
        ro.observe(container);
        return {
            disconnect() {
                if (pending) cancelAnimationFrame(pending);
                ro.disconnect();
            }
        };
    }

    function createBaseScene(skyColor) {
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(skyColor || 0xaee2ff);
        scene.fog = new THREE.Fog(skyColor || 0xcceeff, 18, 52);

        const hemi = new THREE.HemisphereLight(0xfff6dc, 0x4b7f3e, 0.9);
        scene.add(hemi);

        const sun = new THREE.DirectionalLight(0xfff1cc, 1.18);
        sun.position.set(10, 16, 12);
        sun.castShadow = true;
        sun.shadow.mapSize.width = 1024;
        sun.shadow.mapSize.height = 1024;
        sun.shadow.camera.near = 2;
        sun.shadow.camera.far = 45;
        sun.shadow.camera.left = -16;
        sun.shadow.camera.right = 16;
        sun.shadow.camera.top = 12;
        sun.shadow.camera.bottom = -12;
        sun.shadow.bias = -0.0005;
        scene.add(sun);

        const rim = new THREE.DirectionalLight(0x9be7ff, 0.32);
        rim.position.set(-10, 6, -8);
        scene.add(rim);

        return scene;
    }

    /**
     * Procedural gradient sky backdrop + sun + drifting clouds + layered low-poly hills + yurts.
     */
    function buildSteppeLandscape(scene, opts) {
        const cfg = Object.assign({
            width: 44,
            yurtPositions: [
                { x: -7.5, y: 0, z: -7.5, scale: 1.0 },
                { x: 8.5, y: 0, z: -9.0, scale: 0.82 }
            ],
            showTrack: false,
            scrollDecor: false
        }, opts || {});

        const root = new THREE.Group();
        scene.add(root);

        // Sky gradient plane at back
        const skyGeo = new THREE.PlaneGeometry(90, 38, 1, 1);
        const skyMat = new THREE.ShaderMaterial({
            depthWrite: false,
            uniforms: {
                uTop: { value: new THREE.Color(PALETTE.skyTop) },
                uBottom: { value: new THREE.Color(PALETTE.skyHorizon) }
            },
            vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
            fragmentShader: 'uniform vec3 uTop; uniform vec3 uBottom; varying vec2 vUv; void main(){ gl_FragColor = vec4(mix(uBottom, uTop, smoothstep(0.08, 0.92, vUv.y)), 1.0); }'
        });
        const skyMesh = new THREE.Mesh(skyGeo, skyMat);
        skyMesh.position.set(0, 9, -24);
        root.add(skyMesh);

        // Stylized Sun disc
        const sunDisc = new THREE.Mesh(
            new THREE.CylinderGeometry(2.1, 2.1, 0.15, 16),
            new THREE.MeshBasicMaterial({ color: PALETTE.sun })
        );
        sunDisc.rotation.x = Math.PI / 2;
        sunDisc.position.set(11, 10.5, -22);
        root.add(sunDisc);

        // Rolling beveled hills in 3 parallax depth layers
        function makeHillLayer(peaks, baseY, zPos, depth, color) {
            const group = new THREE.Group();
            const halfW = cfg.width * 0.65;
            const mesh = makeExtruded((s) => {
                s.moveTo(-halfW, -3);
                s.lineTo(-halfW, baseY);
                const step = (halfW * 2) / (peaks.length - 1);
                for (let i = 0; i < peaks.length; i++) {
                    const px = -halfW + i * step;
                    const py = baseY + peaks[i];
                    if (i === 0) s.lineTo(px, py);
                    else {
                        const prevX = -halfW + (i - 1) * step;
                        const midX = (prevX + px) * 0.5;
                        const prevY = baseY + peaks[i - 1];
                        s.quadraticCurveTo(midX, Math.max(prevY, py) + 0.35, px, py);
                    }
                }
                s.lineTo(halfW, -3);
                s.closePath();
            }, depth, 0.12, mat(color, { roughness: 0.88 }));
            mesh.position.z = zPos;
            mesh.castShadow = false;
            group.add(mesh);
            return group;
        }

        root.add(makeHillLayer([1.5, 3.8, 2.2, 4.9, 2.7, 4.2, 1.9], 0.2, -16, 1.2, PALETTE.hillFar));
        root.add(makeHillLayer([0.9, 2.3, 1.4, 2.9, 1.6, 2.5, 1.1], 0.0, -11, 1.0, PALETTE.hillMid));

        // Main steppe ground plane
        const ground = new THREE.Mesh(
            new THREE.BoxGeometry(cfg.width * 1.4, 1.2, 26),
            mat(PALETTE.ground, { roughness: 0.92 })
        );
        ground.position.set(0, -0.6, -2);
        ground.receiveShadow = true;
        root.add(ground);

        // Drifting low-poly clouds
        const clouds = [];
        const cloudMat = mat(PALETTE.cloud, { roughness: 0.95 });
        for (let i = 0; i < 6; i++) {
            const c = new THREE.Group();
            const puffs = [
                { x: 0, y: 0, s: 0.95 },
                { x: -0.9, y: -0.15, s: 0.68 },
                { x: 0.9, y: -0.1, s: 0.72 }
            ];
            puffs.forEach((p) => {
                const m = new THREE.Mesh(new THREE.DodecahedronGeometry(p.s, 0), cloudMat);
                m.position.set(p.x, p.y, 0);
                m.scale.set(1.3, 0.75, 0.7);
                c.add(m);
            });
            c.position.set(-18 + i * 7.2, 7.2 + (i % 3) * 1.1, -15 - (i % 2) * 3);
            root.add(c);
            clouds.push({ mesh: c, speed: 0.22 + (i % 3) * 0.09 });
        }

        // Traditional Kazakh yurts
        cfg.yurtPositions.forEach((yp) => {
            const yurt = buildYurt();
            yurt.position.set(yp.x, yp.y, yp.z);
            yurt.scale.setScalar(yp.scale || 1);
            root.add(yurt);
        });

        // Decorative steppe bushes, stones & tribal poles
        const decorGroup = new THREE.Group();
        root.add(decorGroup);
        const scrollItems = [];
        const bushMat = mat(0x3a7d34, { roughness: 0.9 });
        const tuftMat = mat(0x9fc46c, { roughness: 0.85 });
        const stoneMat = mat(0x9a9a92, { roughness: 0.92 });

        const itemCount = cfg.scrollDecor ? 16 : 12;
        for (let i = 0; i < itemCount; i++) {
            const x = -16 + (i / itemCount) * 32;
            const zBack = -4.2 - (i % 3) * 1.6;
            const item = new THREE.Group();

            if (i % 4 === 0) {
                // Feather grass & stone cluster
                const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), stoneMat);
                st.scale.set(1.4, 0.6, 1.0);
                st.position.y = 0.12;
                item.add(st);
                for (let b = 0; b < 3; b++) {
                    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.65, 4), tuftMat);
                    blade.position.set((b - 1) * 0.14, 0.32, 0.05);
                    blade.rotation.z = (b - 1) * 0.22;
                    item.add(blade);
                }
            } else {
                // Low-poly steppe shrub
                const s1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), bushMat);
                s1.position.y = 0.24;
                s1.scale.set(1.2, 0.85, 0.9);
                const s2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), tuftMat);
                s2.position.set(0.22, 0.18, 0.08);
                item.add(s1, s2);
            }

            item.position.set(x, 0, zBack);
            decorGroup.add(item);
            scrollItems.push(item);
        }

        return {
            root: root,
            update: function (dt, scrollSpeed) {
                clouds.forEach((c) => {
                    c.mesh.position.x += c.speed * dt;
                    if (c.mesh.position.x > 24) c.mesh.position.x = -24;
                });
                if (scrollSpeed && scrollItems.length) {
                    scrollItems.forEach((it) => {
                        it.position.x -= scrollSpeed * dt;
                        if (it.position.x < -18) it.position.x += 36;
                        if (it.position.x > 18) it.position.x -= 36;
                    });
                }
            }
        };
    }

    function buildYurt() {
        const g = new THREE.Group();
        const wall = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.62, 1.15, 12), mat(PALETTE.yurtWall));
        wall.position.y = 0.575;
        wall.castShadow = true;
        wall.receiveShadow = true;
        g.add(wall);

        // Decorative national red/gold band around yurt
        const band = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.58, 0.18, 12), mat(PALETTE.red));
        band.position.y = 1.06;
        g.add(band);

        const goldTrim = new THREE.Mesh(new THREE.CylinderGeometry(1.60, 1.60, 0.06, 12), mat(PALETTE.gold));
        goldTrim.position.y = 0.94;
        g.add(goldTrim);

        // Conical dome (уықтар)
        const dome = new THREE.Mesh(new THREE.ConeGeometry(1.66, 1.05, 12), mat(PALETTE.yurtRoof));
        dome.position.y = 1.65;
        dome.castShadow = true;
        g.add(dome);

        // Shanyrak crown
        const shanyrak = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 6, 12), mat(PALETTE.wood));
        shanyrak.rotation.x = Math.PI / 2;
        shanyrak.position.y = 2.15;
        g.add(shanyrak);

        // Door frame & wooden door
        const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.92, 0.18), mat(PALETTE.gold));
        doorFrame.position.set(0, 0.46, 1.54);
        const door = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.80, 0.22), mat(PALETTE.yurtDoor));
        door.position.set(0, 0.42, 1.55);
        g.add(doorFrame, door);

        return g;
    }

    /**
     * Builds a detailed 2.5D low-poly Horse + Rider (facing +X by default).
     */
    function buildHorseRider(opts) {
        const cfg = Object.assign({
            horseColor: PALETTE.horseBay,
            accentColor: PALETTE.blue,
            isGirl: false
        }, opts || {});

        const root = new THREE.Group();
        const bodyGroup = new THREE.Group();
        root.add(bodyGroup);

        const coatMat = mat(cfg.horseColor, { roughness: 0.65 });
        const maneMat = mat(cfg.horseColor === PALETTE.horseBlack ? 0x161618 : 0x2a1d17, { roughness: 0.85 });
        const accentMat = mat(cfg.accentColor, { roughness: 0.5 });
        const goldMat = mat(PALETTE.gold, { roughness: 0.35, metalness: 0.25 });
        const skinMat = mat(PALETTE.skin, { roughness: 0.7 });
        const whiteMat = mat(0xffffff);

        // Extruded beveled horse torso
        const torso = makeExtruded((s) => {
            s.moveTo(-0.75, -0.18);
            s.lineTo(0.62, -0.22);
            s.quadraticCurveTo(0.84, 0.0, 0.72, 0.24);
            s.lineTo(-0.62, 0.26);
            s.quadraticCurveTo(-0.88, 0.12, -0.75, -0.18);
        }, 0.42, 0.08, coatMat);
        torso.position.y = 0.86;
        bodyGroup.add(torso);

        // Neck & head pivot
        const neckPivot = new THREE.Group();
        neckPivot.position.set(0.56, 0.96, 0);
        bodyGroup.add(neckPivot);

        const neck = makeExtruded((s) => {
            s.moveTo(-0.16, -0.12);
            s.lineTo(0.18, -0.05);
            s.lineTo(0.36, 0.56);
            s.lineTo(0.06, 0.64);
            s.closePath();
        }, 0.24, 0.06, coatMat);
        neckPivot.add(neck);

        const head = makeExtruded((s) => {
            s.moveTo(0.0, 0.06);
            s.lineTo(0.42, -0.12);
            s.lineTo(0.36, -0.26);
            s.lineTo(-0.08, -0.14);
            s.closePath();
        }, 0.20, 0.05, coatMat);
        head.position.set(0.22, 0.56, 0);
        neckPivot.add(head);

        // Ears
        const earGeo = new THREE.ConeGeometry(0.05, 0.14, 4);
        [-0.07, 0.07].forEach((ez) => {
            const ear = new THREE.Mesh(earGeo, coatMat);
            ear.position.set(0.24, 0.68, ez);
            neckPivot.add(ear);
        });

        // Mane
        const mane = makeExtruded((s) => {
            s.moveTo(-0.04, 0.05);
            s.lineTo(0.10, 0.64);
            s.lineTo(-0.04, 0.68);
            s.lineTo(-0.18, 0.12);
            s.closePath();
        }, 0.10, 0.03, maneMat);
        manePivotFix(mane);
        neckPivot.add(mane);

        function manePivotFix(m) {
            m.position.set(-0.03, 0.02, 0);
        }

        // Flowing Tail
        const tailPivot = new THREE.Group();
        tailPivot.position.set(-0.74, 0.96, 0);
        bodyGroup.add(tailPivot);
        const tail = makeExtruded((s) => {
            s.moveTo(0, 0.05);
            s.quadraticCurveTo(-0.36, -0.02, -0.52, -0.34);
            s.lineTo(-0.32, -0.40);
            s.quadraticCurveTo(-0.20, -0.14, 0, -0.08);
            s.closePath();
        }, 0.12, 0.03, maneMat);
        tailPivot.add(tail);

        // Saddle blanket (тоқым) with national gold border
        const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.56), accentMat);
        blanket.position.set(-0.04, 1.06, 0);
        blanket.castShadow = true;
        const blanketTrim = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.58), goldMat);
        blanketTrim.position.set(-0.04, 0.98, 0);
        bodyGroup.add(blanket, blanketTrim);

        // Articulated 4 Legs
        function makeLeg(x, z) {
            const hip = new THREE.Group();
            hip.position.set(x, 0.72, z);
            const upper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.38, 0.13), coatMat);
            upper.position.y = -0.18;
            upper.castShadow = true;
            hip.add(upper);

            const knee = new THREE.Group();
            knee.position.y = -0.35;
            hip.add(knee);

            const lower = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.34, 0.10), coatMat);
            lower.position.y = -0.16;
            lower.castShadow = true;
            const hoof = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.12), maneMat);
            hoof.position.y = -0.34;
            knee.add(lower, hoof);

            bodyGroup.add(hip);
            return { hip, knee };
        }

        const legs = {
            fl: makeLeg(0.50, 0.15),
            fr: makeLeg(0.50, -0.15),
            bl: makeLeg(-0.52, 0.15),
            br: makeLeg(-0.52, -0.15)
        };

        // Stylized Rider
        const rider = new THREE.Group();
        rider.position.set(-0.05, 1.14, 0);
        bodyGroup.add(rider);

        const riderTorso = makeExtruded((s) => {
            s.moveTo(-0.18, 0);
            s.lineTo(0.18, 0);
            s.lineTo(0.22, 0.56);
            s.lineTo(-0.20, 0.56);
            s.closePath();
        }, 0.28, 0.05, accentMat);
        rider.add(riderTorso);

        const belt = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.08, 0.38), goldMat);
        belt.position.y = 0.14;
        rider.add(belt);

        const riderHead = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), skinMat);
        riderHead.position.set(0.02, 0.74, 0);
        riderHead.castShadow = true;
        rider.add(riderHead);

        // Rider arm reaching forward toward reins
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.10, 0.10), accentMat);
        arm.position.set(0.24, 0.44, 0.14);
        arm.rotation.z = -0.25;
        rider.add(arm);

        // Traditional Kazakh headwear
        let scarf = null;
        if (cfg.isGirl) {
            // Saukele / tall conical festive cap + feather (үкі)
            const saukele = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.46, 6), accentMat);
            saukele.position.set(0.0, 1.04, 0);
            const band = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.20, 0.07, 6), goldMat);
            band.position.set(0.0, 0.85, 0);
            const feather = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 4), whiteMat);
            feather.position.set(-0.04, 1.32, 0);
            feather.rotation.z = 0.25;
            scarf = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.04), goldMat);
            scarf.position.set(-0.24, 0.76, 0);
            rider.add(saukele, band, feather, scarf);
        } else {
            // Tymak / Borik fur-trimmed hat
            const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.23, 0.10, 6), maneMat);
            hatBrim.position.set(0.02, 0.88, 0);
            const hatCrown = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.28, 6), accentMat);
            hatCrown.position.set(0.02, 1.04, 0);
            rider.add(hatBrim, hatCrown);
        }

        function updateGallop(phase, dashStrength) {
            const p = phase;
            const stride = 0.72 + dashStrength * 0.28;
            // Realistic asymmetric 4-beat gallop
            legs.fl.hip.rotation.z = Math.sin(p) * stride;
            legs.fl.knee.rotation.z = Math.max(0, -Math.cos(p)) * 0.85;

            legs.fr.hip.rotation.z = Math.sin(p + 0.55) * stride;
            legs.fr.knee.rotation.z = Math.max(0, -Math.cos(p + 0.55)) * 0.85;

            legs.bl.hip.rotation.z = Math.sin(p + Math.PI) * stride;
            legs.bl.knee.rotation.z = Math.max(0, Math.cos(p)) * 0.7;

            legs.br.hip.rotation.z = Math.sin(p + Math.PI + 0.5) * stride;
            legs.br.knee.rotation.z = Math.max(0, Math.cos(p + 0.5)) * 0.7;

            bodyGroup.position.y = Math.abs(Math.sin(p)) * (0.14 + dashStrength * 0.08);
            bodyGroup.rotation.z = Math.cos(p) * 0.07 - dashStrength * 0.10;
            neckPivot.rotation.z = -0.12 + Math.sin(p) * 0.14 - dashStrength * 0.12;
            tailPivot.rotation.z = 0.15 + Math.sin(p * 2) * 0.24 + dashStrength * 0.25;
            rider.rotation.z = -0.14 - dashStrength * 0.18 + Math.sin(p) * 0.06;
            if (scarf) {
                scarf.rotation.z = 0.15 + Math.sin(p * 2.2) * 0.28;
            }
        }

        return { root, updateGallop };
    }

    /**
     * Dust puff particle pool for gallop / sliding feet.
     */
    function createDustPool(scene, count) {
        const puffs = [];
        const pMat = mat(0xefe4c8, { roughness: 0.95 });
        const geo = new THREE.DodecahedronGeometry(0.14, 0);
        for (let i = 0; i < count; i++) {
            const m = new THREE.Mesh(geo, pMat);
            m.visible = false;
            scene.add(m);
            puffs.push({ mesh: m, life: 0, maxLife: 0.5, vx: 0, vy: 0 });
        }
        let cursor = 0;
        return {
            spawn(x, y, z, vx, vy) {
                const p = puffs[cursor];
                cursor = (cursor + 1) % puffs.length;
                p.mesh.position.set(x, y, z);
                p.mesh.scale.setScalar(0.75);
                p.mesh.visible = true;
                p.life = p.maxLife;
                p.vx = vx || -1.2;
                p.vy = vy || 0.7;
            },
            update(dt) {
                for (let i = 0; i < puffs.length; i++) {
                    const p = puffs[i];
                    if (p.life > 0) {
                        p.life -= dt;
                        p.mesh.position.x += p.vx * dt;
                        p.mesh.position.y += p.vy * dt;
                        const s = Math.max(0.01, (p.life / p.maxLife) * 1.15);
                        p.mesh.scale.setScalar(s);
                        if (p.life <= 0) p.mesh.visible = false;
                    }
                }
            }
        };
    }

    /**
     * Stylized Tug-of-War Athlete built from beveled ExtrudeGeometry & articulated limbs.
     */
    function buildTugAthlete(teamColor, facingSign) {
        // facingSign = +1 faces right (towards center for left team), -1 faces left (for right team)
        const root = new THREE.Group();
        const bodyPivot = new THREE.Group();
        bodyPivot.position.y = 0.62;
        root.add(bodyPivot);

        const jerseyMat = mat(teamColor, { roughness: 0.6 });
        const pantsMat = mat(0x2c3e50, { roughness: 0.78 });
        const bootMat = mat(0x3a2415, { roughness: 0.85 });
        const goldMat = mat(PALETTE.gold, { roughness: 0.4, metalness: 0.2 });
        const skinMat = mat(PALETTE.skin, { roughness: 0.7 });

        // Legs (pivoted at hips)
        function makeLeg(zOff) {
            const hip = new THREE.Group();
            hip.position.set(0, 0, zOff);
            const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.18), pantsMat);
            leg.position.y = -0.28;
            leg.castShadow = true;
            const boot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.20), bootMat);
            boot.position.set(0.03 * facingSign, -0.54, 0);
            hip.add(leg, boot);
            bodyPivot.add(hip);
            return hip;
        }
        const legFront = makeLeg(0.13);
        const legBack = makeLeg(-0.13);

        // Beveled torso
        const torsoGroup = new THREE.Group();
        bodyPivot.add(torsoGroup);

        const torso = makeExtruded((s) => {
            s.moveTo(-0.20, 0);
            s.lineTo(0.20, 0);
            s.lineTo(0.25, 0.66);
            s.lineTo(-0.23, 0.66);
            s.closePath();
        }, 0.34, 0.06, jerseyMat);
        torsoGroup.add(torso);

        const sash = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.10, 0.42), goldMat);
        sash.position.y = 0.14;
        torsoGroup.add(sash);

        const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.20, 0), skinMat);
        head.position.set(0, 0.84, 0);
        head.castShadow = true;
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.22, 0.12, 6), jerseyMat);
        cap.position.set(0, 0.97, 0);
        const capTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 6), goldMat);
        capTrim.position.set(0, 0.91, 0);
        torsoGroup.add(head, cap, capTrim);

        // Arms reaching toward the rope
        const armGroup = new THREE.Group();
        armGroup.position.set(0.08 * facingSign, 0.46, 0);
        torsoGroup.add(armGroup);
        [-0.18, 0.18].forEach((az) => {
            const arm = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.12), jerseyMat);
            arm.position.set(0.24 * facingSign, 0, az);
            arm.castShadow = true;
            const fist = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08, 0), skinMat);
            fist.position.set(0.50 * facingSign, 0, az * 0.35);
            armGroup.add(arm, fist);
        });

        return {
            root,
            setPose(leanBackRad, stepPhase, armAngle, braceSpread) {
                // Positive leanBackRad tilts away from center (-facingSign direction)
                torsoGroup.rotation.z = leanBackRad * facingSign;
                const s = Math.sin(stepPhase) * 0.36;
                legFront.rotation.z = (braceSpread + s) * facingSign;
                legBack.rotation.z = (-braceSpread - s) * facingSign;
                armGroup.rotation.z = (armAngle - leanBackRad * 0.5) * facingSign;
            }
        };
    }

    /**
     * Builds a sculpted 2.5D/3D Asyk knucklebone using ExtrudeGeometry + beveled ridges.
     */
    function buildAsykMesh(accentColor, isSaka) {
        const g = new THREE.Group();
        const boneMat = mat(isSaka ? 0xfff5d6 : PALETTE.asykBone, {
            roughness: isSaka ? 0.38 : 0.62,
            metalness: isSaka ? 0.18 : 0.04
        });

        const body = makeExtruded((s) => {
            s.moveTo(-0.22, -0.34);
            s.quadraticCurveTo(-0.34, -0.04, -0.20, 0.30);
            s.quadraticCurveTo(-0.08, 0.40, 0.0, 0.28);
            s.quadraticCurveTo(0.08, 0.40, 0.22, 0.30);
            s.quadraticCurveTo(0.32, 0.02, 0.20, -0.34);
            s.quadraticCurveTo(0.0, -0.22, -0.22, -0.34);
        }, 0.22, 0.07, boneMat);
        g.add(body);

        // Characteristic central groove & colored accent stripe on Saka
        const groove = new THREE.Mesh(
            new THREE.BoxGeometry(0.14, 0.38, 0.30),
            mat(isSaka ? accentColor : 0xdccbb0, { roughness: 0.45 })
        );
        groove.position.y = -0.02;
        g.add(groove);

        if (isSaka) {
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 6, 12), mat(PALETTE.gold, { metalness: 0.3 }));
            ring.rotation.y = Math.PI / 2;
            g.add(ring);
        }
        return g;
    }

    /* =========================================================================
       1. INDEX & MENU STEPPE PANORAMA BACKGROUND
       ========================================================================= */
    const SteppeBgScene = {
        mount(container) {
            if (!container || !global.THREE || this._mounted) return;
            this._mounted = true;
            const renderer = createRenderer(container);
            const scene = createBaseScene(0xa8dcff);
            const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 80);
            camera.position.set(0, 3.2, 13.5);
            camera.lookAt(0, 1.5, -4);

            const landscape = buildSteppeLandscape(scene, {
                yurtPositions: [
                    { x: -6.2, y: 0, z: -6.0, scale: 1.05 },
                    { x: 6.8, y: 0, z: -7.5, scale: 0.85 }
                ]
            });

            // Add two gentle grazing horses in the steppe
            const h1 = buildHorseRider({ horseColor: PALETTE.horseBay, accentColor: PALETTE.blue, isGirl: false });
            h1.root.position.set(-2.5, 0, -2.5);
            h1.root.scale.setScalar(0.85);
            const h2 = buildHorseRider({ horseColor: PALETTE.horseWhite, accentColor: PALETTE.red, isGirl: true });
            h2.root.position.set(2.8, 0, -3.2);
            h2.root.scale.setScalar(0.82);
            h2.root.rotation.y = Math.PI;
            scene.add(h1.root, h2.root);

            const resize = () => {
                const w = container.clientWidth || window.innerWidth;
                const h = container.clientHeight || window.innerHeight;
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
                renderer.setSize(w, h, false);
            };
            resize();
            window.addEventListener('resize', resize);

            let prev = performance.now();
            const tick = (now) => {
                const dt = Math.min(0.05, (now - prev) / 1000);
                prev = now;
                const t = now * 0.001;
                landscape.update(dt, 0);
                h1.updateGallop(t * 4.2, 0.05);
                h2.updateGallop(t * 4.2 + 1.4, 0.05);
                camera.position.x = Math.sin(t * 0.25) * 0.9;
                camera.lookAt(0, 1.4, -4);
                renderer.render(scene, camera);
                requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
        }
    };

    /* =========================================================================
       2. БӘЙГЕ (2-4 PLAYERS POLYGONAL RACE TRACK)
       ========================================================================= */
    const BaigeScene = {
        _ctx: null,
        init(container, playerCount) {
            if (!container || !global.THREE) return;
            this.dispose();
            container.innerHTML = '';

            const renderer = createRenderer(container);
            const scene = createBaseScene(0xa8dcff);
            const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 90);
            camera.position.set(0, 4.2, 13.5);
            camera.lookAt(0, 0.9, -1);

            const landscape = buildSteppeLandscape(scene, {
                width: 48,
                yurtPositions: [
                    { x: -10, y: 0, z: -8.5, scale: 1.0 },
                    { x: 9.5, y: 0, z: -9.5, scale: 0.9 }
                ]
            });

            // Dirt racecourse strip + wooden rails
            const trackDepth = 4.6;
            const trackMesh = new THREE.Mesh(
                new THREE.BoxGeometry(36, 0.12, trackDepth),
                mat(PALETTE.trackDirt, { roughness: 0.92 })
            );
            trackMesh.position.set(0, 0.01, 0.4);
            trackMesh.receiveShadow = true;
            scene.add(trackMesh);

            // Back fence rail
            const railMat = mat(PALETTE.wood);
            for (let rx = -14; rx <= 14; rx += 3.5) {
                const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.75, 0.14), railMat);
                post.position.set(rx, 0.37, -1.9);
                post.castShadow = true;
                scene.add(post);
            }
            const topBar = new THREE.Mesh(new THREE.BoxGeometry(30, 0.09, 0.10), mat(PALETTE.trackBorder));
            topBar.position.set(0, 0.68, -1.9);
            scene.add(topBar);

            // Lane dividers
            for (let l = 1; l < playerCount; l++) {
                const zLine = -1.7 + (l / playerCount) * (trackDepth - 0.4);
                const divider = new THREE.Mesh(new THREE.BoxGeometry(32, 0.03, 0.06), mat(PALETTE.trackBorder));
                divider.position.set(0, 0.08, zLine);
                scene.add(divider);
            }

            // Finish Arch on the left side (horses gallop right-to-left: progress 92 -> 5)
            const finishX = -8.6;
            const archGroup = new THREE.Group();
            archGroup.position.set(finishX, 0, 0.4);
            [-trackDepth * 0.5, trackDepth * 0.5].forEach((az) => {
                const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.2, 6), mat(PALETTE.gold));
                pillar.position.set(0, 1.6, az);
                pillar.castShadow = true;
                archGroup.add(pillar);
            });
            const banner = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.55, trackDepth + 0.4), mat(PALETTE.red));
            banner.position.set(0, 3.1, 0);
            const bannerTrim = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, trackDepth + 0.5), mat(PALETTE.gold));
            bannerTrim.position.set(0, 2.82, 0);
            archGroup.add(banner, bannerTrim);
            scene.add(archGroup);

            const playerColors = [PALETTE.blue, PALETTE.red, PALETTE.green, PALETTE.orange];
            const horseColors = [PALETTE.horseBay, PALETTE.horseBlack, PALETTE.horseChestnut, PALETTE.horseWhite];
            const dust = createDustPool(scene, 24);

            const racers = [];
            for (let i = 0; i < playerCount; i++) {
                const zPos = -1.35 + ((i + 0.5) / playerCount) * (trackDepth - 0.6);
                const rider = buildHorseRider({
                    horseColor: horseColors[i % horseColors.length],
                    accentColor: playerColors[i % playerColors.length],
                    isGirl: false
                });
                rider.root.rotation.y = Math.PI; // Face left towards finish line
                const scale = playerCount <= 2 ? 1.0 : (playerCount === 3 ? 0.88 : 0.78);
                rider.root.scale.setScalar(scale);
                const startX = 8.4;
                rider.root.position.set(startX, 0.06, zPos);
                scene.add(rider.root);
                racers.push({
                    id: i + 1,
                    rider,
                    x: startX,
                    targetX: startX,
                    dash: 0,
                    phase: i * 1.1,
                    zPos,
                    dustTimer: 0
                });
            }

            const resize = () => {
                const w = container.clientWidth || 600;
                const h = container.clientHeight || 300;
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
                renderer.setSize(w, h, false);
            };
            resize();
            const ro = observeResize(container, resize);

            let prev = performance.now();
            let rafId = 0;
            const ctx = {
                racers,
                finishX,
                startX: 8.4,
                dispose() {
                    cancelAnimationFrame(rafId);
                    ro.disconnect();
                    renderer.dispose();
                }
            };
            this._ctx = ctx;

            const tick = (now) => {
                const dt = Math.min(0.05, (now - prev) / 1000);
                prev = now;
                landscape.update(dt, 0);
                dust.update(dt);

                racers.forEach((r, idx) => {
                    if (r.dash > 0.01) r.dash *= Math.pow(0.03, dt);
                    else r.dash = 0;

                    const alpha = 1 - Math.pow(0.002, dt);
                    r.x = lerp(r.x, r.targetX, alpha);
                    // Subtle peloton oscillation so pack feels alive
                    const pelotonWobble = Math.sin(now * 0.0028 + idx * 1.7) * 0.10;
                    r.rider.root.position.x = clamp(r.x + pelotonWobble, finishX - 0.2, 8.8);

                    const speed = 10.5 + r.dash * 8.0;
                    r.phase += speed * dt;
                    r.rider.updateGallop(r.phase, r.dash);

                    r.dustTimer += dt * (1 + r.dash * 2.5);
                    if (r.dustTimer > 0.16) {
                        r.dustTimer = 0;
                        dust.spawn(r.rider.root.position.x + 0.65, 0.15, r.zPos, 1.4, 0.6);
                    }
                });

                renderer.render(scene, camera);
                rafId = requestAnimationFrame(tick);
            };
            rafId = requestAnimationFrame(tick);
        },
        setProgress(id, progress, isBurst) {
            if (!this._ctx) return;
            const r = this._ctx.racers[id - 1];
            if (!r) return;
            // progress goes from 92 (start) down to 5 (finish)
            const t = clamp((92 - progress) / (92 - 5), 0, 1);
            r.targetX = lerp(this._ctx.startX, this._ctx.finishX, t);
            if (isBurst) r.dash = 1.0;
        },
        dispose() {
            if (this._ctx) {
                this._ctx.dispose();
                this._ctx = null;
            }
        }
    };

    /* =========================================================================
       3. ҚЫЗ ҚУУ (2.5D ENDLESS STEPPE CHASE, BOUNDED INSIDE VISIBLE CAMERA)
       ========================================================================= */
    const KyzquuScene = {
        _ctx: null,
        init(container) {
            if (!container || !global.THREE) return;
            this.dispose();
            container.innerHTML = '';

            const renderer = createRenderer(container);
            const scene = createBaseScene(0xa8dcff);
            const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 90);
            camera.position.set(0, 2.7, 10.8);
            camera.lookAt(0, 1.0, 0);

            const landscape = buildSteppeLandscape(scene, {
                width: 48,
                yurtPositions: [
                    { x: -6.5, y: 0, z: -7.5, scale: 0.95 },
                    { x: 7.5, y: 0, z: -8.5, scale: 0.85 }
                ],
                scrollDecor: true
            });

            // Steppe dirt path & scrolling wooden fence posts for speed sensation
            const path = new THREE.Mesh(
                new THREE.BoxGeometry(44, 0.1, 3.8),
                mat(PALETTE.trackDirt, { roughness: 0.92 })
            );
            path.position.set(0, 0.01, 0.2);
            path.receiveShadow = true;
            scene.add(path);

            const posts = [];
            const postMat = mat(PALETTE.wood);
            for (let i = 0; i < 12; i++) {
                const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.65, 0.12), postMat);
                p.position.set(-14 + i * 2.5, 0.32, -1.8);
                p.castShadow = true;
                scene.add(p);
                posts.push(p);
            }

            const boy = buildHorseRider({ horseColor: PALETTE.horseBay, accentColor: PALETTE.blue, isGirl: false });
            const girl = buildHorseRider({ horseColor: PALETTE.horseWhite, accentColor: PALETTE.red, isGirl: true });
            boy.root.scale.setScalar(0.95);
            girl.root.scale.setScalar(0.90);
            boy.root.position.set(-1.5, 0.05, 0.7);
            girl.root.position.set(1.5, 0.05, -0.35);
            scene.add(boy.root, girl.root);

            const dust = createDustPool(scene, 18);

            const getHorizontalBounds = () => {
                // Compute visible horizontal world bounds at closest rider Z plane (boy at z=0.7)
                // and reserve 1.45 world units for horse+rider half-width so riders never clip edges.
                const distToCam = camera.position.z - 0.7;
                const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * distToCam;
                const halfW = halfH * camera.aspect;
                const safeHalfW = Math.max(1.8, halfW - 1.45);
                return { halfW, safeHalfW };
            };

            const getGapTargets = (gapVal, safeHalfW) => {
                // Map gap [0..4] cleanly across the arena:
                // 0 = boy caught up, 2 = start (girl ahead by 2 steps), 4 = girl max breakaway
                const t = clamp(gapVal / 4, 0, 1);
                const boyNorm = lerp(0.06, -0.74, t);
                const girlNorm = lerp(0.18, 0.76, t);
                return {
                    boyX: boyNorm * safeHalfW,
                    girlX: girlNorm * safeHalfW
                };
            };

            const resize = () => {
                const w = container.clientWidth || 500;
                const h = container.clientHeight || 400;
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
                renderer.setSize(w, h, false);
            };
            resize();
            const ro = observeResize(container, resize);

            const initBounds = getHorizontalBounds();
            const initPos = getGapTargets(2, initBounds.safeHalfW);
            boy.root.position.x = initPos.boyX;
            girl.root.position.x = initPos.girlX;

            let prev = performance.now();
            let rafId = 0;
            const ctx = {
                gap: 2,
                boyDash: 0,
                girlDash: 0,
                boyX: initPos.boyX,
                girlX: initPos.girlX,
                halfW: initBounds.halfW,
                safeHalfW: initBounds.safeHalfW,
                boyPhase: 0,
                girlPhase: 1.0,
                dustTimer: 0,
                dispose() {
                    cancelAnimationFrame(rafId);
                    ro.disconnect();
                    renderer.dispose();
                }
            };
            this._ctx = ctx;

            const tick = (now) => {
                const dt = Math.min(0.05, (now - prev) / 1000);
                prev = now;

                const bounds = getHorizontalBounds();
                const safeHalfW = bounds.safeHalfW;
                ctx.halfW = bounds.halfW;
                ctx.safeHalfW = safeHalfW;

                const targets = getGapTargets(ctx.gap, safeHalfW);

                if (ctx.boyDash > 0.01) ctx.boyDash *= Math.pow(0.025, dt);
                else ctx.boyDash = 0;
                if (ctx.girlDash > 0.01) ctx.girlDash *= Math.pow(0.025, dt);
                else ctx.girlDash = 0;

                const dashSpan = safeHalfW * 0.12;
                const boyTargetX = clamp(targets.boyX + Math.sin(ctx.boyDash * Math.PI) * dashSpan, -safeHalfW, safeHalfW);
                const girlTargetX = clamp(targets.girlX + Math.sin(ctx.girlDash * Math.PI) * dashSpan, -safeHalfW, safeHalfW);

                const alpha = 1 - Math.pow(0.0015, dt);
                ctx.boyX = clamp(lerp(ctx.boyX, boyTargetX, alpha), -safeHalfW, safeHalfW);
                ctx.girlX = clamp(lerp(ctx.girlX, girlTargetX, alpha), -safeHalfW, safeHalfW);

                boy.root.position.x = ctx.boyX;
                girl.root.position.x = ctx.girlX;

                ctx.boyPhase += (11.5 + ctx.boyDash * 7.5) * dt;
                ctx.girlPhase += (11.5 + ctx.girlDash * 7.5) * dt;
                boy.updateGallop(ctx.boyPhase, ctx.boyDash);
                girl.updateGallop(ctx.girlPhase, ctx.girlDash);

                // Scroll steppe decor & fence posts
                const scrollSpeed = 4.6;
                landscape.update(dt, scrollSpeed * 0.45);
                posts.forEach((p) => {
                    p.position.x -= scrollSpeed * dt;
                    if (p.position.x < -15) p.position.x += 30;
                });

                ctx.dustTimer += dt;
                if (ctx.dustTimer > 0.14) {
                    ctx.dustTimer = 0;
                    dust.spawn(ctx.boyX - 0.6, 0.14, 0.7, -2.5, 0.6);
                    dust.spawn(ctx.girlX - 0.6, 0.14, -0.35, -2.5, 0.6);
                }
                dust.update(dt);

                renderer.render(scene, camera);
                rafId = requestAnimationFrame(tick);
            };
            rafId = requestAnimationFrame(tick);
        },
        setState(gap, boyBurst, girlBurst) {
            if (!this._ctx) return;
            this._ctx.gap = clamp(gap, 0, 4);
            if (boyBurst) this._ctx.boyDash = 1.0;
            if (girlBurst) this._ctx.girlDash = 1.0;
        },
        getBoundsReport() {
            if (!this._ctx) return null;
            return {
                gap: this._ctx.gap,
                boyX: this._ctx.boyX,
                girlX: this._ctx.girlX,
                safeHalfW: this._ctx.safeHalfW,
                halfW: this._ctx.halfW
            };
        },
        dispose() {
            if (this._ctx) {
                this._ctx.dispose();
                this._ctx = null;
            }
        }
    };

    /* =========================================================================
       4. АСЫҚ АТУ (POLYGONAL ASYK SPIN IN FLIGHT, HIT KNOCKOUT & BOUNCE)
       ========================================================================= */
    const AsykScene = {
        _ctx: null,
        init(container) {
            if (!container || !global.THREE) return;
            this.dispose();
            container.innerHTML = '';

            const renderer = createRenderer(container);
            const scene = createBaseScene(0xa8dcff);
            const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 80);
            camera.position.set(0, 4.4, 9.2);
            camera.lookAt(0, 0.4, -0.2);

            const landscape = buildSteppeLandscape(scene, {
                yurtPositions: [{ x: 0, y: 0, z: -8.5, scale: 0.95 }]
            });

            // Traditional felt mat (текемет)
            const matBase = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.10, 4.2), mat(PALETTE.feltMat));
            matBase.position.set(0, 0.05, 0.2);
            matBase.receiveShadow = true;
            const matBorder = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.06, 4.5), mat(PALETTE.feltBorder));
            matBorder.position.set(0, 0.03, 0.2);
            scene.add(matBorder, matBase);

            // Center line on felt mat
            const midLine = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 3.8), mat(PALETTE.gold));
            midLine.position.set(0, 0.06, 0.2);
            scene.add(midLine);

            // Build 10 standing target Asyks for each side (Side 1 left-back, Side 2 right-back)
            const targets = { 1: [], 2: [] };
            for (let side = 1; side <= 2; side++) {
                const sideSign = side === 1 ? -1 : 1;
                const accent = side === 1 ? PALETTE.blue : PALETTE.red;
                for (let k = 0; k < 10; k++) {
                    const col = k % 5;
                    const row = Math.floor(k / 5);
                    const tx = sideSign * (1.05 + col * 0.48);
                    const tz = -0.75 + row * 0.65;
                    const m = buildAsykMesh(accent, false);
                    m.scale.setScalar(0.55);
                    m.position.set(tx, 0.30, tz);
                    scene.add(m);
                    targets[side].push({
                        mesh: m,
                        baseX: tx, baseY: 0.30, baseZ: tz,
                        hit: false,
                        vx: 0, vy: 0, vz: 0,
                        rx: 0, rz: 0,
                        animating: false
                    });
                }
            }

            // Shooter Saka Asyk
            const sakaBlue = buildAsykMesh(PALETTE.blue, true);
            const sakaRed = buildAsykMesh(PALETTE.red, true);
            sakaBlue.scale.setScalar(0.75);
            sakaRed.scale.setScalar(0.75);
            sakaBlue.position.set(-2.1, 0.36, 1.75);
            sakaRed.position.set(2.1, 0.36, 1.75);
            scene.add(sakaBlue, sakaRed);

            const dust = createDustPool(scene, 14);

            const resize = () => {
                const w = container.clientWidth || 420;
                const h = container.clientHeight || 420;
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
                renderer.setSize(w, h, false);
            };
            resize();
            const ro = observeResize(container, resize);

            let prev = performance.now();
            let rafId = 0;
            const activeThrows = [];
            const minZoom = 0.7;
            const maxZoom = 1.85;

            const syncZoomUi = (z) => {
                const resetBtn = document.getElementById('as-zoom-reset');
                const inBtn = document.getElementById('as-zoom-in');
                const outBtn = document.getElementById('as-zoom-out');
                if (resetBtn) resetBtn.innerText = Math.round(z * 100) + '%';
                if (inBtn) inBtn.disabled = z >= maxZoom - 0.01;
                if (outBtn) outBtn.disabled = z <= minZoom + 0.01;
            };

            const wheelTarget = container.parentElement || container;
            const onWheel = (e) => {
                e.preventDefault();
                const delta = -Math.sign(e.deltaY) * 0.15;
                this.setZoom(ctx.targetZoom + delta);
            };
            wheelTarget.addEventListener('wheel', onWheel, { passive: false });

            const ctx = {
                targets,
                sakas: { 1: sakaBlue, 2: sakaRed },
                activeThrows,
                dust,
                zoom: 1.0,
                targetZoom: 1.0,
                minZoom,
                maxZoom,
                syncZoomUi,
                dispose() {
                    cancelAnimationFrame(rafId);
                    wheelTarget.removeEventListener('wheel', onWheel);
                    ro.disconnect();
                    renderer.dispose();
                }
            };
            this._ctx = ctx;
            syncZoomUi(1.0);

            const tick = (now) => {
                const dt = Math.min(0.05, (now - prev) / 1000);
                prev = now;
                landscape.update(dt, 0);
                dust.update(dt);

                const zoomAlpha = 1 - Math.pow(0.0005, dt);
                ctx.zoom = lerp(ctx.zoom, ctx.targetZoom, zoomAlpha);
                camera.position.set(0, 0.4 + 4.0 / ctx.zoom, -0.2 + 9.4 / ctx.zoom);
                camera.lookAt(0, 0.4, -0.2);

                // Idle gentle bob on waiting Sakas
                [1, 2].forEach((side) => {
                    const isFlying = activeThrows.some((t) => t.side === side);
                    if (!isFlying) {
                        const s = ctx.sakas[side];
                        s.rotation.y += dt * 1.4 * (side === 1 ? 1 : -1);
                        s.position.y = 0.36 + Math.sin(now * 0.004 + side) * 0.04;
                    }
                });

                // Update flying Sakas (arc, spin, impact, bounce)
                for (let i = activeThrows.length - 1; i >= 0; i--) {
                    const tr = activeThrows[i];
                    tr.elapsed += dt;
                    const saka = ctx.sakas[tr.side];

                    if (tr.phase === 'flight') {
                        const u = clamp(tr.elapsed / tr.flightDur, 0, 1);
                        saka.position.x = lerp(tr.startX, tr.endX, u);
                        saka.position.z = lerp(tr.startZ, tr.endZ, u);
                        saka.position.y = lerp(0.36, 0.36, u) + Math.sin(u * Math.PI) * 1.65;
                        // Rapid spin in flight
                        saka.rotation.x += dt * 18;
                        saka.rotation.y += dt * 14;
                        saka.rotation.z += dt * 9;

                        if (u >= 1) {
                            tr.phase = 'bounce';
                            tr.elapsed = 0;
                            dust.spawn(tr.endX, 0.18, tr.endZ, 0, 0.9);
                            if (tr.isHit && tr.target) {
                                tr.target.hit = true;
                                tr.target.animating = true;
                                tr.target.vx = (tr.side === 1 ? -1 : 1) * 1.6;
                                tr.target.vy = 2.4;
                                tr.target.vz = -1.8;
                            }
                            tr.bvx = tr.isHit ? (tr.side === 1 ? 1.1 : -1.1) : (tr.side === 1 ? -0.7 : 0.7);
                            tr.bvy = tr.isHit ? 2.1 : 1.5;
                            tr.bvz = tr.isHit ? 1.5 : -0.6;
                        }
                    } else if (tr.phase === 'bounce') {
                        saka.position.x += tr.bvx * dt;
                        saka.position.z += tr.bvz * dt;
                        saka.position.y += tr.bvy * dt;
                        tr.bvy -= 9.8 * dt;
                        saka.rotation.x += dt * 9;
                        saka.rotation.z += dt * 7;

                        if (saka.position.y <= 0.28) {
                            saka.position.y = 0.28;
                            tr.bvy = Math.abs(tr.bvy) * 0.42;
                            tr.bvx *= 0.65;
                            tr.bvz *= 0.65;
                            if (tr.bvy < 0.45) {
                                tr.phase = 'return';
                                tr.elapsed = 0;
                                tr.retX = saka.position.x;
                                tr.retZ = saka.position.z;
                            }
                        }
                    } else if (tr.phase === 'return') {
                        const u = clamp(tr.elapsed / 0.35, 0, 1);
                        saka.position.x = lerp(tr.retX, tr.startX, u);
                        saka.position.z = lerp(tr.retZ, tr.startZ, u);
                        saka.position.y = lerp(0.28, 0.36, u);
                        if (u >= 1) {
                            saka.rotation.set(0, 0, 0);
                            activeThrows.splice(i, 1);
                        }
                    }
                }

                // Update knocked target physics
                [1, 2].forEach((side) => {
                    targets[side].forEach((tg) => {
                        if (!tg.animating) return;
                        tg.mesh.position.x += tg.vx * dt;
                        tg.mesh.position.y += tg.vy * dt;
                        tg.mesh.position.z += tg.vz * dt;
                        tg.vy -= 10.5 * dt;
                        tg.mesh.rotation.x += dt * 8;
                        tg.mesh.rotation.z += dt * 6;
                        if (tg.mesh.position.y <= 0.18) {
                            tg.mesh.position.y = 0.18;
                            tg.vy = Math.abs(tg.vy) * 0.35;
                            tg.vx *= 0.5;
                            tg.vz *= 0.5;
                            if (tg.vy < 0.3) {
                                tg.animating = false;
                                tg.mesh.rotation.set(Math.PI / 2, 0.6, 0.4);
                                tg.mesh.scale.setScalar(0.42);
                            }
                        }
                    });
                });

                renderer.render(scene, camera);
                rafId = requestAnimationFrame(tick);
            };
            rafId = requestAnimationFrame(tick);
        },
        reset() {
            if (!this._ctx) return;
            this._ctx.activeThrows.length = 0;
            [1, 2].forEach((side) => {
                this._ctx.targets[side].forEach((tg) => {
                    tg.hit = false;
                    tg.animating = false;
                    tg.mesh.position.set(tg.baseX, tg.baseY, tg.baseZ);
                    tg.mesh.rotation.set(0, 0, 0);
                    tg.mesh.scale.setScalar(0.55);
                });
            });
        },
        throwAsyk(side, isHit, targetIndex) {
            if (!this._ctx) return;
            const sideSign = side === 1 ? -1 : 1;
            const startX = sideSign * 2.1;
            const startZ = 1.75;
            const list = this._ctx.targets[side];
            const tg = isHit && list[targetIndex] ? list[targetIndex] : null;
            const endX = tg ? tg.baseX : sideSign * 0.65;
            const endZ = tg ? tg.baseZ : -1.3;

            this._ctx.activeThrows.push({
                side,
                isHit,
                target: tg,
                phase: 'flight',
                elapsed: 0,
                flightDur: 0.42,
                startX, startZ,
                endX, endZ
            });
        },
        setZoom(val) {
            if (!this._ctx) return;
            this._ctx.targetZoom = clamp(val, this._ctx.minZoom, this._ctx.maxZoom);
            this._ctx.syncZoomUi(this._ctx.targetZoom);
        },
        zoomIn() {
            if (!this._ctx) return;
            this.setZoom(this._ctx.targetZoom + 0.2);
        },
        zoomOut() {
            if (!this._ctx) return;
            this.setZoom(this._ctx.targetZoom - 0.2);
        },
        resetZoom() {
            this.setZoom(1.0);
        },
        getZoom() {
            if (!this._ctx) return null;
            return {
                zoom: this._ctx.zoom,
                targetZoom: this._ctx.targetZoom,
                minZoom: this._ctx.minZoom,
                maxZoom: this._ctx.maxZoom
            };
        },
        dispose() {
            if (this._ctx) {
                this._ctx.dispose();
                this._ctx = null;
            }
        }
    };

    /* =========================================================================
       5. АРҚАН ТАРТЫС (2 TEAMS + ROPE + FLAG, MICRO-STRUGGLE & REAL PULL)
       ========================================================================= */
    const ArkanScene = {
        _ctx: null,
        init(container) {
            if (!container || !global.THREE) return;
            this.dispose();
            container.innerHTML = '';

            const renderer = createRenderer(container);
            const scene = createBaseScene(0xa8dcff);
            const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 80);
            camera.position.set(0, 3.1, 10.6);
            camera.lookAt(0, 0.9, 0);

            const landscape = buildSteppeLandscape(scene, {
                yurtPositions: [
                    { x: -6.5, y: 0, z: -7.5, scale: 0.9 },
                    { x: 6.5, y: 0, z: -7.5, scale: 0.9 }
                ]
            });

            // Turf & center tug line
            const groundStrip = new THREE.Mesh(
                new THREE.BoxGeometry(24, 0.10, 4.4),
                mat(0x5da447, { roughness: 0.9 })
            );
            groundStrip.position.set(0, 0.01, 0);
            groundStrip.receiveShadow = true;
            scene.add(groundStrip);

            const centerMarker = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 3.6), mat(PALETTE.red));
            centerMarker.position.set(0, 0.03, 0);
            scene.add(centerMarker);

            // Side boundary threshold lines
            [-2.8, 2.8].forEach((bx) => {
                const bLine = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 3.2), mat(PALETTE.trackBorder));
                bLine.position.set(bx, 0.02, 0);
                scene.add(bLine);
            });

            // Connected Rig (moves together as rope shifts)
            const rig = new THREE.Group();
            scene.add(rig);

            // Rope + knots + central flag
            const ropeGroup = new THREE.Group();
            ropeGroup.position.y = 0.98;
            rig.add(ropeGroup);

            const ropeMesh = new THREE.Mesh(
                new THREE.CylinderGeometry(0.06, 0.06, 8.6, 8),
                mat(PALETTE.rope, { roughness: 0.85 })
            );
            ropeMesh.rotation.z = Math.PI / 2;
            ropeMesh.castShadow = true;
            ropeGroup.add(ropeMesh);

            for (let kx = -3.6; kx <= 3.6; kx += 0.6) {
                const knot = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.022, 5, 8), mat(0xb88652));
                knot.rotation.y = Math.PI / 2;
                knot.position.x = kx;
                ropeGroup.add(knot);
            }

            // Central flag (ортаңғы жалауша)
            const flagGroup = new THREE.Group();
            const flagRing = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 6, 10), mat(PALETTE.gold));
            flagRing.rotation.y = Math.PI / 2;
            const flagCloth = makeExtruded((s) => {
                s.moveTo(-0.16, 0);
                s.lineTo(0.16, 0);
                s.lineTo(0.12, -0.45);
                s.lineTo(0.0, -0.32);
                s.lineTo(-0.12, -0.45);
                s.closePath();
            }, 0.04, 0.01, mat(PALETTE.red));
            flagCloth.position.y = -0.05;
            flagGroup.add(flagRing, flagCloth);
            ropeGroup.add(flagGroup);

            // 3 athletes on Left (Team A - Blue) and 3 athletes on Right (Team B - Red)
            const leftTeam = [];
            const rightTeam = [];
            const offsets = [1.55, 2.45, 3.35];
            offsets.forEach((ox, idx) => {
                const zZig = (idx % 2 === 0 ? 0.14 : -0.14);
                const aL = buildTugAthlete(PALETTE.blue, 1);
                aL.root.position.set(-ox, 0.05, zZig);
                rig.add(aL.root);
                leftTeam.push(aL);

                const aR = buildTugAthlete(PALETTE.red, -1);
                aR.root.position.set(ox, 0.05, -zZig);
                rig.add(aR.root);
                rightTeam.push(aR);
            });

            const dust = createDustPool(scene, 16);

            const resize = () => {
                const w = container.clientWidth || 500;
                const h = container.clientHeight || 400;
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
                renderer.setSize(w, h, false);
            };
            resize();
            const ro = observeResize(container, resize);

            let prev = performance.now();
            let rafId = 0;
            const ctx = {
                score: 0,        // -5 (Left/A wins) .. 0 (even) .. +5 (Right/B wins)
                offsetX: 0,
                targetOffsetX: 0,
                heaveImpulse: 0, // -1 (left pulling) .. 0 .. +1 (right pulling)
                stepPhaseA: 0,
                stepPhaseB: 0,
                dustTimer: 0,
                rig,
                flagGroup,
                dispose() {
                    cancelAnimationFrame(rafId);
                    ro.disconnect();
                    renderer.dispose();
                }
            };
            this._ctx = ctx;

            const tick = (now) => {
                const dt = Math.min(0.05, (now - prev) / 1000);
                prev = now;
                const t = now * 0.001;

                landscape.update(dt, 0);
                dust.update(dt);

                if (Math.abs(ctx.heaveImpulse) > 0.01) ctx.heaveImpulse *= Math.pow(0.05, dt);
                else ctx.heaveImpulse = 0;

                const alpha = 1 - Math.pow(0.002, dt);
                ctx.offsetX = lerp(ctx.offsetX, ctx.targetOffsetX, alpha);

                // Even / balanced state: intense micro-struggle with zero net displacement of center!
                const isEven = ctx.score === 0 && Math.abs(ctx.offsetX) < 0.06;
                const microStruggle = isEven ? Math.sin(t * 9.5) * 0.025 : Math.sin(t * 7.0) * 0.015;
                rig.position.x = ctx.offsetX + microStruggle;

                // Central flag tension sway
                flagGroup.rotation.z = -ctx.heaveImpulse * 0.35 + Math.sin(t * 11.0) * 0.08;

                // Determine who is pulling vs being dragged
                const leftPulling = ctx.score < 0 || ctx.heaveImpulse < -0.1;
                const rightPulling = ctx.score > 0 || ctx.heaveImpulse > 0.1;
                const pullMag = clamp(Math.abs(ctx.score) / 5, 0, 1);

                if (leftPulling) ctx.stepPhaseA += (7.5 + pullMag * 5.0) * dt;
                if (rightPulling) ctx.stepPhaseB += (7.5 + pullMag * 5.0) * dt;

                leftTeam.forEach((a, i) => {
                    if (isEven) {
                        // Symmetrical tense tug on equal footing
                        const strain = 0.22 + Math.sin(t * 8.5 + i * 0.5) * 0.04;
                        a.setPose(strain, Math.sin(t * 6.0 + i) * 0.18, 0.05, 0.26);
                    } else if (ctx.score < 0) {
                        // Team A winning: clearly leans back and steps backward pulling rope & opponents!
                        const lean = 0.38 + pullMag * 0.18 + Math.max(0, -ctx.heaveImpulse) * 0.16;
                        a.setPose(lean, ctx.stepPhaseA + i * 0.6, 0.12, 0.30);
                    } else {
                        // Team A being dragged forward resisting!
                        const draggedLean = -0.14 - pullMag * 0.14 + Math.sin(t * 10 + i) * 0.05;
                        a.setPose(draggedLean, ctx.stepPhaseB + i * 0.4, -0.08, 0.36);
                    }
                });

                rightTeam.forEach((a, i) => {
                    if (isEven) {
                        const strain = 0.22 - Math.sin(t * 8.5 + i * 0.5) * 0.04;
                        a.setPose(strain, Math.sin(t * 6.0 + i) * 0.18, 0.05, 0.26);
                    } else if (ctx.score > 0) {
                        // Team B winning: leans back and steps backward pulling rope & opponents!
                        const lean = 0.38 + pullMag * 0.18 + Math.max(0, ctx.heaveImpulse) * 0.16;
                        a.setPose(lean, ctx.stepPhaseB + i * 0.6, 0.12, 0.30);
                    } else {
                        // Team B being dragged forward resisting!
                        const draggedLean = -0.14 - pullMag * 0.14 + Math.sin(t * 10 + i) * 0.05;
                        a.setPose(draggedLean, ctx.stepPhaseA + i * 0.4, -0.08, 0.36);
                    }
                });

                // Dust puffs under heels during active pull
                ctx.dustTimer += dt;
                if (!isEven && ctx.dustTimer > 0.18) {
                    ctx.dustTimer = 0;
                    const sideSign = ctx.score < 0 ? -1 : 1;
                    dust.spawn(ctx.offsetX + sideSign * 2.1, 0.12, 0.2, -sideSign * 0.9, 0.55);
                }

                renderer.render(scene, camera);
                rafId = requestAnimationFrame(tick);
            };
            rafId = requestAnimationFrame(tick);
        },
        setScore(newScore) {
            if (!this._ctx) return;
            const prevScore = this._ctx.score;
            this._ctx.score = clamp(newScore, -5, 5);
            // Map score [-5..+5] to clear displacement [-2.4..+2.4] world units
            this._ctx.targetOffsetX = (this._ctx.score / 5) * 2.4;
            if (this._ctx.score < prevScore) this._ctx.heaveImpulse = -1.0;
            else if (this._ctx.score > prevScore) this._ctx.heaveImpulse = 1.0;
        },
        dispose() {
            if (this._ctx) {
                this._ctx.dispose();
                this._ctx = null;
            }
        }
    };

    /* =========================================================================
       6. ДОМБЫРАШЫ (2.5D PLAYER + DOMBRA IN STEPPE YURT SETTING)
       ========================================================================= */
    const DombraScene = {
        _ctx: null,
        init(container) {
            if (!container || !global.THREE) return;
            this.dispose();
            container.innerHTML = '';

            const renderer = createRenderer(container);
            const scene = createBaseScene(0xffe9bd);
            const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 70);
            camera.position.set(0, 2.3, 6.8);
            camera.lookAt(0, 1.15, 0);

            const landscape = buildSteppeLandscape(scene, {
                yurtPositions: [{ x: -3.8, y: 0, z: -5.5, scale: 0.9 }]
            });

            // Carpet platform
            const rug = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 0.14, 16), mat(PALETTE.feltBorder));
            rug.position.set(0, 0.07, 0.2);
            rug.receiveShadow = true;
            const rugInner = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.50, 0.16, 16), mat(PALETTE.feltMat));
            rugInner.position.set(0, 0.08, 0.2);
            scene.add(rug, rugInner);

            // Stylized Dombra Player
            const player = new THREE.Group();
            player.position.set(0, 0.16, 0.2);
            scene.add(player);

            const robeMat = mat(PALETTE.blue);
            const robeGold = mat(PALETTE.gold);
            const skinMat = mat(PALETTE.skin);
            const woodMat = mat(PALETTE.wood);

            const legsBase = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.34, 8), mat(0x2b3e50));
            legsBase.position.y = 0.17;
            legsBase.castShadow = true;
            player.add(legsBase);

            const torsoGroup = new THREE.Group();
            torsoGroup.position.y = 0.32;
            player.add(torsoGroup);

            const torso = makeExtruded((s) => {
                s.moveTo(-0.34, 0);
                s.lineTo(0.34, 0);
                s.lineTo(0.30, 0.78);
                s.lineTo(-0.30, 0.78);
                s.closePath();
            }, 0.36, 0.06, robeMat);
            torsoGroup.add(torso);

            const trim = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.76, 0.42), robeGold);
            trim.position.y = 0.40;
            torsoGroup.add(trim);

            const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), skinMat);
            head.position.set(0, 1.02, 0.02);
            head.castShadow = true;
            const takiya = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.16, 8), robeMat);
            takiya.position.set(0, 1.22, 0.02);
            const takiyaBand = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.05, 8), robeGold);
            takiyaBand.position.set(0, 1.15, 0.02);
            torsoGroup.add(head, takiya, takiyaBand);

            // 2.5D Dombra instrument (шанақ + мойын)
            const dombra = new THREE.Group();
            dombra.position.set(0.05, 0.44, 0.32);
            dombra.rotation.z = 0.35;
            torsoGroup.add(dombra);

            const soundboard = makeExtruded((s) => {
                s.moveTo(0, -0.32);
                s.quadraticCurveTo(0.32, -0.26, 0.28, 0.06);
                s.quadraticCurveTo(0.20, 0.32, 0, 0.36);
                s.quadraticCurveTo(-0.20, 0.32, -0.28, 0.06);
                s.quadraticCurveTo(-0.32, -0.26, 0, -0.32);
            }, 0.14, 0.04, woodMat);
            const neck = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.92, 0.06), mat(PALETTE.woodDark));
            neck.position.y = 0.74;
            const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.18), robeGold);
            bridge.position.y = -0.10;
            dombra.add(soundboard, neck, bridge);

            // Strumming right arm
            const strumArm = new THREE.Group();
            strumArm.position.set(-0.32, 0.65, 0.18);
            const armMesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.12), robeMat);
            armMesh.position.set(0.22, -0.12, 0.14);
            armMesh.rotation.z = -0.35;
            strumArm.add(armMesh);
            torsoGroup.add(strumArm);

            // Floating musical note blocks
            const notes = [];
            const noteMat = mat(PALETTE.gold, { roughness: 0.3, metalness: 0.2 });
            for (let i = 0; i < 4; i++) {
                const n = new THREE.Mesh(new THREE.OctahedronGeometry(0.10, 0), noteMat);
                n.position.set(-0.4 + i * 0.28, 1.2 + i * 0.35, 0.4);
                scene.add(n);
                notes.push({ mesh: n, phase: i * 1.4 });
            }

            const resize = () => {
                const w = container.clientWidth || 600;
                const h = container.clientHeight || 300;
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
                renderer.setSize(w, h, false);
            };
            resize();
            const ro = observeResize(container, resize);

            let prev = performance.now();
            let rafId = 0;
            const ctx = {
                angry: false,
                angryTimer: 0,
                setAngry(val) {
                    this.angry = !!val;
                    this.angryTimer = val ? 1.2 : 0;
                },
                dispose() {
                    cancelAnimationFrame(rafId);
                    ro.disconnect();
                    renderer.dispose();
                }
            };
            this._ctx = ctx;

            const tick = (now) => {
                const dt = Math.min(0.05, (now - prev) / 1000);
                prev = now;
                const t = now * 0.001;
                landscape.update(dt, 0);

                if (ctx.angry) {
                    ctx.angryTimer -= dt;
                    if (ctx.angryTimer <= 0) ctx.angry = false;
                    torsoGroup.rotation.z = Math.sin(t * 28) * 0.10;
                    strumArm.rotation.z = -0.4;
                    robeMat.color.setHex(PALETTE.red);
                    notes.forEach((n) => { n.mesh.visible = false; });
                } else {
                    robeMat.color.setHex(PALETTE.blue);
                    torsoGroup.rotation.z = Math.sin(t * 3.0) * 0.05;
                    strumArm.rotation.z = Math.sin(t * 14.0) * 0.28;
                    notes.forEach((n, idx) => {
                        n.mesh.visible = true;
                        const p = (t * 0.75 + n.phase) % 2.4;
                        n.mesh.position.y = 1.1 + p * 0.9;
                        n.mesh.position.x = -0.35 + idx * 0.26 + Math.sin(t * 3 + idx) * 0.14;
                        n.mesh.rotation.y += dt * 2.5;
                    });
                }

                renderer.render(scene, camera);
                rafId = requestAnimationFrame(tick);
            };
            rafId = requestAnimationFrame(tick);
        },
        setAngry(flag) {
            if (this._ctx) this._ctx.setAngry(flag);
        },
        dispose() {
            if (this._ctx) {
                this._ctx.dispose();
                this._ctx = null;
            }
        }
    };

    /* =========================================================================
       7. КИІЗ ҮЙ (7-STAGE PROGRESSIVE YURT ASSEMBLY + CRAFTSMAN & SMOKE)
       ========================================================================= */
    const YurtScene = {
        _ctx: null,
        init(container) {
            if (!container || !global.THREE) return;
            this.dispose();
            container.innerHTML = '';

            const renderer = createRenderer(container);
            const scene = createBaseScene(0xa8dcff);
            const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 90);
            camera.position.set(0, 3.25, 10.6);
            camera.lookAt(0, 1.35, 0);

            const landscape = buildSteppeLandscape(scene, {
                width: 48,
                yurtPositions: [
                    { x: -10.0, y: 0, z: -11.0, scale: 0.72 },
                    { x: 10.2, y: 0, z: -11.5, scale: 0.68 }
                ]
            });

            // Central yurt foundation & tekemet rug
            const padBase = new THREE.Mesh(
                new THREE.CylinderGeometry(2.55, 2.70, 0.10, 24),
                mat(0xc9b48a, { roughness: 0.92 })
            );
            padBase.position.set(0, 0.05, 0);
            padBase.receiveShadow = true;
            const tekemet = new THREE.Mesh(
                new THREE.CylinderGeometry(2.12, 2.16, 0.12, 24),
                mat(PALETTE.feltMat, { roughness: 0.9 })
            );
            tekemet.position.set(0, 0.06, 0);
            tekemet.receiveShadow = true;
            const tekemetBorder = new THREE.Mesh(
                new THREE.TorusGeometry(2.04, 0.05, 6, 28),
                mat(PALETTE.feltBorder)
            );
            tekemetBorder.rotation.x = Math.PI / 2;
            tekemetBorder.position.set(0, 0.12, 0);
            scene.add(padBase, tekemet, tekemetBorder);

            // Central Yurt assembly group
            const yurtGroup = new THREE.Group();
            yurtGroup.position.set(0, 0.12, 0);
            scene.add(yurtGroup);

            const R = 2.02;
            const wallH = 1.38;
            const doorHalfAngle = 0.34; // Opening at +Z (angle = 0)

            // --- STAGE 1: КЕРЕГЕ (folding lattice walls) ---
            const keregeGroup = new THREE.Group();
            const woodPoleMat = mat(PALETTE.wood, { roughness: 0.78 });
            const woodDarkMat = mat(PALETTE.woodDark, { roughness: 0.82 });
            const slatCount = 26;
            for (let i = 0; i < slatCount; i++) {
                const ang = doorHalfAngle + (i / (slatCount - 1)) * (Math.PI * 2 - doorHalfAngle * 2);
                const sx = Math.sin(ang) * R;
                const sz = Math.cos(ang) * R;
                const slatHolder = new THREE.Group();
                slatHolder.position.set(sx, wallH * 0.5, sz);
                slatHolder.rotation.y = ang;

                const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.56, 0.04), woodPoleMat);
                s1.rotation.z = 0.56;
                s1.castShadow = true;
                const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.56, 0.04), woodPoleMat);
                s2.rotation.z = -0.56;
                s2.castShadow = true;
                slatHolder.add(s1, s2);
                keregeGroup.add(slatHolder);
            }
            const topRim = new THREE.Mesh(
                new THREE.TorusGeometry(R, 0.045, 6, 28, Math.PI * 2 - doorHalfAngle * 2),
                woodDarkMat
            );
            topRim.rotation.x = Math.PI / 2;
            topRim.rotation.z = -Math.PI / 2 + doorHalfAngle;
            topRim.position.y = wallH;
            keregeGroup.add(topRim);
            keregeGroup.visible = false;
            yurtGroup.add(keregeGroup);

            // --- STAGE 2: СЫҚЫРЛАУЫҚ (carved wooden door, slightly ajar so hearth is visible) ---
            const doorGroup = new THREE.Group();
            const doorZ = Math.cos(doorHalfAngle) * R;
            const doorW = Math.sin(doorHalfAngle) * R * 2;
            const frameLeft = new THREE.Mesh(new THREE.BoxGeometry(0.14, wallH + 0.08, 0.16), woodDarkMat);
            frameLeft.position.set(-doorW * 0.5, (wallH + 0.08) * 0.5, doorZ);
            const frameRight = new THREE.Mesh(new THREE.BoxGeometry(0.14, wallH + 0.08, 0.16), woodDarkMat);
            frameRight.position.set(doorW * 0.5, (wallH + 0.08) * 0.5, doorZ);
            const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.24, 0.16, 0.20), mat(PALETTE.gold, { roughness: 0.45 }));
            lintel.position.set(0, wallH + 0.04, doorZ);
            const sill = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.20, 0.10, 0.18), woodDarkMat);
            sill.position.set(0, 0.05, doorZ);

            // Two carved leaves swung outward ~65 deg so center interior stays visible
            const leafW = doorW * 0.46;
            const makeDoorLeaf = (sideSign) => {
                const hinge = new THREE.Group();
                hinge.position.set(sideSign * (doorW * 0.46), 0.10, doorZ);
                hinge.rotation.y = sideSign * 1.12;
                const panel = new THREE.Mesh(new THREE.BoxGeometry(leafW, wallH - 0.12, 0.07), mat(PALETTE.yurtDoor));
                panel.position.set(-sideSign * (leafW * 0.5), (wallH - 0.12) * 0.5, 0);
                panel.castShadow = true;
                const carve = new THREE.Mesh(new THREE.BoxGeometry(leafW * 0.58, (wallH - 0.12) * 0.62, 0.09), mat(PALETTE.gold));
                carve.position.copy(panel.position);
                hinge.add(panel, carve);
                return hinge;
            };
            doorGroup.add(frameLeft, frameRight, lintel, sill, makeDoorLeaf(-1), makeDoorLeaf(1));
            doorGroup.visible = false;
            yurtGroup.add(doorGroup);

            // --- STAGE 3: ШАҢЫРАҚ (dome crown ring + temporary bakan pole) ---
            const shanyrakGroup = new THREE.Group();
            const shanyrakY = 2.86;
            const shanyrakR = 0.62;
            const shanyrakRing = new THREE.Mesh(
                new THREE.TorusGeometry(shanyrakR, 0.075, 8, 22),
                woodDarkMat
            );
            shanyrakRing.rotation.x = Math.PI / 2;
            shanyrakRing.position.y = shanyrakY;
            shanyrakRing.castShadow = true;
            shanyrakGroup.add(shanyrakRing);

            for (let c = 0; c < 3; c++) {
                const offset = (c - 1) * 0.22;
                const barA = new THREE.Mesh(new THREE.BoxGeometry(shanyrakR * 1.9, 0.05, 0.05), mat(PALETTE.wood));
                barA.position.set(0, shanyrakY + 0.06, offset);
                const barB = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, shanyrakR * 1.9), mat(PALETTE.wood));
                barB.position.set(offset, shanyrakY + 0.06, 0);
                shanyrakGroup.add(barA, barB);
            }
            // Temporary lifting pole (бақан) visible only before Stage 4 uyq locks in
            const bakanPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, shanyrakY, 6), woodPoleMat);
            bakanPole.position.set(0.18, shanyrakY * 0.5, 0.25);
            bakanPole.rotation.z = 0.06;
            shanyrakGroup.add(bakanPole);
            shanyrakGroup.visible = false;
            yurtGroup.add(shanyrakGroup);

            // --- STAGE 4: УЫҚ (curved roof poles) ---
            const uyqGroup = new THREE.Group();
            const uyqCount = 18;
            for (let i = 0; i < uyqCount; i++) {
                const ang = (i / uyqCount) * Math.PI * 2;
                const pStart = new THREE.Vector3(Math.sin(ang) * R, wallH, Math.cos(ang) * R);
                const pEnd = new THREE.Vector3(Math.sin(ang) * shanyrakR, shanyrakY - 0.02, Math.cos(ang) * shanyrakR);
                const dir = new THREE.Vector3().subVectors(pEnd, pStart);
                const len = dir.length();
                const mid = new THREE.Vector3().addVectors(pStart, pEnd).multiplyScalar(0.5);

                const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, len, 6), woodPoleMat);
                pole.position.copy(mid);
                pole.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
                pole.castShadow = true;
                uyqGroup.add(pole);
            }
            uyqGroup.visible = false;
            yurtGroup.add(uyqGroup);

            // --- STAGE 5: КИІЗ ЖАБУ (felt wall & dome covering, doorway & shanyrak left open) ---
            const feltGroup = new THREE.Group();
            const feltWallMat = mat(PALETTE.yurtWall, { roughness: 0.9, side: THREE.DoubleSide });
            const feltRoofMat = mat(PALETTE.yurtRoof, { roughness: 0.9, side: THREE.DoubleSide });

            const feltWall = new THREE.Mesh(
                new THREE.CylinderGeometry(R + 0.05, R + 0.08, wallH - 0.04, 24, 1, true, doorHalfAngle, Math.PI * 2 - doorHalfAngle * 2),
                feltWallMat
            );
            feltWall.position.y = wallH * 0.5;
            feltWall.castShadow = true;
            feltWall.receiveShadow = true;
            feltGroup.add(feltWall);

            // Conical frustum felt roof leaving shanyrak open at top
            const domeGeo = new THREE.CylinderGeometry(shanyrakR + 0.04, R + 0.09, shanyrakY - wallH, 24, 1, true);
            const domeMesh = new THREE.Mesh(domeGeo, feltRoofMat);
            domeMesh.position.y = wallH + (shanyrakY - wallH) * 0.5;
            domeMesh.castShadow = true;
            feltGroup.add(domeMesh);

            feltGroup.visible = false;
            yurtGroup.add(feltGroup);

            // --- STAGE 6: БЕЛДЕУ ТАРТУ (ornamental national belts & ties) ---
            const beldeuGroup = new THREE.Group();
            const beltRedMat = mat(PALETTE.red, { roughness: 0.55 });
            const beltGoldMat = mat(PALETTE.gold, { roughness: 0.4 });
            const beltMain = new THREE.Mesh(
                new THREE.CylinderGeometry(R + 0.11, R + 0.11, 0.18, 24, 1, true, doorHalfAngle, Math.PI * 2 - doorHalfAngle * 2),
                beltRedMat
            );
            beltMain.position.y = wallH * 0.72;
            const beltUpper = new THREE.Mesh(
                new THREE.CylinderGeometry(R + 0.10, R + 0.10, 0.08, 24, 1, true, doorHalfAngle, Math.PI * 2 - doorHalfAngle * 2),
                beltGoldMat
            );
            beltUpper.position.y = wallH * 0.87;
            const beltLower = new THREE.Mesh(
                new THREE.CylinderGeometry(R + 0.11, R + 0.11, 0.06, 24, 1, true, doorHalfAngle, Math.PI * 2 - doorHalfAngle * 2),
                beltGoldMat
            );
            beltLower.position.y = wallH * 0.56;
            beldeuGroup.add(beltMain, beltUpper, beltLower);

            // Decorative roof ties (бау) anchored down to side pegs
            for (let b = 0; b < 6; b++) {
                const ang = 0.65 + (b / 5) * (Math.PI * 2 - 1.3);
                const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.24, 5), woodDarkMat);
                peg.position.set(Math.sin(ang) * (R + 0.35), 0.10, Math.cos(ang) * (R + 0.35));
                const strapStart = new THREE.Vector3(Math.sin(ang) * (R + 0.09), wallH * 0.72, Math.cos(ang) * (R + 0.09));
                const strapEnd = peg.position.clone();
                const sDir = new THREE.Vector3().subVectors(strapEnd, strapStart);
                const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, sDir.length(), 5), beltGoldMat);
                strap.position.addVectors(strapStart, strapEnd).multiplyScalar(0.5);
                strap.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), sDir.normalize());
                beldeuGroup.add(peg, strap);
            }
            beldeuGroup.visible = false;
            yurtGroup.add(beldeuGroup);

            // --- STAGE 7: ОШАҚ ЖАҒУ (hearth + cauldron + fire + rising smoke from shanyrak) ---
            const hearthGroup = new THREE.Group();
            hearthGroup.position.set(0, 0, 0.35);
            const ironMat = mat(0x2d3136, { roughness: 0.5, metalness: 0.45 });
            const hearthRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 6, 12), ironMat);
            hearthRing.rotation.x = Math.PI / 2;
            hearthRing.position.y = 0.26;
            hearthGroup.add(hearthRing);
            for (let l = 0; l < 3; l++) {
                const a = (l / 3) * Math.PI * 2;
                const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.28, 5), ironMat);
                leg.position.set(Math.sin(a) * 0.30, 0.14, Math.cos(a) * 0.30);
                hearthGroup.add(leg);
            }
            const kazan = new THREE.Mesh(new THREE.SphereGeometry(0.30, 10, 8, 0, Math.PI * 2, Math.PI * 0.38, Math.PI * 0.62), ironMat);
            kazan.position.y = 0.40;
            const kazanRim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.03, 6, 12), ironMat);
            kazanRim.rotation.x = Math.PI / 2;
            kazanRim.position.y = 0.40;
            hearthGroup.add(kazan, kazanRim);

            const flames = [];
            const flameColors = [0xff5722, 0xff9800, 0xffeb3b];
            for (let f = 0; f < 3; f++) {
                const fl = new THREE.Mesh(
                    new THREE.ConeGeometry(0.11 - f * 0.02, 0.28 + f * 0.05, 5),
                    new THREE.MeshBasicMaterial({ color: flameColors[f] })
                );
                fl.position.set((f - 1) * 0.07, 0.15, (f % 2) * 0.05);
                hearthGroup.add(fl);
                flames.push(fl);
            }
            const hearthLight = new THREE.PointLight(0xff8c24, 1.8, 5.5);
            hearthLight.position.set(0, 0.55, 0.25);
            hearthGroup.add(hearthLight);
            hearthGroup.visible = false;
            yurtGroup.add(hearthGroup);

            // Smoke particle pool rising through shanyrak
            const smokePuffs = [];
            const smokeMat = new THREE.MeshStandardMaterial({
                color: 0xf1f5f9,
                flatShading: true,
                transparent: true,
                opacity: 0.72,
                roughness: 1.0
            });
            const smokeGeo = new THREE.DodecahedronGeometry(0.20, 0);
            for (let s = 0; s < 14; s++) {
                const sm = new THREE.Mesh(smokeGeo, smokeMat.clone());
                sm.visible = false;
                yurtGroup.add(sm);
                smokePuffs.push({ mesh: sm, age: (s / 14) * 2.6, life: 2.6, drift: ((s % 5) - 2) * 0.12 });
            }

            const stageGroups = [keregeGroup, doorGroup, shanyrakGroup, uyqGroup, feltGroup, beldeuGroup, hearthGroup];

            // --- CRAFTSMAN CHARACTER IN KAZAKH NATIONAL ATTIRE + THOUGHT BUBBLE ---
            const craftsman = new THREE.Group();
            const homePos = new THREE.Vector3(-3.8, 0.08, 1.35);
            craftsman.position.copy(homePos);
            scene.add(craftsman);

            const bodyPivot = new THREE.Group();
            bodyPivot.position.y = 0.62;
            craftsman.add(bodyPivot);

            const coatMat = mat(PALETTE.blue, { roughness: 0.6 });
            const goldMat = mat(PALETTE.gold, { roughness: 0.35, metalness: 0.22 });
            const skinMat = mat(PALETTE.skin, { roughness: 0.7 });
            const pantsMat = mat(0x263238, { roughness: 0.8 });

            const makeCrafLeg = (xOff) => {
                const hip = new THREE.Group();
                hip.position.set(xOff, 0, 0);
                const leg = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.56, 0.17), pantsMat);
                leg.position.y = -0.28;
                leg.castShadow = true;
                const boot = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.12, 0.25), woodDarkMat);
                boot.position.set(0, -0.54, 0.04);
                hip.add(leg, boot);
                bodyPivot.add(hip);
                return hip;
            };
            const legL = makeCrafLeg(-0.14);
            const legR = makeCrafLeg(0.14);

            const torsoGroup = new THREE.Group();
            bodyPivot.add(torsoGroup);
            const coat = makeExtruded((s) => {
                s.moveTo(-0.26, -0.08);
                s.lineTo(0.26, -0.08);
                s.lineTo(0.22, 0.68);
                s.lineTo(-0.22, 0.68);
                s.closePath();
            }, 0.30, 0.06, coatMat);
            torsoGroup.add(coat);

            const coatTrim = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.70, 0.36), goldMat);
            coatTrim.position.y = 0.30;
            const waistBelt = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.09, 0.38), goldMat);
            waistBelt.position.y = 0.16;
            torsoGroup.add(coatTrim, waistBelt);

            const headGroup = new THREE.Group();
            headGroup.position.set(0, 0.86, 0.02);
            torsoGroup.add(headGroup);
            const headMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.21, 0), skinMat);
            headMesh.castShadow = true;
            const borikBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.25, 0.11, 8), woodDarkMat);
            borikBrim.position.y = 0.15;
            const borikCrown = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.28, 8), coatMat);
            borikCrown.position.y = 0.31;
            const borikTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.04, 8), goldMat);
            borikTrim.position.y = 0.21;
            headGroup.add(headMesh, borikBrim, borikCrown, borikTrim);

            const makeCrafArm = (xOff) => {
                const shoulder = new THREE.Group();
                shoulder.position.set(xOff, 0.54, 0);
                const arm = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.46, 0.13), coatMat);
                arm.position.y = -0.20;
                arm.castShadow = true;
                const hand = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08, 0), skinMat);
                hand.position.y = -0.46;
                shoulder.add(arm, hand);
                torsoGroup.add(shoulder);
                return shoulder;
            };
            const armL = makeCrafArm(-0.30);
            const armR = makeCrafArm(0.30);

            // Carried prop shown while walking to install a stage element
            const carryAnchor = new THREE.Group();
            carryAnchor.position.set(0, 0.42, 0.42);
            torsoGroup.add(carryAnchor);
            const carryBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.18), mat(PALETTE.wood));
            const carryGold = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.08, 0.20), goldMat);
            carryAnchor.add(carryBox, carryGold);
            carryAnchor.visible = false;

            // Thought bubble above craftsman when thinking on wrong answer
            const thoughtBubble = new THREE.Group();
            thoughtBubble.position.set(0, 2.05, 0.15);
            const cloudWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
            const puff1 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), cloudWhiteMat);
            puff1.position.set(0.05, -0.34, 0);
            const puff2 = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), cloudWhiteMat);
            puff2.position.set(0.12, -0.16, 0);
            const mainCloudA = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), cloudWhiteMat);
            mainCloudA.scale.set(1.45, 0.95, 0.55);
            mainCloudA.position.set(0.18, 0.18, 0);
            const mainCloudB = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), cloudWhiteMat);
            mainCloudB.scale.set(1.2, 0.9, 0.55);
            mainCloudB.position.set(-0.08, 0.16, 0);
            const mainCloudC = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), cloudWhiteMat);
            mainCloudC.scale.set(1.2, 0.9, 0.55);
            mainCloudC.position.set(0.42, 0.14, 0);

            // Bold "?" inside thought bubble
            const qMat = new THREE.MeshBasicMaterial({ color: PALETTE.red });
            const qTop = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.07, 0.08), qMat);
            qTop.position.set(0.18, 0.30, 0.22);
            const qRight = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, 0.08), qMat);
            qRight.position.set(0.25, 0.24, 0.22);
            const qMid = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.06, 0.08), qMat);
            qMid.position.set(0.21, 0.18, 0.22);
            const qStem = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.10, 0.08), qMat);
            qStem.position.set(0.18, 0.14, 0.22);
            const qDot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), qMat);
            qDot.position.set(0.18, 0.03, 0.22);
            thoughtBubble.add(puff1, puff2, mainCloudA, mainCloudB, mainCloudC, qTop, qRight, qMid, qStem, qDot);
            thoughtBubble.visible = false;
            craftsman.add(thoughtBubble);

            const resize = () => {
                const w = container.clientWidth || 600;
                const h = container.clientHeight || 360;
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
                renderer.setSize(w, h, false);
            };
            resize();
            const ro = observeResize(container, resize);

            let prev = performance.now();
            let rafId = 0;

            const stageCarryColors = [
                PALETTE.wood, PALETTE.yurtDoor, PALETTE.woodDark,
                PALETTE.wood, PALETTE.yurtWall, PALETTE.red, 0x333333
            ];

            const ctx = {
                stage: 0,
                carryActive: false,
                carryPhase: 'idle', // 'toYurt' | 'place' | 'return' | 'idle'
                carryTimer: 0,
                carryStageIdx: -1,
                thinkTimer: 0,
                popTimers: [0, 0, 0, 0, 0, 0, 0],
                carryBoxMat: carryBox.material,
                stageCarryColors: stageCarryColors,
                syncStageVisibility(s) {
                    for (let i = 0; i < stageGroups.length; i++) {
                        stageGroups[i].visible = i < s;
                    }
                    // Hide temporary lifting pole once uyq (stage 4) is installed
                    bakanPole.visible = s === 3;
                },
                dispose() {
                    cancelAnimationFrame(rafId);
                    ro.disconnect();
                    renderer.dispose();
                }
            };
            this._ctx = ctx;

            const syncStageVisibility = (s) => ctx.syncStageVisibility(s);
            syncStageVisibility(0);

            const tick = (now) => {
                const dt = Math.min(0.05, (now - prev) / 1000);
                prev = now;
                const t = now * 0.001;
                landscape.update(dt, 0);

                // Pop-in animation for newly placed yurt parts
                for (let i = 0; i < stageGroups.length; i++) {
                    if (ctx.popTimers[i] > 0) {
                        ctx.popTimers[i] = Math.max(0, ctx.popTimers[i] - dt * 2.4);
                        const u = 1 - ctx.popTimers[i];
                        const bounce = 1 + Math.sin(u * Math.PI) * 0.12;
                        stageGroups[i].scale.setScalar(clamp(0.4 + u * 0.6, 0.4, 1.15) * (u < 1 ? bounce : 1));
                    } else if (stageGroups[i].visible) {
                        stageGroups[i].scale.setScalar(1);
                    }
                }

                // Hearth fire & smoke animation on stage 7
                if (ctx.stage >= 7) {
                    flames.forEach((fl, idx) => {
                        fl.scale.y = 0.85 + Math.sin(t * 14 + idx * 2.1) * 0.25;
                        fl.rotation.z = Math.sin(t * 10 + idx) * 0.12;
                    });
                    hearthLight.intensity = 1.5 + Math.sin(t * 12) * 0.35;
                    smokePuffs.forEach((sp) => {
                        sp.age = (sp.age + dt) % sp.life;
                        const p = sp.age / sp.life;
                        sp.mesh.visible = true;
                        sp.mesh.position.set(
                            Math.sin(t * 1.4 + sp.drift * 8) * 0.18 + p * 0.45,
                            shanyrakY + 0.15 + p * 2.6,
                            Math.cos(t * 1.1 + sp.drift * 6) * 0.12
                        );
                        sp.mesh.scale.setScalar(0.55 + p * 1.35);
                        sp.mesh.material.opacity = (1 - p) * 0.65;
                    });
                } else {
                    smokePuffs.forEach((sp) => { sp.mesh.visible = false; });
                }

                // Craftsman state machine: carrying vs thinking vs idle
                if (ctx.carryActive) {
                    thoughtBubble.visible = false;
                    ctx.carryTimer += dt;
                    if (ctx.carryPhase === 'toYurt') {
                        const u = clamp(ctx.carryTimer / 0.48, 0, 1);
                        craftsman.position.x = lerp(homePos.x, -1.95, u);
                        craftsman.position.z = lerp(homePos.z, 1.55, u);
                        craftsman.rotation.y = Math.PI * 0.42;
                        const step = Math.sin(u * Math.PI * 5) * 0.55;
                        legL.rotation.x = step;
                        legR.rotation.x = -step;
                        armL.rotation.x = -1.1;
                        armR.rotation.x = -1.1;
                        bodyPivot.position.y = 0.62 + Math.abs(Math.sin(u * Math.PI * 5)) * 0.08;
                        carryAnchor.visible = true;
                        if (u >= 1) {
                            ctx.carryPhase = 'place';
                            ctx.carryTimer = 0;
                            carryAnchor.visible = false;
                            syncStageVisibility(ctx.stage);
                            if (ctx.carryStageIdx >= 0 && ctx.carryStageIdx < 7) {
                                ctx.popTimers[ctx.carryStageIdx] = 1.0;
                            }
                        }
                    } else if (ctx.carryPhase === 'place') {
                        const u = clamp(ctx.carryTimer / 0.22, 0, 1);
                        legL.rotation.x = 0;
                        legR.rotation.x = 0;
                        armL.rotation.x = -1.35 + u * 1.1;
                        armR.rotation.x = -1.35 + u * 1.1;
                        if (u >= 1) {
                            ctx.carryPhase = 'return';
                            ctx.carryTimer = 0;
                        }
                    } else if (ctx.carryPhase === 'return') {
                        const u = clamp(ctx.carryTimer / 0.45, 0, 1);
                        craftsman.position.x = lerp(-1.95, homePos.x, u);
                        craftsman.position.z = lerp(1.55, homePos.z, u);
                        craftsman.rotation.y = -Math.PI * 0.35;
                        const step = Math.sin(u * Math.PI * 5) * 0.5;
                        legL.rotation.x = step;
                        legR.rotation.x = -step;
                        armL.rotation.x = -step * 0.4;
                        armR.rotation.x = step * 0.4;
                        bodyPivot.position.y = 0.62 + Math.abs(Math.sin(u * Math.PI * 5)) * 0.06;
                        if (u >= 1) {
                            ctx.carryActive = false;
                            ctx.carryPhase = 'idle';
                            craftsman.position.copy(homePos);
                            craftsman.rotation.y = 0.35;
                        }
                    }
                } else if (ctx.thinkTimer > 0) {
                    ctx.thinkTimer = Math.max(0, ctx.thinkTimer - dt);
                    carryAnchor.visible = false;
                    thoughtBubble.visible = true;
                    thoughtBubble.position.y = 2.02 + Math.sin(t * 4.2) * 0.07;
                    craftsman.position.copy(homePos);
                    craftsman.rotation.y = 0.25;
                    legL.rotation.x = 0;
                    legR.rotation.x = 0;
                    // Hand raised to chin, slight head tilt while remembering yurt assembly
                    armR.rotation.x = -1.45;
                    armR.rotation.z = 0.35;
                    armL.rotation.x = 0.12;
                    headGroup.rotation.z = -0.18 + Math.sin(t * 3.0) * 0.06;
                    torsoGroup.rotation.z = -0.05;
                } else {
                    thoughtBubble.visible = false;
                    carryAnchor.visible = false;
                    craftsman.position.copy(homePos);
                    craftsman.rotation.y = 0.38;
                    legL.rotation.x = 0;
                    legR.rotation.x = 0;
                    armL.rotation.x = Math.sin(t * 2.2) * 0.06;
                    armR.rotation.x = -Math.sin(t * 2.2) * 0.06;
                    armR.rotation.z = 0;
                    headGroup.rotation.z = Math.sin(t * 1.5) * 0.03;
                    torsoGroup.rotation.z = 0;
                    bodyPivot.position.y = 0.62 + Math.sin(t * 2.4) * 0.02;
                }

                renderer.render(scene, camera);
                rafId = requestAnimationFrame(tick);
            };
            rafId = requestAnimationFrame(tick);
        },
        setStage(newStage, animateCarry) {
            if (!this._ctx) return;
            const s = clamp(newStage, 0, 7);
            const prevStage = this._ctx.stage;
            this._ctx.stage = s;
            this._ctx.thinkTimer = 0;

            if (animateCarry && s > prevStage && s >= 1) {
                const idx = s - 1;
                this._ctx.syncStageVisibility(idx);
                this._ctx.carryActive = true;
                this._ctx.carryPhase = 'toYurt';
                this._ctx.carryTimer = 0;
                this._ctx.carryStageIdx = idx;
                if (this._ctx.carryBoxMat && this._ctx.stageCarryColors) {
                    this._ctx.carryBoxMat.color.setHex(this._ctx.stageCarryColors[idx] || 0x8b5a2b);
                }
            } else {
                this._ctx.carryActive = false;
                this._ctx.carryPhase = 'idle';
                for (let i = 0; i < 7; i++) {
                    this._ctx.popTimers[i] = 0;
                }
                this._ctx.syncStageVisibility(s);
            }
        },
        triggerThink() {
            if (!this._ctx) return;
            this._ctx.carryActive = false;
            this._ctx.carryPhase = 'idle';
            this._ctx.thinkTimer = 1.9;
        },
        getState() {
            if (!this._ctx) return null;
            return {
                stage: this._ctx.stage,
                isThinking: this._ctx.thinkTimer > 0,
                isCarrying: this._ctx.carryActive
            };
        },
        dispose() {
            if (this._ctx) {
                this._ctx.dispose();
                this._ctx = null;
            }
        }
    };

    global.Scenes25D = {
        SteppeBgScene,
        BaigeScene,
        KyzquuScene,
        AsykScene,
        ArkanScene,
        DombraScene,
        YurtScene
    };
})(window);
