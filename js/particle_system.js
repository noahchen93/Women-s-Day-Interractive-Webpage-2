import { vertexShader, fragmentShader } from './shaders.js';

export class ParticleSystem {
    constructor(world) {
        this.world = world;
        this.init();
    }

    getParticleCount() {

        const width = window.innerWidth;
        if (width < 768) return 20000; // Mobile
        if (width < 1024) return 40000; // Tablet
        return 80000; // Desktop
    }

    init() {
        this.count = this.getParticleCount();
        const geometry = new THREE.BufferGeometry();

        const positions = new Float32Array(this.count * 3);
        const randoms = new Float32Array(this.count * 3); // x: random phase, y: color seed, z: random speed

        for (let i = 0; i < this.count; i++) {
            positions[i * 3 + 0] = (Math.random() - 0.5) * 0.1;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 0.1;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 0.1;

            randoms[i * 3 + 0] = Math.random();
            randoms[i * 3 + 1] = Math.random();
            randoms[i * 3 + 2] = Math.random();
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('aRandom', new THREE.BufferAttribute(randoms, 3));

        const material = new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            uniforms: {
                uTime: { value: 0 },
                uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
                uMouse: { value: new THREE.Vector2(0, 0) },
                uBloomProgress: { value: 0.0 },
                uConvergeProgress: { value: 0.0 },
                uSpreadProgress: { value: 0.0 },
                uExplosionCenter: { value: new THREE.Vector2(0,0) },
            },
            blending: THREE.AdditiveBlending,
            depthTest: false,
            transparent: true,
        });

        this.points = new THREE.Points(geometry, material);
        this.world.scene.add(this.points);
    }

    onResize() {
        this.points.material.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio, 2);
    }

    update(elapsedTime, mouse) {
        this.points.material.uniforms.uTime.value = elapsedTime;
        this.points.material.uniforms.uMouse.value.copy(mouse);
    }
}
