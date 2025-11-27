// --- View Generators ---

import { servers, folders, guides } from './data.js';
import { state, isOffline } from './state.js';

export function getServerSelectView() {
    const serverList = servers.map((s, i) => `
        <div onclick="window.selectServer('${s.id}')" class="glass-spatial rounded-2xl p-4 mb-3 cursor-pointer hover:bg-white/10 transition-colors fade-enter" style="animation-delay: ${i * 0.1}s">
            <div class="flex justify-between items-center mb-1">
                <span class="text-[15px] font-semibold text-white">${s.name}</span>
                <div class="flex items-center gap-2">
                    <div class="w-2 h-2 rounded-full ${s.status === 'Online' ? 'bg-green-500' : 'bg-red-500'}"></div>
                    <span class="text-xs text-gray-400">${s.status}</span>
                </div>
            </div>
            <div class="flex justify-between items-center">
                <span class="text-xs text-gray-500">Latency: ${s.latency}</span>
                ${state.selectedServer === s.id ? '<i data-lucide="check" class="w-4 h-4 text-blue-500"></i>' : ''}
            </div>
        </div>
    `).join('');

    return `
        <div class="h-full flex flex-col justify-center px-8 pt-10 pb-20">
            <div class="text-center mb-10 fade-enter">
                <div class="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-6 backdrop-blur-md">
                    <i data-lucide="globe" class="w-8 h-8 text-white"></i>
                </div>
                <h1 class="text-2xl font-semibold text-white mb-2">Connect to Source</h1>
                <p class="text-sm text-gray-400">Select a secure content server to retrieve AR procedural data.</p>
            </div>

            <div class="mb-8 overflow-y-auto no-scrollbar max-h-[400px]">
                ${serverList}
            </div>

            <button onclick="window.connectToServer()" class="w-full h-12 bg-white text-black font-semibold rounded-full hover:bg-gray-200 transition-colors fade-enter btn-active" style="animation-delay: 0.3s" ${!state.selectedServer ? 'disabled style="opacity:0.5"' : ''}>
                Connect
            </button>
        </div>
    `;
}

export function getFolderView(showOffline = false) {
    if (showOffline) {
        const offlineGuides = guides.filter(g => isOffline(g.id));
        
        if (offlineGuides.length === 0) {
            return `
                <div class="h-full overflow-y-auto no-scrollbar pb-32 pt-14 px-6">
                    <div class="mb-8 fade-enter">
                        <span class="text-xs font-semibold text-blue-400 uppercase tracking-wider mb-2 block">Lumina Pro</span>
                        <h1 class="text-3xl font-semibold tracking-tight text-white">Offline Library</h1>
                    </div>
                    
                    <div class="flex flex-col items-center justify-center h-[60vh] fade-enter">
                        <div class="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mb-4">
                            <i data-lucide="download" class="w-10 h-10 text-gray-500"></i>
                        </div>
                        <p class="text-gray-400 text-center">No offline processes yet</p>
                        <p class="text-gray-500 text-sm text-center mt-2">Download processes to access them offline</p>
                    </div>
                </div>
            `;
        }

        const listItems = offlineGuides.map((g, i) => {
            const folder = folders.find(f => f.id === g.folderId);
            return `
                <div onclick="window.startGuide(${g.id})" class="glass-spatial rounded-2xl p-3 mb-3 flex items-center gap-3 cursor-pointer btn-active fade-enter" style="animation-delay: ${i * 0.05}s">
                    <div class="w-14 h-14 rounded-xl bg-gray-800 overflow-hidden shrink-0 border border-white/10">
                        <img src="${g.image}" class="w-full h-full object-cover opacity-90">
                    </div>
                    <div class="flex-1 min-w-0">
                        <h3 class="text-sm font-semibold text-white truncate">${g.title}</h3>
                        <p class="text-xs text-gray-400 truncate">${g.subtitle} • ${folder.name}</p>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <button onclick="event.stopPropagation(); window.showProcessDetails(${g.id})" class="p-2 glass-spatial rounded-full hover:bg-white/10 transition-colors btn-active">
                            <i data-lucide="info" class="w-4 h-4 text-gray-400"></i>
                        </button>
                        <i data-lucide="chevron-right" class="w-4 h-4 text-gray-500"></i>
                    </div>
                </div>
            `;
        }).join('');

        return `
            <div class="h-full overflow-y-auto no-scrollbar pb-32 pt-12 sm:pt-14 px-4 sm:px-6">
                <div class="mb-6 fade-enter">
                    <span class="text-xs font-semibold text-blue-400 uppercase tracking-wider mb-2 block">Lumina Pro</span>
                    <h1 class="text-2xl sm:text-3xl font-semibold tracking-tight text-white">Offline Library</h1>
                </div>

                <div class="space-y-3">
                    ${listItems}
                </div>
            </div>
        `;
    }

    const grid = folders.map((f, i) => `
        <div onclick="window.openFolder('${f.id}')" class="glass-spatial aspect-square rounded-2xl p-4 flex flex-col justify-between cursor-pointer hover:bg-white/5 transition-colors fade-enter" style="animation-delay: ${i * 0.05}s">
            <div class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                <i data-lucide="${f.icon}" class="w-5 h-5 text-white"></i>
            </div>
            <div>
                <span class="text-2xl font-bold text-white block mb-0.5">${f.count}</span>
                <span class="text-[13px] font-medium text-gray-400">${f.name}</span>
            </div>
        </div>
    `).join('');

    return `
            <div class="h-full overflow-y-auto no-scrollbar pb-32 pt-12 sm:pt-14 px-4 sm:px-6">
                <div class="mb-6 fade-enter">
                    <span class="text-xs font-semibold text-blue-400 uppercase tracking-wider mb-2 block">Lumina Pro</span>
                    <h1 class="text-2xl sm:text-3xl font-semibold tracking-tight text-white">Library</h1>
                </div>

            <!-- Tabs -->
            <div class="mb-6 flex gap-2 fade-enter" style="animation-delay: 0.05s">
                <button onclick="window.router('home')" class="px-4 py-2 rounded-full glass-spatial text-sm font-medium text-white">
                    All
                </button>
                <button onclick="window.router('home', 'offline')" class="px-4 py-2 rounded-full glass-spatial text-sm font-medium text-gray-400 hover:text-white transition-colors">
                    Offline
                </button>
            </div>

            <!-- Search -->
            <div class="mb-6 fade-enter" style="animation-delay: 0.1s">
                <div class="glass-spatial rounded-xl h-10 flex items-center px-3 gap-2">
                    <i data-lucide="search" class="w-4 h-4 text-gray-500"></i>
                    <input type="text" placeholder="Search folders..." class="bg-transparent border-none outline-none text-white w-full text-sm placeholder-gray-500 h-full">
                </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
                ${grid}
            </div>
        </div>
    `;
}

export function getProcessListView(folderId) {
    const folder = folders.find(f => f.id === folderId);
    const folderGuides = guides.filter(g => g.folderId === folderId);

    const listItems = folderGuides.map((g, i) => `
        <div class="glass-spatial rounded-2xl p-3 mb-3 flex items-center gap-3 fade-enter" style="animation-delay: ${i * 0.05}s">
            <div onclick="window.startGuide(${g.id})" class="flex-1 flex items-center gap-3 cursor-pointer btn-active min-w-0">
                <div class="w-14 h-14 rounded-xl bg-gray-800 overflow-hidden shrink-0 border border-white/10">
                    <img src="${g.image}" class="w-full h-full object-cover opacity-90">
                </div>
                <div class="flex-1 min-w-0">
                    <h3 class="text-sm font-semibold text-white truncate">${g.title}</h3>
                    <p class="text-xs text-gray-400 truncate">${g.subtitle}</p>
                </div>
                <div class="flex flex-col items-end gap-1.5 shrink-0">
                    <span class="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white/10 text-gray-300 border border-white/5 whitespace-nowrap">${g.status}</span>
                    ${isOffline(g.id) ? '<i data-lucide="download" class="w-3.5 h-3.5 text-blue-400"></i>' : ''}
                </div>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
                <button onclick="event.stopPropagation(); window.toggleOffline(${g.id})" class="p-2 glass-spatial rounded-full hover:bg-white/10 transition-colors btn-active" title="${isOffline(g.id) ? 'Remove from offline' : 'Download for offline'}">
                    <i data-lucide="${isOffline(g.id) ? 'check-circle' : 'download'}" class="w-4 h-4 ${isOffline(g.id) ? 'text-blue-400' : 'text-gray-400'}"></i>
                </button>
                <button onclick="event.stopPropagation(); window.showProcessDetails(${g.id})" class="p-2 glass-spatial rounded-full hover:bg-white/10 transition-colors btn-active">
                    <i data-lucide="info" class="w-4 h-4 text-gray-400"></i>
                </button>
            </div>
        </div>
    `).join('');

    return `
        <div class="h-full overflow-y-auto no-scrollbar pb-32 pt-12 sm:pt-14 px-4 sm:px-6">
            <div class="mb-4 fade-enter flex items-center gap-3">
                <button onclick="window.router('home')" class="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 btn-active">
                    <i data-lucide="arrow-left" class="w-4 h-4 text-white"></i>
                </button>
                <h1 class="text-xl sm:text-2xl font-semibold tracking-tight text-white">${folder.name}</h1>
            </div>

            <div class="space-y-3">
                ${listItems}
            </div>
        </div>
    `;
}

export function getARView(guideId) {
    const guide = guides.find(g => g.id === guideId);
    const step = guide.steps[state.currentStepIndex];
    const total = guide.steps.length;

    return `
        <div id="ar-container" class="relative h-full w-full bg-black">
            <!-- AR Canvas will be inserted here by AR module -->
            
            <!-- Loading/Error Message -->
            <div id="ar-status" class="absolute inset-0 flex items-center justify-center z-50 bg-black/80">
                <div class="text-center px-6">
                    <div class="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i data-lucide="loader-2" class="w-8 h-8 text-white animate-spin"></i>
                    </div>
                    <p class="text-white text-sm">Initializing AR...</p>
                    <p class="text-gray-400 text-xs mt-2">Please allow camera access when prompted</p>
                </div>
            </div>
            
            <!-- Top HUD -->
            <div class="absolute top-0 w-full pt-12 px-4 flex justify-between items-start z-40 pointer-events-none">
                <div class="flex items-center gap-2 pointer-events-auto">
                    <button onclick="window.router('folder', '${guide.folderId}')" class="glass-spatial w-10 h-10 rounded-full flex items-center justify-center text-white btn-active">
                        <i data-lucide="x" class="w-5 h-5"></i>
                    </button>
                </div>
                
                <div class="flex items-center gap-2 pointer-events-auto">
                    <button onclick="window.showProcessDetails(${guide.id})" class="glass-spatial w-10 h-10 rounded-full flex items-center justify-center text-white btn-active">
                        <i data-lucide="info" class="w-5 h-5"></i>
                    </button>
                    <div class="glass-spatial px-3 py-1.5 rounded-full flex items-center gap-2">
                        <div class="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                        <span class="text-xs font-medium text-white hidden sm:inline">AR Active</span>
                    </div>
                </div>
            </div>

            <!-- Step Description at Top -->
            <div class="absolute top-20 left-3 right-3 z-30 fade-enter max-w-full pointer-events-none">
                <div class="glass-spatial rounded-xl p-3 backdrop-blur-2xl bg-black/50 border border-white/10 max-h-[40vh] overflow-y-auto pointer-events-auto">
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
                </div>
            </div>

            <!-- AR Instructions -->
            <div id="ar-instructions" class="absolute top-32 left-3 right-3 z-25 pointer-events-none hidden">
                <div class="glass-spatial rounded-xl p-3 backdrop-blur-2xl bg-black/50 border border-white/10 pointer-events-auto">
                    <p class="text-white text-xs text-center">
                        <i data-lucide="move" class="w-4 h-4 inline mr-2"></i>
                        Move your device to detect a surface, then tap to place the cube
                    </p>
                </div>
            </div>

            <!-- Bottom Controls -->
            <div class="absolute bottom-4 left-3 right-3 z-30 fade-enter pointer-events-none">
                <div class="glass-spatial rounded-2xl p-4 backdrop-blur-2xl bg-black/50 border-t border-white/10 pointer-events-auto">
                    <!-- Progress Indicator -->
                    <div class="w-full flex gap-1 mb-4">
                        ${Array(total).fill(0).map((_, i) => `
                            <div class="h-1 flex-1 rounded-full transition-colors ${i <= state.currentStepIndex ? 'bg-white' : 'bg-white/20'}"></div>
                        `).join('')}
                    </div>

                    <!-- Nav Buttons -->
                    <div class="w-full flex gap-3">
                        <button onclick="window.removeARCube()" class="w-12 h-12 rounded-full glass-spatial flex items-center justify-center text-white hover:bg-white/10 transition-colors btn-active" title="Remove Cube">
                            <i data-lucide="trash-2" class="w-5 h-5"></i>
                        </button>
                        <button onclick="window.prevStep()" class="w-12 h-12 rounded-full glass-spatial flex items-center justify-center text-white hover:bg-white/10 transition-colors btn-active" ${state.currentStepIndex === 0 ? 'disabled style="opacity:0.3"' : ''}>
                            <i data-lucide="arrow-left" class="w-5 h-5"></i>
                        </button>
                        <button onclick="window.nextStep()" class="flex-1 h-12 rounded-full bg-white text-black font-semibold text-sm hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 btn-active">
                            ${state.currentStepIndex === total - 1 ? 'Complete' : 'Next Step'}
                            <i data-lucide="arrow-right" class="w-4 h-4"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function getProcessDetailsView(guideId) {
    const guide = guides.find(g => g.id === guideId);
    const folder = folders.find(f => f.id === guide.folderId);
    
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    };

    return `
        <div class="h-full overflow-y-auto no-scrollbar pb-32 pt-12 sm:pt-14">
            <!-- Hero Image -->
            <div class="relative w-full h-48 sm:h-64 overflow-hidden">
                <img src="${guide.image}" class="w-full h-full object-cover" alt="${guide.title}">
                <div class="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
                <button onclick="window.goBack()" class="absolute top-12 left-3 sm:top-14 sm:left-4 glass-spatial w-10 h-10 rounded-full flex items-center justify-center text-white z-10 btn-active">
                    <i data-lucide="arrow-left" class="w-5 h-5"></i>
                </button>
                <div class="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4">
                    <h1 class="text-xl sm:text-2xl font-semibold text-white mb-1">${guide.title}</h1>
                    <p class="text-gray-300 text-xs sm:text-sm">${guide.subtitle}</p>
                </div>
            </div>

            <div class="px-4 pt-4 space-y-4">
                <!-- Status and Actions -->
                <div class="flex flex-col gap-3">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-medium px-3 py-1 rounded-full bg-white/10 text-gray-300 border border-white/5">${guide.status}</span>
                    </div>
                    <div class="flex flex-col sm:flex-row gap-2">
                        <button onclick="window.toggleOffline(${guide.id})" class="flex-1 px-4 py-2.5 glass-spatial rounded-full text-sm font-medium text-white flex items-center justify-center gap-2 btn-active">
                            <i data-lucide="${isOffline(guide.id) ? 'check-circle' : 'download'}" class="w-4 h-4"></i>
                            ${isOffline(guide.id) ? 'Downloaded' : 'Download'}
                        </button>
                        <button onclick="window.startGuide(${guide.id})" class="flex-1 px-4 py-2.5 bg-white text-black rounded-full text-sm font-semibold flex items-center justify-center gap-2 btn-active">
                            Start Process
                            <i data-lucide="play" class="w-4 h-4"></i>
                        </button>
                    </div>
                </div>

                <!-- Description -->
                <div class="glass-spatial rounded-2xl p-4">
                    <h2 class="text-base font-semibold text-white mb-2">Description</h2>
                    <p class="text-sm text-gray-300 leading-relaxed">${guide.description}</p>
                </div>

                <!-- Metadata -->
                <div class="glass-spatial rounded-2xl p-4">
                    <h2 class="text-base font-semibold text-white mb-3">Details</h2>
                    <div class="space-y-3">
                        <div class="flex justify-between items-center">
                            <span class="text-sm text-gray-400">Category</span>
                            <span class="text-sm text-white font-medium">${folder.name}</span>
                        </div>
                        <div class="flex justify-between items-center">
                            <span class="text-sm text-gray-400">Author</span>
                            <span class="text-sm text-white font-medium">${guide.author}</span>
                        </div>
                        <div class="flex justify-between items-center">
                            <span class="text-sm text-gray-400">Version</span>
                            <span class="text-sm text-white font-medium">${guide.version}</span>
                        </div>
                        <div class="flex justify-between items-center">
                            <span class="text-sm text-gray-400">Created</span>
                            <span class="text-sm text-white font-medium">${formatDate(guide.dateCreated)}</span>
                        </div>
                        <div class="flex justify-between items-center">
                            <span class="text-sm text-gray-400">Last Modified</span>
                            <span class="text-sm text-white font-medium">${formatDate(guide.lastModified)}</span>
                        </div>
                        <div class="flex justify-between items-center">
                            <span class="text-sm text-gray-400">Steps</span>
                            <span class="text-sm text-white font-medium">${guide.steps.length}</span>
                        </div>
                    </div>
                </div>

                <!-- Tags -->
                ${guide.tags && guide.tags.length > 0 ? `
                <div class="glass-spatial rounded-2xl p-4">
                    <h2 class="text-lg font-semibold text-white mb-3">Tags</h2>
                    <div class="flex flex-wrap gap-2">
                        ${guide.tags.map(tag => `
                            <span class="text-xs font-medium px-3 py-1 rounded-full bg-white/10 text-gray-300 border border-white/5">${tag}</span>
                        `).join('')}
                    </div>
                </div>
                ` : ''}
            </div>
        </div>
    `;
}

export function getSettingsView() {
    const selectedServer = servers.find(s => s.id === state.selectedServer);
    
    return `
        <div class="h-full overflow-y-auto no-scrollbar pb-32 pt-14 px-6">
            <div class="mb-8 fade-enter">
                <h1 class="text-3xl font-semibold text-white">Settings</h1>
            </div>

            <!-- User Profile -->
            <div class="glass-spatial rounded-2xl p-4 mb-4 fade-enter" style="animation-delay: 0.1s">
                <div class="flex items-center gap-4">
                    <div class="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                        AD
                    </div>
                    <div class="flex-1">
                        <div class="text-white font-medium">Alex Designer</div>
                        <div class="text-xs text-gray-400">Engineering Team</div>
                    </div>
                </div>
            </div>

            <!-- Server Connection -->
            <div class="mb-6 fade-enter" style="animation-delay: 0.15s">
                <h2 class="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Connection</h2>
                <div class="glass-spatial rounded-2xl p-4">
                    <div class="flex justify-between items-center mb-2">
                        <span class="text-sm text-gray-400">Server</span>
                        <div class="flex items-center gap-2">
                            <div class="w-2 h-2 rounded-full ${selectedServer?.status === 'Online' ? 'bg-green-500' : 'bg-red-500'}"></div>
                            <span class="text-sm text-white font-medium">${selectedServer ? selectedServer.name : 'Not Connected'}</span>
                        </div>
                    </div>
                    <div class="flex justify-between items-center">
                        <span class="text-sm text-gray-400">Status</span>
                        <span class="text-sm text-white font-medium">${selectedServer?.status || 'Offline'}</span>
                    </div>
                    ${selectedServer ? `
                    <div class="flex justify-between items-center mt-2">
                        <span class="text-sm text-gray-400">Latency</span>
                        <span class="text-sm text-white font-medium">${selectedServer.latency}</span>
                    </div>
                    ` : ''}
                    <button onclick="window.router('server')" class="w-full mt-4 px-4 py-2 glass-spatial rounded-xl text-sm font-medium text-white hover:bg-white/10 transition-colors">
                        ${selectedServer ? 'Change Server' : 'Connect to Server'}
                    </button>
                </div>
            </div>

            <!-- App Preferences -->
            <div class="mb-6 fade-enter" style="animation-delay: 0.2s">
                <h2 class="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Preferences</h2>
                <div class="glass-spatial rounded-2xl overflow-hidden">
                    <div class="list-row p-4 flex justify-between items-center cursor-pointer hover:bg-white/5 transition-colors">
                        <div class="flex items-center gap-3">
                            <i data-lucide="bell" class="w-5 h-5 text-gray-400"></i>
                            <span class="text-white font-medium">Notifications</span>
                        </div>
                        <i data-lucide="chevron-right" class="w-4 h-4 text-gray-500"></i>
                    </div>
                    <div class="list-row p-4 flex justify-between items-center cursor-pointer hover:bg-white/5 transition-colors">
                        <div class="flex items-center gap-3">
                            <i data-lucide="palette" class="w-5 h-5 text-gray-400"></i>
                            <span class="text-white font-medium">Theme</span>
                        </div>
                        <span class="text-sm text-gray-400">Dark</span>
                    </div>
                    <div class="list-row p-4 flex justify-between items-center cursor-pointer hover:bg-white/5 transition-colors">
                        <div class="flex items-center gap-3">
                            <i data-lucide="language" class="w-5 h-5 text-gray-400"></i>
                            <span class="text-white font-medium">Language</span>
                        </div>
                        <span class="text-sm text-gray-400">English</span>
                    </div>
                </div>
            </div>

            <!-- About -->
            <div class="mb-6 fade-enter" style="animation-delay: 0.25s">
                <h2 class="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">About</h2>
                <div class="glass-spatial rounded-2xl p-4">
                    <div class="flex justify-between items-center mb-2">
                        <span class="text-sm text-gray-400">Version</span>
                        <span class="text-sm text-white font-medium">1.0.0</span>
                    </div>
                    <div class="flex justify-between items-center">
                        <span class="text-sm text-gray-400">Build</span>
                        <span class="text-sm text-white font-medium">2024.03.27</span>
                    </div>
                </div>
            </div>

            <!-- Logout -->
            <div class="fade-enter" style="animation-delay: 0.3s">
                <button onclick="window.router('server')" class="w-full px-4 py-3 glass-spatial rounded-2xl text-white font-medium hover:bg-red-500/20 transition-colors border border-red-500/30">
                    Disconnect
                </button>
            </div>
        </div>
    `;
}

