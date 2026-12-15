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
            preserveDrawingBuffer: true,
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

    function updateResponsiveCamera(camera, baseFov, targetAspect, maxFov) {
        if (!camera || !camera.aspect) return;
        if (!camera.userData.baseCamSaved) {
            camera.userData.baseCamSaved = true;
            camera.userData.baseZ = camera.position.z;
            camera.userData.baseY = camera.position.y;
        }
        const minAspect = targetAspect || 1.85;
        if (camera.aspect < minAspect) {
            const ratio = minAspect / Math.max(0.55, camera.aspect);
            const cappedFov = Math.min(maxFov || 56, Math.max(baseFov, baseFov + (ratio - 1) * 14));
            camera.fov = cappedFov;
            const fovFactor = Math.tan(THREE.MathUtils.degToRad(baseFov * 0.5)) / Math.tan(THREE.MathUtils.degToRad(cappedFov * 0.5));
            const zScale = Math.min(2.2, Math.max(1, ratio * fovFactor));
            camera.position.z = camera.userData.baseZ * zScale;
            camera.position.y = camera.userData.baseY * (1 + (zScale - 1) * 0.35);
        } else {
            camera.fov = baseFov;
            camera.position.z = camera.userData.baseZ;
            camera.position.y = camera.userData.baseY;
        }
        camera.updateProjectionMatrix();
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

        // Rider upper torso & arms articulated for riding & Audaryspak grappling
        const riderUpper = new THREE.Group();
        riderUpper.position.set(0, 0.12, 0);
        rider.add(riderUpper);

        const riderTorso = makeExtruded((s) => {
            s.moveTo(-0.18, -0.12);
            s.lineTo(0.18, -0.12);
            s.lineTo(0.22, 0.44);
            s.lineTo(-0.20, 0.44);
            s.closePath();
        }, 0.28, 0.05, accentMat);
        riderUpper.add(riderTorso);

        const belt = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.08, 0.38), goldMat);
        belt.position.y = 0.02;
        riderUpper.add(belt);

        const riderHead = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), skinMat);
        riderHead.position.set(0.02, 0.62, 0);
        riderHead.castShadow = true;
        riderUpper.add(riderHead);

        const makeRiderArm = (zOff) => {
            const shoulder = new THREE.Group();
            shoulder.position.set(0.04, 0.36, zOff);
            const armMesh = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.10, 0.10), accentMat);
            armMesh.position.set(0.18, 0, 0);
            const handMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.065, 0), skinMat);
            handMesh.position.set(0.37, 0, 0);
            shoulder.add(armMesh, handMesh);
            riderUpper.add(shoulder);
            return shoulder;
        };
        const armL = makeRiderArm(0.16);
        armL.rotation.z = -0.25;
        const armR = makeRiderArm(-0.16);
        armR.rotation.z = -0.25;

        // Traditional Kazakh headwear attached to riderUpper so head & cap move together
        let scarf = null;
        if (cfg.isGirl) {
            const saukele = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.46, 6), accentMat);
            saukele.position.set(0.0, 0.92, 0);
            const band = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.20, 0.07, 6), goldMat);
            band.position.set(0.0, 0.73, 0);
            const feather = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 4), whiteMat);
            feather.position.set(-0.04, 1.20, 0);
            feather.rotation.z = 0.25;
            scarf = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.04), goldMat);
            scarf.position.set(-0.24, 0.64, 0);
            riderUpper.add(saukele, band, feather, scarf);
        } else {
            const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.23, 0.10, 6), maneMat);
            hatBrim.position.set(0.02, 0.76, 0);
            const hatCrown = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.28, 6), accentMat);
            hatCrown.position.set(0.02, 0.92, 0);
            riderUpper.add(hatBrim, hatCrown);
        }

        function updateStance(t, effort) {
            const e = effort || 0;
            // Upright grounded horse stance with lively breathing, hoof shift & neck toss
            legs.fl.hip.rotation.z = Math.sin(t * 2.2) * (0.07 + e * 0.12);
            legs.fl.knee.rotation.z = Math.max(0, Math.sin(t * 2.2)) * (0.12 + e * 0.15);
            legs.fr.hip.rotation.z = Math.sin(t * 2.2 + 1.4) * (0.06 + e * 0.10);
            legs.fr.knee.rotation.z = 0;
            legs.bl.hip.rotation.z = Math.sin(t * 2.0 + 2.4) * 0.05;
            legs.bl.knee.rotation.z = 0;
            legs.br.hip.rotation.z = Math.sin(t * 2.0 + 0.7) * 0.05;
            legs.br.knee.rotation.z = 0;

            bodyGroup.position.y = Math.sin(t * 3.4) * (0.022 + e * 0.025);
            bodyGroup.rotation.z = Math.sin(t * 2.6) * (0.025 + e * 0.03);
            bodyGroup.rotation.x = 0;
            neckPivot.rotation.z = -0.06 + Math.sin(t * 3.1) * (0.11 + e * 0.10);
            tailPivot.rotation.z = 0.15 + Math.sin(t * 4.5) * 0.20;
        }

        function updateGallop(phase, dashStrength) {
            const p = phase;
            const stride = 0.72 + dashStrength * 0.28;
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

        return { root, bodyGroup, rider, riderUpper, armL, armR, updateGallop, updateStance };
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
                updateResponsiveCamera(camera, 40, 1.9, 68);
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
                updateResponsiveCamera(camera, 40, 1.8, 64);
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
        init(container, playerCount) {
            if (!container || !global.THREE) return;
            this.dispose();
            container.innerHTML = '';

            const count = clamp(parseInt(playerCount || 2, 10) || 2, 2, 4);
            const renderer = createRenderer(container);
            const scene = createBaseScene(0xa8dcff);
            const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 80);
            const baseCamY = count <= 2 ? 4.4 : (count === 3 ? 4.8 : 5.2);
            const baseCamZ = count <= 2 ? 9.2 : (count === 3 ? 10.2 : 11.2);
            camera.position.set(0, baseCamY, baseCamZ);
            camera.lookAt(0, 0.4, -0.2);

            const landscape = buildSteppeLandscape(scene, {
                yurtPositions: [{ x: 0, y: 0, z: -8.5, scale: 0.95 }]
            });

            // Traditional felt mat (текемет) scaled to 2-4 player lanes
            const matW = count === 2 ? 6.8 : (count === 3 ? 8.8 : 10.6);
            const matBase = new THREE.Mesh(new THREE.BoxGeometry(matW, 0.10, 4.2), mat(PALETTE.feltMat));
            matBase.position.set(0, 0.05, 0.2);
            matBase.receiveShadow = true;
            const matBorder = new THREE.Mesh(new THREE.BoxGeometry(matW + 0.3, 0.06, 4.5), mat(PALETTE.feltBorder));
            matBorder.position.set(0, 0.03, 0.2);
            scene.add(matBorder, matBase);

            // Lane divider lines on felt mat
            for (let d = 1; d < count; d++) {
                const dx = -matW * 0.5 + (d / count) * matW;
                const divLine = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.12, 3.8), mat(PALETTE.gold));
                divLine.position.set(dx, 0.06, 0.2);
                scene.add(divLine);
            }

            const sideColors = [PALETTE.blue, PALETTE.red, PALETTE.green, PALETTE.orange];
            const colStep = count === 2 ? 0.48 : (count === 3 ? 0.44 : 0.40);
            const targetScale = count === 2 ? 0.55 : (count === 3 ? 0.50 : 0.46);

            const targets = {};
            const sakas = {};
            const sakaStarts = {};

            for (let side = 1; side <= count; side++) {
                const laneCx = -matW * 0.5 + ((side - 0.5) / count) * matW;
                const accent = sideColors[(side - 1) % sideColors.length];
                targets[side] = [];

                for (let k = 0; k < 10; k++) {
                    const col = k % 5;
                    const row = Math.floor(k / 5);
                    const tx = laneCx + (col - 2) * colStep;
                    const tz = -0.75 + row * 0.65;
                    const m = buildAsykMesh(accent, false);
                    m.scale.setScalar(targetScale);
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

                const saka = buildAsykMesh(accent, true);
                saka.scale.setScalar(count <= 2 ? 0.75 : 0.68);
                saka.position.set(laneCx, 0.36, 1.75);
                scene.add(saka);
                sakas[side] = saka;
                sakaStarts[side] = laneCx;
            }

            const dust = createDustPool(scene, 14);

            const resize = () => {
                const w = container.clientWidth || 420;
                const h = container.clientHeight || 420;
                camera.aspect = w / h;
                updateResponsiveCamera(camera, 42, 1.75, 64);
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
                playerCount: count,
                targetScale,
                baseCamDy: baseCamY - 0.4,
                baseCamDz: baseCamZ + 0.2,
                targets,
                sakas,
                sakaStarts,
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
                camera.position.set(0, 0.4 + ctx.baseCamDy / ctx.zoom, -0.2 + ctx.baseCamDz / ctx.zoom);
                camera.lookAt(0, 0.4, -0.2);

                // Idle gentle bob on waiting Sakas
                for (let side = 1; side <= ctx.playerCount; side++) {
                    const isFlying = activeThrows.some((t) => t.side === side);
                    if (!isFlying) {
                        const s = ctx.sakas[side];
                        s.rotation.y += dt * 1.4 * (side % 2 === 1 ? 1 : -1);
                        s.position.y = 0.36 + Math.sin(now * 0.004 + side) * 0.04;
                    }
                }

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
                for (let side = 1; side <= ctx.playerCount; side++) {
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
                                tg.mesh.scale.setScalar(ctx.targetScale * 0.78);
                            }
                        }
                    });
                }

                renderer.render(scene, camera);
                rafId = requestAnimationFrame(tick);
            };
            rafId = requestAnimationFrame(tick);
        },
        reset() {
            if (!this._ctx) return;
            this._ctx.activeThrows.length = 0;
            for (let side = 1; side <= this._ctx.playerCount; side++) {
                this._ctx.targets[side].forEach((tg) => {
                    tg.hit = false;
                    tg.animating = false;
                    tg.mesh.position.set(tg.baseX, tg.baseY, tg.baseZ);
                    tg.mesh.rotation.set(0, 0, 0);
                    tg.mesh.scale.setScalar(this._ctx.targetScale);
                });
            }
        },
        throwAsyk(side, isHit, targetIndex) {
            if (!this._ctx || !this._ctx.targets[side]) return;
            const startX = this._ctx.sakaStarts[side] || 0;
            const startZ = 1.75;
            const list = this._ctx.targets[side];
            const tg = isHit && list[targetIndex] ? list[targetIndex] : null;
            const endX = tg ? tg.baseX : startX + (side % 2 === 1 ? 0.35 : -0.35);
            const endZ = tg ? tg.baseZ : -1.35;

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
                updateResponsiveCamera(camera, 40, 1.8, 64);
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
                updateResponsiveCamera(camera, 38, 1.5, 58);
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

            // Elder Aksakal appearing on wrong answer to give warm advice / blessing (бата)
            const elderGroup = new THREE.Group();
            const elderPos = new THREE.Vector3(-2.75, 0.08, 2.15);
            elderGroup.position.copy(elderPos);
            elderGroup.rotation.y = -Math.PI * 0.62; // Faces young builder at (-3.8, 1.35)
            elderGroup.visible = false;
            scene.add(elderGroup);

            const elderRobeMat = mat(0xf7f3e8, { roughness: 0.72 });
            const elderBrimMat = mat(0x2d3748, { roughness: 0.8 });
            const beardMat = mat(0xf8fafc, { roughness: 0.85 });

            const elderCoat = makeExtruded((s) => {
                s.moveTo(-0.32, 0);
                s.lineTo(0.32, 0);
                s.lineTo(0.24, 1.24);
                s.lineTo(-0.24, 1.24);
                s.closePath();
            }, 0.34, 0.06, elderRobeMat);
            elderCoat.castShadow = true;
            const elderTrim = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.18, 0.40), goldMat);
            elderTrim.position.y = 0.60;
            const elderSash = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.10, 0.40), goldMat);
            elderSash.position.y = 0.72;
            elderGroup.add(elderCoat, elderTrim, elderSash);

            const elderHeadGroup = new THREE.Group();
            elderHeadGroup.position.set(0, 1.44, 0.02);
            elderGroup.add(elderHeadGroup);
            const elderHead = new THREE.Mesh(new THREE.DodecahedronGeometry(0.21, 0), skinMat);
            elderHead.castShadow = true;
            const elderBeard = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 6), beardMat);
            elderBeard.rotation.x = Math.PI;
            elderBeard.position.set(0, -0.18, 0.14);
            const elderBrows = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.08), beardMat);
            elderBrows.position.set(0, 0.07, 0.18);
            const qalpaqBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.29, 0.10, 8), elderBrimMat);
            qalpaqBrim.position.y = 0.14;
            const qalpaqCrown = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.40, 6), elderRobeMat);
            qalpaqCrown.position.y = 0.36;
            const qalpaqBand = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 8), goldMat);
            qalpaqBand.position.y = 0.20;
            elderHeadGroup.add(elderHead, elderBeard, elderBrows, qalpaqBrim, qalpaqCrown, qalpaqBand);

            const elderArmL = new THREE.Group();
            elderArmL.position.set(-0.31, 1.15, 0);
            const eArmMeshL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.46, 0.13), elderRobeMat);
            eArmMeshL.position.y = -0.20;
            const eHandL = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08, 0), skinMat);
            eHandL.position.y = -0.45;
            const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 1.55, 6), mat(PALETTE.woodDark));
            staff.position.set(0, -0.35, 0.14);
            const staffKnob = new THREE.Mesh(new THREE.DodecahedronGeometry(0.07, 0), goldMat);
            staffKnob.position.set(0, 0.44, 0.14);
            elderArmL.add(eArmMeshL, eHandL, staff, staffKnob);
            elderGroup.add(elderArmL);

            const elderArmR = new THREE.Group();
            elderArmR.position.set(0.31, 1.15, 0);
            const eArmMeshR = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.46, 0.13), elderRobeMat);
            eArmMeshR.position.y = -0.20;
            const eHandR = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08, 0), skinMat);
            eHandR.position.y = -0.45;
            elderArmR.add(eArmMeshR, eHandR);
            elderGroup.add(elderArmR);

            // Keep invisible dummy placeholder reference clean (no "?" bubble on wrong answer)
            const thoughtBubble = new THREE.Group();
            thoughtBubble.visible = false;

            const resize = () => {
                const w = container.clientWidth || 600;
                const h = container.clientHeight || 360;
                camera.aspect = w / h;
                updateResponsiveCamera(camera, 40, 1.65, 62);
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

                // Craftsman & Aksakal Elder state machine
                if (ctx.carryActive) {
                    elderGroup.visible = false;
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
                    elderGroup.visible = true;
                    const appear = clamp((2.6 - ctx.thinkTimer) / 0.28, 0.2, 1);
                    elderGroup.scale.setScalar(appear);
                    elderGroup.position.y = 0.08 + Math.sin(t * 2.6) * 0.015;
                    elderArmR.rotation.x = -1.15 + Math.sin(t * 4.0) * 0.12;
                    elderArmR.rotation.z = -0.25;
                    elderHeadGroup.rotation.x = Math.sin(t * 3.2) * 0.08;

                    // Young builder listens respectfully to the elder
                    craftsman.position.copy(homePos);
                    craftsman.rotation.y = 0.85;
                    legL.rotation.x = 0;
                    legR.rotation.x = 0;
                    armL.rotation.x = -0.35;
                    armR.rotation.x = -0.35;
                    armR.rotation.z = 0;
                    headGroup.rotation.z = Math.sin(t * 2.5) * 0.04;
                    torsoGroup.rotation.z = 0;
                    bodyPivot.position.y = 0.62 + Math.sin(t * 2.2) * 0.015;
                } else {
                    elderGroup.visible = false;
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
            renderer.render(scene, camera);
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
            this._ctx.thinkTimer = 2.6;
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

    /* =========================================================================
       8. САДАҚ АТУ (2.5D TRADITIONAL ARCHERY + CONCENTRIC TARGET + ARROW ARC)
       ========================================================================= */
    const SadakScene = {
        _ctx: null,
        init(container, playerCount) {
            if (!container || !global.THREE) return;
            this.dispose();
            container.innerHTML = '';

            const count = clamp(parseInt(playerCount || 2, 10) || 2, 2, 4);
            const renderer = createRenderer(container);
            const scene = createBaseScene(0xa8dcff);
            const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 90);
            camera.position.set(0, 3.05, 11.2);
            camera.lookAt(0, 1.35, 0);

            const landscape = buildSteppeLandscape(scene, {
                width: 48,
                yurtPositions: [
                    { x: -9.8, y: 0, z: -10.5, scale: 0.78 },
                    { x: 9.4, y: 0, z: -11.0, scale: 0.72 }
                ]
            });

            // Archery range turf strip & shooting line
            const rangeStrip = new THREE.Mesh(
                new THREE.BoxGeometry(24, 0.10, 4.8),
                mat(0x5da447, { roughness: 0.9 })
            );
            rangeStrip.position.set(0, 0.01, 0);
            rangeStrip.receiveShadow = true;
            const shootLine = new THREE.Mesh(
                new THREE.BoxGeometry(0.12, 0.12, 3.6),
                mat(PALETTE.trackBorder)
            );
            shootLine.position.set(-3.7, 0.02, 0);
            scene.add(rangeStrip, shootLine);

            const woodMat = mat(PALETTE.wood, { roughness: 0.78 });
            const woodDarkMat = mat(PALETTE.woodDark, { roughness: 0.82 });
            const goldMat = mat(PALETTE.gold, { roughness: 0.35, metalness: 0.24 });
            const skinMat = mat(PALETTE.skin, { roughness: 0.7 });
            const pantsMat = mat(0x263238, { roughness: 0.8 });

            function buildArcher(coatColor, fletchColor) {
                const root = new THREE.Group();
                const body = new THREE.Group();
                body.position.y = 0.62;
                root.add(body);

                const coatMat = mat(coatColor, { roughness: 0.6 });

                // Legs
                [-0.14, 0.14].forEach((zOff, idx) => {
                    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.18), pantsMat);
                    leg.position.set(idx === 0 ? -0.10 : 0.12, -0.28, zOff);
                    leg.rotation.z = idx === 0 ? 0.12 : -0.12;
                    leg.castShadow = true;
                    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.19), woodDarkMat);
                    boot.position.set(leg.position.x + 0.03, -0.54, zOff);
                    body.add(leg, boot);
                });

                // Torso & shapan
                const torso = makeExtruded((s) => {
                    s.moveTo(-0.22, -0.06);
                    s.lineTo(0.22, -0.06);
                    s.lineTo(0.20, 0.68);
                    s.lineTo(-0.20, 0.68);
                    s.closePath();
                }, 0.32, 0.06, coatMat);
                body.add(torso);

                const sash = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.40), goldMat);
                sash.position.y = 0.18;
                body.add(sash);

                // Quiver (қорамсақ) on back
                const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.52, 6), woodDarkMat);
                quiver.position.set(-0.22, 0.40, -0.14);
                quiver.rotation.z = 0.38;
                body.add(quiver);
                for (let q = 0; q < 2; q++) {
                    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.06), mat(fletchColor));
                    tail.position.set(-0.34 - q * 0.04, 0.66, -0.14 + q * 0.05);
                    tail.rotation.z = 0.38;
                    body.add(tail);
                }

                // Head & Kazakh borik
                const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.20, 0), skinMat);
                head.position.set(0.02, 0.86, 0);
                head.castShadow = true;
                const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.24, 0.10, 8), woodDarkMat);
                brim.position.set(0.02, 1.00, 0);
                const crown = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.26, 8), coatMat);
                crown.position.set(0.02, 1.16, 0);
                const trim = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.04, 8), goldMat);
                trim.position.set(0.02, 1.06, 0);
                body.add(head, brim, crown, trim);

                // Bow arm & curved Kazakh composite bow (садақ)
                const bowArm = new THREE.Group();
                bowArm.position.set(0.16, 0.54, 0.14);
                body.add(bowArm);
                const frontArm = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.11, 0.11), coatMat);
                frontArm.position.set(0.26, 0, 0);
                bowArm.add(frontArm);

                const bowGroup = new THREE.Group();
                bowGroup.position.set(0.54, 0.02, 0);
                bowArm.add(bowGroup);

                const grip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.08), woodDarkMat);
                const upperLimb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 0.06), woodMat);
                upperLimb.position.set(-0.08, 0.32, 0);
                upperLimb.rotation.z = 0.32;
                const lowerLimb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 0.06), woodMat);
                lowerLimb.position.set(-0.08, -0.32, 0);
                lowerLimb.rotation.z = -0.32;
                const upperTip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.05), goldMat);
                upperTip.position.set(-0.14, 0.56, 0);
                upperTip.rotation.z = -0.25;
                const lowerTip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.05), goldMat);
                lowerTip.position.set(-0.14, -0.56, 0);
                lowerTip.rotation.z = 0.25;
                bowGroup.add(grip, upperLimb, lowerLimb, upperTip, lowerTip);

                // Bowstring (3 vertices: top tip -> draw notch -> bottom tip)
                const strGeo = new THREE.BufferGeometry();
                const strPos = new Float32Array([-0.14, 0.62, 0, -0.18, 0, 0, -0.14, -0.62, 0]);
                strGeo.setAttribute('position', new THREE.BufferAttribute(strPos, 3));
                const bowString = new THREE.Line(strGeo, new THREE.LineBasicMaterial({ color: 0xfefefe }));
                bowGroup.add(bowString);

                // Draw arm & nocked arrow
                const drawArm = new THREE.Group();
                drawArm.position.set(0.04, 0.54, -0.12);
                body.add(drawArm);
                const backArm = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.11), coatMat);
                backArm.position.set(0.18, 0, 0.06);
                drawArm.add(backArm);

                const nockedArrow = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.85, 5), woodMat);
                nockedArrow.rotation.z = Math.PI / 2;
                nockedArrow.position.set(0.16, 0.02, 0);
                bowGroup.add(nockedArrow);

                return {
                    root,
                    bowGroup,
                    setPose(drawFrac, idleBob) {
                        body.position.y = 0.62 + idleBob;
                        const pullX = -0.16 - drawFrac * 0.36;
                        const posAttr = strGeo.getAttribute('position');
                        posAttr.setXYZ(1, pullX, 0, 0);
                        posAttr.needsUpdate = true;

                        nockedArrow.visible = drawFrac > 0.03;
                        nockedArrow.position.x = pullX + 0.42;
                        drawArm.rotation.y = -0.15 + drawFrac * 0.45;
                        bowArm.rotation.z = 0.04 + drawFrac * 0.06;
                    },
                    getMuzzleWorld() {
                        const wp = new THREE.Vector3(0.2, 0.04, 0);
                        bowGroup.localToWorld(wp);
                        return wp;
                    }
                };
            }

            const archerColors = [PALETTE.blue, PALETTE.red, PALETTE.green, PALETTE.orange];
            const archerPositions = {
                2: [{ x: -4.6, z: 0.85 }, { x: -5.25, z: -0.95 }],
                3: [{ x: -4.4, z: 1.15 }, { x: -5.0, z: 0.0 }, { x: -5.55, z: -1.15 }],
                4: [{ x: -4.25, z: 1.38 }, { x: -4.75, z: 0.48 }, { x: -5.25, z: -0.46 }, { x: -5.75, z: -1.36 }]
            };
            const archerScale = count <= 2 ? 1.0 : (count === 3 ? 0.92 : 0.85);
            const archers = {};
            const drawState = {};
            const drawPulse = {};
            const fletchColors = {};

            for (let side = 1; side <= count; side++) {
                const col = archerColors[(side - 1) % archerColors.length];
                const pos = archerPositions[count][side - 1];
                const ar = buildArcher(col, col);
                ar.root.scale.setScalar(archerScale);
                ar.root.position.set(pos.x, 0.06, pos.z);
                scene.add(ar.root);
                archers[side] = ar;
                drawState[side] = 0.25;
                drawPulse[side] = 0;
                fletchColors[side] = col;
            }

            // --- TARGET ON WOODEN TRIPOD STAND (angled towards camera & archers) ---
            const targetGroup = new THREE.Group();
            targetGroup.position.set(4.15, 1.58, -0.15);
            targetGroup.rotation.y = -0.68;
            scene.add(targetGroup);

            // Tripod stand legs
            const legPositions = [
                { rx: 0.22, rz: -0.26, px: -0.35, pz: -0.28 },
                { rx: 0.22, rz: 0.26, px: 0.35, pz: -0.28 },
                { rx: -0.36, rz: 0, px: 0, pz: -0.78 }
            ];
            legPositions.forEach((lp) => {
                const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.35, 6), woodDarkMat);
                leg.position.set(lp.px, -0.58, lp.pz);
                leg.rotation.set(lp.rx, 0, lp.rz);
                leg.castShadow = true;
                targetGroup.add(leg);
            });

            // Woven target backing & concentric scoring rings (local +Z faces archers/camera)
            const targetR = 1.28;
            const backing = new THREE.Mesh(
                new THREE.CylinderGeometry(targetR + 0.06, targetR + 0.06, 0.16, 28),
                woodDarkMat
            );
            backing.rotation.x = Math.PI / 2;
            backing.position.z = -0.06;
            backing.castShadow = true;
            targetGroup.add(backing);

            const makeRingDisc = (radius, zOff, color) => {
                const d = new THREE.Mesh(
                    new THREE.CylinderGeometry(radius, radius, 0.04, 28),
                    mat(color, { roughness: 0.72 })
                );
                d.rotation.x = Math.PI / 2;
                d.position.z = zOff;
                return d;
            };
            // Outer ring: 1 point (cream felt)
            targetGroup.add(makeRingDisc(1.26, 0.02, PALETTE.feltMat));
            // Middle ring: 2 points (crimson)
            targetGroup.add(makeRingDisc(0.80, 0.04, PALETTE.red));
            // Inner bullseye "Алтын": 3 points (gold)
            targetGroup.add(makeRingDisc(0.36, 0.06, PALETTE.gold));

            // Stuck arrows container inside targetGroup (rotates with target)
            const stuckContainer = new THREE.Group();
            targetGroup.add(stuckContainer);

            const missedContainer = new THREE.Group();
            scene.add(missedContainer);

            function buildArrowMesh(fletchColor) {
                const g = new THREE.Group();
                const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.92, 6), woodMat);
                shaft.rotation.z = Math.PI / 2;
                const tip = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.16, 5), mat(0x94a3b8, { metalness: 0.5, roughness: 0.35 }));
                tip.rotation.z = -Math.PI / 2;
                tip.position.x = 0.52;
                const fletchA = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.10, 0.02), mat(fletchColor));
                fletchA.position.x = -0.40;
                const fletchB = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.10), mat(fletchColor));
                fletchB.position.x = -0.40;
                g.add(shaft, tip, fletchA, fletchB);
                return g;
            }

            const dust = createDustPool(scene, 16);

            const resize = () => {
                const w = container.clientWidth || 600;
                const h = container.clientHeight || 360;
                camera.aspect = w / h;
                updateResponsiveCamera(camera, 40, 1.95, 68);
                renderer.setSize(w, h, false);
            };
            resize();
            const ro = observeResize(container, resize);

            let prev = performance.now();
            let rafId = 0;

            const ctx = {
                playerCount: count,
                archers,
                fletchColors,
                targetGroup,
                stuckContainer,
                missedContainer,
                drawState,
                drawPulse,
                activeArrows: [],
                targetShake: 0,
                shotCounter: 0,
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

                for (let side = 1; side <= ctx.playerCount; side++) {
                    if (ctx.drawPulse[side] > 0) {
                        ctx.drawPulse[side] = Math.max(0, ctx.drawPulse[side] - dt * 2.5);
                        ctx.drawState[side] = ctx.drawPulse[side] > 0.3 ? 1.0 : 0.15;
                    } else {
                        ctx.drawState[side] = lerp(ctx.drawState[side], 0.32 + Math.sin(t * 2.4 + side) * 0.05, dt * 4);
                    }
                    ctx.archers[side].setPose(ctx.drawState[side], Math.sin(t * 2.2 + side) * 0.02);
                }

                if (ctx.targetShake > 0) {
                    ctx.targetShake = Math.max(0, ctx.targetShake - dt * 5);
                    targetGroup.rotation.z = Math.sin(t * 42) * 0.045 * ctx.targetShake;
                } else {
                    targetGroup.rotation.z = 0;
                }

                // Update flying arrows
                for (let i = ctx.activeArrows.length - 1; i >= 0; i--) {
                    const ar = ctx.activeArrows[i];
                    ar.elapsed += dt;
                    const u = clamp(ar.elapsed / ar.dur, 0, 1);

                    const curX = lerp(ar.start.x, ar.end.x, u);
                    const curZ = lerp(ar.start.z, ar.end.z, u);
                    const curY = lerp(ar.start.y, ar.end.y, u) + Math.sin(u * Math.PI) * ar.arcH;

                    const prevU = Math.max(0, u - 0.04);
                    const px = lerp(ar.start.x, ar.end.x, prevU);
                    const pz = lerp(ar.start.z, ar.end.z, prevU);
                    const py = lerp(ar.start.y, ar.end.y, prevU) + Math.sin(prevU * Math.PI) * ar.arcH;

                    ar.mesh.position.set(curX, curY, curZ);
                    const dir = new THREE.Vector3(curX - px, curY - py, curZ - pz);
                    if (dir.lengthSq() > 0.00001) {
                        dir.normalize();
                        ar.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir);
                    }

                    if (u >= 1) {
                        scene.remove(ar.mesh);
                        if (ar.points > 0) {
                            const stuck = buildArrowMesh(ar.fletchColor);
                            stuck.position.set(ar.localHit.x, ar.localHit.y, 0.42);
                            stuck.rotation.set(0, Math.PI / 2, 0);
                            stuck.scale.setScalar(0.85);
                            stuckContainer.add(stuck);
                            ctx.targetShake = 1.0;
                            dust.spawn(ar.end.x - 0.1, ar.end.y, ar.end.z + 0.1, -0.5, 0.5);
                        } else {
                            const missed = buildArrowMesh(ar.fletchColor);
                            missed.position.set(ar.end.x, 0.16, ar.end.z);
                            missed.rotation.set(0, 0, -0.55);
                            missedContainer.add(missed);
                            dust.spawn(ar.end.x, 0.12, ar.end.z, -0.4, 0.6);
                        }
                        ctx.activeArrows.splice(i, 1);
                    }
                }

                renderer.render(scene, camera);
                rafId = requestAnimationFrame(tick);
            };
            rafId = requestAnimationFrame(tick);
        },
        shootArrow(side, points) {
            if (!this._ctx) return;
            const ctx = this._ctx;
            const sideId = clamp(parseInt(side || 1, 10) || 1, 1, ctx.playerCount);
            const archer = ctx.archers[sideId];
            if (!archer) return;
            const fletchColor = ctx.fletchColors[sideId] || PALETTE.blue;
            ctx.drawPulse[sideId] = 1.0;
            ctx.shotCounter++;

            const start = archer.getMuzzleWorld();
            const ang = (ctx.shotCounter * 2.39996) + (sideId * 0.7);
            let localHit = new THREE.Vector3(0, 0, 0.08);
            let endWorld = new THREE.Vector3();

            if (points > 0) {
                let rad = 0.12;
                if (points === 3) rad = 0.06 + (ctx.shotCounter % 3) * 0.06;
                else if (points === 2) rad = 0.48 + (ctx.shotCounter % 3) * 0.09;
                else rad = 0.92 + (ctx.shotCounter % 3) * 0.09;

                localHit.set(Math.cos(ang) * rad, Math.sin(ang) * rad, 0.08);
                endWorld.copy(localHit);
                ctx.targetGroup.localToWorld(endWorld);
            } else {
                // Miss: drop into grass short or beside the target
                const shortX = 1.9 + (ctx.shotCounter % 4) * 0.65;
                const missZ = (sideId % 2 === 0 ? -0.95 : 0.95) + ((sideId - 2) * 0.25);
                endWorld.set(shortX, 0.10, missZ);
            }

            const arrowMesh = buildArrowMesh(fletchColor);
            arrowMesh.position.copy(start);
            archer.root.parent.add(arrowMesh);

            ctx.activeArrows.push({
                mesh: arrowMesh,
                start,
                end: endWorld,
                localHit,
                points,
                fletchColor,
                arcH: points > 0 ? 0.62 : 0.45,
                elapsed: 0,
                dur: points > 0 ? 0.38 : 0.42
            });

            function buildArrowMesh(fc) {
                const g = new THREE.Group();
                const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.92, 6), mat(PALETTE.wood));
                shaft.rotation.z = Math.PI / 2;
                const tip = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.16, 5), mat(0x94a3b8, { metalness: 0.5, roughness: 0.35 }));
                tip.rotation.z = -Math.PI / 2;
                tip.position.x = 0.52;
                const fA = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.10, 0.02), mat(fc));
                fA.position.x = -0.40;
                const fB = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.10), mat(fc));
                fB.position.x = -0.40;
                g.add(shaft, tip, fA, fB);
                return g;
            }
        },
        dispose() {
            if (this._ctx) {
                this._ctx.dispose();
                this._ctx = null;
            }
        }
    };

    /* =========================================================================
       9. НАУРЫЗ КӨЖЕ ДАЙЫНДАУ (7-STAGE COOKING AT KAZAN + CRAFTSMAN & STEAM)
       ========================================================================= */
    const KojeScene = {
        _ctx: null,
        init(container) {
            if (!container || !global.THREE) return;
            this.dispose();
            container.innerHTML = '';

            const renderer = createRenderer(container);
            const scene = createBaseScene(0xa8dcff);
            const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 90);
            camera.position.set(0, 3.55, 8.9);
            camera.lookAt(0, 1.05, 0);

            const landscape = buildSteppeLandscape(scene, {
                width: 48,
                yurtPositions: [
                    { x: -8.5, y: 0, z: -9.5, scale: 0.85 },
                    { x: 8.8, y: 0, z: -10.0, scale: 0.80 }
                ]
            });

            // Festive felt carpet under hearth & dastarkhan
            const rugOuter = new THREE.Mesh(
                new THREE.CylinderGeometry(3.6, 3.7, 0.08, 28),
                mat(PALETTE.feltBorder, { roughness: 0.9 })
            );
            rugOuter.position.set(0, 0.04, 0.2);
            rugOuter.receiveShadow = true;
            const rugInner = new THREE.Mesh(
                new THREE.CylinderGeometry(3.25, 3.3, 0.10, 28),
                mat(PALETTE.feltMat, { roughness: 0.9 })
            );
            rugInner.position.set(0, 0.05, 0.2);
            rugInner.receiveShadow = true;
            scene.add(rugOuter, rugInner);

            const woodMat = mat(PALETTE.wood, { roughness: 0.78 });
            const woodDarkMat = mat(PALETTE.woodDark, { roughness: 0.82 });
            const goldMat = mat(PALETTE.gold, { roughness: 0.35, metalness: 0.24 });
            const skinMat = mat(PALETTE.skin, { roughness: 0.7 });
            const ironMat = mat(0x282c32, { roughness: 0.48, metalness: 0.45 });

            // --- CENTRAL HEARTH (ОШАҚ) + CAULDRON (ҚАЗАН) ---
            const kazanGroup = new THREE.Group();
            kazanGroup.position.set(-0.2, 0.10, 0.1);
            scene.add(kazanGroup);

            const oshakRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.09, 6, 16), ironMat);
            oshakRing.rotation.x = Math.PI / 2;
            oshakRing.position.y = 0.56;
            kazanGroup.add(oshakRing);
            for (let l = 0; l < 4; l++) {
                const ang = (l / 4) * Math.PI * 2 + 0.4;
                const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.62, 6), ironMat);
                leg.position.set(Math.sin(ang) * 0.92, 0.30, Math.cos(ang) * 0.92);
                leg.castShadow = true;
                kazanGroup.add(leg);
            }

            // Wide black cauldron bowl
            const kazanBody = new THREE.Mesh(
                new THREE.SphereGeometry(1.02, 18, 12, 0, Math.PI * 2, Math.PI * 0.44, Math.PI * 0.56),
                mat(0x22262b, { roughness: 0.45, metalness: 0.45, side: THREE.DoubleSide })
            );
            kazanBody.position.y = 0.98;
            kazanBody.castShadow = true;
            const kazanRim = new THREE.Mesh(new THREE.TorusGeometry(1.01, 0.06, 8, 22), ironMat);
            kazanRim.rotation.x = Math.PI / 2;
            kazanRim.position.y = 1.14;
            kazanGroup.add(kazanBody, kazanRim);

            // Hearth flames underneath cauldron
            const flames = [];
            [0xff5722, 0xff9800, 0xffeb3b].forEach((fc, idx) => {
                const fl = new THREE.Mesh(
                    new THREE.ConeGeometry(0.18 - idx * 0.03, 0.42 + idx * 0.06, 6),
                    new THREE.MeshBasicMaterial({ color: fc })
                );
                fl.position.set((idx - 1) * 0.16, 0.24, (idx % 2) * 0.12);
                kazanGroup.add(fl);
                flames.push(fl);
            });

            // Broth inside cauldron (changes level and color across 7 stages)
            const brothMat = new THREE.MeshStandardMaterial({
                color: 0x6ec6ff,
                roughness: 0.35,
                metalness: 0.08
            });
            const brothDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.72, 0.12, 20), brothMat);
            brothDisc.position.y = 0.78;
            brothDisc.visible = false;
            kazanGroup.add(brothDisc);

            // Visual ingredient chunks inside cauldron (meat, salt, butter, grain, qurt)
            const brothChunks = [];
            const chunkConfigs = [
                { stage: 2, color: 0x8d3b24, sx: 0.18, x: -0.28, z: 0.18 },
                { stage: 2, color: 0x7a301d, sx: 0.16, x: 0.25, z: -0.15 },
                { stage: 3, color: 0xffffff, sx: 0.09, x: 0.05, z: 0.32 },
                { stage: 4, color: 0xffda44, sx: 0.15, x: -0.10, z: -0.28 },
                { stage: 5, color: 0xd9a05b, sx: 0.11, x: 0.32, z: 0.22 },
                { stage: 5, color: 0xe3b46f, sx: 0.11, x: -0.36, z: -0.05 },
                { stage: 6, color: 0xfef9ec, sx: 0.14, x: 0.02, z: 0.04 },
                { stage: 6, color: 0xf7f0db, sx: 0.13, x: 0.18, z: -0.30 }
            ];
            chunkConfigs.forEach((cc) => {
                const ch = new THREE.Mesh(new THREE.DodecahedronGeometry(cc.sx, 0), mat(cc.color, { roughness: 0.5 }));
                ch.position.set(cc.x, 0.92, cc.z);
                ch.visible = false;
                kazanGroup.add(ch);
                brothChunks.push({ mesh: ch, stage: cc.stage, baseX: cc.x, baseZ: cc.z });
            });

            // Steam puffs rising from cauldron
            const steamPuffs = [];
            const steamGeo = new THREE.DodecahedronGeometry(0.16, 0);
            for (let s = 0; s < 12; s++) {
                const sm = new THREE.Mesh(
                    steamGeo,
                    new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, flatShading: true })
                );
                sm.visible = false;
                kazanGroup.add(sm);
                steamPuffs.push({ mesh: sm, age: (s / 12) * 2.2, life: 2.2, drift: ((s % 5) - 2) * 0.1 });
            }

            // --- RIGHT SIDE: WOODEN DASTARKHAN TABLE WITH 7 INGREDIENT BOWLS ---
            const tableGroup = new THREE.Group();
            tableGroup.position.set(2.85, 0.10, 0.55);
            scene.add(tableGroup);

            const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.10, 1.30), woodMat);
            tableTop.position.y = 0.52;
            tableTop.castShadow = true;
            tableTop.receiveShadow = true;
            tableGroup.add(tableTop);
            [[-0.72, -0.50], [0.72, -0.50], [-0.72, 0.50], [0.72, 0.50]].forEach(([lx, lz]) => {
                const leg = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.52, 0.10), woodDarkMat);
                leg.position.set(lx, 0.26, lz);
                tableGroup.add(leg);
            });

            const ingredientColors = [0x4fc3f7, 0x9b2c2c, 0xffffff, 0xffda44, 0xd9a05b, 0xfaf0ca, 0xf1f5f9];
            const ingredientBowls = [];
            for (let b = 0; b < 7; b++) {
                const col = b % 4;
                const row = Math.floor(b / 4);
                const bx = -0.56 + col * 0.37;
                const bz = row === 0 ? -0.26 : 0.24;
                const bowl = new THREE.Group();
                bowl.position.set(bx, 0.62, bz);
                const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.09, 0.10, 8), mat(0x005f73));
                const content = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), mat(ingredientColors[b]));
                content.position.y = 0.06;
                bowl.add(dish, content);
                tableGroup.add(bowl);
                ingredientBowls.push(bowl);
            }

            // --- LEFT SIDE: YOUNG KAZAKH WOMAN COOKING + GRANDMOTHER IN SÄUKELE ---
            const chef = new THREE.Group();
            const homePos = new THREE.Vector3(-2.55, 0.10, 0.85);
            chef.position.copy(homePos);
            scene.add(chef);

            const bodyPivot = new THREE.Group();
            bodyPivot.position.y = 0.62;
            chef.add(bodyPivot);

            const dressMat = mat(0xe5536b, { roughness: 0.62 });
            const camzolMat = mat(0x7f1d1d, { roughness: 0.55 });
            const whiteTrimMat = mat(0xfaf7ef, { roughness: 0.72 });
            const darkHairMat = mat(0x1f1b1c, { roughness: 0.85 });

            const makeLeg = (xOff) => {
                const hip = new THREE.Group();
                hip.position.set(xOff, 0, 0);
                const l = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 0.14), whiteTrimMat);
                l.position.y = -0.24;
                const boot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.22), camzolMat);
                boot.position.set(0, -0.52, 0.04);
                hip.add(l, boot);
                bodyPivot.add(hip);
                return hip;
            };
            const legL = makeLeg(-0.12);
            const legR = makeLeg(0.12);

            const torsoGroup = new THREE.Group();
            bodyPivot.add(torsoGroup);

            // Flared national dress skirt + double white/gold hem ruffles
            const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.42, 0.62, 10), dressMat);
            skirt.position.y = -0.22;
            skirt.castShadow = true;
            const ruffleWhite = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.45, 0.09, 10), whiteTrimMat);
            ruffleWhite.position.y = -0.49;
            const ruffleGold = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.41, 0.04, 10), goldMat);
            ruffleGold.position.y = -0.43;

            // Dress bodice + patterned camzol vest
            const bodice = makeExtruded((s) => {
                s.moveTo(-0.21, 0.04);
                s.lineTo(0.21, 0.04);
                s.lineTo(0.18, 0.66);
                s.lineTo(-0.18, 0.66);
                s.closePath();
            }, 0.24, 0.05, dressMat);
            const camzol = makeExtruded((s) => {
                s.moveTo(-0.22, 0.02);
                s.lineTo(-0.04, 0.02);
                s.lineTo(-0.04, 0.65);
                s.lineTo(-0.20, 0.65);
                s.closePath();
            }, 0.28, 0.04, camzolMat);
            const camzolR = makeExtruded((s) => {
                s.moveTo(0.04, 0.02);
                s.lineTo(0.22, 0.02);
                s.lineTo(0.20, 0.65);
                s.lineTo(0.04, 0.65);
                s.closePath();
            }, 0.28, 0.04, camzolMat);
            const belt = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.32), goldMat);
            belt.position.y = 0.14;
            torsoGroup.add(skirt, ruffleWhite, ruffleGold, bodice, camzol, camzolR, belt);

            const headGroup = new THREE.Group();
            headGroup.position.set(0, 0.85, 0.02);
            torsoGroup.add(headGroup);
            const headMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.20, 0), skinMat);
            headMesh.castShadow = true;

            // Hair + two braids + ornate taqiya with uki feather plume
            const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.205, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), darkHairMat);
            hairCap.rotation.x = -0.15;
            [-0.17, 0.17].forEach((bx) => {
                const braid = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.032, 0.52, 6), darkHairMat);
                braid.position.set(bx, -0.22, -0.11);
                braid.rotation.z = bx * 0.35;
                const sholpy = new THREE.Mesh(new THREE.DodecahedronGeometry(0.045, 0), goldMat);
                sholpy.position.set(bx * 1.15, -0.47, -0.11);
                headGroup.add(braid, sholpy);
            });
            const taqiya = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.14, 8), camzolMat);
            taqiya.position.y = 0.18;
            const taqiyaGold = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.04, 8), goldMat);
            taqiyaGold.position.y = 0.13;
            const ukiFeather = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 5), whiteTrimMat);
            ukiFeather.position.set(0.04, 0.34, -0.02);
            ukiFeather.rotation.z = -0.25;
            headGroup.add(headMesh, hairCap, taqiya, taqiyaGold, ukiFeather);

            const makeArm = (xOff) => {
                const sh = new THREE.Group();
                sh.position.set(xOff, 0.54, 0);
                const arm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.43, 0.11), dressMat);
                arm.position.y = -0.19;
                const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.07, 0.13), goldMat);
                cuff.position.y = -0.37;
                const hand = new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 0), skinMat);
                hand.position.y = -0.44;
                sh.add(arm, cuff, hand);
                torsoGroup.add(sh);
                return sh;
            };
            const armL = makeArm(-0.26);
            const armR = makeArm(0.26);

            // Carried bowl when pouring ingredient into cauldron
            const carryBowl = new THREE.Group();
            carryBowl.position.set(0, 0.38, 0.44);
            const cDish = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.10, 0.12, 8), goldMat);
            const cFill = new THREE.Mesh(new THREE.DodecahedronGeometry(0.13, 0), mat(0x4fc3f7));
            cFill.position.y = 0.07;
            carryBowl.add(cDish, cFill);
            carryBowl.visible = false;
            torsoGroup.add(carryBowl);

            // Grandmother (Әже) in recognizable tall traditional SÄUKELE appearing on wrong answer
            const grandmaGroup = new THREE.Group();
            const grandmaPos = new THREE.Vector3(-3.68, 0.10, 1.55);
            grandmaGroup.position.copy(grandmaPos);
            grandmaGroup.rotation.y = Math.PI * 0.48; // Faces the young woman
            grandmaGroup.visible = false;
            scene.add(grandmaGroup);

            const gDressMat = mat(0x0f766e, { roughness: 0.68 });
            const gCamzolMat = mat(0x1e293b, { roughness: 0.62 });
            const saukeleMat = mat(0x991b1b, { roughness: 0.52 });
            const furMat = mat(0x5c3a1e, { roughness: 0.88 });
            const silverHairMat = mat(0xe2e8f0, { roughness: 0.85 });

            const gSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.47, 0.88, 10), gDressMat);
            gSkirt.position.y = 0.44;
            gSkirt.castShadow = true;
            const gHemTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.06, 10), whiteTrimMat);
            gHemTrim.position.y = 0.04;
            const gBodice = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.25, 0.46, 8), gCamzolMat);
            gBodice.position.y = 1.05;
            const gGoldPlacket = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.48, 0.38), goldMat);
            gGoldPlacket.position.y = 1.04;
            grandmaGroup.add(gSkirt, gHemTrim, gBodice, gGoldPlacket);

            const gHeadGroup = new THREE.Group();
            gHeadGroup.position.set(0, 1.44, 0.02);
            grandmaGroup.add(gHeadGroup);
            const gHead = new THREE.Mesh(new THREE.DodecahedronGeometry(0.20, 0), skinMat);
            gHead.castShadow = true;
            const gHair = new THREE.Mesh(new THREE.SphereGeometry(0.205, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), silverHairMat);

            // Tall conical Сәукеле with fur border, gold shekelik diadem, ornamental rings, uki plume & white jaulyq veil
            const saukeleFur = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.23, 0.10, 10), furMat);
            saukeleFur.position.y = 0.14;
            const saukeleCone = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.72, 10), saukeleMat);
            saukeleCone.position.y = 0.52;
            saukeleCone.castShadow = true;
            const shekelik = new THREE.Mesh(new THREE.CylinderGeometry(0.222, 0.225, 0.06, 10), goldMat);
            shekelik.position.y = 0.19;
            const shekelikGem = new THREE.Mesh(new THREE.DodecahedronGeometry(0.05, 0), mat(PALETTE.red));
            shekelikGem.position.set(0, 0.20, 0.22);
            const sRingMid = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.024, 6, 12), goldMat);
            sRingMid.rotation.x = Math.PI / 2;
            sRingMid.position.y = 0.42;
            const sRingTop = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.022, 6, 12), goldMat);
            sRingTop.rotation.x = Math.PI / 2;
            sRingTop.position.y = 0.62;
            const sUki = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 6), whiteTrimMat);
            sUki.position.y = 0.94;
            const jaulyqBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.92, 0.08), whiteTrimMat);
            jaulyqBack.position.set(0, 0.02, -0.20);
            jaulyqBack.rotation.x = 0.12;
            gHeadGroup.add(gHead, gHair, saukeleFur, saukeleCone, shekelik, shekelikGem, sRingMid, sRingTop, sUki, jaulyqBack);

            const gArmL = new THREE.Group();
            gArmL.position.set(-0.27, 1.18, 0);
            const gArmMeshL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 0.11), gDressMat);
            gArmMeshL.position.y = -0.18;
            const gHandL = new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 0), skinMat);
            gHandL.position.y = -0.41;
            gArmL.add(gArmMeshL, gHandL);

            const gArmR = new THREE.Group();
            gArmR.position.set(0.27, 1.18, 0);
            const gArmMeshR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 0.11), gDressMat);
            gArmMeshR.position.y = -0.18;
            const gHandR = new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 0), skinMat);
            gHandR.position.y = -0.41;
            gArmR.add(gArmMeshR, gHandR);
            grandmaGroup.add(gArmL, gArmR);

            // Dummy placeholder reference (no "?" bubble shown on wrong answer)
            const thoughtBubble = new THREE.Group();
            thoughtBubble.visible = false;

            const brothColors = [0x6ec6ff, 0x5ab4e6, 0x8d5524, 0x9c6631, 0xb8863c, 0xc99f5d, 0xe8d5b7, 0xf8f3e6];

            const resize = () => {
                const w = container.clientWidth || 600;
                const h = container.clientHeight || 360;
                camera.aspect = w / h;
                updateResponsiveCamera(camera, 40, 1.65, 62);
                renderer.setSize(w, h, false);
            };
            resize();
            const ro = observeResize(container, resize);

            let prev = performance.now();
            let rafId = 0;

            const ctx = {
                stage: 0,
                carryActive: false,
                carryPhase: 'idle',
                carryTimer: 0,
                thinkTimer: 0,
                syncStageVisuals(s) {
                    brothDisc.visible = s >= 1;
                    if (s >= 1) {
                        const yLv = 0.78 + (s / 7) * 0.27;
                        brothDisc.position.y = yLv;
                        const sc = 0.88 + (s / 7) * 0.18;
                        brothDisc.scale.set(sc, 1, sc);
                        brothMat.color.setHex(brothColors[s] || 0xf8f3e6);
                    }
                    brothChunks.forEach((ch) => {
                        ch.mesh.visible = s >= ch.stage;
                        ch.mesh.position.y = 0.80 + (s / 7) * 0.27;
                    });
                    ingredientBowls.forEach((bw, idx) => {
                        bw.visible = idx >= s;
                    });
                },
                dispose() {
                    cancelAnimationFrame(rafId);
                    ro.disconnect();
                    renderer.dispose();
                }
            };
            this._ctx = ctx;
            ctx.syncStageVisuals(0);

            const tick = (now) => {
                const dt = Math.min(0.05, (now - prev) / 1000);
                prev = now;
                const t = now * 0.001;
                landscape.update(dt, 0);

                flames.forEach((fl, idx) => {
                    fl.scale.y = 0.85 + Math.sin(t * 14 + idx * 2.1) * 0.24;
                    fl.rotation.z = Math.sin(t * 10 + idx) * 0.12;
                });

                // Broth simmer & rising steam proportional to stage
                if (ctx.stage >= 1) {
                    brothChunks.forEach((ch, idx) => {
                        if (!ch.mesh.visible) return;
                        ch.mesh.position.x = ch.baseX + Math.sin(t * 1.8 + idx) * 0.04;
                        ch.mesh.position.z = ch.baseZ + Math.cos(t * 1.5 + idx) * 0.04;
                        ch.mesh.rotation.y += dt * 0.8;
                    });
                    const activeSteamCount = Math.min(steamPuffs.length, ctx.stage * 2);
                    steamPuffs.forEach((sp, idx) => {
                        if (idx >= activeSteamCount) {
                            sp.mesh.visible = false;
                            return;
                        }
                        sp.age = (sp.age + dt) % sp.life;
                        const p = sp.age / sp.life;
                        sp.mesh.visible = true;
                        sp.mesh.position.set(
                            Math.sin(t * 1.6 + sp.drift * 8) * 0.22 + p * 0.25,
                            1.18 + p * (1.2 + ctx.stage * 0.16),
                            Math.cos(t * 1.3 + sp.drift * 6) * 0.18
                        );
                        sp.mesh.scale.setScalar(0.45 + p * 1.1);
                        sp.mesh.material.opacity = (1 - p) * (0.28 + ctx.stage * 0.05);
                    });
                } else {
                    steamPuffs.forEach((sp) => { sp.mesh.visible = false; });
                }

                // Young woman & Grandmother in Säukele animation
                if (ctx.carryActive) {
                    grandmaGroup.visible = false;
                    ctx.carryTimer += dt;
                    if (ctx.carryPhase === 'toKazan') {
                        const u = clamp(ctx.carryTimer / 0.44, 0, 1);
                        chef.position.x = lerp(homePos.x, -1.42, u);
                        chef.position.z = lerp(homePos.z, 0.55, u);
                        chef.rotation.y = Math.PI * 0.42;
                        const step = Math.sin(u * Math.PI * 5) * 0.55;
                        legL.rotation.x = step;
                        legR.rotation.x = -step;
                        armL.rotation.x = -1.1;
                        armR.rotation.x = -1.1;
                        bodyPivot.position.y = 0.62 + Math.abs(Math.sin(u * Math.PI * 5)) * 0.07;
                        carryBowl.visible = true;
                        if (u >= 1) {
                            ctx.carryPhase = 'pour';
                            ctx.carryTimer = 0;
                            carryBowl.visible = false;
                            ctx.syncStageVisuals(ctx.stage);
                        }
                    } else if (ctx.carryPhase === 'pour') {
                        const u = clamp(ctx.carryTimer / 0.26, 0, 1);
                        legL.rotation.x = 0;
                        legR.rotation.x = 0;
                        armL.rotation.x = -1.3 + Math.sin(u * Math.PI) * 0.45;
                        armR.rotation.x = -1.3 + Math.sin(u * Math.PI) * 0.45;
                        if (u >= 1) {
                            ctx.carryPhase = 'return';
                            ctx.carryTimer = 0;
                        }
                    } else if (ctx.carryPhase === 'return') {
                        const u = clamp(ctx.carryTimer / 0.42, 0, 1);
                        chef.position.x = lerp(-1.42, homePos.x, u);
                        chef.position.z = lerp(0.55, homePos.z, u);
                        chef.rotation.y = -Math.PI * 0.35;
                        const step = Math.sin(u * Math.PI * 5) * 0.5;
                        legL.rotation.x = step;
                        legR.rotation.x = -step;
                        armL.rotation.x = -step * 0.4;
                        armR.rotation.x = step * 0.4;
                        if (u >= 1) {
                            ctx.carryActive = false;
                            ctx.carryPhase = 'idle';
                            chef.position.copy(homePos);
                            chef.rotation.y = 0.42;
                        }
                    }
                } else if (ctx.thinkTimer > 0) {
                    ctx.thinkTimer = Math.max(0, ctx.thinkTimer - dt);
                    carryBowl.visible = false;
                    grandmaGroup.visible = true;
                    const appear = clamp((2.6 - ctx.thinkTimer) / 0.28, 0.2, 1);
                    grandmaGroup.scale.setScalar(appear);
                    grandmaGroup.position.y = 0.10 + Math.sin(t * 2.5) * 0.015;
                    gArmR.rotation.x = -0.95 + Math.sin(t * 4.0) * 0.14;
                    gArmR.rotation.z = -0.22;
                    gArmL.rotation.x = -0.35;
                    gHeadGroup.rotation.x = Math.sin(t * 3.0) * 0.07;

                    // Young woman turns affectionately toward grandmother
                    chef.position.copy(homePos);
                    chef.rotation.y = -0.75;
                    legL.rotation.x = 0;
                    legR.rotation.x = 0;
                    armR.rotation.x = -0.25;
                    armR.rotation.z = 0;
                    armL.rotation.x = -0.25;
                    headGroup.rotation.z = Math.sin(t * 2.2) * 0.04;
                } else {
                    grandmaGroup.visible = false;
                    carryBowl.visible = false;
                    chef.position.copy(homePos);
                    chef.rotation.y = 0.42;
                    legL.rotation.x = 0;
                    legR.rotation.x = 0;
                    armL.rotation.x = Math.sin(t * 2.2) * 0.06;
                    armR.rotation.x = -Math.sin(t * 2.2) * 0.06;
                    armR.rotation.z = 0;
                    headGroup.rotation.z = Math.sin(t * 1.5) * 0.03;
                    bodyPivot.position.y = 0.62 + Math.sin(t * 2.4) * 0.02;
                }

                renderer.render(scene, camera);
                rafId = requestAnimationFrame(tick);
            };
            renderer.render(scene, camera);
            rafId = requestAnimationFrame(tick);
        },
        setStage(newStage, animateCarry) {
            if (!this._ctx) return;
            const s = clamp(newStage, 0, 7);
            const prevStage = this._ctx.stage;
            this._ctx.stage = s;
            this._ctx.thinkTimer = 0;

            if (animateCarry && s > prevStage && s >= 1) {
                this._ctx.syncStageVisuals(s - 1);
                this._ctx.carryActive = true;
                this._ctx.carryPhase = 'toKazan';
                this._ctx.carryTimer = 0;
            } else {
                this._ctx.carryActive = false;
                this._ctx.carryPhase = 'idle';
                this._ctx.syncStageVisuals(s);
            }
        },
        triggerThink() {
            if (!this._ctx) return;
            this._ctx.carryActive = false;
            this._ctx.carryPhase = 'idle';
            this._ctx.thinkTimer = 2.6;
        },
        dispose() {
            if (this._ctx) {
                this._ctx.dispose();
                this._ctx = null;
            }
        }
    };

    /* =========================================================================
       10. АУДАРЫСПАҚ (2.5D HORSEBACK WRESTLING DUEL, BALANCE -5..+5)
       ========================================================================= */
    const AudaryspakScene = {
        _ctx: null,
        init(container) {
            if (!container || !global.THREE) return;
            this.dispose();
            container.innerHTML = '';

            const renderer = createRenderer(container);
            const scene = createBaseScene(0xa8dcff);
            const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 90);
            camera.position.set(0, 3.3, 9.6);
            camera.lookAt(0, 1.2, 0);

            const landscape = buildSteppeLandscape(scene, {
                width: 48,
                yurtPositions: [
                    { x: -7.5, y: 0, z: -8.5, scale: 0.92 },
                    { x: 7.5, y: 0, z: -8.5, scale: 0.92 }
                ]
            });

            // Circular wrestling arena ring
            const ringBorder = new THREE.Mesh(
                new THREE.CylinderGeometry(4.45, 4.65, 0.08, 32),
                mat(PALETTE.gold, { roughness: 0.5 })
            );
            ringBorder.position.set(0, 0.04, 0);
            const ringDirt = new THREE.Mesh(
                new THREE.CylinderGeometry(4.15, 4.2, 0.10, 32),
                mat(PALETTE.trackDirt, { roughness: 0.92 })
            );
            ringDirt.position.set(0, 0.05, 0);
            ringDirt.receiveShadow = true;
            const centerLine = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 7.2), mat(PALETTE.red));
            centerLine.position.set(0, 0.06, 0);
            scene.add(ringBorder, ringDirt, centerLine);

            // Two mounted riders interlocked in central horseback wrestling grapple
            const rider1 = buildHorseRider({ horseColor: PALETTE.horseBay, accentColor: PALETTE.blue, isGirl: false });
            const rider2 = buildHorseRider({ horseColor: PALETTE.horseBlack, accentColor: PALETTE.red, isGirl: false });
            rider1.root.position.set(-0.84, 0.08, 0.16);
            rider2.root.position.set(0.84, 0.08, -0.16);
            rider2.root.rotation.y = Math.PI;
            scene.add(rider1.root, rider2.root);

            const dust = createDustPool(scene, 20);

            const resize = () => {
                const w = container.clientWidth || 600;
                const h = container.clientHeight || 360;
                camera.aspect = w / h;
                updateResponsiveCamera(camera, 40, 1.75, 64);
                renderer.setSize(w, h, false);
            };
            resize();
            const ro = observeResize(container, resize);

            let prev = performance.now();
            let rafId = 0;

            const ctx = {
                score: 0, // -5 (P1 wins, P2 thrown) .. 0 .. +5 (P2 wins, P1 thrown)
                visualScore: 0,
                impulse: 0,
                fallProgress: 0,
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
                const t = now * 0.001;
                landscape.update(dt, 0);
                dust.update(dt);

                if (Math.abs(ctx.impulse) > 0.01) ctx.impulse *= Math.pow(0.06, dt);
                else ctx.impulse = 0;

                const alpha = 1 - Math.pow(0.0015, dt);
                ctx.visualScore = lerp(ctx.visualScore, ctx.score, alpha);

                const norm = clamp(ctx.visualScore / 5, -1, 1); // -1 (P1 wins) .. +1 (P2/AI wins)
                const pushDir = -norm; // +1 pushes right (P1 presses P2), -1 pushes left (P2/AI presses P1)
                const pushX = pushDir * 1.18;
                const sway = Math.sin(t * 4.2) * 0.065;
                const twist = Math.sin(t * 5.6);

                // Horses remain firmly upright and anchored near arena center with lively stance
                const p1Finished = ctx.score >= 5;
                const p2Finished = ctx.score <= -5;
                if (p1Finished || p2Finished) {
                    ctx.fallProgress = Math.min(1, ctx.fallProgress + dt * 1.75);
                } else {
                    ctx.fallProgress = 0;
                }

                rider1.root.position.set(-0.84 + pushX + sway * 0.5, 0.08, 0.16);
                rider2.root.position.set(0.84 + pushX - sway * 0.5, 0.08, -0.16);
                rider1.root.rotation.set(0, 0, 0);
                rider2.root.rotation.set(0, Math.PI, 0);

                rider1.updateStance(t, Math.abs(ctx.impulse) * 0.8 + Math.abs(norm) * 0.35);
                rider2.updateStance(t + 1.5, Math.abs(ctx.impulse) * 0.8 + Math.abs(norm) * 0.35);

                // Continuous grappling struggle & forward pressure vs backward yield
                const p1LeanBack = Math.max(0, norm) * 0.48 + Math.max(0, ctx.impulse) * 0.25;
                const p2LeanBack = Math.max(0, -norm) * 0.48 + Math.max(0, -ctx.impulse) * 0.25;
                const p1PressForward = Math.max(0, pushDir) * 0.14 + Math.max(0, -ctx.impulse) * 0.28;
                const p2PressForward = Math.max(0, -pushDir) * 0.14 + Math.max(0, ctx.impulse) * 0.28;

                if (p1Finished) {
                    // Player 1 falls backward/sideways out of saddle onto the dirt; horse stays standing!
                    const f = ctx.fallProgress;
                    const arc = Math.sin(f * Math.PI) * 0.36;
                    rider1.rider.position.set(-0.05 - f * 0.38, 1.14 + arc - f * 1.16, f * 0.92);
                    rider1.rider.rotation.set(f * 1.48, 0, f * 0.45);
                    rider1.riderUpper.rotation.set(0, 0, 0.25);
                    rider1.armL.rotation.set(0, 0, 0.5);
                    rider1.armR.rotation.set(0, 0, 0.5);

                    // Player 2 celebrates upright in saddle
                    rider2.rider.position.set(-0.05, 1.14, 0);
                    rider2.rider.rotation.set(0, 0, 0);
                    rider2.riderUpper.rotation.set(0, 0, -0.06 + Math.sin(t * 4) * 0.05);
                    rider2.armL.rotation.set(0, 0, 1.15 + Math.sin(t * 7) * 0.15);
                    rider2.armR.rotation.set(0, 0, 1.15 - Math.sin(t * 7) * 0.15);
                } else if (p2Finished) {
                    // Player 2 falls backward/sideways out of saddle onto the dirt; horse stays standing!
                    const f = ctx.fallProgress;
                    const arc = Math.sin(f * Math.PI) * 0.36;
                    rider2.rider.position.set(-0.05 - f * 0.38, 1.14 + arc - f * 1.16, f * 0.92);
                    rider2.rider.rotation.set(f * 1.48, 0, f * 0.45);
                    rider2.riderUpper.rotation.set(0, 0, 0.25);
                    rider2.armL.rotation.set(0, 0, 0.5);
                    rider2.armR.rotation.set(0, 0, 0.5);

                    // Player 1 celebrates upright in saddle
                    rider1.rider.position.set(-0.05, 1.14, 0);
                    rider1.rider.rotation.set(0, 0, 0);
                    rider1.riderUpper.rotation.set(0, 0, -0.06 + Math.sin(t * 4) * 0.05);
                    rider1.armL.rotation.set(0, 0, 1.15 + Math.sin(t * 7) * 0.15);
                    rider1.armR.rotation.set(0, 0, 1.15 - Math.sin(t * 7) * 0.15);
                } else {
                    // Active continuous grappling wrestle in saddle
                    rider1.rider.position.set(-0.05, 1.14, 0);
                    rider1.rider.rotation.set(
                        Math.sin(t * 3.8) * 0.11 + Math.max(0, norm) * 0.16,
                        0,
                        p1LeanBack - p1PressForward + Math.sin(t * 4.4) * 0.08
                    );
                    rider1.riderUpper.rotation.set(
                        twist * 0.10,
                        Math.sin(t * 4.9) * 0.22,
                        -0.28 + p1LeanBack * 0.5 - p1PressForward * 0.65 + Math.cos(t * 5.2) * 0.08
                    );
                    rider1.armL.rotation.set(0, -0.25 + Math.sin(t * 6.5) * 0.18, 0.08 + Math.sin(t * 7.2) * 0.26);
                    rider1.armR.rotation.set(0, 0.25 - Math.cos(t * 6.5) * 0.18, 0.08 + Math.cos(t * 7.2) * 0.26);

                    rider2.rider.position.set(-0.05, 1.14, 0);
                    rider2.rider.rotation.set(
                        -Math.sin(t * 3.8) * 0.11 + Math.max(0, -norm) * 0.16,
                        0,
                        p2LeanBack - p2PressForward - Math.sin(t * 4.4) * 0.08
                    );
                    rider2.riderUpper.rotation.set(
                        -twist * 0.10,
                        -Math.sin(t * 4.9) * 0.22,
                        -0.28 + p2LeanBack * 0.5 - p2PressForward * 0.65 - Math.cos(t * 5.2) * 0.08
                    );
                    rider2.armL.rotation.set(0, -0.25 + Math.cos(t * 6.5) * 0.18, 0.08 + Math.cos(t * 7.2) * 0.26);
                    rider2.armR.rotation.set(0, 0.25 - Math.sin(t * 6.5) * 0.18, 0.08 + Math.sin(t * 7.2) * 0.26);
                }

                ctx.dustTimer += dt;
                if (ctx.dustTimer > (Math.abs(ctx.impulse) > 0.2 ? 0.11 : 0.28)) {
                    ctx.dustTimer = 0;
                    dust.spawn(rider1.root.position.x - 0.45, 0.14, 0.22, -0.65, 0.4);
                    dust.spawn(rider2.root.position.x + 0.45, 0.14, -0.22, 0.65, 0.4);
                }

                renderer.render(scene, camera);
                rafId = requestAnimationFrame(tick);
            };
            renderer.render(scene, camera);
            rafId = requestAnimationFrame(tick);
        },
        setBalance(newScore) {
            if (!this._ctx) return;
            const prev = this._ctx.score;
            this._ctx.score = clamp(newScore, -5, 5);
            if (this._ctx.score < prev) this._ctx.impulse = -1.0;
            else if (this._ctx.score > prev) this._ctx.impulse = 1.0;
            if (Math.abs(this._ctx.score) < 5) this._ctx.fallProgress = 0;
        },
        dispose() {
            if (this._ctx) {
                this._ctx.dispose();
                this._ctx = null;
            }
        }
    };

    /* =========================================================================
       11. БАҒАНАҒА ӨРМЕЛЕУ (2-4 PLAYERS VERTICAL POLE CLIMB FOR PRIZE)
       ========================================================================= */
    const BaganaScene = {
        _ctx: null,
        init(container, playerCount) {
            if (!container || !global.THREE) return;
            this.dispose();
            container.innerHTML = '';

            const count = clamp(parseInt(playerCount || 2, 10) || 2, 2, 4);
            const renderer = createRenderer(container);
            const scene = createBaseScene(0xa8dcff);
            const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 90);
            camera.position.set(0, 3.35, 11.0);
            camera.lookAt(0, 3.05, 0);

            const landscape = buildSteppeLandscape(scene, {
                width: 48,
                yurtPositions: [
                    { x: -9.5, y: 0, z: -10.5, scale: 0.75 },
                    { x: 9.5, y: 0, z: -10.5, scale: 0.75 }
                ]
            });

            const woodMat = mat(PALETTE.wood, { roughness: 0.72 });
            const woodDarkMat = mat(PALETTE.woodDark, { roughness: 0.82 });
            const goldMat = mat(PALETTE.gold, { roughness: 0.3, metalness: 0.28 });
            const skinMat = mat(PALETTE.skin, { roughness: 0.7 });
            const pantsMat = mat(0x263238, { roughness: 0.8 });

            const poleHeight = 5.8;
            const span = count === 2 ? 3.8 : (count === 3 ? 5.6 : 7.4);
            const colors = [PALETTE.blue, PALETTE.red, PALETTE.green, PALETTE.orange];

            // Festive base platform
            const stageBase = new THREE.Mesh(
                new THREE.BoxGeometry(span + 2.8, 0.16, 2.2),
                mat(PALETTE.feltMat, { roughness: 0.9 })
            );
            stageBase.position.set(0, 0.08, 0);
            stageBase.receiveShadow = true;
            scene.add(stageBase);

            const climbers = [];

            function buildClimber(coatColor) {
                const root = new THREE.Group();
                const coatMat = mat(coatColor, { roughness: 0.6 });

                const torso = makeExtruded((s) => {
                    s.moveTo(-0.20, 0);
                    s.lineTo(0.20, 0);
                    s.lineTo(0.18, 0.60);
                    s.lineTo(-0.18, 0.60);
                    s.closePath();
                }, 0.24, 0.05, coatMat);
                const belt = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.30), goldMat);
                belt.position.y = 0.18;
                const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.17, 0), skinMat);
                head.position.set(0, 0.78, 0);
                const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.12, 8), coatMat);
                cap.position.set(0, 0.94, 0);
                root.add(torso, belt, head, cap);

                const makeLimb = (x, y, colMat) => {
                    const g = new THREE.Group();
                    g.position.set(x, y, 0);
                    const m = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.38, 0.11), colMat);
                    m.position.y = 0.16;
                    g.add(m);
                    root.add(g);
                    return g;
                };
                const armL = makeLimb(-0.22, 0.48, coatMat);
                const armR = makeLimb(0.22, 0.48, coatMat);
                const legL = makeLimb(-0.12, -0.04, pantsMat);
                const legR = makeLimb(0.12, -0.04, pantsMat);
                legL.children[0].position.y = -0.18;
                legR.children[0].position.y = -0.18;

                return {
                    root,
                    setClimbPose(phase, activeBoost) {
                        const amp = activeBoost > 0.05 ? 0.55 : 0.12;
                        armL.rotation.x = -0.6 + Math.sin(phase) * amp;
                        armR.rotation.x = -0.6 - Math.sin(phase) * amp;
                        legL.position.y = -0.04 + Math.max(0, -Math.sin(phase)) * amp * 0.22;
                        legR.position.y = -0.04 + Math.max(0, Math.sin(phase)) * amp * 0.22;
                    }
                };
            }

            for (let i = 0; i < count; i++) {
                const px = -span * 0.5 + (i / (count - 1)) * span;
                const col = colors[i % colors.length];

                // Tall celebratory pole with gold prize crown at top
                const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, poleHeight, 10), woodMat);
                pole.position.set(px, poleHeight * 0.5 + 0.14, 0);
                pole.castShadow = true;
                scene.add(pole);

                const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.14, 10), mat(col));
                collar.position.set(px, 0.22, 0);
                const topCrown = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.07, 6, 16), goldMat);
                topCrown.rotation.x = Math.PI / 2;
                topCrown.position.set(px, poleHeight + 0.20, 0);
                const prizeOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), goldMat);
                prizeOrb.position.set(px, poleHeight + 0.55, 0);
                scene.add(collar, topCrown, prizeOrb);

                // Festive horizontal ribbons at top
                [-0.24, 0.24].forEach((rx, rIdx) => {
                    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.55, 0.04), mat(rIdx === 0 ? PALETTE.red : col));
                    rib.position.set(px + rx, poleHeight - 0.10, 0.15);
                    rib.rotation.z = rx * 0.6;
                    scene.add(rib);
                });

                const climber = buildClimber(col);
                climber.root.position.set(px, 0.35, 0.26);
                scene.add(climber.root);
                climbers.push({
                    id: i + 1,
                    climber,
                    prizeOrb,
                    progress: 0,
                    targetProgress: 0,
                    boost: 0,
                    phase: i * 1.1
                });
            }

            const resize = () => {
                const w = container.clientWidth || 600;
                const h = container.clientHeight || 360;
                camera.aspect = w / h;
                updateResponsiveCamera(camera, 42, 1.9, 68);
                renderer.setSize(w, h, false);
            };
            resize();
            const ro = observeResize(container, resize);

            let prev = performance.now();
            let rafId = 0;

            const ctx = {
                climbers,
                maxY: poleHeight - 0.65,
                minY: 0.35,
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

                climbers.forEach((c) => {
                    if (c.boost > 0.01) c.boost *= Math.pow(0.03, dt);
                    else c.boost = 0;

                    const alpha = 1 - Math.pow(0.002, dt);
                    c.progress = lerp(c.progress, c.targetProgress, alpha);
                    const yPos = lerp(ctx.minY, ctx.maxY, clamp(c.progress / 100, 0, 1));
                    c.climber.root.position.y = yPos;

                    c.phase += (3.2 + c.boost * 14.0) * dt;
                    c.climber.setClimbPose(c.phase, c.boost);
                    c.prizeOrb.rotation.y += dt * 1.8;
                    c.prizeOrb.position.y = poleHeight + 0.55 + Math.sin(t * 3 + c.id) * 0.06;
                });

                renderer.render(scene, camera);
                rafId = requestAnimationFrame(tick);
            };
            renderer.render(scene, camera);
            rafId = requestAnimationFrame(tick);
        },
        setProgress(id, pct) {
            if (!this._ctx) return;
            const c = this._ctx.climbers[id - 1];
            if (!c) return;
            const next = clamp(pct, 0, 100);
            if (next > c.targetProgress) c.boost = 1.0;
            c.targetProgress = next;
        },
        dispose() {
            if (this._ctx) {
                this._ctx.dispose();
                this._ctx = null;
            }
        }
    };

    /* =========================================================================
       12. ҚОЙ КӨТЕРУ (PALUAN LIFTING A SHEEP ON SHOULDERS & SQUATTING)
       ========================================================================= */
    const KoiScene = {
        _ctx: null,
        init(container) {
            if (!container || !global.THREE) return;
            this.dispose();
            container.innerHTML = '';

            const renderer = createRenderer(container);
            const scene = createBaseScene(0xa8dcff);
            const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 90);
            camera.position.set(0, 2.55, 7.6);
            camera.lookAt(0, 1.45, 0);

            const landscape = buildSteppeLandscape(scene, {
                width: 46,
                yurtPositions: [
                    { x: -7.2, y: 0, z: -8.2, scale: 0.9 },
                    { x: 7.2, y: 0, z: -8.2, scale: 0.9 }
                ]
            });

            // Ceremonial wrestling felt platform
            const stageOuter = new THREE.Mesh(
                new THREE.CylinderGeometry(2.65, 2.85, 0.14, 16),
                mat(PALETTE.gold, { roughness: 0.45 })
            );
            stageOuter.position.set(0, 0.07, 0);
            const stageFelt = new THREE.Mesh(
                new THREE.CylinderGeometry(2.42, 2.48, 0.16, 16),
                mat(PALETTE.feltMat, { roughness: 0.9 })
            );
            stageFelt.position.set(0, 0.09, 0);
            stageFelt.receiveShadow = true;
            const stageInner = new THREE.Mesh(
                new THREE.CylinderGeometry(1.45, 1.45, 0.17, 16),
                mat(PALETTE.feltBorder, { roughness: 0.85 })
            );
            stageInner.position.set(0, 0.095, 0);
            scene.add(stageOuter, stageFelt, stageInner);

            const dust = createDustPool(scene, 14);

            const coatMat = mat(PALETTE.blue, { roughness: 0.55 });
            const goldMat = mat(PALETTE.gold, { roughness: 0.32, metalness: 0.25 });
            const skinMat = mat(PALETTE.skin, { roughness: 0.7 });
            const pantsMat = mat(0x263238, { roughness: 0.82 });
            const bootMat = mat(PALETTE.woodDark, { roughness: 0.78 });
            const woolMat = mat(0xf6f1e4, { roughness: 0.92 });
            const faceMat = mat(0x3e2723, { roughness: 0.82 });
            const hornMat = mat(0xc89b54, { roughness: 0.62 });

            const paluanRoot = new THREE.Group();
            paluanRoot.position.set(0, 0.17, 0);
            scene.add(paluanRoot);

            // Articulated left/right legs (feet stay planted; knees/hips bend during squat)
            const makeLeg = (xSign) => {
                const foot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.38), bootMat);
                foot.position.set(xSign * 0.28, 0.06, 0.06);
                foot.castShadow = true;
                paluanRoot.add(foot);

                const calfPivot = new THREE.Group();
                calfPivot.position.set(xSign * 0.28, 0.12, 0);
                paluanRoot.add(calfPivot);

                const calf = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.50, 0.20), bootMat);
                calf.position.y = 0.25;
                calf.castShadow = true;
                calfPivot.add(calf);

                const thighPivot = new THREE.Group();
                thighPivot.position.set(0, 0.48, 0);
                calfPivot.add(thighPivot);

                const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.52, 0.24), pantsMat);
                thigh.position.y = 0.26;
                thigh.castShadow = true;
                thighPivot.add(thigh);

                return { calfPivot, thighPivot };
            };
            const legL = makeLeg(-1);
            const legR = makeLeg(1);

            // Upper body group (lowers on hip trajectory during squat)
            const upperBody = new THREE.Group();
            upperBody.position.set(0, 1.05, 0);
            paluanRoot.add(upperBody);

            const torso = makeExtruded((s) => {
                s.moveTo(-0.34, 0);
                s.lineTo(0.34, 0);
                s.lineTo(0.40, 0.88);
                s.lineTo(-0.40, 0.88);
                s.closePath();
            }, 0.36, 0.06, coatMat);
            torso.castShadow = true;
            upperBody.add(torso);

            const belt = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.44), goldMat);
            belt.position.set(0, 0.22, 0);
            const sashTrim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.40), goldMat);
            sashTrim.position.set(0, 0.46, 0);
            upperBody.add(belt, sashTrim);

            // Head & Kazakh cap
            const headGroup = new THREE.Group();
            headGroup.position.set(0, 1.08, 0.06);
            const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.21, 0), skinMat);
            head.castShadow = true;
            const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, 0.14, 8), coatMat);
            cap.position.y = 0.18;
            const capTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.23, 0.05, 8), goldMat);
            capTrim.position.y = 0.12;
            headGroup.add(head, cap, capTrim);
            upperBody.add(headGroup);

            // Arms raised forward/up gripping the sheep over shoulders
            [-1, 1].forEach((side) => {
                const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 0.16), coatMat);
                arm.position.set(side * 0.44, 0.88, 0.14);
                arm.rotation.z = -side * 0.28;
                arm.rotation.x = -0.52;
                arm.castShadow = true;
                upperBody.add(arm);

                const fist = new THREE.Mesh(new THREE.DodecahedronGeometry(0.10, 0), skinMat);
                fist.position.set(side * 0.48, 1.12, 0.28);
                upperBody.add(fist);
            });

            // Low-poly sheep (қой) resting across the paluan's shoulders
            const sheepGroup = new THREE.Group();
            sheepGroup.position.set(0, 1.06, -0.08);
            upperBody.add(sheepGroup);

            const sheepBody = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 1), woolMat);
            sheepBody.scale.set(1.55, 0.86, 0.82);
            sheepBody.castShadow = true;
            sheepGroup.add(sheepBody);

            [-0.42, 0.0, 0.36].forEach((wx, i) => {
                const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 - i * 0.02, 0), woolMat);
                tuft.position.set(wx, 0.22, (i % 2 === 0 ? 0.12 : -0.10));
                sheepGroup.add(tuft);
            });

            // Sheep head on the right side looking slightly forward
            const sHead = new THREE.Mesh(new THREE.DodecahedronGeometry(0.21, 0), faceMat);
            sHead.scale.set(1.2, 0.92, 0.88);
            sHead.position.set(0.76, 0.12, 0.14);
            sHead.castShadow = true;
            sheepGroup.add(sHead);

            // Curved horns
            [-0.14, 0.14].forEach((hz) => {
                const horn = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.036, 5, 10, Math.PI * 1.25), hornMat);
                horn.position.set(0.72, 0.22, 0.14 + hz);
                horn.rotation.y = Math.PI * 0.5;
                sheepGroup.add(horn);
            });

            // Dangling front & rear sheep legs tucked in paluan's grip
            [-0.45, 0.45].forEach((lx) => {
                [-0.18, 0.18].forEach((lz) => {
                    const sLeg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, 0.11), faceMat);
                    sLeg.position.set(lx, -0.32, lz + 0.12);
                    sLeg.rotation.x = 0.22;
                    sheepGroup.add(sLeg);
                });
            });

            // Subtle energy aura ring around platform during Phase 1 energy gain
            const auraRing = new THREE.Mesh(
                new THREE.TorusGeometry(1.35, 0.06, 6, 24),
                new THREE.MeshBasicMaterial({ color: PALETTE.gold, transparent: true, opacity: 0 })
            );
            auraRing.rotation.x = Math.PI / 2;
            auraRing.position.set(0, 0.22, 0);
            scene.add(auraRing);

            const resize = () => {
                const w = container.clientWidth || 600;
                const h = container.clientHeight || 360;
                camera.aspect = w / h;
                updateResponsiveCamera(camera, 40, 1.6, 60);
                renderer.setSize(w, h, false);
            };
            resize();
            const ro = observeResize(container, resize);

            let prev = performance.now();
            let rafId = 0;

            const ctx = {
                squatProgress: 0,
                squatActive: false,
                squatNumber: 0,
                energyFlash: 0,
                exhausted: false,
                setPlayerColor(pid) {
                    const colors = [PALETTE.blue, PALETTE.red, PALETTE.green, PALETTE.orange];
                    const hex = colors[(Math.max(1, pid || 1) - 1) % colors.length];
                    coatMat.color.setHex(hex);
                },
                spawnSquatDust() {
                    dust.spawn(-0.32, 0.20, 0.12, -0.5, 0.4);
                    dust.spawn(0.32, 0.20, 0.12, 0.5, 0.4);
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
                dust.update(dt);

                if (ctx.energyFlash > 0) {
                    ctx.energyFlash = Math.max(0, ctx.energyFlash - dt * 2.2);
                    auraRing.material.opacity = ctx.energyFlash * 0.85;
                    auraRing.scale.setScalar(1 + (1 - ctx.energyFlash) * 0.35);
                } else {
                    auraRing.material.opacity = 0;
                }

                let depth = 0;
                if (ctx.squatActive) {
                    ctx.squatProgress += dt / 0.68;
                    if (ctx.squatProgress >= 1) {
                        ctx.squatProgress = 0;
                        ctx.squatActive = false;
                        depth = 0;
                    } else {
                        // Smooth down & drive up curve
                        depth = Math.sin(ctx.squatProgress * Math.PI);
                    }
                }

                const hipDrop = depth * 0.44;
                const breathe = ctx.exhausted ? Math.sin(t * 5.2) * 0.025 : Math.sin(t * 2.4) * 0.015;
                const strainShake = (ctx.squatActive && ctx.squatNumber >= 5)
                    ? Math.sin(t * 42) * 0.018 * depth
                    : 0;

                upperBody.position.y = 1.05 - hipDrop + breathe + (ctx.energyFlash * 0.14);
                upperBody.position.x = strainShake;
                upperBody.rotation.x = depth * 0.22 + (ctx.exhausted ? 0.12 : 0);

                // Knee & thigh flexion
                legL.calfPivot.rotation.x = -depth * 0.58;
                legR.calfPivot.rotation.x = -depth * 0.58;
                legL.thighPivot.rotation.x = depth * 1.18;
                legR.thighPivot.rotation.x = depth * 1.18;

                // Sheep subtle bounce on shoulders
                sheepGroup.position.y = 1.06 + Math.abs(depth) * 0.03;
                sheepGroup.rotation.z = Math.sin(t * 2.1) * 0.025 + strainShake * 1.2;

                renderer.render(scene, camera);
                rafId = requestAnimationFrame(tick);
            };
            renderer.render(scene, camera);
            rafId = requestAnimationFrame(tick);
        },
        setPlayer(playerId) {
            if (!this._ctx) return;
            this._ctx.setPlayerColor(playerId);
            this._ctx.squatActive = false;
            this._ctx.squatProgress = 0;
            this._ctx.squatNumber = 0;
            this._ctx.exhausted = false;
            this._ctx.energyFlash = 0;
        },
        pulseEnergy() {
            if (!this._ctx) return;
            this._ctx.energyFlash = 1.0;
        },
        performSquat(squatNumber) {
            if (!this._ctx) return;
            this._ctx.exhausted = false;
            this._ctx.squatNumber = squatNumber || 1;
            this._ctx.squatProgress = 0.01;
            this._ctx.squatActive = true;
            this._ctx.spawnSquatDust();
        },
        setExhausted(isDone) {
            if (!this._ctx) return;
            this._ctx.exhausted = !!isDone;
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
        YurtScene,
        SadakScene,
        KojeScene,
        AudaryspakScene,
        BaganaScene,
        KoiScene
    };
})(window);
