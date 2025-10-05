// src/components/Globe.jsx
import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import earthTextureImg from "../assets/earth.jpg";
import cloudsTextureImg from "../assets/clouds.png";
import styles from "./Globe.module.css";

export default function Globe({ asteroids = [], date = null, loading = false }) {
    const mountRef = useRef(null);
    const containerRef = useRef(null);
    const sceneRef = useRef(null);
    const cameraRef = useRef(null);
    const rendererRef = useRef(null);
    const controlsRef = useRef(null);
    const orbitsGroupRef = useRef(null);
    const animationIdRef = useRef(null);


    const AU = 500;

    // ---- helpers ----
    function parseNumber(raw) {
        if (raw === null || raw === undefined) return NaN;
        if (typeof raw === "number") return raw;
        let s = String(raw).trim();
        s = s.replace(/,/g, ".");
        s = s.replace(/\s+/g, "");
        const v = parseFloat(s);
        return isNaN(v) ? NaN : v;
    }

    function dateStringToJD(dateStr) {
        if (!dateStr) return null; // accept YYYY-MM-DD or ISO
        const d = new Date(dateStr + "T00:00:00Z");
        if (Number.isNaN(d.getTime())) return null;
        const unixSec = d.getTime() / 1000;
        return unixSec / 86400 + 2440587.5;
    }

    // convert epoch-like values to JD:
    // - if number > 2400000 -> assume already JD
    // - if big (>1e11) -> assume milliseconds since 1970 -> convert
    // - if between 1e9..1e11 -> assume seconds since 1970
    // otherwise return null
    function epochToJD(val) {
        if (val === null || val === undefined) return null;
        const n = Number(val);
        if (Number.isNaN(n)) return null;
        if (n > 2400000) return n; // already JD (e.g. 2461000.5)
        if (n > 1e11) {
            // milliseconds
            return n / 1000 / 86400 + 2440587.5;
        }
        if (n > 1e9) {
            // seconds
            return n / 86400 + 2440587.5;
        }
        return null;
    }

    function solveKepler(M, e, maxIter = 50, tol = 1e-9) {
        let Mn = ((M + Math.PI) % (2 * Math.PI)) - Math.PI;
        let E = e < 0.8 ? Mn : Math.PI;
        for (let k = 0; k < maxIter; k++) {
            const f = E - e * Math.sin(E) - Mn;
            const fp = 1 - e * Math.cos(E);
            const dE = f / fp;
            E -= dE;
            if (Math.abs(dE) < tol) break;
        }
        return E;
    }

    // perifocal -> ecliptic (heliocentric) vector (a_scene in scene units)
    function perifocalToEclipticVec(a_scene, e_val, iDeg, OmegaDeg, omegaDeg, E) {
        const iRad = (iDeg * Math.PI) / 180;
        const OmegaRad = (OmegaDeg * Math.PI) / 180;
        const omegaRad = (omegaDeg * Math.PI) / 180;

        const r = a_scene * (1 - e_val * Math.cos(E));
        const sinE2 = Math.sin(E / 2);
        const cosE2 = Math.cos(E / 2);
        const sqrt1pe = Math.sqrt(1 + e_val);
        const sqrt1me = Math.sqrt(1 - e_val);
        const v = 2 * Math.atan2(sqrt1pe * sinE2, sqrt1me * cosE2);

        const x_pf = r * Math.cos(v);
        const y_pf = r * Math.sin(v);
        const vec = new THREE.Vector3(x_pf, y_pf, 0);

        const m = new THREE.Matrix4();
        const Rz_Omega = new THREE.Matrix4().makeRotationZ(OmegaRad);
        const Rx_i = new THREE.Matrix4().makeRotationX(iRad);
        const Rz_omega = new THREE.Matrix4().makeRotationZ(omegaRad);

        m.copy(Rz_Omega).multiply(Rx_i).multiply(Rz_omega);
        vec.applyMatrix4(m);

        return vec;
    }

    // ---- Earth elements (simple osculating J2000 for visualization) ----
    const earthElements = {
        a: 1.00000011, // AU
        e: 0.01671022,
        i: 0.00005,
        Omega: -11.26064,
        omega: 102.94719,
        M0deg: 100.46435,
        epochJD: 2451545.0,
        orbitalPeriodDays: 365.2568983,
    };

    function earthPositionJD(jd) {
        const period = earthElements.orbitalPeriodDays;
        const n = (2 * Math.PI) / period; // rad/day
        const M0 = (earthElements.M0deg * Math.PI) / 180;
        const deltaDays = jd - earthElements.epochJD;
        const M = M0 + n * deltaDays;
        const E = solveKepler(M, earthElements.e);
        const a_scene = earthElements.a * AU;
        return perifocalToEclipticVec(
            a_scene,
            earthElements.e,
            earthElements.i,
            earthElements.Omega,
            earthElements.omega,
            E
        );
    }

    // ---- initialize scene once ----
    useEffect(() => {
        if (!mountRef.current) return;
        if (mountRef.current) mountRef.current.innerHTML = "";

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x000000);
        sceneRef.current = scene;

        const camera = new THREE.PerspectiveCamera(
            60,
            mountRef.current.clientWidth / mountRef.current.clientHeight,
            0.1,
            1e5
        );
        camera.position.set(0, 1.5, 1.5);
        cameraRef.current = camera;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(window.devicePixelRatio || 1);
        renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
        mountRef.current.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        const textureLoader = new THREE.TextureLoader();
        const earthTexture = textureLoader.load(earthTextureImg);
        const cloudsTexture = textureLoader.load(cloudsTextureImg);

        const earth = new THREE.Mesh(
            new THREE.SphereGeometry(1, 64, 64),
            new THREE.MeshStandardMaterial({ map: earthTexture })
        );
        scene.add(earth);

        const clouds = new THREE.Mesh(
            new THREE.SphereGeometry(1.007, 64, 64),
            new THREE.MeshPhongMaterial({
                map: cloudsTexture,
                transparent: true,
                opacity: 0.8,
                depthWrite: false,
            })
        );
        scene.add(clouds);

        scene.add(new THREE.AmbientLight(0xffffff, 0.5));
        const pointLight = new THREE.PointLight(0xffffff, 1.0);
        pointLight.position.set(5, 3, 5);
        scene.add(pointLight);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.target.set(0, 0, 0);
        controlsRef.current = controls;

        const orbitsGroup = new THREE.Group();
        scene.add(orbitsGroup);
        orbitsGroupRef.current = orbitsGroup;

        const animate = () => {
            animationIdRef.current = requestAnimationFrame(animate);
            earth.rotation.y += 0.001;
            clouds.rotation.y += 0.00105;
            controls.update();
            renderer.render(scene, camera);
        };
        animate();

        const handleResize = () => {
            if (!mountRef.current) return;
            const { clientWidth, clientHeight } = mountRef.current;
            camera.aspect = clientWidth / clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(clientWidth, clientHeight);
        };

        window.addEventListener("resize", handleResize);
        document.addEventListener("fullscreenchange", handleResize);

        return () => {
            cancelAnimationFrame(animationIdRef.current);
            window.removeEventListener("resize", handleResize);
            document.removeEventListener("fullscreenchange", handleResize);

            if (orbitsGroupRef.current) {
                orbitsGroupRef.current.children.slice().forEach((c) => {
                    if (c.geometry) c.geometry.dispose();
                    if (c.material) c.material.dispose();
                    orbitsGroupRef.current.remove(c);
                });
            }

            if (rendererRef.current) {
                try {
                    if (
                        mountRef.current &&
                        rendererRef.current.domElement.parentNode === mountRef.current
                    ) {
                        mountRef.current.removeChild(rendererRef.current.domElement);
                    }
                } catch (e) {}
                rendererRef.current.dispose();
            }

            if (mountRef.current) mountRef.current.innerHTML = "";
        };
    }, []);

    // ---- update orbits and close-approach markers when asteroids or date changes ----
    useEffect(() => {
        const scene = sceneRef.current;
        const orbitsGroup = orbitsGroupRef.current;
        if (!scene || !orbitsGroup) return;

        // clear previous orbits and markers
        orbitsGroup.children.slice().forEach((c) => {
            if (c.geometry) c.geometry.dispose();
            if (c.material) c.material.dispose();
            orbitsGroup.remove(c);
        });

        if (!asteroids || asteroids.length === 0) return;

        // compute target JD (for Earth position reference; if date missing, use today)
        const refJD = date
            ? dateStringToJD(date)
            : dateStringToJD(new Date().toISOString().slice(0, 10));
        const earthPos = refJD ? earthPositionJD(refJD) : new THREE.Vector3(0, 0, 0);

        const POINTS_PER_ORBIT = Math.max(
            48,
            Math.min(360, Math.floor(1024 / Math.sqrt(asteroids.length || 1)))
        );

        asteroids.forEach((ast) => {
            const odArray = ast.orbital_data || ast.orbital || [];
            const od = Array.isArray(odArray) ? odArray[0] : odArray;
            if (!od) return;

            const a_AU = parseNumber(od.semi_major_axis || od.a);
            const e_val = parseNumber(od.eccentricity || od.e);
            const iDeg = parseNumber(od.inclination || od.i) || 0;
            const OmegaDeg = parseNumber(od.ascending_node_longitude || od.Omega) || 0;
            const omegaDeg = parseNumber(od.perihelion_argument || od.omega) || 0;
            const M0deg = parseNumber(od.mean_anomaly || od.M) || 0;
            const epochJD = parseNumber(od.epoch_osculation || od.epoch) || NaN;
            const meanMotionRaw =
                od.mean_motion !== undefined ? parseNumber(od.mean_motion) : NaN;
            const orbitalPeriodDays = parseNumber(
                od.orbital_period || od.orbitalPeriod
            );

            if (isNaN(a_AU) || isNaN(e_val)) return;

            const a_scene = a_AU * AU;

            // --- build orbit (heliocentric -> convert to geocentric by subtracting earthPos) ---
            const orbitPoints = [];
            for (let s = 0; s <= POINTS_PER_ORBIT; s++) {
                const E = (s / POINTS_PER_ORBIT) * Math.PI * 2;
                const pHelio = perifocalToEclipticVec(
                    a_scene,
                    e_val,
                    iDeg,
                    OmegaDeg,
                    omegaDeg,
                    E
                );
                const pGeo = pHelio.clone().sub(earthPos);
                orbitPoints.push(pGeo);
            }

            const orbitGeom = new THREE.BufferGeometry().setFromPoints(orbitPoints);
            const isHazardous = !!ast.hazardous;
            const orbitMat = new THREE.LineBasicMaterial({
                color: isHazardous ? 0xff4444 : 0x00ffcc,
                transparent: true,
                opacity: 0.7,
            });
            const orbitLine = new THREE.LineLoop(orbitGeom, orbitMat);
            orbitLine.userData = { asteroid: ast };
            orbitsGroup.add(orbitLine);

            // --- find close-approach JD (try close_approach_data[0], then top-level fields) ---
            let jdClose = null;
            const cad =
                ast.close_approach_data && ast.close_approach_data.length
                    ? ast.close_approach_data[0]
                    : null;
            if (cad) {
                // prefer epoch_date_close_approach if present
                jdClose =
                    epochToJD(cad.epoch_date_close_approach ?? cad.epoch) ||
                    dateStringToJD(cad.close_approach_date) ||
                    null;
            }
            // fallback: top-level close_approach_date (could be epoch ms or string)
            if (!jdClose && ast.close_approach_date) {
                jdClose =
                    epochToJD(ast.close_approach_date) ||
                    dateStringToJD(String(ast.close_approach_date));
            }

            // If no close approach date available, we skip marker for this asteroid
            if (!jdClose) {
                return;
            }

            // compute mean motion (rad/day)
            let meanMotionRadPerDay = NaN;
            if (!Number.isNaN(meanMotionRaw)) {
                // mean_motion often in deg/day -> convert
                meanMotionRadPerDay = meanMotionRaw * (Math.PI / 180);
            } else if (!Number.isNaN(orbitalPeriodDays) && orbitalPeriodDays > 0) {
                meanMotionRadPerDay = (2 * Math.PI) / orbitalPeriodDays;
            }

            // compute M at jdClose
            let M_t_rad = (M0deg * Math.PI) / 180;
            if (
                !Number.isNaN(meanMotionRadPerDay) &&
                !Number.isNaN(epochJD) &&
                !Number.isNaN(jdClose)
            ) {
                const deltaDaysClose = jdClose - epochJD;
                M_t_rad = M_t_rad + meanMotionRadPerDay * deltaDaysClose;
            }

            // solve Kepler and get heliocentric pos at close approach
            const E_close = solveKepler(M_t_rad, e_val);
            const helioPosClose = perifocalToEclipticVec(
                a_scene,
                e_val,
                iDeg,
                OmegaDeg,
                omegaDeg,
                E_close
            );
            const geoPosClose = helioPosClose.clone().sub(earthPos);

            // create marker at geoPosClose
            const astSize = Math.max(
                10,
                Math.min(0.25, (parseNumber(ast.diameter_max) || 0.05) * 0.1)
            );
            const astMesh = new THREE.Mesh(
                new THREE.SphereGeometry(astSize, 12, 12),
                new THREE.MeshStandardMaterial({
                    color: isHazardous ? 0xff3333 : 0xffa500,
                })
            );
            astMesh.position.copy(geoPosClose);
            astMesh.userData = { asteroid: ast, close_approach_jd: jdClose };
            orbitsGroup.add(astMesh);

            cameraRef.current.position.set(0, 50, 100);
            controlsRef.current.update();
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [asteroids, date]);

    // fullscreen toggle
    const toggleFullScreen = () => {
        if (!document.fullscreenElement) {
            containerRef.current.requestFullscreen?.();
        } else {
            document.exitFullscreen?.();
        }
    };

    return (
        <div className={styles.container}>
        <h2 className={styles.title}>Asteroid orbits</h2>
        <div
            ref={containerRef}
            style={{
                position: "relative",
                width: "70%",
                height: "70vh",
                margin: "auto",
                border: "2px solid white",
            }}
        >
            <div ref={mountRef} style={{ width: "100%", height: "100%" }} />

            <button
                onClick={toggleFullScreen}
                style={{
                    position: "absolute",
                    bottom: "10px",
                    right: "10px",
                    padding: "6px 12px",
                    background: "#222",
                    color: "white",
                    border: "1px solid white",
                    borderRadius: "5px",
                    cursor: "pointer",
                }}
            >
                ⛶
            </button>

            {loading && (
                <div
                    style={{
                        position: "absolute",
                        top: 10,
                        right: 10,
                        background: "rgba(0,0,0,0.6)",
                        color: "white",
                        padding: "6px 8px",
                        borderRadius: 6,
                        fontSize: 12,
                    }}
                >
                    Loading...
                </div>
            )}
        </div>
        </div>
    );
}
