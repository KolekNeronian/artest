// --- Routing Logic and Navigation ---

import { state, toggleOffline as toggleOfflineState } from './state.js';
import { guides } from './data.js';
import * as views from './views.js';
import { initializeAR, cleanupAR, isARSupported, removeCube } from './ar.js';

let previousView = null;
let previousParam = null;

export function router(screen, param) {
    const content = document.getElementById('main-content');
    const nav = document.getElementById('main-nav-container');
    const icons = {
        home: document.getElementById('nav-home'),
        scan: document.getElementById('nav-scan'),
        sett: document.getElementById('nav-settings')
    };

    // Reset Icons
    Object.values(icons).forEach(btn => {
        if(btn) {
            btn.style.opacity = '0.6';
            btn.classList.remove('text-white');
            btn.classList.add('text-gray-400');
        }
    });

    // Set Active Icon
    if (screen === 'home' || screen === 'folder') {
        if(icons.home) {
            icons.home.style.opacity = '1';
            icons.home.classList.add('text-white');
        }
    } else if (screen === 'settings' && icons.sett) {
        icons.sett.style.opacity = '1';
        icons.sett.classList.add('text-white');
    }

            // Cleanup AR if leaving AR view
            if (state.currentView === 'ar' && screen !== 'ar') {
                cleanupAR();
            }
            
            // Route Logic
            if (screen === 'server') {
                state.currentView = 'server';
                nav.style.transform = 'translateY(150%)'; // Hide nav
                content.innerHTML = views.getServerSelectView();
            } else if (screen === 'home') {
                state.currentView = param === 'offline' ? 'offline' : 'home';
                nav.style.transform = 'translateY(0)'; // Show nav
                content.innerHTML = views.getFolderView(param === 'offline');
            } else if (screen === 'folder') {
                state.currentView = 'folder';
                state.activeFolderId = param;
                nav.style.transform = 'translateY(0)';
                content.innerHTML = views.getProcessListView(param);
            } else if (screen === 'settings') {
                state.currentView = 'settings';
                nav.style.transform = 'translateY(0)';
                content.innerHTML = views.getSettingsView();
            } else if (screen === 'process-details') {
                state.currentView = 'process-details';
                nav.style.transform = 'translateY(150%)'; // Hide nav for details view
                content.innerHTML = views.getProcessDetailsView(param);
            }

    lucide.createIcons();
}

export function selectServer(id) {
    state.selectedServer = id;
    document.getElementById('main-content').innerHTML = views.getServerSelectView();
    lucide.createIcons();
}

export function connectToServer() {
    // Simulate connection delay
    const btn = document.querySelector('button[onclick="window.connectToServer()"]');
    if (btn) {
        btn.innerHTML = `<i data-lucide="loader-2" class="w-5 h-5 animate-spin"></i>`;
        lucide.createIcons();
    }
    
    setTimeout(() => {
        router('home');
    }, 800);
}

export function openFolder(folderId) {
    state.activeFolderId = folderId;
    router('folder', folderId);
}

export function quickScan() {
    // Just opens the first guide of first folder as demo
    startGuide(101); 
}

export async function startGuide(id) {
    // Cleanup any existing AR session
    cleanupAR();
    
    state.activeGuideId = id;
    state.currentStepIndex = 0;
    state.descriptionExpanded = true; // Default to open for visibility
    state.currentView = 'ar';
    
    document.getElementById('main-nav-container').style.transform = 'translateY(150%)';
    document.getElementById('main-content').innerHTML = views.getARView(id);
    lucide.createIcons();
    
    // Initialize AR after view is rendered
    setTimeout(async () => {
        await initializeARView();
    }, 100);
}

// Initialize AR view
async function initializeARView() {
    const container = document.getElementById('ar-container');
    const statusDiv = document.getElementById('ar-status');
    const instructionsDiv = document.getElementById('ar-instructions');
    
    if (!container) return;
    
    try {
        // Check AR support (WebXR)
        try {
            await isARSupported();
        } catch (error) {
            showARError(error.message || 'WebXR AR is not supported. Please use a compatible browser.');
            return;
        }
        
        // Initialize AR (this will request camera permission)
        await initializeAR(container);
        
        // Hide loading, show instructions
        if (statusDiv) statusDiv.style.display = 'none';
        if (instructionsDiv) instructionsDiv.classList.remove('hidden');
        
    } catch (error) {
        console.error('AR initialization error:', error);
        
        // Show specific error message with helpful instructions
        let errorMessage = error.message || 'Failed to initialize AR.';
        
        // Add helpful instructions for permission errors
        if (error.message && error.message.includes('permission')) {
            errorMessage += '\n\nOn iOS: Settings → Safari → Camera → Allow\nOn Android: Chrome → Settings → Site Settings → Camera → Allow';
        }
        
        showARError(errorMessage);
    }
}

// Show AR error message
function showARError(message) {
    const statusDiv = document.getElementById('ar-status');
    if (statusDiv) {
        const isHTTPS = window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        const userAgent = navigator.userAgent;
        const isAndroid = /Android/i.test(userAgent);
        const isIOS = /iPhone|iPad|iPod/i.test(userAgent);
        const isChrome = /Chrome/i.test(userAgent) && !/Edge/i.test(userAgent);
        const isSafari = /Safari/i.test(userAgent) && !/Chrome/i.test(userAgent);
        
        statusDiv.innerHTML = `
            <div class="text-center px-6">
                <div class="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i data-lucide="alert-circle" class="w-8 h-8 text-red-400"></i>
                </div>
                <p class="text-white text-sm mb-2 font-semibold">AR Not Available</p>
                <p class="text-gray-300 text-xs mb-2">${message.split('\n')[0]}</p>
                ${message.includes('\n') ? '<p class="text-gray-400 text-xs mb-3">' + message.split('\n').slice(1).join('<br>') + '</p>' : ''}
                ${!isHTTPS ? '<p class="text-yellow-400 text-xs mt-2">⚠️ WebXR AR requires HTTPS connection</p>' : ''}
                ${isIOS && !isSafari ? '<p class="text-yellow-400 text-xs mt-2">⚠️ On iOS, use Safari browser (not Chrome)</p>' : ''}
                ${isIOS && isSafari ? '<p class="text-yellow-400 text-xs mt-2">⚠️ Make sure you are using iOS 15+</p>' : ''}
                <div class="mt-4 p-3 glass-spatial rounded-xl text-left">
                    <p class="text-white text-xs font-semibold mb-2">WebXR AR Requirements:</p>
                    <ul class="text-gray-400 text-xs space-y-1">
                        <li>• HTTPS connection (or localhost)</li>
                        <li>• Chrome on Android (recommended)</li>
                        <li>• Safari on iOS 15+ (limited support)</li>
                        <li>• Camera permissions enabled</li>
                        <li>• Device with AR capabilities</li>
                    </ul>
                </div>
                <button onclick="window.router('home')" class="mt-4 px-4 py-2 glass-spatial rounded-full text-white text-sm btn-active">
                    Go Back
                </button>
            </div>
        `;
        lucide.createIcons();
    }
}

export function nextStep() {
    const guide = guides.find(g => g.id === state.activeGuideId);
    if (state.currentStepIndex < guide.steps.length - 1) {
        state.currentStepIndex++;
        refreshGuide();
    } else {
        router('folder', guide.folderId);
    }
}

export function prevStep() {
    if (state.currentStepIndex > 0) {
        state.currentStepIndex--;
        refreshGuide();
    }
}

export function toggleDescription() {
    state.descriptionExpanded = !state.descriptionExpanded;
    refreshGuide();
}

export function refreshGuide() {
    // Don't reinitialize AR, just update the view content
    const container = document.getElementById('ar-container');
    if (container) {
        // Update step description and controls without reinitializing AR
        const stepDesc = container.querySelector('.glass-spatial.rounded-xl');
        if (stepDesc) {
            const guide = guides.find(g => g.id === state.activeGuideId);
            const step = guide.steps[state.currentStepIndex];
            const total = guide.steps.length;
            
            stepDesc.innerHTML = `
                <div class="w-full flex justify-between items-center mb-1.5">
                    <span class="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Step ${state.currentStepIndex + 1} of ${total}</span>
                    <button onclick="window.toggleDescription()" class="p-1 text-gray-400 hover:text-white transition-colors btn-active">
                        <i data-lucide="${state.descriptionExpanded ? 'chevron-up' : 'chevron-down'}" class="w-4 h-4"></i>
                    </button>
                </div>
                <h2 class="text-base font-semibold text-white mb-1 leading-tight">${step.title}</h2>
                <div class="expand-content ${state.descriptionExpanded ? 'open' : ''} text-[13px] text-gray-300 leading-relaxed">
                    ${step.text}
                </div>
            `;
        }
        
        // Update progress indicator
        const progressContainer = container.querySelector('.w-full.flex.gap-1.mb-4');
        if (progressContainer) {
            const guide = guides.find(g => g.id === state.activeGuideId);
            const total = guide.steps.length;
            progressContainer.innerHTML = Array(total).fill(0).map((_, i) => `
                <div class="h-1 flex-1 rounded-full transition-colors ${i <= state.currentStepIndex ? 'bg-white' : 'bg-white/20'}"></div>
            `).join('');
        }
        
        // Update nav buttons
        const nextButton = container.querySelector('button[onclick="window.nextStep()"]');
        if (nextButton) {
            const guide = guides.find(g => g.id === state.activeGuideId);
            const total = guide.steps.length;
            nextButton.innerHTML = `
                ${state.currentStepIndex === total - 1 ? 'Complete' : 'Next Step'}
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
            `;
            nextButton.disabled = false;
        }
        
        const prevButton = container.querySelector('button[onclick="window.prevStep()"]');
        if (prevButton) {
            prevButton.disabled = state.currentStepIndex === 0;
            prevButton.style.opacity = state.currentStepIndex === 0 ? '0.3' : '1';
        }
        
        lucide.createIcons();
    } else {
        // Fallback: full refresh if container not found
        document.getElementById('main-content').innerHTML = views.getARView(state.activeGuideId);
        lucide.createIcons();
        setTimeout(async () => {
            await initializeARView();
        }, 100);
    }
}

export function showProcessDetails(guideId) {
    previousView = state.currentView;
    previousParam = state.activeFolderId || state.activeGuideId;
    router('process-details', guideId);
}

export function goBack() {
    if (previousView === 'folder' && previousParam) {
        router('folder', previousParam);
    } else if (previousView === 'ar' && previousParam) {
        startGuide(previousParam);
    } else if (previousView === 'home') {
        router('home');
    } else {
        router('home');
    }
}

export function toggleOffline(guideId) {
    toggleOfflineState(guideId);
    
    // Refresh current view
    if (state.currentView === 'folder' && state.activeFolderId) {
        document.getElementById('main-content').innerHTML = views.getProcessListView(state.activeFolderId);
    } else if (state.currentView === 'process-details') {
        document.getElementById('main-content').innerHTML = views.getProcessDetailsView(guideId);
    } else if (state.currentView === 'offline' || state.currentView === 'home') {
        document.getElementById('main-content').innerHTML = views.getFolderView(state.currentView === 'offline');
    }
    
    lucide.createIcons();
}

// Remove AR cube function
export function removeARCube() {
    removeCube();
}

// Make functions available globally for onclick handlers
window.router = router;
window.selectServer = selectServer;
window.connectToServer = connectToServer;
window.openFolder = openFolder;
window.quickScan = quickScan;
window.startGuide = startGuide;
window.nextStep = nextStep;
window.prevStep = prevStep;
window.toggleDescription = toggleDescription;
window.showProcessDetails = showProcessDetails;
window.goBack = goBack;
window.toggleOffline = toggleOffline;
window.removeARCube = removeARCube;

