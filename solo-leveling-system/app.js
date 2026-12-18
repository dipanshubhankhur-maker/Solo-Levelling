// Solo Leveling "Shadow System" v3.0 — Desktop App Engine
(() => {
  const STORAGE_KEY = 'jinwoo_shadow_system_v3';

  const RANK_REWARDS = {
    E: { xp: 20, gold: 15, dmg: 20 },
    D: { xp: 35, gold: 25, dmg: 35 },
    C: { xp: 55, gold: 45, dmg: 55 },
    B: { xp: 90, gold: 75, dmg: 90 },
    A: { xp: 140, gold: 120, dmg: 145 },
    S: { xp: 220, gold: 200, dmg: 230 },
  };

  const STAT_META = {
    STR: 'Strength',
    AGI: 'Agility',
    VIT: 'Vitality',
    INT: 'Intelligence',
    PER: 'Perception',
  };

  const MONARCH_BOSSES = [
    { id: 'baran', name: 'Baran', title: 'King of Demons', maxHp: 300, xp: 220, gold: 180, shadow: 'Kaisel' },
    { id: 'sillad', name: 'Sillad', title: 'Frost Monarch', maxHp: 550, xp: 360, gold: 300, shadow: 'Igris' },
    { id: 'rakan', name: 'Rakan', title: 'Beast Monarch', maxHp: 850, xp: 520, gold: 420, shadow: 'Tank' },
    { id: 'querehsha', name: 'Querehsha', title: 'Plague Monarch', maxHp: 1200, xp: 750, gold: 600, shadow: 'Beru' },
    { id: 'antares', name: 'Antares', title: 'Monarch of Destruction', maxHp: 1800, xp: 1200, gold: 1000, shadow: 'Bellion' },
  ];

  const SUHO_TRIALS = [
    { id: 'suho_1', name: 'Trial I: Shadow Endurance', reqText: 'Requires Level 3 & 3 completed quests today', rewardText: '+100 XP, +80 Gold', check: (s) => s.player.level >= 3 && s.quests.filter((q) => q.completed).length >= 3, xp: 100, gold: 80 },
    { id: 'suho_2', name: 'Trial II: Double Dungeon Reflex', reqText: 'Requires AGI ≥ 15 or PER ≥ 15', rewardText: '+150 XP, +2 Stat Points', check: (s) => s.player.stats.AGI >= 15 || s.player.stats.PER >= 15, xp: 150, gold: 100, statPts: 2 },
    { id: 'suho_3', name: 'Trial III: Shadow Extraction', reqText: 'Defeat at least 2 Monarch Bosses', rewardText: '+250 XP, +200 Gold', check: (s) => s.monarchIndex >= 2, xp: 250, gold: 200 },
    { id: 'suho_4', name: 'Trial IV: Monarch’s Successor', reqText: 'Requires Level 7 & 5-Day Streak', rewardText: '+450 XP, Title: Father of the Successor', check: (s) => s.player.level >= 7 && s.player.streak >= 5, xp: 450, gold: 350 },
  ];

  const ARSENAL_ITEMS = [
    { id: 'elixir', name: 'Elixir of Life', desc: 'Restore 100% HP/MP & clear Fatigue', cost: 80, type: 'consumable' },
    { id: 'kasaka', name: "Kasaka's Venom Fang", desc: 'Passive: +15% Gold from quests', cost: 220, type: 'gear' },
    { id: 'knight_killer', name: 'Knight Killer', desc: 'Passive: +25% Monarch Boss Damage', cost: 300, type: 'gear' },
    { id: 'kamish', name: "Kamish's Wrath", desc: 'Passive: +20% XP from all quests', cost: 500, type: 'gear' },
    { id: 'shadow_stone', name: 'Shadow Extraction Stone', desc: 'Gain +2 Available Stat Points', cost: 250, type: 'consumable' },
  ];

  const TITLES_CATALOG = [
    { id: 'awakened', name: 'Awakened One', desc: 'Accepted the System as Player Jinwoo Sung.', check: () => true },
    { id: 'diligent_hunter', name: 'Diligent Hunter', desc: 'Complete at least 3 quests in a single day.', check: (s) => s.quests.filter((q) => q.completed).length >= 3 },
    { id: 'wolf_slayer', name: 'Wolf Slayer', desc: 'Reach Level 3.', check: (s) => s.player.level >= 3 },
    { id: 'consistent_grinder', name: 'Iron Will', desc: 'Maintain a 5-day Daily Quest streak.', check: (s) => s.player.streak >= 5 },
    { id: 'monarch_slayer', name: 'Monarch Slayer', desc: 'Defeat at least 2 Monarch Bosses.', check: (s) => s.monarchIndex >= 2 },
    { id: 'successor_father', name: 'Father of the Successor', desc: 'Pass all 4 of Sung Suho’s Awakening Trials.', check: (s) => s.suhoPassed.length >= 4 },
    { id: 'adversity', name: 'Overcomer of Adversity', desc: 'Survive and clear a Penalty Quest.', check: (s) => s.player.penaltiesCleared >= 1 },
    { id: 'shadow_monarch', name: 'Shadow Monarch', desc: 'Reach Level 10 and command the shadows.', check: (s) => s.player.level >= 10 },
  ];

  const CHA_LINES = [
    '"Sung Jinwoo-ssi, let\'s clear today\'s gates together. Stay sharp."',
    '"Your shadow aura feels stronger today. Keep pushing your limits!"',
    '"I\'ve got your back on this raid. Don\'t hold back!"',
    '"Even S-Rank Hunters never skip their daily fundamentals."',
  ];

  const DEFAULT_REWARDS = [
    { id: 'r1', name: '1 Hour Guilt-Free Gaming', cost: 150 },
    { id: 'r2', name: 'Watch 2 Anime Episodes', cost: 120 },
    { id: 'r3', name: 'Cheat Meal / Favorite Snack', cost: 200 },
  ];

  function getTodayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function createDefaultState() {
    return {
      lastActiveDate: getTodayStr(),
      missedDaysStreak: 0,
      dailyClaimed: false,
      chaSparDate: null,
      chaLineIndex: 0,
      penaltyActive: false,
      filter: 'all',
      activeSection: 'status',
      soundEnabled: true,
      voiceEnabled: true,
      monarchIndex: 0,
      monarchHp: MONARCH_BOSSES[0].maxHp,
      shadows: [],
      suhoPassed: [],
      ownedGear: [],
      player: {
        name: 'Jinwoo Sung',
        level: 1,
        xp: 0,
        xpToNext: 150,
        hp: 100,
        maxHp: 100,
        mp: 50,
        maxMp: 50,
        fatigue: 0,
        gold: 60,
        streak: 0,
        statPoints: 3,
        equippedTitle: 'awakened',
        unlockedTitles: ['awakened'],
        sRankCleared: 0,
        penaltiesCleared: 0,
        stats: { STR: 10, AGI: 10, VIT: 10, INT: 10, PER: 10 },
      },
      quests: [
        { id: 'q-init-1', title: '90 Minutes Uninterrupted Deep Work / Coding', rank: 'A', category: 'INT', completed: false },
        { id: 'q-init-2', title: '150 Push-ups + 150 Squats + 5km Run', rank: 'B', category: 'STR', completed: false },
        { id: 'q-init-3', title: 'Zero Distractions / No Doomscrolling Today', rank: 'S', category: 'PER', completed: false },
      ],
      rewards: [...DEFAULT_REWARDS],
      logs: [
        { time: new Date().toLocaleTimeString(), text: '[SYSTEM] Shadow System v3.0 initialized for Jinwoo Sung.', type: 'info' },
      ],
    };
  }

  let state = loadState();
  let undoStack = [];
  let pendingModalConfirm = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      return { ...createDefaultState(), ...JSON.parse(raw) };
    } catch {
      return createDefaultState();
    }
  }

  function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  function pushUndo() { undoStack.push(JSON.stringify(state)); if (undoStack.length > 25) undoStack.shift(); }

  function performUndo() {
    if (!undoStack.length) return;
    state = JSON.parse(undoStack.pop());
    SystemAudio.click();
    addLog('[UNDO] Reverted to previous activity state.', 'info');
    showToast('UNDO', 'Reverted previous action.');
    saveState();
    render();
  }

  const el = {
    headerLevel: document.getElementById('header-level'),
    headerJob: document.getElementById('header-job'),
    headerXpText: document.getElementById('header-xp-text'),
    headerXpFill: document.getElementById('header-xp-fill'),
    headerPower: document.getElementById('header-power'),
    headerStreak: document.getElementById('header-streak'),
    headerGold: document.getElementById('header-gold'),
    missedDaysBadge: document.getElementById('missed-days-badge'),
    enableNotifBtn: document.getElementById('enable-notif-btn'),
    undoBtn: document.getElementById('undo-btn'),
    voiceToggleBtn: document.getElementById('voice-toggle-btn'),
    soundToggleBtn: document.getElementById('sound-toggle-btn'),
    evaluateDayBtn: document.getElementById('evaluate-day-btn'),
    resetStatusBtn: document.getElementById('reset-status-btn'),
    penaltyBanner: document.getElementById('penalty-banner'),
    clearPenaltyBtn: document.getElementById('clear-penalty-btn'),
    dailyRankBadge: document.getElementById('daily-rank-badge'),
    statusLevel: document.getElementById('status-level'),
    statusJob: document.getElementById('status-job'),
    statusTitle: document.getElementById('status-title'),
    hpText: document.getElementById('hp-text'),
    hpFill: document.getElementById('hp-fill'),
    mpText: document.getElementById('mp-text'),
    mpFill: document.getElementById('mp-fill'),
    fatigueText: document.getElementById('fatigue-text'),
    fatigueFill: document.getElementById('fatigue-fill'),
    statPoints: document.getElementById('stat-points'),
    statsGrid: document.getElementById('stats-grid'),
    chaDialogue: document.getElementById('cha-dialogue'),
    chaSparBtn: document.getElementById('cha-spar-btn'),
    systemLogList: document.getElementById('system-log-list'),
    clearLogBtn: document.getElementById('clear-log-btn'),
    dailyCountdown: document.getElementById('daily-countdown'),
    questProgressLabel: document.getElementById('quest-progress-label'),
    questProgressPct: document.getElementById('quest-progress-pct'),
    questProgressFill: document.getElementById('quest-progress-fill'),
    addQuestForm: document.getElementById('add-quest-form'),
    questInput: document.getElementById('quest-input'),
    questRank: document.getElementById('quest-rank'),
    questCategory: document.getElementById('quest-category'),
    questList: document.getElementById('quest-list'),
    claimDailyBtn: document.getElementById('claim-daily-btn'),
    loadPresetBtn: document.getElementById('load-jinwoo-preset-btn'),
    monarchArena: document.getElementById('monarch-arena'),
    suhoPanel: document.getElementById('suho-panel'),
    arsenalGrid: document.getElementById('arsenal-grid'),
    rewardsGrid: document.getElementById('rewards-grid'),
    addRewardForm: document.getElementById('add-reward-form'),
    rewardNameInput: document.getElementById('reward-name-input'),
    rewardCostInput: document.getElementById('reward-cost-input'),
    shadowsBar: document.getElementById('shadows-bar'),
    titlesGrid: document.getElementById('titles-grid'),
    launchIgrisBtn: document.getElementById('launch-igris-btn'),
    igrisStatusText: document.getElementById('igris-status-text'),
    toastContainer: document.getElementById('toast-container'),
    modal: document.getElementById('system-modal'),
    modalBox: document.getElementById('system-modal-box'),
    modalTag: document.getElementById('modal-tag'),
    modalTitle: document.getElementById('modal-title'),
    modalMessage: document.getElementById('modal-message'),
    modalRewards: document.getElementById('modal-rewards'),
    modalCancelBtn: document.getElementById('modal-cancel-btn'),
    modalConfirmBtn: document.getElementById('modal-confirm-btn'),
  };

  function getJobForLevel(level) {
    if (level >= 10) return 'Shadow Monarch';
    if (level >= 7) return 'Necromancer';
    if (level >= 5) return 'S-Rank Hunter';
    if (level >= 3) return 'C-Rank Striker';
    return 'E-Rank Hunter';
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function sendDesktopNotification(title, body) {
    if ('Notification' in window && Notification.permission === 'granted') {
      try { new Notification(`[SYSTEM] ${title}`, { body }); } catch {}
    }
  }

  function addLog(text, type = 'info') {
    state.logs.unshift({ time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), text, type });
    if (state.logs.length > 45) state.logs.pop();
  }

  function showToast(tag, message, variant = 'info', speakText = null) {
    const toast = document.createElement('div');
    toast.className = `sys-toast ${variant}`;
    toast.innerHTML = `<div class="toast-tag">[ ${escapeHtml(tag)} ]</div><div>${escapeHtml(message)}</div>`;
    el.toastContainer.appendChild(toast);
    if (speakText) SystemAudio.speak(speakText);
    setTimeout(() => { toast.style.opacity = '0'; toast.style.transition = 'opacity 0.3s'; setTimeout(() => toast.remove(), 320); }, 3600);
  }

  function showModal({ tag = 'NOTIFICATION', title, message, rewards = [], danger = false, speakText = null, onConfirm = null, showCancel = false }) {
    el.modalTag.textContent = tag;
    el.modalTitle.textContent = title;
    el.modalMessage.textContent = message;
    el.modalRewards.innerHTML = rewards.map((r) => `<div>+ ${escapeHtml(r)}</div>`).join('');
    el.modalBox.classList.toggle('danger', danger);
    el.modalCancelBtn.classList.toggle('hidden', !showCancel);
    pendingModalConfirm = onConfirm;
    el.modal.classList.remove('hidden');
    if (speakText) SystemAudio.speak(speakText);
    sendDesktopNotification(title, message);
  }

  function grantXp(baseAmount) {
    let multiplier = 1.15;
    if (state.ownedGear.includes('kamish')) multiplier += 0.2;
    const amount = Math.round(baseAmount * multiplier);
    const p = state.player;
    p.xp += amount;
    let leveledUp = false;
    while (p.xp >= p.xpToNext) {
      p.xp -= p.xpToNext;
      p.level += 1;
      p.xpToNext = Math.floor(150 * Math.pow(1.35, p.level - 1));
      p.statPoints += 5;
      p.maxHp += 25; p.hp = p.maxHp;
      p.maxMp += 15; p.mp = p.maxMp;
      p.fatigue = 0;
      leveledUp = true;
    }
    if (leveledUp) {
      SystemAudio.levelUp();
      addLog(`[LEVEL UP] Jinwoo Sung reached Level ${p.level}! (+5 Stat Points)`, 'gold');
      showModal({
        tag: 'LEVEL UP!', title: `LEVEL ${p.level} REACHED`,
        message: 'Your body has adapted to the Shadow System. All vitals restored.',
        rewards: ['+5 Available Stat Points', `Job: ${getJobForLevel(p.level)}`, 'HP & MP Fully Restored'],
        speakText: `Level up! Jinwoo Sung has reached level ${p.level}.`,
      });
    }
    return amount;
  }

  function damageMonarch(baseDmg) {
    if (state.monarchIndex >= MONARCH_BOSSES.length) return;
    const boss = MONARCH_BOSSES[state.monarchIndex];
    const mult = state.ownedGear.includes('knight_killer') ? 1.25 : 1;
    const dmg = Math.round(baseDmg * mult);
    state.monarchHp = Math.max(0, state.monarchHp - dmg);
    addLog(`[MONARCH RAID] Dealt ${dmg} DMG to ${boss.name}.`, 'info');
    if (state.monarchHp === 0) {
      SystemAudio.levelUp();
      state.player.gold += boss.gold;
      if (!state.shadows.includes(boss.shadow)) state.shadows.push(boss.shadow);
      state.monarchIndex += 1;
      state.monarchHp = state.monarchIndex < MONARCH_BOSSES.length ? MONARCH_BOSSES[state.monarchIndex].maxHp : 0;
      addLog(`[MONARCH DEFEATED] ${boss.name} fallen! Shadow "${boss.shadow}" extracted!`, 'gold');
      showModal({
        tag: 'MONARCH DEFEATED', title: `${boss.name.toUpperCase()} VANQUISHED`,
        message: `You defeated ${boss.name}, ${boss.title}. Arise!`,
        rewards: [`Shadow Extracted: ${boss.shadow}`, `+${boss.xp} XP`, `+${boss.gold} Gold`],
        speakText: `Monarch defeated! ${boss.name} has fallen. Shadow soldier ${boss.shadow} extracted.`,
      });
      grantXp(boss.xp);
    }
  }

  function checkTitles() {
    const p = state.player;
    TITLES_CATALOG.forEach((t) => {
      if (!p.unlockedTitles.includes(t.id) && t.check(state)) {
        p.unlockedTitles.push(t.id);
        SystemAudio.chime();
        addLog(`[TITLE ACQUIRED] "${t.name}" unlocked!`, 'gold');
        showToast('TITLE ACQUIRED', `Unlocked: ${t.name}`, 'gold', `Title acquired: ${t.name}.`);
      }
    });
  }

  // 3-DAY CONSECUTIVE MISS PENALTY LOGIC
  function evaluateDailyPerformance(isAutoRollover = false) {
    if (!isAutoRollover) pushUndo();
    const total = state.quests.length;
    const completed = state.quests.filter((q) => q.completed).length;

    if (total > 0 && completed === 0) {
      state.missedDaysStreak += 1;
      state.player.streak = 0;
      if (state.missedDaysStreak >= 3) {
        state.penaltyActive = true;
        state.player.hp = Math.max(10, state.player.hp - 45);
        state.player.fatigue = Math.min(100, state.player.fatigue + 40);
        SystemAudio.penalty();
        addLog(`[PENALTY] 3 consecutive days missed! Penalty Quest activated (-45 HP).`, 'danger');
        showModal({
          tag: 'WARNING: PENALTY', title: 'PENALTY QUEST: SURVIVE',
          message: 'You failed to complete any quest for 3 consecutive days. Survive the Penalty Quest to restore System stability.',
          rewards: ['Complete the Penalty Task to clear Penalty'],
          danger: true,
          speakText: 'Warning! 3 consecutive days missed. Penalty quest survive activated.',
        });
      } else {
        SystemAudio.chime();
        addLog(`[WARNING] 0 quests completed today (${state.missedDaysStreak}/3 missed days).`, 'danger');
        showToast('MISSED DAY WARNING', `${state.missedDaysStreak} / 3 consecutive missed days before Penalty.`, 'danger', `Warning. ${state.missedDaysStreak} of 3 missed days.`);
      }
    } else if (total > 0 && completed > 0) {
      state.missedDaysStreak = 0;
      if (completed === total) {
        state.player.streak += 1;
        SystemAudio.complete();
        addLog(`[DAY CLEARED] All Daily Quests completed! Streak: ${state.player.streak} days.`, 'gold');
        if (!isAutoRollover) showToast('DAILY CLEARED', `Streak: ${state.player.streak} days!`, 'gold', `Day cleared! Streak is now ${state.player.streak} days.`);
      }
    }

    state.quests = state.quests.map((q) => ({ ...q, completed: false }));
    state.dailyClaimed = false;
    state.lastActiveDate = getTodayStr();
    checkTitles();
    saveState();
    render();
  }

  function checkDayRollover() {
    if (state.lastActiveDate !== getTodayStr()) evaluateDailyPerformance(true);
  }

  // Sidebar Navigation
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeSection = btn.dataset.section;
      SystemAudio.click();
      saveState();
      render();
    });
  });

  el.enableNotifBtn.addEventListener('click', () => {
    if ('Notification' in window) {
      Notification.requestPermission().then((perm) => {
        showToast('DESKTOP ALERTS', perm === 'granted' ? 'Windows Desktop Notifications enabled!' : 'Permission denied.');
      });
    }
  });

  el.launchIgrisBtn.addEventListener('click', async () => {
    SystemAudio.chime();
    el.igrisStatusText.textContent = 'Launching Igris Assistant...';
    try {
      const res = await fetch('/api/launch-igris', { method: 'POST' });
      const data = await res.json();
      el.igrisStatusText.textContent = data.ok ? 'Igris Assistant launched!' : `Error: ${data.error}`;
      showToast('IGRIS ASSISTANT', 'Launching Igris Assistant...', 'gold', 'Summoning Shadow Marshal Igris.');
    } catch {
      el.igrisStatusText.textContent = 'Could not reach local bridge. Run launch_igris.bat manually.';
    }
  });

  el.undoBtn.addEventListener('click', performUndo);
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      performUndo();
    }
  });

  el.resetStatusBtn.addEventListener('click', () => {
    SystemAudio.chime();
    showModal({
      tag: 'SYSTEM RESET', title: 'RESET PLAYER STATUS?',
      message: 'This resets Jinwoo Sung to Level 1, stats, Monarch progress, and Titles.',
      danger: true, showCancel: true, speakText: 'Warning. Confirm system status reset.',
      onConfirm: () => {
        pushUndo();
        const { soundEnabled, voiceEnabled } = state;
        state = createDefaultState();
        state.soundEnabled = soundEnabled;
        state.voiceEnabled = voiceEnabled;
        saveState(); render();
        showToast('STATUS RESET', 'Player Jinwoo Sung reset to Level 1.', 'info', 'System status reset.');
      },
    });
  });

  el.addQuestForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = el.questInput.value.trim();
    if (!title) return;
    pushUndo();
    state.quests.unshift({ id: `q-${Date.now()}`, title, rank: el.questRank.value, category: el.questCategory.value, completed: false });
    el.questInput.value = '';
    SystemAudio.click();
    addLog(`[QUEST ADDED] (${el.questRank.value}-Rank) ${title}`, 'info');
    saveState(); render();
  });

  function toggleQuest(id) {
    const quest = state.quests.find((q) => q.id === id);
    if (!quest) return;
    pushUndo();
    const reward = RANK_REWARDS[quest.rank] || RANK_REWARDS.C;
    const goldEarned = Math.round(reward.gold * (state.ownedGear.includes('kasaka') ? 1.15 : 1));
    quest.completed = !quest.completed;
    if (quest.completed) {
      SystemAudio.complete();
      state.missedDaysStreak = 0;
      state.player.gold += goldEarned;
      state.player.stats[quest.category] += 1;
      state.player.fatigue = Math.min(100, state.player.fatigue + 6);
      if (quest.rank === 'S') state.player.sRankCleared += 1;
      const gainedXp = grantXp(reward.xp);
      addLog(`[COMPLETED] "${quest.title}" (+${gainedXp} XP, +${goldEarned}G)`, 'info');
      showToast('QUEST COMPLETED', `+${gainedXp} XP | +${goldEarned} G | +1 ${quest.category}`, 'info', `Quest completed. ${gainedXp} experience gained.`);
      damageMonarch(reward.dmg);
    } else {
      SystemAudio.click();
      state.player.gold = Math.max(0, state.player.gold - goldEarned);
      state.player.xp = Math.max(0, state.player.xp - reward.xp);
      state.player.stats[quest.category] = Math.max(1, state.player.stats[quest.category] - 1);
    }
    checkTitles(); saveState(); render();
  }

  function deleteQuest(id) { pushUndo(); state.quests = state.quests.filter((q) => q.id !== id); SystemAudio.click(); saveState(); render(); }

  el.claimDailyBtn.addEventListener('click', () => {
    if (state.dailyClaimed) return;
    pushUndo();
    state.dailyClaimed = true; state.player.gold += 120; state.player.statPoints += 2;
    state.player.hp = state.player.maxHp; state.player.mp = state.player.maxMp;
    SystemAudio.levelUp();
    addLog('[DAILY REWARD] Claimed +120 Gold, +2 Stat Points!', 'gold');
    showModal({ tag: 'DAILY QUEST COMPLETE', title: 'REWARD RECEIVED', message: 'All Daily Quest objectives completed.', rewards: ['+120 Gold', '+2 Stat Points', '+100 Bonus XP'], speakText: 'Daily quest complete! Rewards delivered.' });
    grantXp(100); checkTitles(); saveState(); render();
  });

  el.loadPresetBtn.addEventListener('click', () => {
    pushUndo();
    [
      { title: '200 Push-ups + 200 Sit-ups', rank: 'B', category: 'STR' },
      { title: '10km Run / Intense Cardio', rank: 'A', category: 'AGI' },
      { title: '2 Hours Deep Focus Study', rank: 'A', category: 'INT' },
    ].forEach((p, i) => state.quests.push({ id: `q-pre-${Date.now()}-${i}`, ...p, completed: false }));
    SystemAudio.chime();
    showToast('PRESET LOADED', 'Added Hard Training objectives.');
    saveState(); render();
  });

  el.clearPenaltyBtn.addEventListener('click', () => {
    pushUndo();
    state.penaltyActive = false; state.missedDaysStreak = 0; state.player.penaltiesCleared += 1;
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + 40);
    state.player.fatigue = Math.max(0, state.player.fatigue - 30);
    SystemAudio.complete();
    addLog('[PENALTY CLEARED] Penalty Quest survived!', 'gold');
    showToast('PENALTY CLEARED', 'System stability restored.', 'gold', 'Penalty quest cleared.');
    checkTitles(); saveState(); render();
  });

  el.chaSparBtn.addEventListener('click', () => {
    pushUndo();
    state.chaLineIndex = (state.chaLineIndex + 1) % CHA_LINES.length;
    const today = getTodayStr();
    if (state.chaSparDate !== today) {
      state.chaSparDate = today; state.player.gold += 25;
      const xp = grantXp(30);
      SystemAudio.complete();
      showToast('CHA HAE-IN SPAR', `+${xp} XP | +25 Gold`, 'gold', 'Cha Hae-In says: Keep pushing your limits, Jinwoo.');
    } else {
      SystemAudio.chime();
      showToast('CHA HAE-IN', 'Already sparred today! +15% XP passive active.');
    }
    saveState(); render();
  });

  el.evaluateDayBtn.addEventListener('click', () => evaluateDailyPerformance(false));
  el.soundToggleBtn.addEventListener('click', () => { state.soundEnabled = !state.soundEnabled; SystemAudio.setEnabled(state.soundEnabled); saveState(); render(); });
  el.voiceToggleBtn.addEventListener('click', () => { state.voiceEnabled = !state.voiceEnabled; SystemAudio.setVoiceEnabled(state.voiceEnabled); saveState(); render(); });
  el.clearLogBtn.addEventListener('click', () => { pushUndo(); state.logs = []; saveState(); render(); });
  el.modalConfirmBtn.addEventListener('click', () => { SystemAudio.click(); el.modal.classList.add('hidden'); if (pendingModalConfirm) { const fn = pendingModalConfirm; pendingModalConfirm = null; fn(); } });
  el.modalCancelBtn.addEventListener('click', () => { SystemAudio.click(); pendingModalConfirm = null; el.modal.classList.add('hidden'); });

  document.querySelectorAll('.filter-btn').forEach((b) => b.addEventListener('click', () => { state.filter = b.dataset.filter; SystemAudio.click(); saveState(); render(); }));

  el.addRewardForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = el.rewardNameInput.value.trim();
    const cost = Math.max(10, parseInt(el.rewardCostInput.value, 10) || 100);
    if (!name) return;
    pushUndo(); state.rewards.push({ id: `r-${Date.now()}`, name, cost });
    el.rewardNameInput.value = ''; SystemAudio.chime(); saveState(); render();
  });

  function buyArsenalItem(id) {
    const item = ARSENAL_ITEMS.find((x) => x.id === id);
    if (!item || (item.type === 'gear' && state.ownedGear.includes(item.id))) return;
    if (state.player.gold < item.cost) { SystemAudio.penalty(); showToast('INSUFFICIENT GOLD', `Need ${item.cost} G.`, 'danger'); return; }
    pushUndo(); state.player.gold -= item.cost;
    if (item.type === 'gear') state.ownedGear.push(item.id);
    else if (item.id === 'elixir') { state.player.hp = state.player.maxHp; state.player.mp = state.player.maxMp; state.player.fatigue = 0; }
    else if (item.id === 'shadow_stone') state.player.statPoints += 2;
    SystemAudio.complete(); showToast('ITEM ACQUIRED', item.name, 'gold', `Acquired ${item.name}.`);
    saveState(); render();
  }

  function redeemReward(id) {
    const item = state.rewards.find((r) => r.id === id);
    if (!item || state.player.gold < item.cost) { SystemAudio.penalty(); showToast('INSUFFICIENT GOLD', `Need ${item?.cost || 0} G.`, 'danger'); return; }
    pushUndo(); state.player.gold -= item.cost;
    SystemAudio.complete(); showToast('REWARD REDEEMED', item.name, 'gold', `Reward redeemed: ${item.name}.`);
    saveState(); render();
  }

  function allocateStat(statKey) {
    if (state.player.statPoints <= 0) return;
    pushUndo(); state.player.stats[statKey] += 1; state.player.statPoints -= 1;
    if (statKey === 'VIT') { state.player.maxHp += 10; state.player.hp += 10; }
    if (statKey === 'INT') { state.player.maxMp += 5; state.player.mp += 5; }
    SystemAudio.click(); saveState(); render();
  }

  function equipTitle(id) {
    if (!state.player.unlockedTitles.includes(id)) return;
    pushUndo(); state.player.equippedTitle = id; SystemAudio.chime(); saveState(); render();
  }

  function attemptSuhoTrial(id) {
    const t = SUHO_TRIALS.find((x) => x.id === id);
    if (!t || state.suhoPassed.includes(id)) return;
    if (!t.check(state)) { SystemAudio.penalty(); showToast('TRIAL LOCKED', t.reqText, 'danger'); return; }
    pushUndo(); state.suhoPassed.push(id); state.player.gold += t.gold;
    if (t.statPts) state.player.statPoints += t.statPts;
    SystemAudio.levelUp();
    showModal({ tag: "SUHO'S AWAKENING", title: `${t.name.toUpperCase()} PASSED`, message: 'Sung Suho has proven worthy.', rewards: [t.rewardText], speakText: `Sung Suho passed ${t.name}.` });
    grantXp(t.xp); checkTitles(); saveState(); render();
  }

  function strikeBossWithMp() {
    if (state.monarchIndex >= MONARCH_BOSSES.length || state.player.mp < 20) return;
    pushUndo(); state.player.mp -= 20;
    const dmg = 25 + state.player.stats.STR + state.player.stats.INT;
    SystemAudio.bossHit(); damageMonarch(dmg); checkTitles(); saveState(); render();
  }

  function render() {
    const p = state.player;
    SystemAudio.setEnabled(state.soundEnabled);
    SystemAudio.setVoiceEnabled(state.voiceEnabled);

    // Sections & Nav
    document.querySelectorAll('.nav-item').forEach((n) => n.classList.toggle('active', n.dataset.section === state.activeSection));
    document.querySelectorAll('.app-section').forEach((s) => s.classList.toggle('active', s.id === `section-${state.activeSection}`));

    const totalPower = p.level * 100 + Object.values(p.stats).reduce((a, b) => a + b, 0) * 8 + state.ownedGear.length * 120 + state.shadows.length * 150;
    el.headerPower.textContent = totalPower.toLocaleString();
    el.missedDaysBadge.textContent = `${state.missedDaysStreak} / 3 MISSED DAYS`;
    el.undoBtn.disabled = undoStack.length === 0;
    el.headerLevel.textContent = `LV. ${p.level}`;
    el.headerJob.textContent = getJobForLevel(p.level);
    el.headerXpText.textContent = `${p.xp} / ${p.xpToNext} XP`;
    el.headerXpFill.style.width = `${Math.min(100, (p.xp / p.xpToNext) * 100)}%`;
    el.headerStreak.textContent = `${p.streak} DAYS`;
    el.headerGold.textContent = `${p.gold} G`;
    el.soundToggleBtn.textContent = state.soundEnabled ? '🔊 SFX: ON' : '🔇 SFX: OFF';
    el.voiceToggleBtn.textContent = state.voiceEnabled ? '🎙️ VOICE: ON' : '🔇 VOICE: OFF';
    el.penaltyBanner.classList.toggle('hidden', !state.penaltyActive);

    el.statusLevel.textContent = p.level;
    el.statusJob.textContent = getJobForLevel(p.level);
    el.statusTitle.textContent = (TITLES_CATALOG.find((t) => t.id === p.equippedTitle) || TITLES_CATALOG[0]).name;
    el.hpText.textContent = `${p.hp} / ${p.maxHp}`; el.hpFill.style.width = `${(p.hp / p.maxHp) * 100}%`;
    el.mpText.textContent = `${p.mp} / ${p.maxMp}`; el.mpFill.style.width = `${(p.mp / p.maxMp) * 100}%`;
    el.fatigueText.textContent = `${p.fatigue}%`; el.fatigueFill.style.width = `${p.fatigue}%`;
    el.statPoints.textContent = p.statPoints;
    el.chaDialogue.textContent = CHA_LINES[state.chaLineIndex];

    const total = state.quests.length, completed = state.quests.filter((q) => q.completed).length;
    const pct = total === 0 ? 0 : Math.round((completed / total) * 100);
    const dailyRank = pct === 100 && total > 0 ? 'S' : pct >= 80 ? 'A' : pct >= 60 ? 'B' : pct >= 40 ? 'C' : pct >= 20 ? 'D' : 'E';
    el.dailyRankBadge.textContent = `RANK ${dailyRank}`;
    el.dailyRankBadge.className = `rank-badge rank-${dailyRank.toLowerCase()}`;

    el.statsGrid.innerHTML = Object.keys(STAT_META).map((k) => `
      <div class="stat-row">
        <div><span class="stat-name">${k}</span><span class="stat-desc">${STAT_META[k]}</span></div>
        <div class="stat-right"><span class="stat-val">${p.stats[k]}</span><button class="stat-plus-btn" data-stat="${k}" ${p.statPoints <= 0 ? 'disabled' : ''}>+</button></div>
      </div>`).join('');
    el.statsGrid.querySelectorAll('.stat-plus-btn').forEach((b) => b.addEventListener('click', () => allocateStat(b.dataset.stat)));

    el.questProgressLabel.textContent = `OBJECTIVES: ${completed} / ${total} COMPLETED`;
    el.questProgressPct.textContent = `${pct}%`;
    el.questProgressFill.style.width = `${pct}%`;
    el.claimDailyBtn.classList.toggle('hidden', !(total > 0 && completed === total && !state.dailyClaimed));

    document.querySelectorAll('.filter-btn').forEach((b) => b.classList.toggle('active', b.dataset.filter === state.filter));
    const vis = state.quests.filter((q) => state.filter === 'all' ? true : state.filter === 'active' ? !q.completed : q.completed);
    el.questList.innerHTML = vis.length === 0 ? `<li class="empty-state">[ NO QUESTS IN THIS VIEW ]</li>` : vis.map((q) => {
      const rw = RANK_REWARDS[q.rank] || RANK_REWARDS.C;
      return `<li class="quest-item ${q.completed ? 'completed' : ''}"><div class="quest-left"><input type="checkbox" class="quest-checkbox" data-id="${q.id}" ${q.completed ? 'checked' : ''} /><div><div class="quest-title">${escapeHtml(q.title)}</div><div class="quest-meta"><span class="rank-badge rank-${q.rank.toLowerCase()}">${q.rank}-RANK</span><span class="quest-tag">+${rw.xp} XP</span><span class="quest-tag">+${rw.gold} G</span><span class="quest-tag">+1 ${q.category}</span></div></div></div><button class="delete-btn" data-del="${q.id}">✕</button></li>`;
    }).join('');
    el.questList.querySelectorAll('.quest-checkbox').forEach((c) => c.addEventListener('change', () => toggleQuest(c.dataset.id)));
    el.questList.querySelectorAll('.delete-btn').forEach((b) => b.addEventListener('click', () => deleteQuest(b.dataset.del)));

    if (state.monarchIndex >= MONARCH_BOSSES.length) {
      el.monarchArena.innerHTML = `<div class="boss-card"><div class="boss-name">ALL MONARCHS VANQUISHED</div></div>`;
    } else {
      const boss = MONARCH_BOSSES[state.monarchIndex];
      el.monarchArena.innerHTML = `
        <div class="boss-card">
          <div class="boss-top"><div><div class="boss-name">${boss.name.toUpperCase()} — ${boss.title}</div><div class="boss-title">Shadow: ${boss.shadow} | +${boss.xp} XP | +${boss.gold} G</div></div><button id="strike-boss-btn" class="sys-btn danger small">[ SHADOW STRIKE (-20 MP) ]</button></div>
          <div class="vital-label-row"><span>BOSS HP</span><span class="mono">${state.monarchHp} / ${boss.maxHp}</span></div>
          <div class="bar-track"><div class="bar-fill boss-fill" style="width:${Math.round((state.monarchHp / boss.maxHp) * 100)}%"></div></div>
        </div>
        <div class="boss-roster">${MONARCH_BOSSES.map((m, i) => `<div class="boss-mini ${i < state.monarchIndex ? 'defeated' : i === state.monarchIndex ? 'current' : ''}"><strong>${m.name}</strong><br/><span class="card-desc">${i < state.monarchIndex ? `✓ Defeated (${m.shadow})` : i === state.monarchIndex ? '⚔ Active Boss' : 'Locked'}</span></div>`).join('')}</div>`;
      document.getElementById('strike-boss-btn').addEventListener('click', strikeBossWithMp);
    }

    el.suhoPanel.innerHTML = `<div class="suho-grid">${SUHO_TRIALS.map((t) => {
      const passed = state.suhoPassed.includes(t.id);
      return `<div class="suho-card"><div><div class="card-title">${escapeHtml(t.name)}</div><p class="card-desc">${escapeHtml(t.reqText)}</p><p class="card-status">${escapeHtml(t.rewardText)}</p></div><button class="sys-btn small ${passed ? 'secondary' : 'gold-btn'}" data-suho="${t.id}" ${passed ? 'disabled' : ''}>${passed ? '✓ PASSED' : '[ TEST SUHO ]'}</button></div>`;
    }).join('')}</div>`;
    el.suhoPanel.querySelectorAll('[data-suho]').forEach((b) => b.addEventListener('click', () => attemptSuhoTrial(b.dataset.suho)));

    el.arsenalGrid.innerHTML = ARSENAL_ITEMS.map((item) => {
      const owned = item.type === 'gear' && state.ownedGear.includes(item.id);
      return `<div class="reward-card"><div><div class="card-title">${escapeHtml(item.name)}</div><p class="card-desc">${escapeHtml(item.desc)}</p><p class="card-desc gold">${owned ? 'EQUIPPED' : `${item.cost} GOLD`}</p></div><button class="sys-btn small ${owned ? 'secondary' : 'primary'}" data-arsenal="${item.id}" ${owned ? 'disabled' : ''}>${owned ? '✓ OWNED' : '[ BUY ]'}</button></div>`;
    }).join('');
    el.arsenalGrid.querySelectorAll('[data-arsenal]').forEach((b) => b.addEventListener('click', () => buyArsenalItem(b.dataset.arsenal)));

    el.rewardsGrid.innerHTML = state.rewards.map((r) => `<div class="reward-card"><div><div class="card-title">${escapeHtml(r.name)}</div><p class="card-desc gold">${r.cost} GOLD</p></div><button class="sys-btn gold-btn small" data-reward="${r.id}">[ REDEEM ]</button></div>`).join('');
    el.rewardsGrid.querySelectorAll('[data-reward]').forEach((b) => b.addEventListener('click', () => redeemReward(b.dataset.reward)));

    el.shadowsBar.innerHTML = state.shadows.length ? state.shadows.map((s) => `<span class="shadow-badge">⚔ ${escapeHtml(s.toUpperCase())}</span>`).join('') : `<span class="card-desc">No Shadow Soldiers extracted yet.</span>`;
    el.titlesGrid.innerHTML = TITLES_CATALOG.map((t) => {
      const u = p.unlockedTitles.includes(t.id), eq = p.equippedTitle === t.id;
      return `<div class="title-card ${u ? 'unlocked' : 'locked'} ${eq ? 'equipped' : ''}" data-title="${t.id}"><div><div class="card-title">[ ${escapeHtml(t.name)} ]</div><p class="card-desc">${escapeHtml(t.desc)}</p></div><div class="card-status">${eq ? '★ EQUIPPED' : u ? 'CLICK TO EQUIP' : 'LOCKED'}</div></div>`;
    }).join('');
    el.titlesGrid.querySelectorAll('.title-card.unlocked').forEach((c) => c.addEventListener('click', () => equipTitle(c.dataset.title)));

    el.systemLogList.innerHTML = state.logs.map((l) => `<li class="log-entry ${l.type}">[${l.time}] ${escapeHtml(l.text)}</li>`).join('');
  }

  function updateCountdown() {
    const now = new Date(), midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const diff = Math.max(0, midnight - now);
    el.dailyCountdown.textContent = `${String(Math.floor(diff / 3600000)).padStart(2, '0')}:${String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0')}:${String(Math.floor((diff % 60000) / 1000)).padStart(2, '0')}`;
    checkDayRollover();
  }

  checkDayRollover(); render(); updateCountdown();
  setInterval(updateCountdown, 1000);
})();
