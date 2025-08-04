import { simplexNoise } from './glsl_helpers.js';

export const vertexShader = `
    uniform float uTime;
    uniform float uPixelRatio;
    uniform vec2 uMouse;
    uniform float uBloomProgress;
    uniform float uConvergeProgress;
    uniform float uSpreadProgress;
    uniform vec2 uExplosionCenter;

    attribute vec3 aRandom;

    varying vec3 vColor;
    varying float vAlpha;

    ${simplexNoise}

    void main() {

        vec3 bloomPos = position;
        float noiseFreq = 2.0;
        float noiseAmp = 300.0 * (0.5 + aRandom.z * 0.5);
        vec3 noisePos = vec3(position.x * noiseFreq + aRandom.x * 10.0, position.y * noiseFreq, position.z * noiseFreq);
        bloomPos += snoise(noisePos + uTime * 0.2) * noiseAmp;


        vec3 convergePos = bloomPos;

        vec4 projectedPos = projectionMatrix * modelViewMatrix * vec4(bloomPos, 1.0);
        vec2 screenPos = projectedPos.xy / projectedPos.w;
        
        vec2 toMouse = uMouse - screenPos;
        float distToMouse = length(toMouse);
        float attractionStrength = smoothstep(1.5, 0.0, distToMouse) * 1000.0;
        
        vec3 attractionOffset = vec3(toMouse * attractionStrength, 0.0);
        convergePos += attractionOffset;


        vec3 spreadPos = position;
        float spreadAngle = aRandom.x * 2.0 * 3.14159;
        float spreadRadius = mix(0.0, 1.0 + aRandom.y * 2.0, uSpreadProgress) * 800.0;
        float spreadLife = pow(uSpreadProgress, 0.25);
        
        vec2 explosionDir = vec2(cos(spreadAngle), sin(spreadAngle));

        vec3 explosionOrigin3D = vec3(uExplosionCenter * 800.0, 0.0);
        
        spreadPos = explosionOrigin3D + vec3(explosionDir * spreadRadius, sin(spreadAngle * 5.0 + uTime) * 100.0 * (1.0 - spreadLife));
        spreadPos.z += (aRandom.z - 0.5) * 400.0 * spreadLife;


        vec3 finalPos = mix(position, bloomPos, uBloomProgress);
        finalPos = mix(finalPos, convergePos, uConvergeProgress);
        finalPos = mix(finalPos, spreadPos, uSpreadProgress);

        vec4 modelPosition = modelMatrix * vec4(finalPos, 1.0);
        vec4 viewPosition = viewMatrix * modelPosition;
        vec4 projectedPosition = projectionMatrix * viewPosition;

        gl_Position = projectedPosition;


        float size = 10.0;
        size *= (1.0 - (length(viewPosition.xyz) / 800.0)); // shrink with distance
        size *= uPixelRatio;
        size *= (1.0 + uConvergeProgress * smoothstep(0.2, 0.0, distToMouse) * 3.0); // grow when near mouse
        size *= (1.0 - uSpreadProgress * 0.5); // shrink during spread
        gl_PointSize = max(1.0, size);
        

        vec3 colorA = vec3(1.0, 0.4, 0.7); // Magenta
        vec3 colorB = vec3(0.3, 0.6, 1.0); // Blue
        vec3 colorHot = vec3(1.0, 1.0, 0.8); // White hot

        vec3 baseColor = mix(colorA, colorB, aRandom.y);
        float hotness = smoothstep(0.1, 0.0, distToMouse) * uConvergeProgress;
        
        vColor = mix(baseColor, colorHot, hotness);

        float bloomAlpha = uBloomProgress * 0.8;
        float convergeAlpha = (1.0 - uConvergeProgress * 0.2) * (1.0 - hotness * 0.5);
        float spreadAlpha = pow(1.0 - uSpreadProgress, 2.0);
        
        vAlpha = mix(0.0, bloomAlpha, uBloomProgress);
        vAlpha = mix(vAlpha, convergeAlpha, uConvergeProgress);
        vAlpha = mix(vAlpha, spreadAlpha, uSpreadProgress);
    }
`;

export const fragmentShader = `
    varying vec3 vColor;
    varying float vAlpha;

    void main() {
        float distanceToCenter = distance(gl_PointCoord, vec2(0.5));
        if (distanceToCenter > 0.5) {
            discard;
        }

        float strength = 1.0 - (distanceToCenter * 2.0);
        
        gl_FragColor = vec4(vColor, vAlpha * strength);
    }
`;
