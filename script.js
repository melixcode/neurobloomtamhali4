/* script.js */

// ==========================================
// STATE MANAGEMENT & LOCAL STORAGE SCHEMA
// ==========================================
let appState = {
    xp: 0,
    level: 1,
    streak: 1,
    dailyGoalProgress: 0,
    currentMode: 'child', // child | parent
    selectedEmotion: '',
    emotionNotes: '',
    emotionHistory: [],
    learningPaths: {
        letters: true, // completed base setup
        syllables: false,
        words: false,
        verbs: false,
        nouns: false,
        sentences: false
    },
    purchasedItems: [],
    equippedItems: [],
    profile: {
        name: 'Active Explorer',
        age: 7,
        avatar: '🐱'
    },
    premiumStatus: {
        isSubscribed: false,
        planName: 'None'
    }
};

const AVATAR_POOL = ['🐱', '🦊', '🦁', '🐸', '🐨', '🤖'];
let currentAvatarIndex = 0;

// ==========================================
// STORE PRODUCTS DATABASE CONSTANTS
// ==========================================
const STORE_CATALOG = [
    { id: 'f-desk', title: 'Cyber Desk Upgrade', cost: 40, category: 'furniture', icon: '🪑', desc: 'Adds neon-styled structures' },
    { id: 'f-bed', title: 'Ergonomic Pod Bed', cost: 80, category: 'furniture', icon: '🛏️', desc: 'Advanced space-saving matrix' },
    { id: 'd-poster', title: 'Deep Space Map', cost: 20, category: 'decorations', icon: '🌌', desc: 'Luminous galactic coordinates' },
    { id: 'd-fish', title: 'Virtual Aquarium', cost: 60, category: 'decorations', icon: '🐠', desc: 'Simulated micro-ecosystem fish' },
    { id: 'o-cape', title: 'SaaS Founder Cape', cost: 50, category: 'outfits', icon: '🦸', desc: 'Velvet clothing tier reward' },
    { id: 'o-crown', title: 'Phonetic Gold Crown', cost: 120, category: 'outfits', icon: '👑', desc: 'Ultimate linguistic ruler badge' },
    { id: 't-dark', title: 'Dark Mode Blueprint', cost: 30, category: 'themes', icon: '🎨', desc: 'High contrast visual template' }
];

// ==========================================
// INITIALIZATION ROUTINES & ONBOARDING LIFE CYCLES
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    loadStateFromStorage();
    registerEventHandlers();
    syncGlobalInterfaceWidgets();
    renderStoreProducts();
    initializeSyllableTrainGame();
});

function loadStateFromStorage() {
    const hydrator = localStorage.getItem('neurobloom_secure_state');
    if (hydrator) {
        try {
            const parsed = JSON.parse(hydrator);
            appState = { ...appState, ...parsed };
        } catch (e) {
            console.error("State hydration failure, using template initialization state.", e);
        }
    } else {
        // Build mock history for immediate analytics canvas generation if empty
        appState.emotionHistory = [
            { timestamp: 'Monday Morning', affect: 'Neutral', notes: 'Baseline intake parameters' },
            { timestamp: 'Tuesday Afternoon', affect: 'Happy', notes: 'Completed Tier 1 paths' },
            { timestamp: 'Wednesday Session', affect: 'Excited', notes: 'Syllable train win state recorded' }
        ];
    }
}

function saveStateToStorage() {
    localStorage.setItem('neurobloom_secure_state', JSON.stringify(appState));
    syncGlobalInterfaceWidgets();
}

function registerEventHandlers() {
    // Welcome Portal Selections
    document.getElementById('btn-child-mode').addEventListener('click', () => triggerPortalTransition('child'));
    document.getElementById('btn-parent-mode').addEventListener('click', () => triggerPortalTransition('parent'));
    document.getElementById('portal-toggle-btn').addEventListener('click', togglePortalModeDirectly);

    // Sidebar View Connectors
    document.querySelectorAll('#main-nav-links .nav-item').forEach(button => {
        button.addEventListener('click', (e) => {
            const targetView = button.getAttribute('data-target');
            switchView(targetView);
        });
    });

    // Emotion Logic Checked-In Triggers
    document.querySelectorAll('.emotion-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.emotion-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            appState.selectedEmotion = btn.getAttribute('data-emotion');
        });
    });

    document.getElementById('save-emotion-btn').addEventListener('click', commitEmotionStateRecord);

    // Speech Lab Audio Simulators
    document.getElementById('lab-play-audio-btn').addEventListener('click', playSimulationVocalGuide);
    document.getElementById('mic-start-btn').addEventListener('click', startAudioCaptureSimulation);
    document.getElementById('mic-stop-btn').addEventListener('click', stopAudioCaptureSimulation);

    // Arcade Game Selection Tabs
    document.querySelectorAll('.game-tab-btn').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.game-tab-btn').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const targetedModule = tab.getAttribute('data-game');
            activateGameModule(targetedModule);
        });
    });

    // Shop Product Filtering Category Buttons
    document.querySelectorAll('.shop-filter-btn').forEach(filter => {
        filter.addEventListener('click', () => {
            document.querySelectorAll('.shop-filter-btn').forEach(f => f.classList.remove('active'));
            filter.classList.add('active');
            renderStoreProducts(filter.getAttribute('data-cat'));
        });
    });

    // Profile Modifiers
    document.getElementById('avatar-prev').addEventListener('click', () => rotateAvatarCarousel(-1));
    document.getElementById('avatar-next').addEventListener('click', () => rotateAvatarCarousel(1));
    document.getElementById('profile-save-settings-btn').addEventListener('click', commitProfileMutations);

    // Game Specific Start Sequences Hooks
    document.getElementById('train-start-btn').addEventListener('click', () => startSyllableTrainSequence());
    document.getElementById('train-restart-btn').addEventListener('click', () => initializeSyllableTrainGame());
    document.getElementById('stairs-start-btn').addEventListener('click', () => startStairsGameSequence());
    document.getElementById('fishing-start-btn').addEventListener('click', () => startFishingGameSequence());
    document.getElementById('balloon-start-btn').addEventListener('click', () => startBalloonGameSequence());
    document.getElementById('wheel-spin-btn').addEventListener('click', () => spinPhoneticWheelSequence());
    document.getElementById('wheel-submit-word-btn').addEventListener('click', () => evaluateWheelWordInput());
}

// ==========================================
// CORE PORTAL VIEW CONTROLLER & TRANSITIONS
// ==========================================
function triggerPortalTransition(chosenMode) {
    appState.currentMode = chosenMode;
    document.body.classList.remove('welcome-active');
    document.getElementById('welcome-overlay').style.opacity = '0';
    setTimeout(() => {
        document.getElementById('welcome-overlay').style.display = 'none';
    }, 400);

    if (chosenMode === 'parent') {
        switchView('therapist-view');
    } else {
        switchView('dashboard-view');
    }
    showToastNotification(`System Initialized: Switched to ${chosenMode.toUpperCase()} Framework`);
}

function togglePortalModeDirectly() {
    const alternativeMode = (appState.currentMode === 'child') ? 'parent' : 'child';
    appState.currentMode = alternativeMode;
    switchView(alternativeMode === 'parent' ? 'therapist-view' : 'dashboard-view');
    showToastNotification(`Portal Mode Alternated to: ${alternativeMode.toUpperCase()}`);
}

function switchView(targetViewId) {
    document.querySelectorAll('.app-view').forEach(view => view.classList.remove('active-view'));
    document.querySelectorAll('#main-nav-links .nav-item').forEach(btn => btn.classList.remove('active'));

    const discoveredView = document.getElementById(targetViewId);
    if (discoveredView) {
        discoveredView.classList.add('active-view');
    }

    const correspondingNav = document.querySelector(`#main-nav-links .nav-item[data-target="${targetViewId}"]`);
    if (correspondingNav) {
        correspondingNav.classList.add('active');
    }

    // Rewrite Title Header
    let humanReadableTitle = "Workspace Dashboard";
    if (targetViewId === 'learning-view') humanReadableTitle = "Linguistic Learning Journeys";
    if (targetViewId === 'speech-view') humanReadableTitle = "Phonetic Speech Laboratory";
    if (targetViewId === 'games-view') humanReadableTitle = "Educational Game Arcade";
    if (targetViewId === 'room-view') humanReadableTitle = "Interactive Adaptive Environment";
    if (targetViewId === 'shop-view') humanReadableTitle = "E-Commerce Micro Rewards Shop";
    if (targetViewId === 'profile-view') humanReadableTitle = "Explorer Statistics & Credentials";
    if (targetViewId === 'therapist-view') humanReadableTitle = "Clinical Telemetry Dashboard";
    if (targetViewId === 'premium-view') humanReadableTitle = "SaaS Monetization Licensing Plans";

    document.getElementById('current-view-title').innerText = humanReadableTitle;

    // Side-load Analytical Graph Instantiations if Practitioner Interface triggers
    if (targetViewId === 'therapist-view') {
        renderClinicalTelemetryGraphs();
        syncTherapistTabularLogs();
    }

    if (targetViewId === 'room-view') {
        syncRoomUpgradesDisplay();
    }
}

// ==========================================
// CORE DOM SYNCHRONIZERS (METRICS UPDATES)
// ==========================================
function syncGlobalInterfaceWidgets() {
    // Dynamic Numeric Allocations
    document.getElementById('global-xp-display').innerText = appState.xp;
    document.getElementById('global-level-display').innerText = appState.level;
    document.getElementById('global-streak-display').innerText = appState.streak;
    document.getElementById('shop-xp-balance-val').innerText = appState.xp;

    // Level Determination Logic
    const computedLevel = Math.floor(appState.xp / 100) + 1;
    if (computedLevel !== appState.level) {
        appState.level = computedLevel;
        document.getElementById('global-level-display').innerText = appState.level;
        showToastNotification(`✨ Level Milestone Escalated! Reached Level ${appState.level} ✨`);
    }

    // Daily Goals Percent Calculation
    const progressPercent = Math.min(Math.round((appState.xp % 100)), 100);
    document.getElementById('global-goal-percent').innerText = progressPercent;
    document.getElementById('global-goal-fill').style.width = `${progressPercent}%`;

    // Sidebar Profile Badge Updates
    document.getElementById('summary-user-name').innerText = appState.profile.name;
    document.getElementById('summary-level-val').innerText = appState.level;
    document.getElementById('summary-avatar-icon').innerText = appState.profile.avatar;

    // Profile Page Internal Values Loading
    document.getElementById('profile-username-input').value = appState.profile.name;
    document.getElementById('profile-age-input').value = appState.profile.age;
    document.getElementById('profile-avatar-display').innerText = appState.profile.avatar;

    document.getElementById('prof-stat-xp').innerText = appState.xp;
    document.getElementById('prof-stat-level').innerText = appState.level;
    document.getElementById('prof-stat-streak').innerText = appState.streak;
    document.getElementById('prof-stat-purchases').innerText = appState.purchasedItems.length;

    // Greeting Modifiers
    document.getElementById('dashboard-greeting').innerText = `Hello, ${appState.profile.name}!`;

    // Synchronize Premium Configuration Cards
    const premiumBanner = document.getElementById('premium-active-status-card');
    if (appState.premiumStatus.isSubscribed) {
        premiumBanner.classList.add('unlocked-banner');
        document.getElementById('active-plan-name-label').innerText = appState.premiumStatus.planName;
    } else {
        premiumBanner.classList.remove('unlocked-banner');
    }

    // Synchronize Milestones Dashboard UI highlights
    if (appState.level >= 3) document.getElementById('m-box-lvl3')?.classList.add('reached');
    if (appState.level >= 5) document.getElementById('m-box-lvl5')?.classList.add('reached');
    if (appState.level >= 8) document.getElementById('m-box-lvl8')?.classList.add('reached');
    if (appState.level >= 12) document.getElementById('m-box-lvl12')?.classList.add('reached');
}

// ==========================================
// CHECK-IN EMOTION ENGINE LOGIC
// ==========================================
function commitEmotionStateRecord() {
    if (!appState.selectedEmotion) {
        showToastNotification("Warning: Select an emotional variant state before logging parameters.");
        return;
    }
    const noteContent = document.getElementById('emotion-note-input').value;
    appState.emotionNotes = noteContent;

    const entry = {
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        affect: appState.selectedEmotion,
        notes: noteContent || 'No annotations provided'
    };

    appState.emotionHistory.unshift(entry);
    appState.xp += 10; // Reward engagement behavior
    saveStateToStorage();
    
    document.getElementById('emotion-note-input').value = '';
    showToastNotification("Check-In Event Executed Successfully! (+10 XP Allocated)");
}

// ==========================================
// ACADEMIC LEARNING TIMELINE CONTROLLER
// ==========================================
function completeLearningNode(nodeKey, xpReward) {
    const inputField = document.getElementById(`input-${nodeKey}`);
    if (inputField && !inputField.value.trim()) {
        showToastNotification("Please perform the required operational data entry typing practice.");
        return;
    }

    appState.learningPaths[nodeKey] = true;
    
    // Cascading Next Node Unlocking Map Sequence
    const keySequence = ['letters', 'syllables', 'words', 'verbs', 'nouns', 'sentences'];
    const currentSequenceIndex = keySequence.indexOf(nodeKey);
    if (currentSequenceIndex !== -1 && currentSequenceIndex < keySequence.length - 1) {
        const nextNodeKey = keySequence[currentSequenceIndex + 1];
        // Toggle configuration state
        const nextDomNode = document.getElementById(`path-node-${nextNodeKey}`);
        if (nextDomNode) {
            nextDomNode.classList.remove('locked');
            nextDomNode.classList.add('active');
            const nextInputField = document.getElementById(`input-${nextNodeKey}`);
            if (nextInputField) nextInputField.disabled = false;
            const nextSubmitBtn = nextDomNode.querySelector('.node-submit-btn');
            if (nextSubmitBtn) nextSubmitBtn.disabled = false;
        }
    }

    // Set complete layout statuses on current element node
    const currentDomNode = document.getElementById(`path-node-${nodeKey}`);
    if (currentDomNode) {
        currentDomNode.classList.remove('active');
        currentDomNode.classList.add('completed');
        const completeBadge = document.getElementById(`badge-${nodeKey}`);
        if (completeBadge) completeBadge.innerText = "Completed";
    }

    appState.xp += xpReward;
    saveStateToStorage();
    showToastNotification(`Academic Path Node Verified! Earned +${xpReward} XP Base Tokens.`);
}

// ==========================================
// PHONETIC SPEECH LAB MICROPHONE CONTROLLERS
// ==========================================
const EXERCISE_CATALOG_DRIVE = {
    'letter-p': { category: 'Phonetic Drill', title: 'Phonetic Letter Drill', phrase: 'P - B - T - D', desc: 'Focus carefully on standard dental-labial tracking during initialization.' },
    'syllable-p': { category: 'Rhythmic Drills', title: 'Structural Syllable Loops', phrase: 'KA - LA - MA - PA', desc: 'Maintain high rhythmic continuity through standard dual structures.' },
    'word-p': { category: 'Lexical Practice', title: 'Lexical Word Repetitions', phrase: 'LOCOMOTIVE ENGINE', desc: 'Over-articulate individual segments slowly to match peak boundaries.' },
    'sentence-p': { category: 'Syntactic Fluidity', title: 'Fluid Sentence Flows', phrase: 'Brilliant algorithms build apps.', desc: 'Enunciate full structural clauses maintaining tone stabilization targets.' },
    'lip-e': { category: 'Oral Motor Skill', title: 'Motor Lip Activation', phrase: '[Pucker - Smile Alternation Cycles]', desc: 'Improves muscular stabilization ranges around primary articulation sphincters.' },
    'tongue-e': { category: 'Oral Motor Skill', title: 'Motor Tongue Placement', phrase: '[Tip Elevation Up-Down Cycles]', desc: 'Activates tip and lateral tracking speed parameters needed for high clarity.' }
};

// Selection Action Hooks Setup via Dynamic Delegation Loop
document.querySelectorAll('.exercise-select-card').forEach(card => {
    card.addEventListener('click', () => {
        document.querySelectorAll('.exercise-select-card').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        
        const key = card.getAttribute('data-ex');
        const configData = EXERCISE_CATALOG_DRIVE[key];
        if (configData) {
            document.getElementById('lab-ex-category').innerText = configData.category;
            document.getElementById('lab-ex-title').innerText = configData.title;
            document.getElementById('lab-ex-desc').innerText = configData.desc;
            document.getElementById('lab-ex-target').innerText = configData.phrase;
            // Hide previous process cards
            document.getElementById('speech-feedback-block').style.display = 'none';
        }
    });
});

function playSimulationVocalGuide() {
    const currentTargetText = document.getElementById('lab-ex-target').innerText;
    if ('speechSynthesis' in window) {
        const vocalUtterance = new SpeechSynthesisUtterance(currentTargetText);
        vocalUtterance.rate = 0.85; // Calibrate speech speed down for clarity
        window.speechSynthesis.speak(vocalUtterance);
        showToastNotification("Synthesizing Audio Target Sample...");
    } else {
        showToastNotification("Simulated Audio: Buzz Click Pop sound emitted perfectly.");
    }
}

let visualizationTimer = null;
function startAudioCaptureSimulation() {
    // Attempt standard browser media query setups safely to verify hardware hookups
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ audio: true })
            .then(stream => {
                executeMicActiveUIState();
                // Kill tracks to avoid long microphone lock indicators on browser tabs
                stream.getTracks().forEach(track => track.stop()); 
            })
            .catch(err => {
                console.warn("Microphone access denied or context unavailable. Initiating high fidelity algorithmic sandbox bypass.");
                executeMicActiveUIState();
            });
    } else {
        executeMicActiveUIState();
    }
}

function executeMicActiveUIState() {
    document.getElementById('mic-indicator').classList.add('recording');
    document.getElementById('mic-status-label').innerText = "Streaming Audio Feed Matrix...";
    document.getElementById('mic-start-btn').disabled = true;
    document.getElementById('mic-stop-btn').disabled = false;
    document.getElementById('speech-feedback-block').style.display = 'none';

    // Spark animated visualizer bars simulation runtime loop
    const visualizerBars = document.querySelectorAll('.simulated-wave-bar');
    visualizationTimer = setInterval(() => {
        visualizerBars.forEach(bar => {
            const simulatedHeight = Math.floor(Math.random() * 40) + 10;
            bar.style.height = `${simulatedHeight}px`;
        });
    }, 100);
    showToastNotification("Capturing sound parameters. Deliver speech target vocalization now.");
}

function stopAudioCaptureSimulation() {
    clearInterval(visualizationTimer);
    document.getElementById('mic-indicator').classList.remove('recording');
    document.getElementById('mic-status-label').innerText = "Audio Stream Finalized.";
    document.getElementById('mic-start-btn').disabled = false;
    document.getElementById('mic-stop-btn').disabled = true;

    // Reset visualizer lines back to base metrics layout
    document.querySelectorAll('.simulated-wave-bar').forEach(b => b.style.height = '15px');

    // Trigger AI evaluation score rendering layouts
    const randomizedAccuracy = Math.floor(Math.random() * 16) + 84; // 84% - 99% range
    document.getElementById('speech-accuracy-val').innerText = `${randomizedAccuracy}%`;
    document.getElementById('speech-feedback-block').style.display = 'block';

    // Reward active session configurations
    appState.xp += 15;
    saveStateToStorage();
    showToastNotification("Audio processing complete. Analytics profile generated! (+15 XP)");
}

// ==========================================
// INTERACTIVE GAME TAB NAVIGATION MANAGERS
// ==========================================
function activateGameModule(gameKey) {
    document.querySelectorAll('.game-module').forEach(mod => mod.classList.remove('active-module'));
    const targetModuleId = `game-module-${gameKey}`;
    document.getElementById(targetModuleId).classList.add('active-module');

    if (gameKey === 'train') initializeSyllableTrainGame();
    if (gameKey === 'stairs') initializeSyllableStairsGame();
    if (gameKey === 'fishing') initializeFishingGame();
    if (gameKey === 'balloon') initializeBalloonGame();
    if (gameKey === 'wheel') initializeWheelGame();
}

// ------------------------------------------
// GAME 1 ENGINE: SYLLABLE TRAIN
// ------------------------------------------
let trainGameData = { currentWagon: 1, wrongAttempts: 0, answers: ['BA', 'NA', 'NA'], completed: false };

function initializeSyllableTrainGame() {
    trainGameData = { currentWagon: 1, wrongAttempts: 0, answers: ['BA', 'NA', 'NA'], completed: false };
    document.getElementById('train-position').innerText = '1';
    document.getElementById('train-faults').innerText = '0';
    
    // Setup Wagon DOM boxes elements layouts
    const wagonRenderArea = document.getElementById('train-wagons-render');
    wagonRenderArea.innerHTML = '';
    
    for (let i = 1; i <= 3; i++) {
        const wagon = document.createElement('div');
        wagon.className = 'wagon-box';
        wagon.id = `train-wagon-${i}`;
        wagon.innerText = `Slot ${i}`;
        wagonRenderArea.appendChild(wagon);
    }

    // Anchor Actor character
    const playerActor = document.getElementById('train-player-actor');
    playerActor.style.left = '100px';

    // Populate Option Array elements selection buttons
    const optionsGrid = document.getElementById('train-options-container');
    optionsGrid.innerHTML = '';
    
    const possibleAnswers = ['BA', 'NA', 'RE', 'KO', 'LO'];
    possibleAnswers.forEach(ans => {
        const btn = document.createElement('button');
        btn.className = 'game-opt-btn';
        btn.innerText = ans;
        btn.onclick = () => handleTrainSyllableSelection(ans);
        optionsGrid.appendChild(btn);
    });
}

function startSyllableTrainSequence() {
    initializeSyllableTrainGame();
    showToastNotification("Syllable Train tracking systems functional and online.");
}

function handleTrainSyllableSelection(chosenText) {
    if (trainGameData.completed || trainGameData.wrongAttempts >= 3) return;

    const expectedAnswer = trainGameData.answers[trainGameData.currentWagon - 1];
    if (chosenText === expectedAnswer) {
        // Success Jump logic animations maps updates
        const targetWagonDom = document.getElementById(`train-wagon-${trainGameData.currentWagon}`);
        targetWagonDom.innerText = chosenText;
        targetWagonDom.style.background = 'var(--brand-accent-green)';

        // Reposition Player Avatar Actor across pixel arrays bounds
        const actor = document.getElementById('train-player-actor');
        const computedPixelOffset = 100 + (trainGameData.currentWagon * 85);
        actor.style.left = `${computedPixelOffset}px`;

        trainGameData.currentWagon += 1;
        document.getElementById('train-position').innerText = Math.min(trainGameData.currentWagon, 3);

        appState.xp += 10;
        saveStateToStorage();

        if (trainGameData.currentWagon > 3) {
            trainGameData.completed = true;
            showToastNotification("🌟 Victory State! Train Layout Synthesis Achieved! (+30 XP) 🌟");
            appState.xp += 20;
            saveStateToStorage();
        } else {
            showToastNotification("Excellent structural segment matching! Forward vector updated.");
        }
    } else {
        // Penalty loop pathways configurations
        trainGameData.wrongAttempts += 1;
        document.getElementById('train-faults').innerText = trainGameData.wrongAttempts;
        
        // Reverse vector bounce back adjustment
        const actor = document.getElementById('train-player-actor');
        actor.style.transform = 'translateX(-15px)';
        setTimeout(() => actor.style.transform = 'translateX(0)', 150);

        if (trainGameData.wrongAttempts >= 3) {
            showToastNotification("Critical Fault Limit Triggered! Reset parameters to restart game tracking.");
        } else {
            showToastNotification("Inaccurate structural token matched. Slipping backward.");
        }
    }
}

// ------------------------------------------
// GAME 2 ENGINE: SYLLABLE STAIRS
// ------------------------------------------
let stairsIndex = 0;
function initializeSyllableStairsGame() {
    stairsIndex = 0;
    document.getElementById('stairs-level-val').innerText = '0';
    const grid = document.getElementById('stairs-render-grid');
    grid.innerHTML = '';
    
    // Append steps dynamic staircase visualization blocks
    for(let i=0; i<6; i++) {
        const step = document.createElement('div');
        step.className = 'stair-step-element';
        step.style.width = `${60 + (i * 45)}px`;
        step.style.height = '40px';
        step.innerText = `Step Tier ${i}`;
        grid.appendChild(step);
    }
    
    repositionStairsActor();
    
    const optionsGrid = document.getElementById('stairs-options-container');
    optionsGrid.innerHTML = '';
    ['AP', 'PLE', 'BA', 'TIN'].forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'game-opt-btn';
        btn.innerText = opt;
        btn.onclick = () => processStairsSelection(opt);
        optionsGrid.appendChild(btn);
    });
}
function startStairsGameSequence() { initializeSyllableStairsGame(); showToastNotification("Stair metrics processing activated."); }
function repositionStairsActor() {
    const actor = document.getElementById('stairs-player-actor');
    actor.style.bottom = `${stairsIndex * 40}px`;
    actor.style.left = `${stairsIndex * 45 + 10}px`;
}
function processStairsSelection(token) {
    if (token === 'AP' || token === 'PLE') {
        stairsIndex = Math.min(stairsIndex + 1, 5);
        document.getElementById('stairs-level-val').innerText = stairsIndex;
        repositionStairsActor();
        appState.xp += 10;
        saveStateToStorage();
        if (stairsIndex === 5) showToastNotification("🏆 Reached the apex summit of Syllable Stairs! (+20 XP)");
    } else {
        stairsIndex = Math.max(stairsIndex - 1, 0);
        document.getElementById('stairs-level-val').innerText = stairsIndex;
        repositionStairsActor();
        showToastNotification("Incorrect phoneme blend selected. Descending 1 tier level down.");
    }
}

// ------------------------------------------
// GAME 3 ENGINE: DEEP SEA FISHING
// ------------------------------------------
let capturedFishCount = 0;
function initializeFishingGame() {
    capturedFishCount = 0;
    document.getElementById('fishing-count-val').innerText = '0';
    const sea = document.getElementById('fishing-sea-render');
    sea.innerHTML = '';
    
    const fishPoolLetters = ['E', 'A', 'O', 'X', 'Z'];
    fishPoolLetters.forEach((letter, idx) => {
        const fish = document.createElement('div');
        fish.className = 'swimming-fish';
        fish.innerText = `🐟${letter}`;
        fish.style.top = `${30 + (idx * 30)}px`;
        fish.style.left = `${20 + (idx * 60)}px`;
        fish.onclick = () => hookTargetFish(fish, letter);
        sea.appendChild(fish);
    });
    
    const optionsGrid = document.getElementById('fishing-options-container');
    optionsGrid.innerHTML = '';
    ['E', 'O', 'A'].forEach(target => {
        const btn = document.createElement('button');
        btn.className = 'game-opt-btn';
        btn.innerText = `Focus: ${target}`;
        btn.onclick = () => { document.getElementById('fishing-prompt-target').innerText = target; };
        optionsGrid.appendChild(btn);
    });
}
function startFishingGameSequence() { initializeFishingGame(); showToastNotification("Sub-surface fishing system modules armed."); }
function hookTargetFish(fishDom, letterValue) {
    const activeTarget = document.getElementById('fishing-prompt-target').innerText;
    if (letterValue === activeTarget) {
        fishDom.style.transform = 'translateY(-120px) rotate(-90deg)';
        fishDom.style.opacity = '0';
        capturedFishCount++;
        document.getElementById('fishing-count-val').innerText = capturedFishCount;
        appState.xp += 15;
        saveStateToStorage();
        showToastNotification("Target verified. Aquatic fish specimen reeled into inventory portal! (+15 XP)");
    } else {
        fishDom.style.left = '400px';
        setTimeout(() => fishDom.style.left = '20px', 600);
        showToastNotification("The targeted fish darted away out of structural bounds.");
    }
}

// ------------------------------------------
// GAME 4 ENGINE: BALLOON INFLATOR
// ------------------------------------------
let balloonInflationScale = 30;
function initializeBalloonGame() {
    balloonInflationScale = 30;
    document.getElementById('balloon-size-val').innerText = balloonInflationScale;
    const balloon = document.getElementById('target-balloon-object');
    balloon.style.transform = `scale(1)`;
    balloon.innerText = "🎈";
    
    const optionsGrid = document.getElementById('balloon-options-container');
    optionsGrid.innerHTML = '';
    ['O-RANGE', 'OR-ANGE', 'WRONG-SEG'].forEach(choice => {
        const btn = document.createElement('button');
        btn.className = 'game-opt-btn';
        btn.innerText = choice;
        btn.onclick = () => processInflatorStep(choice);
        optionsGrid.appendChild(btn);
    });
}
function startBalloonGameSequence() { initializeBalloonGame(); showToastNotification("Pneumatic inflator engine calibrated."); }
function processInflatorStep(choice) {
    const balloon = document.getElementById('target-balloon-object');
    if (choice === 'O-RANGE' || choice === 'OR-ANGE') {
        balloonInflationScale += 25;
        document.getElementById('balloon-size-val').innerText = balloonInflationScale;
        balloon.style.transform = `scale(${balloonInflationScale / 30})`;
        
        appState.xp += 10;
        saveStateToStorage();

        if (balloonInflationScale >= 105) {
            balloon.innerText = "💥";
            showToastNotification("🎉 Explosive expansion! The balloon popped at critical capacity metrics! (+25 XP Allocated) 🎉");
            appState.xp += 15;
            saveStateToStorage();
        }
    } else {
        balloonInflationScale = Math.max(balloonInflationScale - 15, 20);
        document.getElementById('balloon-size-val').innerText = balloonInflationScale;
        balloon.style.transform = `scale(${balloonInflationScale / 30})`;
        showToastNotification("Pressure reduction drop. Structural balance compromise detected.");
    }
}

// ------------------------------------------
// GAME 5 ENGINE: PHONETIC LETTER WHEEL
// ------------------------------------------
let wheelWins = 0;
const WHEEL_LETTERS = ['B', 'M', 'S', 'L', 'R', 'K'];
let currentlySelectedWheelLetter = 'B';

function initializeWheelGame() {
    wheelWins = 0;
    currentlySelectedWheelLetter = 'B';
    document.getElementById('wheel-wins-val').innerText = '0';
    document.getElementById('wheel-landed-letter').innerText = 'B';
    document.getElementById('wheel-disc-element').style.transform = 'rotate(0deg)';
    document.getElementById('wheel-word-input').value = '';
}
function spinPhoneticWheelSequence() {
    const arbitrarySectorIndex = Math.floor(Math.random() * 6);
    const degreeMapping = (arbitrarySectorIndex * 60) + 1440; // Maintain rotation loops count
    
    const disc = document.getElementById('wheel-disc-element');
    disc.style.transform = `rotate(-${degreeMapping}deg)`;
    
    showToastNotification("Spinning structural letter generator disk array...");
    
    setTimeout(() => {
        currentlySelectedWheelLetter = WHEEL_LETTERS[arbitrarySectorIndex];
        document.getElementById('wheel-landed-letter').innerText = currentlySelectedWheelLetter;
        showToastNotification(`Disk stabilized. Active target requirement parameter letter initialized to: [${currentlySelectedWheelLetter}]`);
    }, 3100);
}
function evaluateWheelWordInput() {
    const payloadText = document.getElementById('wheel-word-input').value.trim().toUpperCase();
    if (!payloadText) {
        showToastNotification("Validation Error: Please insert morphological word components.");
        return;
    }
    if (payloadText.startsWith(currentlySelectedWheelLetter)) {
        wheelWins++;
        document.getElementById('wheel-wins-val').innerText = wheelWins;
        document.getElementById('wheel-word-input').value = '';
        appState.xp += 20;
        saveStateToStorage();
        showToastNotification("Linguistic token criteria validation passed! Token entry appended. (+20 XP)");
    } else {
        showToastNotification(`Validation Mismatch: Concept entry must initialize structural arrays starting with ${currentlySelectedWheelLetter}`);
    }
}

// ==========================================
// INTERACTIVE ROOM UPGRADES VISUALIZER ENGINE
// ==========================================
function syncRoomUpgradesDisplay() {
    const currentLvl = appState.level;
    document.getElementById('room-current-level-label').innerText = currentLvl;
    
    const calculatedPercentage = Math.min((currentLvl / 20) * 100, 100);
    document.getElementById('room-level-progress-bar').style.width = `${calculatedPercentage}%`;

    // Operational Evaluator for Node elements visibility map mappings
    toggleElementVisibilityBasedOnLevel('room-desk-element', currentLvl, 3);
    toggleElementVisibilityBasedOnLevel('room-bookshelf-element', currentLvl, 5);
    toggleElementVisibilityBasedOnLevel('room-plant-element', currentLvl, 8);
    toggleElementVisibilityBasedOnLevel('room-lamp-element', currentLvl, 12);
    toggleElementVisibilityBasedOnLevel('room-decor-element', currentLvl, 15);
    toggleElementVisibilityBasedOnLevel('room-expand-element', currentLvl, 20);

    // Sync Store Equipment items loops rendering onto room surfaces
    const purchaseHookArea = document.getElementById('room-purchased-slots-container');
    purchaseHookArea.innerHTML = '';
    
    appState.equippedItems.forEach((itemId, index) => {
        const itemObj = STORE_CATALOG.find(i => i.id === itemId);
        if (itemObj) {
            const node = document.createElement('div');
            node.className = 'room-item unlocked-item';
            node.style.bottom = `${100 + (index * 40)}px`;
            node.style.left = `${220 + (index * 30)}px`;
            node.innerHTML = `${itemObj.icon} <div class="item-label">${itemObj.title}</div>`;
            purchaseHookArea.appendChild(node);
        }
    });

    // Render configuration mapping for profile equipped avatar as visual asset actor
    const avatarActor = document.createElement('div');
    avatarActor.className = 'purchased-room-avatar';
    avatarActor.innerText = appState.profile.avatar;
    purchaseHookArea.appendChild(avatarActor);

    // Populate inventory textual lists sidebar elements inside visualizer panels
    const invLabelHolder = document.getElementById('room-equipped-inventory-render');
    if (appState.equippedItems.length > 0) {
        invLabelHolder.innerHTML = '';
        appState.equippedItems.forEach(id => {
            const match = STORE_CATALOG.find(x => x.id === id);
            if (match) {
                const badge = document.createElement('div');
                badge.style.background = 'white';
                badge.style.border = '1px solid #e2e8f0';
                badge.style.padding = '6px';
                badge.style.borderRadius = '8px';
                badge.style.fontSize = '0.75rem';
                badge.style.textAlign = 'center';
                badge.innerText = `${match.icon} ${match.title}`;
                invLabelHolder.appendChild(badge);
            }
        });
    }
}

function toggleElementVisibilityBasedOnLevel(elementId, currentLevel, requiredLevel) {
    const element = document.getElementById(elementId);
    if (element) {
        if (currentLevel >= requiredLevel) {
            element.classList.add('unlocked-item');
        } else {
            element.classList.remove('unlocked-item');
        }
    }
}

// ==========================================
// REWARDS MICRO BLOOM E-COMMERCE SHOP ENGINE
// ==========================================
function renderStoreProducts(filterCategory = 'all') {
    const rootGrid = document.getElementById('shop-items-container-grid');
    if (!rootGrid) return;
    rootGrid.innerHTML = '';

    STORE_CATALOG.forEach(item => {
        if (filterCategory !== 'all' && item.category !== filterCategory) return;

        const isOwned = appState.purchasedItems.includes(item.id);
        const isEquipped = appState.equippedItems.includes(item.id);

        const card = document.createElement('div');
        card.className = `product-card ${isOwned ? 'owned' : ''} ${isEquipped ? 'equipped' : ''}`;
        
        let operationalButtonLabelText = `Purchase [${item.cost} XP]`;
        if (isOwned) operationalButtonLabelText = "Equip Target";
        if (isEquipped) operationalButtonLabelText = "Active Equipment";

        card.innerHTML = `
            <div class="p-icon-view">${item.icon}</div>
            <h4>${item.title}</h4>
            <p>${item.desc}</p>
            <div class="p-action-row">
                <span class="p-cost">${item.cost} XP Tokens</span>
                <button class="p-buy-btn" onclick="executeShopActionChain('${item.id}', ${item.cost})">${operationalButtonLabelText}</button>
            </div>
        `;
        rootGrid.appendChild(card);
    });
}

function executeShopActionChain(productId, productCost) {
    const isOwned = appState.purchasedItems.includes(productId);
    const isEquipped = appState.equippedItems.includes(productId);

    if (!isOwned) {
        // Evaluate transaction balance boundaries
        if (appState.xp >= productCost) {
            appState.xp -= productCost;
            appState.purchasedItems.push(productId);
            appState.equippedItems.push(productId); // Auto-equip upon checkout sequence
            saveStateToStorage();
            renderStoreProducts();
            showToastNotification(`Transaction authorized! Successfully acquired asset item profile layout modifications.`);
        } else {
            showToastNotification("Transaction Denied: Insufficient XP token currency vectors available.");
        }
    } else {
        if (!isEquipped) {
            appState.equippedItems.push(productId);
            showToastNotification("Environmental upgrade mounted successfully into room configuration templates.");
        } else {
            // De-select array filters loop slice mapping configurations
            appState.equippedItems = appState.equippedItems.filter(id => id !== productId);
            showToastNotification("De-authorized module asset layer visibility tracking filters.");
        }
        saveStateToStorage();
        renderStoreProducts();
    }
}

// ==========================================
// USER CONFIGURATORS & PROFILE PROFILE MUTATORS
// ==========================================
function rotateAvatarCarousel(directionVector) {
    currentAvatarIndex += directionVector;
    if (currentAvatarIndex < 0) currentAvatarIndex = AVATAR_POOL.length - 1;
    if (currentAvatarIndex >= AVATAR_POOL.length) currentAvatarIndex = 0;
    
    const pickedAvatarIcon = AVATAR_POOL[currentAvatarIndex];
    document.getElementById('profile-avatar-display').innerText = pickedAvatarIcon;
    appState.profile.avatar = pickedAvatarIcon;
}

function commitProfileMutations() {
    const rawInputName = document.getElementById('profile-username-input').value.trim();
    const rawInputAge = parseInt(document.getElementById('profile-age-input').value) || 7;

    if (!rawInputName) {
        showToastNotification("Validation Fault: User Identifier alias configurations cannot be blank layers.");
        return;
    }

    appState.profile.name = rawInputName;
    appState.profile.age = rawInputAge;
    
    saveStateToStorage();
    showToastNotification("Ecosystem profile modifications successfully committed to secure storage layers.");
}

// ==========================================
// CLINICAL TELEMETRY GRAPHICAL INSTANTIATORS
// ==========================================
function renderClinicalTelemetryGraphs() {
    // Canvas Graph Engine 1: Linear XP Aggregations Progression Plotter
    generateLinearLineGraphCanvas('chart-xp-growth', [10, 45, 90, 140, 210, 310, appState.xp], ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], "XP Vectors", "#4f46e5");
    
    // Canvas Graph Engine 2: Linguistic Bar Metric Charts Accuracy Plotter
    generateBarMetricChartCanvas('chart-speech-accuracy', [88, 92, 85, 94, 91, 96, 95], ["Letters", "Syllables", "Words", "Verbs", "Nouns", "Sentences", "Oral Reps"], "Accuracy Rate %", "#06b6d4");

    // Canvas Graph Engine 3: Custom Emotional Trend Radial Spline Emulation Canvas
    generateLinearLineGraphCanvas('chart-emotion-trends', [3, 4, 3, 5, 4, 5, 4], ["Tier 1", "Tier 2", "Tier 3", "Tier 4", "Tier 5", "Tier 6", "Current"], "Affect Index Metric", "#10b981");

    // Canvas Graph Engine 4: Sector Activity Tracking Distribution Blocks Emulator Chart
    generateBarMetricChartCanvas('chart-activity-matrix', [4, 12, 6, 2, 5], ["Dash", "Path Nodes", "Speech Drills", "Store Sets", "Arcade Games"], "Interaction Density", "#f59e0b");
}

function generateLinearLineGraphCanvas(canvasId, valueDataSet, labelsHorizontalArray, legendTitle, renderingColorHex) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const horizontalOffsetPadding = 45;
    const verticalOffsetPadding = 30;
    const drawingGraphWidth = canvas.width - horizontalOffsetPadding * 2;
    const drawingGraphHeight = canvas.height - verticalOffsetPadding * 2;

    // Draw grid bounds background systems lines variables grids layouts
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(horizontalOffsetPadding, verticalOffsetPadding);
    ctx.lineTo(horizontalOffsetPadding, canvas.height - verticalOffsetPadding);
    ctx.lineTo(canvas.width - horizontalOffsetPadding, canvas.height - verticalOffsetPadding);
    ctx.stroke();

    const maximumValueBound = Math.max(...valueDataSet, 100);
    const dataPointsCount = valueDataSet.length;

    ctx.strokeStyle = renderingColorHex;
    ctx.lineWidth = 3;
    ctx.beginPath();

    for (let idx = 0; idx < dataPointsCount; idx++) {
        const coordinateX = horizontalOffsetPadding + (idx * (drawingGraphWidth / (dataPointsCount - 1)));
        const coordinateY = (canvas.height - verticalOffsetPadding) - ((valueDataSet[idx] / maximumValueBound) * drawingGraphHeight);

        if (idx === 0) {
            ctx.moveTo(coordinateX, coordinateY);
        } else {
            ctx.lineTo(coordinateX, coordinateY);
        }

        // Drop small anchoring nodes markers dots shapes circular matrices
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(coordinateX - 3, coordinateY - 3, 6, 6);

        // Contextual typography prints labeling array parameters string tags
        ctx.fillStyle = '#64748b';
        ctx.font = '10px sans-serif';
        if (labelsHorizontalArray[idx]) {
            ctx.fillText(labelsHorizontalArray[idx], coordinateX - 10, canvas.height - 10);
        }
    }
    ctx.
