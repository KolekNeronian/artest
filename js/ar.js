// --- AR Module for Plane Detection and 3D Model Placement (WebXR) ---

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
let arActive = false;

// Check and request camera permission explicitly
async function requestCameraPermission() {
    // Check if Permissions API is available
    if (navigator.permissions && navigator.permissions.query) {
        try {
            const permissionStatus = await navigator.permissions.query({ name: 'camera' });
            
            if (permissionStatus.state === 'granted') {
                return true;
            } else if (permissionStatus.state === 'prompt') {
                // Permission not yet asked, will prompt when getUserMedia is called
                return true;
            } else if (permissionStatus.state === 'denied') {
                throw new Error('Camera permission was denied. Please enable it in your browser settings.');
            }
        } catch (e) {
            // Permissions API might not support 'camera' name, fall through
            console.log('Permissions API check failed, will try direct access:', e);
        }
    }
    
    // If Permissions API not available, try direct access (will prompt)
    return true;
}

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
    
    // Request camera permission first
    try {
        await requestCameraPermission();
    } catch (error) {
        throw error; // Re-throw permission errors
    }
    
    if (!isWebXRSupported()) {
        const userAgent = navigator.userAgent;
        const isIOS = /iPhone|iPad|iPod/i.test(userAgent);
        const isSafari = /Safari/i.test(userAgent) && !/Chrome/i.test(userAgent);
        
        if (isIOS && isSafari) {
            throw new Error('WebXR is not available. Make sure you are using iOS 15+ and Safari browser. WebXR support on iOS is limited.');
        }
        throw new Error('WebXR is not supported in this browser. Try Chrome on Android or Safari on iOS 15+.');
    }
    
    try {
        const supported = await navigator.xr.isSessionSupported('immersive-ar');
        if (!supported) {
            // Check what modes are supported
            const vrSupported = await navigator.xr.isSessionSupported('immersive-vr');
            const userAgent = navigator.userAgent;
            const isIOS = /iPhone|iPad|iPod/i.test(userAgent);
            
            if (isIOS) {
                throw new Error('AR mode not supported on this iOS version. WebXR AR requires iOS 15+ and may have limited support. Try using Safari on a newer iOS version.');
            }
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

    // Update status to show we're requesting permission
    const statusDiv = document.getElementById('ar-status');
    if (statusDiv) {
        statusDiv.innerHTML = `
            <div class="text-center px-6">
                <div class="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i data-lucide="camera" class="w-8 h-8 text-blue-400 animate-pulse"></i>
                </div>
                <p class="text-white text-sm mb-2">Requesting Camera Access</p>
                <p class="text-gray-400 text-xs">Please allow camera permission when prompted</p>
            </div>
        `;
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }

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
            optionalFeatures: ['dom-overlay', 'local-floor', 'bounded-floor']
        };
        
        // Try to add dom-overlay if supported (helps with iOS)
        try {
            sessionInit.domOverlay = { root: containerElement.parentElement || document.body };
        } catch (e) {
            // dom-overlay not supported, continue without it
        }
        
        arSession = await navigator.xr.requestSession('immersive-ar', sessionInit);
        
        await renderer.xr.setSession(arSession);
        arActive = true;
        
        // Start animation loop
        renderer.setAnimationLoop(onAnimationFrame);
        
        // Handle session end
        arSession.addEventListener('end', onSessionEnd);
        
        return true;
    } catch (error) {
        console.error('Failed to start AR session:', error);
        
        // Provide specific error messages
        if (error.message && error.message.includes('hit-test')) {
            throw new Error('Hit-test feature not available. Your device may not support plane detection. Try a different device or browser.');
        } else if (error.message && error.message.includes('permission')) {
            throw new Error('Camera permission required. Please allow camera access and try again.');
        } else {
            throw new Error('Failed to start AR session: ' + (error.message || 'Unknown error. Make sure your device supports WebXR AR.'));
        }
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
        cube.geometry.dispose();
        cube.material.dispose();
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
    arActive = false;
    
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
    
    // Remove canvas
    if (renderer && renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
    }
    
    if (renderer) {
        renderer.dispose();
        renderer = null;
    }
    
    camera = null;
    controller = null;
    reticle = null;
    cube = null;
    hitTestSource = null;
    hitTestSourceRequested = false;
}

// Handle session end
function onSessionEnd() {
    cleanupAR();
}

// Get AR status
export function getARStatus() {
    return arActive;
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
