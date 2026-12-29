"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export function Hero3DCenterpiece() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 560;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.4, 6.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Cinematic studio lighting
    const ambient = new THREE.AmbientLight("#ffffff", 0.55);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight("#ffffff", 2.4);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const neonRim = new THREE.PointLight("#39ff14", 9, 14);
    neonRim.position.set(-2.5, 1.8, 2.5);
    scene.add(neonRim);

    const coolRim = new THREE.PointLight("#22d3ee", 5, 14);
    coolRim.position.set(3, -1.5, 2);
    scene.add(coolRim);

    // Materials
    const chromeMat = new THREE.MeshStandardMaterial({
      color: "#f8fafc",
      roughness: 0.12,
      metalness: 0.96,
    });
    const matteBlackMat = new THREE.MeshStandardMaterial({
      color: "#111318",
      roughness: 0.38,
      metalness: 0.72,
    });
    const charcoalMat = new THREE.MeshStandardMaterial({
      color: "#1f242d",
      roughness: 0.3,
      metalness: 0.85,
    });
    const neonMat = new THREE.MeshStandardMaterial({
      color: "#39ff14",
      emissive: "#39ff14",
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });

    // Main floating 3D Kinetic Barbell Assembly
    const heroRig = new THREE.Group();
    scene.add(heroRig);

    const barbell = new THREE.Group();
    barbell.rotation.z = 0.24;
    barbell.rotation.y = -0.35;

    // Knurled Olympic Shaft
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 4.4, 28), chromeMat);
    shaft.rotation.z = Math.PI / 2;
    barbell.add(shaft);

    // Sleeves + Collars + Calibrated Plates
    for (const dir of [-1, 1]) {
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.95, 28), chromeMat);
      sleeve.rotation.z = Math.PI / 2;
      sleeve.position.x = dir * 1.65;
      barbell.add(sleeve);

      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.1, 24), charcoalMat);
      collar.rotation.z = Math.PI / 2;
      collar.position.x = dir * 1.18;
      barbell.add(collar);

      // Outer & inner calibrated plates with neon green rings
      const plateSpecs = [
        { x: 1.32, r: 0.92, w: 0.12, mat: matteBlackMat },
        { x: 1.48, r: 0.82, w: 0.1, mat: charcoalMat },
        { x: 1.62, r: 0.68, w: 0.08, mat: matteBlackMat },
      ];
      for (const spec of plateSpecs) {
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(spec.r, spec.r, spec.w, 48), spec.mat);
        plate.rotation.z = Math.PI / 2;
        plate.position.x = dir * spec.x;
        barbell.add(plate);

        const trim = new THREE.Mesh(new THREE.TorusGeometry(spec.r * 0.86, 0.014, 10, 48), neonMat);
        trim.rotation.y = Math.PI / 2;
        trim.position.x = dir * (spec.x + (dir > 0 ? spec.w / 2 + 0.005 : -(spec.w / 2 + 0.005)));
        barbell.add(trim);
      }
    }
    heroRig.add(barbell);

    // Orbiting Neon Gyroscope Rings
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.018, 12, 96), neonMat);
    ring1.rotation.x = 1.1;
    ring1.rotation.y = 0.4;
    heroRig.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.55, 0.012, 12, 96),
      new THREE.MeshStandardMaterial({ color: "#38bdf8", emissive: "#38bdf8", emissiveIntensity: 0.9 })
    );
    ring2.rotation.x = -0.8;
    ring2.rotation.y = 0.9;
    heroRig.add(ring2);

    // Floating Accent Hex Dumbbell (bottom-right)
    const miniDb = new THREE.Group();
    miniDb.position.set(1.65, -1.25, 0.8);
    miniDb.rotation.set(0.4, -0.5, 0.6);
    const dbBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.65, 16), chromeMat);
    dbBar.rotation.z = Math.PI / 2;
    miniDb.add(dbBar);
    for (const s of [-1, 1]) {
      const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 6), matteBlackMat);
      hex.rotation.z = Math.PI / 2;
      hex.position.x = s * 0.3;
      miniDb.add(hex);
    }
    heroRig.add(miniDb);

    // Subtle floating neon energy particles
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 7.5;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 5.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4.0;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(
      particleGeo,
      new THREE.PointsMaterial({ color: "#39ff14", size: 0.035, transparent: true, opacity: 0.65 })
    );
    scene.add(particles);

    // Mouse-follow parallax
    const mouse = { x: 0, y: 0 };
    const onMouseMove = (e: MouseEvent) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", onMouseMove);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let animId = 0;
    const animate = (t: number) => {
      animId = requestAnimationFrame(animate);
      const sec = t * 0.001;

      barbell.position.y = Math.sin(sec * 1.4) * 0.12;
      barbell.rotation.y = -0.35 + Math.sin(sec * 0.6) * 0.22;

      ring1.rotation.z = sec * 0.35;
      ring2.rotation.z = -sec * 0.25;

      miniDb.position.y = -1.25 + Math.cos(sec * 1.6) * 0.1;
      miniDb.rotation.y += 0.008;

      particles.rotation.y = sec * 0.04;

      // Smooth mouse-follow tilt
      heroRig.rotation.y = THREE.MathUtils.lerp(heroRig.rotation.y, mouse.x * 0.28, 0.05);
      heroRig.rotation.x = THREE.MathUtils.lerp(heroRig.rotation.x, mouse.y * 0.16, 0.05);

      renderer.render(scene, camera);
    };
    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative h-[420px] sm:h-[520px] lg:h-[600px] w-full">
      {/* Ambient radial neon glow behind the 3D object */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(circle at 55% 50%, rgba(57, 255, 20, 0.16), transparent 62%)",
        }}
      />
      <div ref={mountRef} className="relative z-10 h-full w-full" />
    </div>
  );
}
