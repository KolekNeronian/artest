// --- Application State Management ---

export const state = { 
    activeGuideId: null, 
    currentStepIndex: 0,
    activeFolderId: null,
    selectedServer: null,
    descriptionExpanded: false,
    offlineGuides: new Set(), // Track which guides are downloaded for offline
    currentView: 'server' // Track current view for navigation
};

export function toggleOffline(guideId) {
    if (state.offlineGuides.has(guideId)) {
        state.offlineGuides.delete(guideId);
    } else {
        state.offlineGuides.add(guideId);
    }
}

export function isOffline(guideId) {
    return state.offlineGuides.has(guideId);
}

