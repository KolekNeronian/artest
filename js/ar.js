// --- AR Module for Plane Detection and 3D Model Placement ---

let scene = null;
let camera = null;
let renderer = null;
let controller = null;
let reticle = null;
let hitTestSource = null;
let hitTestSourceRequested = false;
let cube = null;
let arSession = null;
let animationFrameId = null;
let isARSessionActive = false;

// Check if WebXR is supported
export function isWebXRSupported() {
    return 'xr' in navigator && navigator.xr && navigator.xr.isSessionSupported;
}

// Check if AR is supported with detailed error info
export async function isARSupported() {
    // Check if running on HTTPS or localhost
    const isSecure = window.location.protocol === 'https:' || 
                     window.location.hostname === 'localhost' || 
                     window.location.hostname === '127.0.0.1';
    
    if (!isSecure) {
        throw new Error('AR requires HTTPS connection. Please use an HTTPS URL.');
    }
    
    if (!isWebXRSupported()) {
        throw new Error('WebXR is not supported in this browser. Try Chrome on Android or Safari on iOS 15+.');
    }
    
    try {
        const supported = await navigator.xr.isSessionSupported('immersive-ar');
        if (!supported) {
            // Check what modes are supported
            const vrSupported = await navigator.xr.isSessionSupported('immersive-vr');
            throw new Error('AR mode not supported. Your browser may only support VR mode. Try Chrome on Android or Safari on iOS.');
        }
        return true;
    } catch (e) {
        if (e.message) {
            throw e; // Re-throw our custom errors
        }
        throw new Error('AR session check failed. Make sure you\'re using a compatible browser with camera permissions enabled.');
    }
}

// Initialize AR scene
export async function initializeAR(containerElement) {
    if (!containerElement) {
        throw new Error('Container element is required');
    }

    // Check AR support (will throw detailed error if not supported)
    await isARSupported();

    // Create Three.js scene
    scene = new THREE.Scene();
    
    // Create camera
    camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.01, 20);
    
    // Create renderer
    renderer = new THREE.WebGLRenderer({ 
        antialias: true, 
        alpha: true,
        canvas: createARCanvas(containerElement)
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.xr.enabled = true;
    
    // Add lighting
    const light = new THREE.HemisphereLight(0xffffff, 0xbbbbff, 1);
    light.position.set(0.5, 1, 0.25);
    scene.add(light);
    
    // Create reticle (visual indicator for plane detection)
    reticle = new THREE.Mesh(
        new THREE.RingGeometry(0.15, 0.2, 32).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0x0A84FF })
    );
    reticle.matrixAutoUpdate = false;
    reticle.visible = false;
    scene.add(reticle);
    
    // Create controller for hit testing
    controller = renderer.xr.getController(0);
    controller.addEventListener('select', onSelect);
    scene.add(controller);
    
    // Request AR session
    try {
        const sessionInit = {
            requiredFeatures: ['hit-test'],
            optionalFeatures: ['dom-overlay']
        };
        
        // Try to add dom-overlay if supported
        try {
            sessionInit.domOverlay = { root: containerElement.parentElement || document.body };
        } catch (e) {
            // dom-overlay not supported, continue without it
        }
        
        arSession = await navigator.xr.requestSession('immersive-ar', sessionInit);
        
        await renderer.xr.setSession(arSession);
        isARSessionActive = true;
        
        // Start animation loop
        renderer.setAnimationLoop(onAnimationFrame);
        
        // Handle session end
        arSession.addEventListener('end', onSessionEnd);
        
        return true;
    } catch (error) {
        console.error('Failed to start AR session:', error);
        throw error;
    }
}

// Create canvas for AR rendering
function createARCanvas(container) {
    // Check if canvas already exists
    let canvas = container.querySelector('canvas.ar-canvas');
    if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.className = 'ar-canvas';
        canvas.style.position = 'absolute';
        canvas.style.top = '0';
        canvas.style.left = '0';
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.zIndex = '1';
        container.appendChild(canvas);
    }
    return canvas;
}

// Animation frame handler
function onAnimationFrame(time, frame) {
    if (!arSession || !frame) return;
    
    const session = renderer.xr.getSession();
    const referenceSpace = renderer.xr.getReferenceSpace();
    
    // Request hit test source if not already requested
    if (!hitTestSourceRequested && session && referenceSpace) {
        session.requestReferenceSpace('viewer').then((viewerSpace) => {
            return session.requestHitTestSource({ space: viewerSpace });
        }).then((source) => {
            hitTestSource = source;
        }).catch((err) => {
            console.error('Hit test source request failed:', err);
        });
        hitTestSourceRequested = true;
    }
    
    // Perform hit test
    if (hitTestSource && frame && referenceSpace) {
        const hitTestResults = frame.getHitTestResults(hitTestSource);
        
        if (hitTestResults.length > 0) {
            const hit = hitTestResults[0];
            const pose = hit.getPose(referenceSpace);
            
            if (pose) {
                // Update reticle position
                reticle.visible = true;
                reticle.matrix.fromArray(pose.transform.matrix);
            }
        } else {
            reticle.visible = false;
        }
    }
    
    // Render scene
    renderer.render(scene, camera);
}

// Handle tap/select event
function onSelect(event) {
    if (!reticle.visible) return; // Don't place if reticle not visible
    
    const frame = event.frame;
    const referenceSpace = renderer.xr.getReferenceSpace();
    
    if (hitTestSource && frame && referenceSpace) {
        const hitTestResults = frame.getHitTestResults(hitTestSource);
        
        if (hitTestResults.length > 0) {
            const hit = hitTestResults[0];
            const pose = hit.getPose(referenceSpace);
            
            if (pose) {
                // Create or move cube at hit position
                createCube(pose.transform);
            }
        }
    }
}

// Create 3D cube
function createCube(transform) {
    // Remove existing cube if any
    if (cube) {
        scene.remove(cube);
    }
    
    // Create cube geometry
    const geometry = new THREE.BoxGeometry(0.2, 0.2, 0.2);
    const material = new THREE.MeshStandardMaterial({ 
        color: 0x0A84FF, // App theme blue
        metalness: 0.5,
        roughness: 0.5
    });
    
    cube = new THREE.Mesh(geometry, material);
    
    // Set position from transform
    cube.position.setFromMatrixPosition(transform.matrix);
    
    // Rotate to align with plane
    cube.rotation.setFromQuaternion(transform.orientation);
    
    scene.add(cube);
}

// Cleanup AR session
export function cleanupAR() {
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
    
    if (arSession) {
        arSession.end();
        arSession = null;
    }
    
    if (renderer) {
        renderer.setAnimationLoop(null);
        renderer.dispose();
        renderer = null;
    }
    
    // Clean up Three.js objects
    if (scene) {
        scene.traverse((object) => {
            if (object.geometry) object.geometry.dispose();
            if (object.material) {
                if (Array.isArray(object.material)) {
                    object.material.forEach(m => m.dispose());
                } else {
                    object.material.dispose();
                }
            }
        });
        scene = null;
    }
    
    camera = null;
    controller = null;
    reticle = null;
    cube = null;
    hitTestSource = null;
    hitTestSourceRequested = false;
    isARSessionActive = false;
}

// Handle session end
function onSessionEnd() {
    cleanupAR();
}

// Get AR status
export function isARActive() {
    return isARSessionActive;
}

// Remove cube (for reset functionality)
export function removeCube() {
    if (cube) {
        scene.remove(cube);
        cube.geometry.dispose();
        cube.material.dispose();
        cube = null;
    }
}

