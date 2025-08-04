import { World } from './world.js';
import { ParticleSystem } from './particle_system.js';

class App {
    constructor() {
        this.world = new World(document.querySelector('#webgl-canvas'));
        this.particleSystem = new ParticleSystem(this.world);
        this.mouse = new THREE.Vector2(0, 0);
        this.targetMouse = new THREE.Vector2(0, 0);
        this.interacted = false;
        this.blessingTriggered = false;

        this.init();
    }

    init() {
        this.addEventListeners();
        this.startNarrative();
        this.animate();
    }

    addEventListeners() {
        window.addEventListener('resize', this.onResize.bind(this));
        window.addEventListener('mousemove', this.onMouseMove.bind(this));
        window.addEventListener('click', this.onClick.bind(this));
    }

    onResize() {
        this.world.resize();
        this.particleSystem.onResize();
    }
    
    onMouseMove(event) {
        if (!this.interacted) {
            this.interacted = true;
            const hint = document.getElementById('interaction-hint');
            if (hint) {
                gsap.to(hint, { opacity: 0, duration: 1.5, ease: 'power2.out', onComplete: () => hint.remove() });
            }
        }
        this.targetMouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.targetMouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    }

    onClick() {
        if (this.timeline && this.timeline.progress() > 0.5) {
            this.triggerBlessing();
        }
    }

    startNarrative() {
        const uniforms = this.particleSystem.points.material.uniforms;
        const initialText = document.getElementById('initial-text');
        const interactionPrompt = document.getElementById('interaction-prompt');

        this.timeline = gsap.timeline({ paused: true });

        this.timeline.to(initialText, { opacity: 0, duration: 2, ease: 'power2.inOut' }, 3)
            .to(uniforms.uBloomProgress, { value: 1.0, duration: 6, ease: 'power2.out' }, 0)
            .to(this.world.camera.position, { z: 400, duration: 8, ease: 'power1.inOut' }, 0);
        
        this.timeline.addLabel("converge", ">-2")
            .to(interactionPrompt, { opacity: 1, duration: 3, ease: 'power2.out' }, "converge")
            .to(uniforms.uConvergeProgress, { value: 1.0, duration: 5, ease: 'power3.inOut' }, "converge");

        setTimeout(() => {
            this.timeline.play();
        }, 500);
    }
    
    triggerBlessing() {
        if (this.blessingTriggered) return;
        this.blessingTriggered = true;

        const uniforms = this.particleSystem.points.material.uniforms;
        const interactionPrompt = document.getElementById('interaction-prompt');

        uniforms.uExplosionCenter.value.x = this.mouse.x;
        uniforms.uExplosionCenter.value.y = this.mouse.y;

        gsap.timeline({
            onComplete: this.resetScene.bind(this)
        })
            .to(interactionPrompt, { opacity: 0, duration: 2, ease: 'power2.out' }, 0)
            .to(uniforms.uBloomProgress, { value: 0.0, duration: 2.5, ease: 'power3.in' }, 0)
            .to(uniforms.uConvergeProgress, { value: 0.0, duration: 2.5, ease: 'power3.in' }, 0)
            .to(uniforms.uSpreadProgress, { value: 1.0, duration: 6, ease: 'expo.out' }, 0.5)
            .to(this.world.camera.position, { z: 600, duration: 6, ease: 'power2.out' }, 0.5);
    }

    resetScene() {
        const uniforms = this.particleSystem.points.material.uniforms;
        const interactionPrompt = document.getElementById('interaction-prompt');

        uniforms.uSpreadProgress.value = 0.0;
        uniforms.uBloomProgress.value = 1.0;
        uniforms.uConvergeProgress.value = 1.0;
        
        gsap.timeline({
            onComplete: () => {
                this.blessingTriggered = false;
            }
        })
        .to(this.world.camera.position, { 
            z: 400, 
            duration: 3, 
            ease: 'power3.inOut'
        }, 0)
        .to(interactionPrompt, { 
            opacity: 1, 
            duration: 3, 
            ease: 'power3.out' 
        }, 0.5);
    }

    animate() {
        requestAnimationFrame(this.animate.bind(this));

        this.mouse.x += (this.targetMouse.x - this.mouse.x) * 0.05;
        this.mouse.y += (this.targetMouse.y - this.mouse.y) * 0.05;
        
        this.particleSystem.update(this.world.clock.getElapsedTime(), this.mouse);
        this.world.render();
    }
}

new App();
