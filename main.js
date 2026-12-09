/**
 * 拒否柴警備の情報社会サバイバル
 * 『メタルスラッグ』風ミリタリーHUD × CRTインベーダー防衛試験 全マシマシ版
 */

// ==========================================
// 0. 共通ユーティリティ（シャッフル＆均等分散＆完全順列）
// ==========================================
function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function buildBalancedSlots(count, optionCount = 4) {
    const slots = [];
    const fullSets = Math.floor(count / optionCount);
    const rem = count % optionCount;
    for (let s = 0; s < fullSets; s++) {
        for (let k = 0; k < optionCount; k++) slots.push(k);
    }
    if (rem > 0) {
        const extra = shuffleArray(Array.from({ length: optionCount }, (_, k) => k)).slice(0, rem);
        slots.push(...extra);
    }
    return shuffleArray(slots);
}

function buildBalancedExamOptions(q, targetSlot) {
    const correctText = q.opts[q.ans];
    const distractors = shuffleArray(q.opts.filter((_, idx) => idx !== q.ans));
    const ordered = distractors.slice();
    ordered.splice(targetSlot, 0, correctText);
    return { ordered, ansIdx: targetSlot };
}

// ==========================================
// 1. サウンドエンジン（BGM初期OFF / SE独立ON / メタスラ＆インベーダーSE）
// ==========================================
class ShibaSound {
    constructor() {
        this.ctx = null;
        this.bgmEnabled = false;
        this.seEnabled = true;
        this.currentTrack = null;
        this.bgmTitle = document.getElementById('bgm-title');
        this.bgmMain = document.getElementById('bgm-main');
    }

    initCtx() {
        if (!this.ctx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (Ctx) this.ctx = new Ctx();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
    }

    toggleBgm() {
        this.bgmEnabled = !this.bgmEnabled;
        const btn = document.getElementById('btn-bgm');
        if (btn) {
            btn.textContent = this.bgmEnabled ? '🎵 BGM: ON' : '🎵 BGM: OFF';
            btn.classList.toggle('is-on', this.bgmEnabled);
            btn.setAttribute('aria-pressed', String(this.bgmEnabled));
        }
        if (this.bgmEnabled) this.playBGM(state.currentStage === 0 ? 'title' : 'main');
        else this.stopAllBGM();
    }

    toggleSe() {
        this.seEnabled = !this.seEnabled;
        const btn = document.getElementById('btn-se');
        if (btn) {
            btn.textContent = this.seEnabled ? '🔊 SE: ON' : '🔇 SE: OFF';
            btn.classList.toggle('is-on', this.seEnabled);
            btn.setAttribute('aria-pressed', String(this.seEnabled));
        }
        if (this.seEnabled) this.playClick();
    }

    playBGM(type) {
        if (!this.bgmEnabled) return;
        const target = type === 'title' ? this.bgmTitle : this.bgmMain;
        if (this.currentTrack === type && target && !target.paused) return;
        this.stopAllBGM();
        this.currentTrack = type;
        if (target) {
            target.volume = type === 'title' ? 0.24 : 0.2;
            target.currentTime = 0;
            target.play().catch(() => {});
        }
    }

    stopAllBGM() {
        this.currentTrack = null;
        if (this.bgmTitle) this.bgmTitle.pause();
        if (this.bgmMain) this.bgmMain.pause();
    }

    playTone(freq, duration = 0.12, type = 'square', gainVal = 0.13) {
        if (!this.seEnabled) return;
        this.initCtx();
        if (!this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + duration);
        } catch (e) {}
    }

    playClick() { this.playTone(680, 0.045, 'square', 0.1); }

    playLaserHit() {
        if (!this.seEnabled) return;
        this.initCtx();
        if (!this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(1100, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(180, this.ctx.currentTime + 0.14);
            gain.gain.setValueAtTime(0.14, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.14);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + 0.14);
        } catch (e) {}
        setTimeout(() => this.playTone(880, 0.09, 'triangle', 0.14), 90);
    }

    playUnlock() {
        this.playTone(784, 0.08, 'square', 0.12);
        setTimeout(() => this.playTone(1175, 0.14, 'triangle', 0.16), 70);
    }

    playSuccess() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
            setTimeout(() => this.playTone(f, 0.14, 'square', 0.12), idx * 70);
        });
    }

    playAlert() {
        this.playTone(210, 0.16, 'sawtooth', 0.14);
        setTimeout(() => this.playTone(150, 0.22, 'sawtooth', 0.14), 120);
    }

    playFanfare() {
        const seq = [
            { f: 523.25, t: 0, d: 0.12 },
            { f: 659.25, t: 110, d: 0.12 },
            { f: 783.99, t: 220, d: 0.14 },
            { f: 1046.5, t: 350, d: 0.44 }
        ];
        seq.forEach(n => setTimeout(() => this.playTone(n.f, n.d, 'triangle', 0.18), n.t));
    }
}

const sound = new ShibaSound();

// ==========================================
// 2. アプリ全体状態 ＆ メタスラHUD制御
// ==========================================
const ARMS_TIERS = ['H-FIREWALL', 'S-MASKING', 'F-FILTER', 'L-CRYPTO', 'S-2FA CANNON'];

const state = {
    currentStage: 0,
    completedStages: new Set(),

    // メタスラHUD
    score: 0,
    bombs: 10,
    calloutTimer: null,

    // LAB 1
    l1SelectedPart: null,
    l1Slotted: { basic4: null, idcode: null, sensitive: null, anon: null },
    l1PartsOrder: [],
    l1SlotsOrder: [],
    l1SortDone: false,
    l1QuizIdx: 0,
    l1QuizScore: 0,
    l1QuizLocked: false,
    l1QuizDone: false,
    l1Cleared: false,

    // LAB 2
    l2Masked: new Set(),
    l2MaskDone: false,
    l2QuizIdx: 0,
    l2QuizScore: 0,
    l2QuizLocked: false,
    l2QuizDone: false,
    l2Cleared: false,

    // LAB 3
    l3MailQueue: [],
    l3MailIdx: 0,
    l3MailScore: 0,
    l3MailLocked: false,
    l3MailDone: false,
    l3FilterMode: 'black',
    l3FilterDone: false,
    l3Cleared: false,

    // LAB 4
    l4PwDone: false,
    l4MfaSelected: [],
    l4MfaDone: false,
    l4Cleared: false,

    // EXAM
    examPerfect: false
};

function updateMsHud(showGo = false) {
    const sc = document.getElementById('ms-score-val');
    const crtSc = document.getElementById('crt-score');
    const ar = document.getElementById('ms-arms-val');
    const bm = document.getElementById('ms-bomb-val');
    const pw = document.getElementById('ms-pow-val');
    const go = document.getElementById('ms-go-sign');

    const padScore = String(state.score).padStart(6, '0');
    if (sc) sc.textContent = padScore;
    if (crtSc) crtSc.textContent = padScore;
    const tier = ARMS_TIERS[Math.min(state.completedStages.size, ARMS_TIERS.length - 1)];
    if (ar) ar.textContent = tier;
    if (bm) bm.textContent = String(state.bombs).padStart(2, '0');
    if (pw) pw.textContent = `${state.completedStages.size} / 5`;

    if (go) {
        if (showGo) {
            go.classList.add('go-active');
            go.innerHTML = '<span class="go-arrow">GO! ➔</span>';
        } else {
            go.classList.remove('go-active');
            const label = state.currentStage === 0 ? 'STANDBY' : (state.currentStage === 'clear' ? 'ALL CLEAR' : `STAGE ${state.currentStage}`);
            go.innerHTML = `<span class="go-arrow">${label}</span>`;
        }
    }
}

function showMsCallout(text, isAlert = false) {
    const el = document.getElementById('ms-callout');
    if (!el) return;
    el.textContent = text;
    el.className = `ms-callout show ${isAlert ? 'alert' : ''}`;
    if (state.calloutTimer) clearTimeout(state.calloutTimer);
    state.calloutTimer = setTimeout(() => el.classList.remove('show'), 1600);
}

function addMsScore(pts, msg = '') {
    state.score += pts;
    updateMsHud(false);
    if (msg) showMsCallout(msg, false);
}

function startSurvival() {
    sound.playLaserHit();
    showMsCallout('🪖 MISSION 1 START!!');
    goToStage(1);
}

function goToStage(stageNum) {
    state.currentStage = stageNum;
    document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
    const targetId = stageNum === 0
        ? 'screen-title'
        : (stageNum === 'clear' ? 'screen-clear' : `screen-stage${stageNum}`);
    const target = document.getElementById(targetId);
    if (target) target.classList.add('active');

    updateNav();
    updateMsHud(false);

    if (stageNum === 0) sound.playBGM('title');
    else sound.playBGM('main');

    if (stageNum === 1) initLab1();
    if (stageNum === 2) initLab2();
    if (stageNum === 3) initLab3();
    if (stageNum === 4) initLab4();
    if (stageNum === 5) startExam(false);
    if (stageNum === 'clear') initClear();

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function jumpToStage(num) {
    sound.playClick();
    goToStage(num);
}

function updateNav() {
    for (let i = 1; i <= 5; i++) {
        const el = document.getElementById(`nav-${i}`);
        if (!el) continue;
        el.classList.toggle('active', state.currentStage === i);
        el.classList.toggle('completed', state.completedStages.has(i));
    }
}

// ==========================================
// 3. LAB 1: 個人情報4分類（完全順列）＆ オプトイン/Cookie
// ==========================================
const LAB1_PARTS = [
    { id: 'p_basic4', title: '① 氏名・住所・生年月日・性別', desc: '住民票など本人確認の基礎になる4情報', match: 'basic4' },
    { id: 'p_idcode', title: '② 指紋データ・マイナンバー・旅券番号', desc: '生体特徴や公的番号で個人を識別できる符号', match: 'idcode' },
    { id: 'p_sensitive', title: '③ 病歴・人種・信条・犯罪の経歴', desc: '差別や偏見を防ぐため取得に原則本人同意が必要', match: 'sensitive' },
    { id: 'p_anon', title: '④ 復元できないよう完全加工した統計用データ', desc: '個人を識別不可にし、本人同意なしで第三者提供OK', match: 'anon' }
];

const LAB1_SLOTS = [
    { id: 'basic4', name: '基本四情報', hint: '住民票の4項目' },
    { id: 'idcode', name: '個人識別符号', hint: '生体・マイナンバー' },
    { id: 'sensitive', name: '要配慮個人情報', hint: '特に厳重保護' },
    { id: 'anon', name: '匿名加工情報', hint: '復元不可・提供可' }
];

const LAB1_QUIZZES = [
    {
        text: '利用者が「受け取る」にチェックを入れて事前に同意して初めてメルマガ配信が始まる方式を何という？',
        opts: ['オプトイン方式', 'オプトアウト方式', '仮名加工方式'],
        ans: 0,
        exp: '事前に利用者の許諾（イン）を得てから開始するのが「オプトイン」！配信中に停止を申し出て止めるのが「オプトアウト」ワン！'
    },
    {
        text: 'ECサイト閲覧時に利用者のWebブラウザへ保存され、閲覧履歴の分析やおすすめ商品表示に使われる仕組みはどれ？',
        opts: ['Cookie（クッキー）', 'プライバシーマーク', 'ジオタグ（Exif）'],
        ans: 0,
        exp: 'ブラウザに保存されて履歴分析やログイン維持に使うのが「Cookie」！ブラウザ設定で拒否もできるチュー！'
    }
];

function initLab1() {
    if (state.l1PartsOrder.length === 0 || state.l1SlotsOrder.length === 0) {
        const shuffledSlots = shuffleArray(LAB1_SLOTS);
        let shuffledParts = shuffleArray(LAB1_PARTS);
        for (let attempt = 0; attempt < 40; attempt++) {
            if (!shuffledParts.some((p, i) => p.match === shuffledSlots[i].id)) break;
            shuffledParts = shuffleArray(LAB1_PARTS);
        }
        if (shuffledParts.some((p, i) => p.match === shuffledSlots[i].id)) {
            shuffledParts = shuffledSlots.map((_, i) => {
                const shifted = shuffledSlots[(i + 1) % shuffledSlots.length];
                return LAB1_PARTS.find(p => p.match === shifted.id);
            });
        }
        state.l1SlotsOrder = shuffledSlots;
        state.l1PartsOrder = shuffledParts;
    }
    renderLab1Sort();
    renderLab1Quiz();
    updateLab1Missions();
}

function renderLab1Sort() {
    const pool = document.getElementById('l1-parts-pool');
    const grid = document.getElementById('l1-slots-grid');
    if (!pool || !grid) return;

    pool.innerHTML = '';
    state.l1PartsOrder.forEach(part => {
        const isSlotted = Object.values(state.l1Slotted).includes(part.id);
        const isSel = state.l1SelectedPart === part.id;
        const div = document.createElement('div');
        div.className = `sort-chip ${isSlotted ? 'slotted' : ''} ${isSel ? 'selected' : ''}`;
        div.dataset.partId = part.id;
        div.innerHTML = `<div class="sort-chip-title">${part.title}</div><div class="sort-chip-desc">${part.desc}</div>`;
        div.onclick = () => {
            if (isSlotted || state.l1SortDone) return;
            sound.playClick();
            state.l1SelectedPart = (state.l1SelectedPart === part.id) ? null : part.id;
            renderLab1Sort();
        };
        pool.appendChild(div);
    });

    grid.innerHTML = '';
    state.l1SlotsOrder.forEach(slot => {
        const pid = state.l1Slotted[slot.id];
        const part = LAB1_PARTS.find(p => p.id === pid);
        const card = document.createElement('div');
        card.className = `sort-slot ${state.l1SelectedPart ? 'target' : ''}`;
        card.id = `l1-slot-${slot.id}`;
        card.innerHTML = `
            <div class="slot-head">
                <span class="slot-name">${slot.name}</span>
                <span class="slot-hint">${slot.hint}</span>
            </div>
            <div class="slot-drop ${part ? 'filled' : ''}">${part ? `📦 ${part.title}` : 'ここにカードを配置'}</div>
        `;
        const drop = card.querySelector('.slot-drop');
        if (drop) {
            drop.onclick = () => {
                if (state.l1SortDone) return;
                if (!state.l1SelectedPart) {
                    if (state.l1Slotted[slot.id]) {
                        sound.playClick();
                        state.l1Slotted[slot.id] = null;
                        renderLab1Sort();
                    }
                    return;
                }
                sound.playClick();
                state.l1Slotted[slot.id] = state.l1SelectedPart;
                state.l1SelectedPart = null;
                renderLab1Sort();
            };
        }
        grid.appendChild(card);
    });

    const vBtn = document.getElementById('l1-verify-btn');
    if (vBtn) {
        const allFilled = Object.values(state.l1Slotted).every(v => v !== null);
        vBtn.disabled = !allFilled || state.l1SortDone;
    }
}

function verifyLab1Sort() {
    let allOk = true;
    LAB1_SLOTS.forEach(slot => {
        const pid = state.l1Slotted[slot.id];
        const part = LAB1_PARTS.find(p => p.id === pid);
        const card = document.getElementById(`l1-slot-${slot.id}`);
        if (part && part.match === slot.id) {
            if (card) card.className = 'sort-slot correct';
        } else {
            if (card) card.className = 'sort-slot wrong';
            allOk = false;
        }
    });
    const fb = document.getElementById('l1-sort-feedback');
    if (allOk) {
        state.l1SortDone = true;
        sound.playLaserHit();
        addMsScore(2000, '🎖️ 金庫仕分け完了！ +2000');
        const vBtn = document.getElementById('l1-verify-btn');
        if (vBtn) vBtn.disabled = true;
        if (fb) {
            fb.className = 'inline-fb show ok';
            fb.innerHTML = '✅ <strong>OBJECTIVE ① 達成！</strong> ちなみに名前を記号に変えただけで他情報と照合できる「仮名加工情報」は第三者提供禁止だワン！';
        }
        updateLab1Missions();
    } else {
        sound.playAlert();
        showMsCallout('⚠️ 金庫エラー！再配置せよ！', true);
        if (fb) {
            fb.className = 'inline-fb show ng';
            fb.innerHTML = '❌ <strong>惜しいワン！</strong> 赤い枠のカードをタップして外し、定義を見直して入れ替えよう！';
        }
    }
}

function showOptDemo(mode) {
    sound.playClick();
    ['in', 'out', 'cookie'].forEach(k => {
        const b = document.getElementById(`btn-demo-${k === 'in' ? 'optin' : (k === 'out' ? 'optout' : 'cookie')}`);
        if (b) b.classList.toggle('active', k === mode);
    });
    const box = document.getElementById('l1-demo-desc');
    if (!box) return;
    if (mode === 'in') {
        box.innerHTML = '<strong>オプトイン（事前許諾方式）：</strong>「メルマガを受け取りますか？」に利用者がチェックを入れて<strong>事前に同意</strong>してから初めて配信が始まる方式！';
    } else if (mode === 'out') {
        box.innerHTML = '<strong>オプトアウト（事後拒否方式）：</strong>あらかじめ配信・提供を行い、利用者から<strong>停止の申し出があれば止める</strong>方式！';
    } else {
        box.innerHTML = '<strong>Cookie（クッキー）：</strong>Webサイト訪問時に利用者の<strong>Webブラウザへ保存</strong>される小さなデータ。閲覧履歴の分析やおすすめ表示に利用され、ブラウザ設定で拒否も可能！';
    }
}

function renderLab1Quiz() {
    const q = LAB1_QUIZZES[state.l1QuizIdx];
    const cnt = document.getElementById('l1-q-counter');
    const st = document.getElementById('l1-q-status');
    const txt = document.getElementById('l1-q-text');
    const opts = document.getElementById('l1-q-opts');
    const fb = document.getElementById('l1-q-fb');
    const nxt = document.getElementById('l1-q-next-row');

    if (cnt) cnt.textContent = `チェック ${state.l1QuizIdx + 1} / ${LAB1_QUIZZES.length}`;
    if (st) st.textContent = state.l1QuizDone ? '✅ 2問クリア済み！' : '正しい方を選ぼう！';
    if (!q || !opts) return;

    state.l1QuizLocked = state.l1QuizDone;
    if (txt) txt.textContent = q.text;
    if (fb) { fb.className = 'inline-fb'; fb.innerHTML = ''; }
    if (nxt) nxt.style.display = 'none';
    opts.innerHTML = '';

    const correctTxt = q.opts[q.ans];
    shuffleArray(q.opts).forEach(optTxt => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'qi-btn';
        b.textContent = optTxt;
        b.disabled = state.l1QuizDone;
        b.onclick = () => {
            if (state.l1QuizLocked) return;
            if (optTxt === correctTxt) {
                state.l1QuizLocked = true;
                state.l1QuizScore++;
                sound.playUnlock();
                addMsScore(1000, '💥 HIT! +1000');
                b.classList.add('ok');
                opts.querySelectorAll('button').forEach(x => { x.disabled = true; });
                if (fb) { fb.className = 'inline-fb show ok'; fb.innerHTML = `✅ <strong>正解！</strong> ${q.exp}`; }
                if (state.l1QuizIdx < LAB1_QUIZZES.length - 1) {
                    if (nxt) nxt.style.display = 'flex';
                } else {
                    state.l1QuizDone = true;
                    if (st) st.textContent = '✅ 2問クリア！';
                }
                updateLab1Missions();
            } else {
                sound.playAlert();
                b.classList.add('ng');
                b.disabled = true;
                if (fb) { fb.className = 'inline-fb show ng'; fb.innerHTML = '❌ 惜しいワン！上の方式比較レーダーを見て選び直してみよう！'; }
            }
        };
        opts.appendChild(b);
    });
}

function nextLab1Quiz() {
    sound.playClick();
    state.l1QuizIdx++;
    renderLab1Quiz();
}

function updateLab1Missions() {
    const m1 = document.getElementById('l1-m1');
    const m2 = document.getElementById('l1-m2');
    const sc = document.getElementById('l1-q-score');
    const msg = document.getElementById('l1-footer-msg');
    const nxt = document.getElementById('l1-next-btn');

    if (sc) sc.textContent = state.l1QuizScore;
    if (m1) {
        m1.classList.toggle('done', state.l1SortDone);
        const ic = m1.querySelector('.m-icon');
        if (ic) ic.textContent = state.l1SortDone ? '✅' : '⬜';
    }
    if (m2) {
        m2.classList.toggle('done', state.l1QuizDone);
        const ic = m2.querySelector('.m-icon');
        if (ic) ic.textContent = state.l1QuizDone ? '✅' : '⬜';
    }

    const done = (state.l1SortDone ? 1 : 0) + (state.l1QuizDone ? 1 : 0);
    if (done === 2) {
        if (!state.l1Cleared) {
            state.l1Cleared = true;
            sound.playSuccess();
            showMsCallout('🎖️ MISSION 1 COMPLETE!! GO! →');
        }
        if (msg) msg.innerHTML = '🎉 <strong>MISSION 1 COMPLETE!!</strong> 個人情報の4分類・匿名加工・オプトイン・Cookieを完全防衛！';
        if (nxt) nxt.style.display = 'inline-block';
        state.completedStages.add(1);
        updateNav();
        updateMsHud(true);
    } else if (msg) {
        msg.textContent = `🎯 進捗 (${done} / 2)：${!state.l1SortDone ? 'STEP 1（仕分け鑑定）' : 'STEP 2（残りチェック問題）'}を完了しよう！`;
    }
}

// ==========================================
// 4. LAB 2: SNS特定班防衛マスキング ＋ 肖像権 vs パブリシティ権
// ==========================================
const SPOT_EXPS = {
    gps: '📍 <strong>ジオタグ（Exif位置情報）消去！</strong> スマホ写真の緯度・経度から自宅住所がピンポイントで特定されるのを防いだワン！',
    pole: '⚡ <strong>電柱の住所プレート消去！</strong> 背景の看板・マンホール・電柱番号から特定班に生活圏を割り出されるのを防いだワン！',
    friend: '👧 <strong>友人の顔を保護！</strong> 本人の許可なく顔が写った写真を公開すると「肖像権」の侵害になるワン！',
    idcard: '🪪 <strong>学生証を黒塗り！</strong> 氏名・生年月日・学校名などの基本四情報＋個人情報が流出するのを阻止したワン！',
    med: '💊 <strong>病院の薬袋を消去！</strong> 病歴は「要配慮個人情報」！流出すると重大な不利益・差別につながるため最優先で守るワン！'
};

const LAB2_QUIZZES = [
    {
        text: 'クラスメイトの寝顔を本人の許可なくスマホで撮影し、SNSに公開した場合、主に侵害される権利はどれ？',
        opts: ['肖像権（人格的利益の保護）', 'パブリシティ権（有名人の財産的利益）', '特許権（技術的発明の保護）'],
        ans: 0,
        exp: '一般人を含め、本人の許可なく顔や姿を撮影・公開されない権利が「肖像権」！'
    },
    {
        text: '人気アイドルの写真や名前を無断でプリントしたTシャツを作って販売した場合、経済的価値（顧客吸引力）を侵害するのはどれ？',
        opts: ['パブリシティ権（財産的利益の保護）', '忘れられる権利（検索削除の権利）', '実用新案権（物品構造の保護）'],
        ans: 0,
        exp: '有名人の肖像や氏名が持つ商品販売などの経済的価値を独占する権利が「パブリシティ権」だワン！'
    }
];

function initLab2() {
    renderLab2Quiz();
    updateLab2Missions();
}

function maskSpot(spotKey, btnEl) {
    if (state.l2Masked.has(spotKey)) return;
    state.l2Masked.add(spotKey);
    sound.playLaserHit();
    addMsScore(500, '🍙 THANK YOU!! 危険箇所消去 +500');
    if (btnEl) {
        btnEl.classList.add('masked');
        btnEl.classList.remove('guide-glow');
    }

    const cnt = state.l2Masked.size;
    const risk = Math.max(0, 100 - cnt * 20);
    const badge = document.getElementById('l2-risk-badge');
    const fill = document.getElementById('l2-risk-fill');
    const log = document.getElementById('l2-mask-log');

    if (badge) {
        badge.textContent = risk === 0 ? '特定リスク 0%（安全！）' : `特定リスク ${risk}%`;
        badge.classList.toggle('safe', risk === 0);
    }
    if (fill) fill.style.width = `${risk}%`;
    if (log) {
        log.className = 'inline-fb show ok';
        log.innerHTML = SPOT_EXPS[spotKey] || '';
    }
    if (cnt >= 5) state.l2MaskDone = true;
    updateLab2Missions();
}

function renderLab2Quiz() {
    const q = LAB2_QUIZZES[state.l2QuizIdx];
    const cnt = document.getElementById('l2-q-counter');
    const st = document.getElementById('l2-q-status');
    const txt = document.getElementById('l2-q-text');
    const opts = document.getElementById('l2-q-opts');
    const fb = document.getElementById('l2-q-fb');
    const nxt = document.getElementById('l2-q-next-row');

    if (cnt) cnt.textContent = `判定 ${state.l2QuizIdx + 1} / ${LAB2_QUIZZES.length}`;
    if (st) st.textContent = state.l2QuizDone ? '✅ 2問クリア済み！' : '当てはまる権利を選ぼう！';
    if (!q || !opts) return;

    state.l2QuizLocked = state.l2QuizDone;
    if (txt) txt.textContent = q.text;
    if (fb) { fb.className = 'inline-fb'; fb.innerHTML = ''; }
    if (nxt) nxt.style.display = 'none';
    opts.innerHTML = '';

    const correctTxt = q.opts[q.ans];
    shuffleArray(q.opts).forEach(optTxt => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'qi-btn';
        b.textContent = optTxt;
        b.disabled = state.l2QuizDone;
        b.onclick = () => {
            if (state.l2QuizLocked) return;
            if (optTxt === correctTxt) {
                state.l2QuizLocked = true;
                state.l2QuizScore++;
                sound.playUnlock();
                addMsScore(1000, '💥 RIGHT GUARD! +1000');
                b.classList.add('ok');
                opts.querySelectorAll('button').forEach(x => { x.disabled = true; });
                if (fb) { fb.className = 'inline-fb show ok'; fb.innerHTML = `✅ <strong>正解！</strong> ${q.exp}`; }
                if (state.l2QuizIdx < LAB2_QUIZZES.length - 1) {
                    if (nxt) nxt.style.display = 'flex';
                } else {
                    state.l2QuizDone = true;
                    if (st) st.textContent = '✅ 2問クリア！';
                }
                updateLab2Missions();
            } else {
                sound.playAlert();
                b.classList.add('ng');
                b.disabled = true;
                if (fb) { fb.className = 'inline-fb show ng'; fb.innerHTML = '❌ 惜しいワン！上の「人格的利益 vs 財産的利益」を見比べて選び直そう！'; }
            }
        };
        opts.appendChild(b);
    });
}

function nextLab2Quiz() {
    sound.playClick();
    state.l2QuizIdx++;
    renderLab2Quiz();
}

function updateLab2Missions() {
    const m1 = document.getElementById('l2-m1');
    const m2 = document.getElementById('l2-m2');
    const mc = document.getElementById('l2-mask-count');
    const qs = document.getElementById('l2-q-score');
    const msg = document.getElementById('l2-footer-msg');
    const nxt = document.getElementById('l2-next-btn');

    if (mc) mc.textContent = state.l2Masked.size;
    if (qs) qs.textContent = state.l2QuizScore;
    if (m1) {
        m1.classList.toggle('done', state.l2MaskDone);
        const ic = m1.querySelector('.m-icon');
        if (ic) ic.textContent = state.l2MaskDone ? '✅' : '⬜';
    }
    if (m2) {
        m2.classList.toggle('done', state.l2QuizDone);
        const ic = m2.querySelector('.m-icon');
        if (ic) ic.textContent = state.l2QuizDone ? '✅' : '⬜';
    }

    const done = (state.l2MaskDone ? 1 : 0) + (state.l2QuizDone ? 1 : 0);
    if (done === 2) {
        if (!state.l2Cleared) {
            state.l2Cleared = true;
            sound.playSuccess();
            showMsCallout('🎖️ MISSION 2 COMPLETE!! GO! →');
        }
        if (msg) msg.innerHTML = '🎉 <strong>MISSION 2 COMPLETE!!</strong> おにぎりくん救出成功！ジオタグ＆肖像権を鉄壁ガード！';
        if (nxt) nxt.style.display = 'inline-block';
        state.completedStages.add(2);
        updateNav();
        updateMsHud(true);
    } else if (msg) {
        msg.textContent = `🎯 進捗 (${done} / 2)：${!state.l2MaskDone ? `危険箇所マスキング（残り ${5 - state.l2Masked.size} か所）` : 'STEP 2（権利判定）'}を完了しよう！`;
    }
}

// ==========================================
// 5. LAB 3: フィッシング詐欺鑑定 ＆ フィルタリング実験
// ==========================================
const MAIL_CASES = [
    {
        id: 'phishing',
        sender: '差出人：LL銀行セキュリティ <alert@ll-bank-verify.xyz>',
        subject: '【緊急】口座を一時凍結しました！1時間以内に暗証番号を再入力してください',
        body: '不正利用を検知しました。下記リンクからID・パスワード・暗証番号を入力しないと口座が永久停止されます。',
        url: 'http://ll-bank-login-check.xyz/auth',
        isScam: true,
        exp: '典型的な「フィッシング詐欺」！偽URLへ誘導して口座・ID・PWを盗む手口。リンクは押さず公式アプリや公式ブックマークから確認するのが鉄則ワン！'
    },
    {
        id: 'oneclick',
        sender: 'ポップアップ警告画面',
        subject: '【登録完了】動画視聴契約が成立しました！本日中に99,800円お振込みください',
        body: 'リンクを1回クリックしたことで正式契約が成立しました。IPアドレスを記録済みです。直ちに下記へ連絡してください。',
        url: 'http://free-video-99800.example/pay',
        isScam: true,
        exp: '「ワンクリック詐欺」！1回押しただけでは契約不成立！絶対に連絡せず画面を閉じて無視（不安なら消費生活センターへ相談）が正解！'
    },
    {
        id: 'safe_action',
        sender: 'シバ警備長の模範対応ログ',
        subject: '「宅配便の不在通知SMS」が届いたときの対処手順',
        body: 'SMS内の怪しい短縮URLは一切タップせず、自分でブックマークしている宅配会社の「公式アプリ」を開いて配達状況を確認した！',
        url: '（リンクは開かず公式アプリから直接確認）',
        isScam: false,
        exp: '100点満点の「安全な対処」！SMSやメールのリンクから飛ばず、公式サイト・公式アプリから確認することでフィッシング被害を完全に防げるワン！'
    }
];

const FILTER_SITES = [
    { name: '🏫 高校公式サイト', type: 'safe', desc: '安全リスト登録済' },
    { name: '📚 情報I学習動画', type: 'safe', desc: '安全リスト登録済' },
    { name: '☠️ 既知の詐欺サイト', type: 'bad', desc: '危険リスト登録済' },
    { name: '❓ 未分類の新規サイト', type: 'unknown', desc: 'どちらにも未登録' }
];

function initLab3() {
    if (state.l3MailQueue.length === 0) state.l3MailQueue = shuffleArray(MAIL_CASES);
    renderMailCase();
    renderFilterSites();
    renderFilterQuiz();
    updateLab3Missions();
}

function renderMailCase() {
    const c = state.l3MailQueue[state.l3MailIdx];
    const cnt = document.getElementById('l3-mail-counter');
    const snd = document.getElementById('l3-mail-sender');
    const sbj = document.getElementById('l3-mail-subject');
    const bdy = document.getElementById('l3-mail-body');
    const url = document.getElementById('l3-mail-url');
    const fb = document.getElementById('l3-mail-fb');
    const nxt = document.getElementById('l3-mail-next-row');
    const bScam = document.getElementById('btn-l3-scam');
    const bSafe = document.getElementById('btn-l3-safe');

    if (cnt) cnt.textContent = `通知 ${state.l3MailIdx + 1} / ${state.l3MailQueue.length}`;
    if (!c) return;
    state.l3MailLocked = state.l3MailDone;

    if (snd) snd.textContent = c.sender;
    if (sbj) sbj.textContent = c.subject;
    if (bdy) bdy.textContent = c.body;
    if (url) url.textContent = c.url;
    if (fb) { fb.className = 'inline-fb'; fb.innerHTML = ''; }
    if (nxt) nxt.style.display = 'none';
    if (bScam) bScam.disabled = state.l3MailDone;
    if (bSafe) bSafe.disabled = state.l3MailDone;
}

function answerMailCase(userSaysScam) {
    if (state.l3MailLocked || state.l3MailDone) return;
    const c = state.l3MailQueue[state.l3MailIdx];
    if (!c) return;
    const fb = document.getElementById('l3-mail-fb');
    const nxt = document.getElementById('l3-mail-next-row');
    const bScam = document.getElementById('btn-l3-scam');
    const bSafe = document.getElementById('btn-l3-safe');

    if (userSaysScam === c.isScam) {
        state.l3MailLocked = true;
        state.l3MailScore++;
        sound.playLaserHit();
        addMsScore(1200, '💥 詐欺迎撃成功！ +1200');
        if (bScam) bScam.disabled = true;
        if (bSafe) bSafe.disabled = true;
        if (fb) { fb.className = 'inline-fb show ok'; fb.innerHTML = `✅ <strong>鑑定正解！</strong> ${c.exp}`; }
        if (state.l3MailIdx < state.l3MailQueue.length - 1) {
            if (nxt) nxt.style.display = 'flex';
        } else {
            state.l3MailDone = true;
        }
        updateLab3Missions();
    } else {
        sound.playAlert();
        if (state.bombs > 0) state.bombs--;
        updateMsHud(false);
        showMsCallout('⚠️ 誤射！URLをよく確認せよ！', true);
        if (userSaysScam && bScam) bScam.disabled = true;
        if (!userSaysScam && bSafe) bSafe.disabled = true;
        if (fb) { fb.className = 'inline-fb show ng'; fb.innerHTML = '❌ <strong>待ったワン！</strong> URLや公式アプリから確認しているかをよく見て判定しよう！'; }
    }
}

function nextMailCase() {
    sound.playClick();
    state.l3MailIdx++;
    renderMailCase();
}

function setFilterMode(mode) {
    sound.playClick();
    state.l3FilterMode = mode;
    const bBlack = document.getElementById('btn-flt-black');
    const bWhite = document.getElementById('btn-flt-white');
    if (bBlack) bBlack.classList.toggle('active', mode === 'black');
    if (bWhite) {
        bWhite.classList.toggle('active', mode === 'white');
        bWhite.classList.remove('guide-glow');
    }
    renderFilterSites();
}

function renderFilterSites() {
    const grid = document.getElementById('l3-sites-grid');
    if (!grid) return;
    grid.innerHTML = '';
    FILTER_SITES.forEach(s => {
        const allowed = state.l3FilterMode === 'black' ? (s.type !== 'bad') : (s.type === 'safe');
        const div = document.createElement('div');
        div.className = `site-card ${allowed ? 'allow' : 'block'}`;
        div.innerHTML = `
            <div>${s.name}</div>
            <small>${s.desc}</small><br>
            <span class="site-status">${allowed ? '🟢 閲覧OK' : '🔴 ブロック！'}</span>
        `;
        grid.appendChild(div);
    });
}

function renderFilterQuiz() {
    const opts = document.getElementById('l3-flt-opts');
    const fb = document.getElementById('l3-flt-fb');
    if (!opts || opts.children.length > 0) return;

    const correctTxt = 'ホワイトリスト方式（安全と確認されたサイトのみ許可し、未分類サイトも自動遮断）';
    const items = shuffleArray([
        correctTxt,
        'ブラックリスト方式（危険リストにあるサイトだけ遮断し、未分類サイトは通してしまう）'
    ]);

    items.forEach(txt => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'qi-btn';
        b.textContent = txt;
        b.onclick = () => {
            if (state.l3FilterDone) return;
            if (txt === correctTxt) {
                state.l3FilterDone = true;
                sound.playUnlock();
                addMsScore(1500, '🛡️ FILTER LOCK! +1500');
                b.classList.add('ok');
                opts.querySelectorAll('button').forEach(x => { x.disabled = true; });
                if (fb) {
                    fb.className = 'inline-fb show ok';
                    fb.innerHTML = '✅ <strong>OBJECTIVE ② 達成！</strong> ホワイトリスト方式は未分類の新規危険サイトもブロックでき安全性が高いワン！';
                }
                updateLab3Missions();
            } else {
                sound.playAlert();
                b.classList.add('ng');
                b.disabled = true;
                if (fb) {
                    fb.className = 'inline-fb show ng';
                    fb.innerHTML = '❌ 惜しいワン！上の「⬜ ホワイトリスト方式」ボタンを押して、「❓ 未分類の新規サイト」の変化を見比べよう！';
                }
            }
        };
        opts.appendChild(b);
    });
}

function updateLab3Missions() {
    const m1 = document.getElementById('l3-m1');
    const m2 = document.getElementById('l3-m2');
    const sc = document.getElementById('l3-mail-score');
    const msg = document.getElementById('l3-footer-msg');
    const nxt = document.getElementById('l3-next-btn');

    if (sc) sc.textContent = state.l3MailScore;
    if (m1) {
        m1.classList.toggle('done', state.l3MailDone);
        const ic = m1.querySelector('.m-icon');
        if (ic) ic.textContent = state.l3MailDone ? '✅' : '⬜';
    }
    if (m2) {
        m2.classList.toggle('done', state.l3FilterDone);
        const ic = m2.querySelector('.m-icon');
        if (ic) ic.textContent = state.l3FilterDone ? '✅' : '⬜';
    }

    const done = (state.l3MailDone ? 1 : 0) + (state.l3FilterDone ? 1 : 0);
    if (done === 2) {
        if (!state.l3Cleared) {
            state.l3Cleared = true;
            sound.playSuccess();
            showMsCallout('🎖️ MISSION 3 COMPLETE!! GO! →');
        }
        if (msg) msg.innerHTML = '🎉 <strong>MISSION 3 COMPLETE!!</strong> フィッシング詐欺迎撃＆ホワイトリスト方式を完全習得！';
        if (nxt) nxt.style.display = 'inline-block';
        state.completedStages.add(3);
        updateNav();
        updateMsHud(true);
    } else if (msg) {
        msg.textContent = `🎯 進捗 (${done} / 2)：${!state.l3MailDone ? `通知鑑定（残り ${3 - state.l3MailScore} 件）` : 'STEP 2（フィルタリング確認クイズ）'}を完了しよう！`;
    }
}

// ==========================================
// 6. LAB 4: パスワード強度＆総当たり解読時間シミュレータ ＋ 二要素認証
// ==========================================
const MFA_META = {
    pw: { label: 'パスワード', factor: 'knowledge', factorName: '知識要素' },
    secret: { label: '秘密の質問', factor: 'knowledge', factorName: '知識要素' },
    otp: { label: 'ワンタイムPW', factor: 'possession', factorName: '所有物要素' },
    bio: { label: '指紋・顔認証', factor: 'biometric', factorName: '生体要素' }
};

function initLab4() {
    const inp = document.getElementById('l4-pw-input');
    if (inp) evaluatePassword(inp.value);
    updateMfaCardsUI();
    updateLab4Missions();
}

function applyPwPreset(val) {
    sound.playClick();
    const inp = document.getElementById('l4-pw-input');
    if (inp) inp.value = val;
    evaluatePassword(val);
}

function estimateCrackTimeText(val) {
    if (!val) return '0秒（未入力）';
    let pool = 0;
    if (/[0-9]/.test(val)) pool += 10;
    if (/[a-z]/.test(val)) pool += 26;
    if (/[A-Z]/.test(val)) pool += 26;
    if (/[^A-Za-z0-9]/.test(val)) pool += 32;
    if (pool === 0) pool = 10;
    // 10億回/秒の総当たり攻撃での平均時間（全通りの半分）
    const combos = Math.pow(pool, val.length);
    const sec = (combos / 2) / 1e9;
    if (sec < 1) return `${Math.max(0.001, sec).toFixed(3)} 秒（瞬殺！）`;
    if (sec < 60) return `約 ${Math.round(sec)} 秒（超危険！）`;
    if (sec < 3600) return `約 ${Math.round(sec / 60)} 分（危険！）`;
    if (sec < 86400) return `約 ${Math.round(sec / 3600)} 時間（やや危険）`;
    if (sec < 86400 * 365) return `約 ${Math.round(sec / 86400)} 日`;
    const years = sec / (86400 * 365);
    if (years < 10000) return `約 ${Math.round(years).toLocaleString()} 年`;
    if (years < 1e8) return `約 ${Math.round(years / 10000).toLocaleString()} 万年（鉄壁！）`;
    return `約 1億年以上（解読不能レベル！）`;
}

function evaluatePassword(val) {
    const checks = [
        { ok: val.length >= 10, label: '10文字以上' },
        { ok: /[A-Z]/.test(val), label: '英大文字' },
        { ok: /[a-z]/.test(val), label: '英小文字' },
        { ok: /[0-9]/.test(val), label: '数字' },
        { ok: /[^A-Za-z0-9]/.test(val), label: '記号(!@_等)' }
    ];
    const passCount = checks.filter(c => c.ok).length;
    const pct = passCount * 20;

    const ckBox = document.getElementById('l4-pw-checks');
    if (ckBox) {
        ckBox.innerHTML = checks.map(c => `<span class="pw-ck ${c.ok ? 'pass' : ''}">${c.ok ? '✅' : '⬜'} ${c.label}</span>`).join('');
    }
    const bar = document.getElementById('l4-pw-bar');
    const badge = document.getElementById('l4-pw-badge');
    const crack = document.getElementById('l4-pw-crack');
    const timeEl = document.getElementById('l4-crack-time');

    if (timeEl) {
        timeEl.textContent = estimateCrackTimeText(val);
        timeEl.style.color = pct === 100 ? '#4ADE80' : (pct >= 60 ? '#FACC15' : '#F87171');
    }
    if (bar) {
        bar.style.width = `${Math.max(10, pct)}%`;
        bar.style.background = pct === 100 ? '#22C55E' : (pct >= 60 ? '#F59E0B' : '#EF4444');
    }
    if (badge) {
        badge.className = `pw-badge ${pct === 100 ? 'strong' : (pct >= 60 ? 'mid' : 'weak')}`;
        badge.textContent = pct === 100 ? '鉄壁：100%！' : (pct >= 60 ? `やや弱い：${pct}%` : `危険：${pct}%`);
    }
    if (crack) {
        if (pct === 100) {
            crack.className = 'inline-fb show ok';
            crack.innerHTML = '🛡️ <strong>OBJECTIVE ① 達成！</strong> 英大小・数字・記号混在10文字以上で総当たり攻撃を無効化！「使い回さない」のも鉄則ワン！';
            if (!state.l4PwDone) {
                state.l4PwDone = true;
                sound.playUnlock();
                addMsScore(1500, '🛡️ HEAVY PASSWORD EQUIPPED! +1500');
                const btnS = document.getElementById('btn-pw-strong');
                if (btnS) btnS.classList.remove('guide-glow');
                updateLab4Missions();
            }
        } else if (/^\d+$/.test(val)) {
            crack.className = 'inline-fb show ng';
            crack.innerHTML = '🚨 <strong>超危険！</strong> 生年月日や数字だけのパスワードは0.1秒未満で突破されるワン！';
        } else {
            crack.className = 'inline-fb show info';
            crack.innerHTML = '⚠️ まだ条件が足りないワン！英大小・数字・記号をすべて混ぜて10文字以上にしよう！（お試し弾ボタンもOK）';
        }
    }
}

function toggleMfaCard(id) {
    if (state.l4MfaDone) return;
    sound.playClick();
    const idx = state.l4MfaSelected.indexOf(id);
    if (idx >= 0) {
        state.l4MfaSelected.splice(idx, 1);
    } else {
        if (state.l4MfaSelected.length >= 2) state.l4MfaSelected.shift();
        state.l4MfaSelected.push(id);
    }
    updateMfaCardsUI();
}

function updateMfaCardsUI() {
    document.querySelectorAll('#l4-mfa-grid .mfa-card').forEach(btn => {
        const id = btn.dataset.id;
        btn.classList.toggle('selected', state.l4MfaSelected.includes(id));
    });
    const vBtn = document.getElementById('l4-mfa-verify-btn');
    if (vBtn) vBtn.disabled = state.l4MfaSelected.length !== 2 || state.l4MfaDone;
}

function verifyMfaCombo() {
    if (state.l4MfaSelected.length !== 2) return;
    const a = MFA_META[state.l4MfaSelected[0]];
    const b = MFA_META[state.l4MfaSelected[1]];
    const fb = document.getElementById('l4-mfa-fb');
    if (!a || !b || !fb) return;

    if (a.factor === b.factor) {
        sound.playAlert();
        showMsCallout('🚨 共通テストの罠！同要素は二要素ではない！', true);
        fb.className = 'inline-fb show ng';
        fb.innerHTML = `🚨 <strong>ブブー！共通テストの罠にハマったワン！</strong> 「${a.label}」と「${b.label}」は両方とも<strong>【${a.factorName}】</strong>なので二段階認証だが<strong>「二要素認証」ではない</strong>！異なる2要素を選び直そう！`;
    } else {
        state.l4MfaDone = true;
        sound.playLaserHit();
        addMsScore(2000, '🔓 TRUE 2FA LOCKED! +2000');
        document.querySelectorAll('#l4-mfa-grid .mfa-card').forEach(c => c.classList.remove('guide-glow'));
        const vBtn = document.getElementById('l4-mfa-verify-btn');
        if (vBtn) vBtn.disabled = true;
        fb.className = 'inline-fb show ok';
        fb.innerHTML = `🔓 <strong>OBJECTIVE ② 達成！真の二要素認証ロック完成！</strong> 【${a.factorName}：${a.label}】＋【${b.factorName}：${b.label}】の異なる2要素で鉄壁ガードだワン！`;
        updateLab4Missions();
    }
}

function updateLab4Missions() {
    const m1 = document.getElementById('l4-m1');
    const m2 = document.getElementById('l4-m2');
    const msg = document.getElementById('l4-footer-msg');
    const nxt = document.getElementById('l4-next-btn');

    if (m1) {
        m1.classList.toggle('done', state.l4PwDone);
        const ic = m1.querySelector('.m-icon');
        if (ic) ic.textContent = state.l4PwDone ? '✅' : '⬜';
    }
    if (m2) {
        m2.classList.toggle('done', state.l4MfaDone);
        const ic = m2.querySelector('.m-icon');
        if (ic) ic.textContent = state.l4MfaDone ? '✅' : '⬜';
    }

    const done = (state.l4PwDone ? 1 : 0) + (state.l4MfaDone ? 1 : 0);
    if (done === 2) {
        if (!state.l4Cleared) {
            state.l4Cleared = true;
            sound.playSuccess();
            showMsCallout('🎖️ MISSION 4 COMPLETE!! FINAL WAVE →');
        }
        if (msg) msg.innerHTML = '🎉 <strong>MISSION 4 COMPLETE!!</strong> 最強PW＆二要素認証を完全装備！いざ FINAL WAVE（CRT昇進試験）へ！';
        if (nxt) nxt.style.display = 'inline-block';
        state.completedStages.add(4);
        updateNav();
        updateMsHud(true);
    } else if (msg) {
        msg.textContent = `🎯 進捗 (${done} / 2)：${!state.l4PwDone ? 'STEP 1（強度100%パスワード）' : 'STEP 2（異なる2要素ロック）'}を完了しよう！`;
    }
}

// ==========================================
// 7. FINAL WAVE (STAGE 5): CRTインベーダー防衛試験8問（均等シャッフル＋誤答再出撃）
// ==========================================
const INVADER_SPRITES = ['👾', '🐙', '🛸', '🕷️', '🤖', '🎣', '🔐', '☠️'];

const EXAM_QUESTIONS = [
    {
        tag: '基本四情報・個人識別符号・要配慮個人情報（2025共テ模試型・p.18）',
        text: '個人情報保護法における個人情報の分類に関する記述として、最も適切なものはどれか。',
        opts: [
            'マイナンバーや指紋データは「個人識別符号」、病歴や信条は「要配慮個人情報」に当たる。',
            'マイナンバー（個人番号）は基本四情報に含まれ、性別や生年月日は要配慮個人情報に当たる。',
            '指紋や顔認識データなどの生体情報は文字データではないため、個人情報保護法の対象外である。',
            '病歴や犯罪の経歴などの要配慮個人情報は、本人の同意なしに誰でも自由に収集・公開できる。'
        ],
        ans: 0,
        exp: '2025第2回共テ模試の頻出型！基本四情報は「氏名・住所・生年月日・性別」。マイナンバーや生体データは「個人識別符号」、病歴・人種・信条・犯罪歴は「要配慮個人情報」だワン！'
    },
    {
        tag: '個人情報保護法と利用目的・第三者提供（2025追試型・p.18）',
        text: '個人情報取扱事業者が顧客から収集した個人情報を取り扱う際のルールとして、個人情報保護法に照らして最も適切なものはどれか。',
        opts: [
            '利用目的を明示して範囲内で扱い、本人同意なく第三者提供してはならない。',
            '一度会員登録すれば、目的を変更して他社へ本人同意なしで名簿を販売できる。',
            '保護だけを目的としており、社会や経済での適正な活用は一切認めていない。',
            '利用目的（プライバシーポリシー）は事業者の判断で一切公開しなくてもよい。'
        ],
        ans: 0,
        exp: '個人情報保護法は「保護と適正活用の両立」を図りつつ、利用目的外の利用や本人同意なき第三者提供を原則禁止しているワン！'
    },
    {
        tag: '匿名加工情報 vs 仮名加工情報（p.20）',
        text: '個人情報を加工した「匿名加工情報」と「仮名加工情報」の扱いに関する記述として、正しいものはどれか。',
        opts: [
            '復元不可の匿名加工情報は本人同意なく第三者提供でき、仮名加工情報は禁止される。',
            '仮名加工情報は名前を記号に変えてあるため、本人同意なしで他社へ自由に提供できる。',
            '匿名加工情報は元の個人情報へ簡単に復元できるため、第三者提供は禁止される。',
            '匿名加工情報と仮名加工情報はまったく同じ意味であり、どちらも提供できない。'
        ],
        ans: 0,
        exp: '復元不可な「匿名加工情報」は本人同意なしで第三者提供OK、他情報との照合で識別可能な「仮名加工情報」は社内分析向けで第三者提供は禁止ワン！'
    },
    {
        tag: '肖像権 vs パブリシティ権（2025プレ共テ型・p.19）',
        text: 'プライバシー・肖像権・パブリシティ権に関する説明として、最も適切なものはどれか。',
        opts: [
            '肖像権は人格的利益を守り、パブリシティ権は有名人の財産的利益を守る権利である。',
            '芸能人や有名人は広く知られているため、肖像権もパブリシティ権も認められない。',
            '自作したオリジナル漫画キャラの無断転載で保護される権利は「肖像権」である。',
            'プライバシーの権利は日本の個人情報保護法の条文にすべて詳細に明文化されている。'
        ],
        ans: 0,
        exp: '2025プレ共テの引っかけに注意！創作キャラには「肖像権」ではなく「著作権」！肖像権＝人の人格的利益、パブリシティ権＝有名人の財産的利益！'
    },
    {
        tag: 'ジオタグ・Cookie・オプトイン／オプトアウト（p.19, p.21）',
        text: 'SNS写真の位置情報やWebブラウザの仕組み、情報提供の同意方式に関する記述として、正しいものはどれか。',
        opts: [
            '写真の位置情報を「ジオタグ」、事前許諾で配信を始める方式を「オプトイン」という。',
            '写真に付加される位置情報を「Cookie」、ブラウザの閲覧履歴データを「ジオタグ」という。',
            '利用者から停止の申し出があるまで配信を続け、申し出で止める方式を「オプトイン」という。',
            'Cookieはサーバ側だけに保存されるため、利用者のWebブラウザ設定で拒否することはできない。'
        ],
        ans: 0,
        exp: 'ジオタグ＝写真の位置情報、Cookie＝ブラウザ保存データ（設定で拒否可）、オプトイン＝事前許諾、オプトアウト＝事後停止！'
    },
    {
        tag: 'フィッシング詐欺 × 不正アクセス禁止法（2026追試＆2025プレ共テ型・p.22）',
        text: '実在の企業を装ったメールで偽サイトへ誘導しアカウント情報を盗み取る手口と、盗んだ他人のID・パスワードを使って勝手にWebサービスへログインする行為が違反する法律の正しい組み合わせはどれか。',
        opts: [
            '手口：フィッシング詐欺 ／ 法律：不正アクセス禁止法（善意でも違反）',
            '手口：フィルタリング方式 ／ 法律：個人情報保護法（悪意がある場合のみ）',
            '手口：テキストマイニング ／ 法律：著作権法（無断複製の禁止に該当）',
            '手口：フィッシング詐欺 ／ 法律：不正アクセス禁止法（悪口を書かなければ適法）'
        ],
        ans: 0,
        exp: '2026共通テスト追試験＆2025プレ共テの鉄板問題！偽メールで盗むのが「フィッシング詐欺」、他人のID・PWで無断ログインする行為自体が内容に関係なく「不正アクセス禁止法違反」だワン！'
    },
    {
        tag: '二要素認証 vs 二段階認証（2025追試＆2025プレ共テ型・p.23）',
        text: 'ログイン認証における「知識」「所有物」「生体」の3要素と多要素認証に関する記述として、最も適切なものはどれか。',
        opts: [
            'パスワードとワンタイムPWは二要素認証だが、秘密の質問との併用は二要素ではない。',
            'パスワードと「秘密の質問」を2回に分けて入力すれば、必ず「二要素認証」に該当する。',
            '指紋認証や虹彩認証は本人の手元にある端末を使うため「所有物認証」に分類されている。',
            'ワンタイムパスワードは毎回同じ固定番号を使い回すことで、なりすましの安全性を高めている。'
        ],
        ans: 0,
        exp: '2025追試＆2025プレ共テで連発された超頻出ポイント！「パスワード＋秘密の質問」は知識×知識なので二段階認証だが二要素認証ではない！'
    },
    {
        tag: 'ソーシャルエンジニアリング ＆ フィルタリング（p.23）',
        text: '人間の心理的な隙や行動のミスにつけ込んでパスワード等を盗み出す手法と、健全なWebサイトのみをリスト化してそれ以外を遮断するフィルタリング方式の組み合わせとして正しいものはどれか。',
        opts: [
            '手法：ソーシャルエンジニアリング ／ 方式：ホワイトリスト方式',
            '手法：マルウェア・ランサムウェア ／ 方式：ブラックリスト方式',
            '手法：ソーシャルエンジニアリング ／ 方式：ブラックリスト方式',
            '手法：ワンクリック高額請求詐欺 ／ 方式：ホワイトリスト方式'
        ],
        ans: 0,
        exp: '人間の隙を突くのが「ソーシャルエンジニアリング」！安全なサイトのみ許可するのが「ホワイトリスト方式」、危険なサイトを一覧化して遮断するのが「ブラックリスト方式」だワン！'
    }
];

const examState = {
    queue: [],
    ansSlots: [],
    pos: 0,
    wrongSet: new Set(),
    destroyedSet: new Set(),
    correctInRun: 0,
    locked: false
};

function renderCrtInvaders(statusMsg = '') {
    const row = document.getElementById('crt-invaders-row');
    const stEl = document.getElementById('crt-status-msg');
    if (row) {
        row.innerHTML = '';
        const currentQIdx = examState.queue[examState.pos];
        EXAM_QUESTIONS.forEach((_, idx) => {
            const destroyed = examState.destroyedSet.has(idx);
            const missed = examState.wrongSet.has(idx) && !destroyed;
            const active = (idx === currentQIdx && examState.pos < examState.queue.length);
            const cell = document.createElement('div');
            cell.className = `invader-cell ${destroyed ? 'destroyed' : ''} ${missed ? 'missed' : ''} ${active ? 'active' : ''}`;
            cell.innerHTML = `<span class="inv-sprite">${destroyed ? '💥' : INVADER_SPRITES[idx]}</span><span class="inv-num">${destroyed ? 'DOWN' : `W${idx + 1}`}</span>`;
            row.appendChild(cell);
        });
    }
    if (stEl && statusMsg) stEl.textContent = statusMsg;
}

function startExam(retryOnly = false) {
    examState.queue = retryOnly
        ? Array.from(examState.wrongSet).sort((a, b) => a - b)
        : EXAM_QUESTIONS.map((_, i) => i);
    examState.ansSlots = buildBalancedSlots(examState.queue.length, 4);
    examState.pos = 0;
    examState.correctInRun = 0;
    if (!retryOnly) {
        examState.wrongSet.clear();
        examState.destroyedSet.clear();
    }

    const modeDesc = document.getElementById('exam-mode-desc');
    if (modeDesc) {
        modeDesc.textContent = retryOnly
            ? `🔁 残存インベーダー再出撃モード（残り ${examState.queue.length} 体）！全機撃墜するワン！`
            : '迫りくるサイバー脅威インベーダー8体を正解レーザーで全機撃墜せよ！間違えた問題だけ再出撃できるワン！';
    }
    const qA = document.getElementById('exam-question-area');
    const sA = document.getElementById('exam-summary-area');
    if (qA) qA.style.display = 'block';
    if (sA) sA.style.display = 'none';
    renderExamQ();
}

function renderExamQ() {
    const qIdx = examState.queue[examState.pos];
    const q = EXAM_QUESTIONS[qIdx];
    if (!q) return;
    examState.locked = false;
    renderCrtInvaders(`TARGET LOCKED: INVADER #${qIdx + 1}`);

    const progEl = document.getElementById('exam-progress-text');
    const scoreEl = document.getElementById('exam-score-text');
    const tagEl = document.getElementById('exam-q-tag');
    const textEl = document.getElementById('exam-q-text');
    const fbEl = document.getElementById('exam-q-feedback');
    const nextRow = document.getElementById('exam-next-row');
    const optsEl = document.getElementById('exam-q-opts');

    if (progEl) progEl.textContent = `WAVE ${examState.pos + 1} / ${examState.queue.length}`;
    if (scoreEl) scoreEl.textContent = `撃墜数：${examState.correctInRun} / ${examState.queue.length}`;
    if (tagEl) tagEl.textContent = `Q${qIdx + 1}：${q.tag}`;
    if (textEl) textEl.textContent = q.text;
    if (fbEl) { fbEl.className = 'exam-feedback-box'; fbEl.innerHTML = ''; }
    if (nextRow) nextRow.style.display = 'none';
    if (!optsEl) return;
    optsEl.innerHTML = '';

    const targetSlot = examState.ansSlots[examState.pos] ?? Math.floor(Math.random() * q.opts.length);
    const { ordered, ansIdx } = buildBalancedExamOptions(q, targetSlot);

    ordered.forEach((txt, oIdx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'exam-opt-btn';
        b.textContent = `${oIdx + 1}. ${txt}`;
        b.addEventListener('click', () => {
            if (examState.locked) return;
            examState.locked = true;
            const isOk = oIdx === ansIdx;
            optsEl.querySelectorAll('button').forEach((x, i) => {
                x.disabled = true;
                if (i === ansIdx) x.classList.add('correct');
                else if (i === oIdx && !isOk) x.classList.add('wrong');
            });

            if (isOk) {
                examState.correctInRun++;
                examState.wrongSet.delete(qIdx);
                examState.destroyedSet.add(qIdx);
                sound.playLaserHit();
                addMsScore(1500, `💥 INVADER #${qIdx + 1} DESTROYED! +1500`);
                renderCrtInvaders(`DIRECT HIT!! INVADER #${qIdx + 1} DOWN!`);
                if (fbEl) {
                    fbEl.innerHTML = `✅ <strong>撃墜成功！</strong> ${q.exp}`;
                    fbEl.className = 'exam-feedback-box show ok';
                }
            } else {
                examState.wrongSet.add(qIdx);
                sound.playAlert();
                if (state.bombs > 0) state.bombs--;
                updateMsHud(false);
                renderCrtInvaders(`WARNING! INVADER #${qIdx + 1} EVADED!`);
                if (fbEl) {
                    fbEl.innerHTML = `❌ <strong>被弾！</strong> ${q.exp}`;
                    fbEl.className = 'exam-feedback-box show ng';
                }
            }

            if (scoreEl) scoreEl.textContent = `撃墜数：${examState.correctInRun} / ${examState.queue.length}`;
            const nxt = document.getElementById('btn-exam-next');
            if (nxt) nxt.textContent = examState.pos < examState.queue.length - 1 ? '次のウェーブへ →' : '戦果レポートを見る →';
            if (nextRow) nextRow.style.display = 'flex';
        });
        optsEl.appendChild(b);
    });
}

function nextExamQuestion() {
    sound.playClick();
    examState.pos++;
    if (examState.pos < examState.queue.length) renderExamQ();
    else finishExamRun();
}

function finishExamRun() {
    const qA = document.getElementById('exam-question-area');
    const sA = document.getElementById('exam-summary-area');
    if (qA) qA.style.display = 'none';
    if (sA) sA.style.display = 'block';

    state.completedStages.add(5);
    updateNav();
    updateMsHud(true);

    const remain = examState.wrongSet.size;
    renderCrtInvaders(remain === 0 ? 'ALL 8 INVADERS DESTROYED!! MISSION ALL OVER!!' : `REMAINING TARGETS: ${remain}`);

    const titleEl = document.getElementById('exam-summary-title');
    const descEl = document.getElementById('exam-summary-desc');
    const btns = document.getElementById('exam-summary-btns');
    if (!btns) return;
    btns.innerHTML = '';

    if (remain === 0) {
        state.examPerfect = true;
        sound.playFanfare();
        showMsCallout('🏆 MISSION ALL OVER!! THANK YOU!!');
        if (titleEl) titleEl.textContent = '🎉 全8体撃墜！特級サイバー拒否柴 認定！';
        if (descEl) descEl.textContent = '第1章（p.18〜p.23）の全範囲を完全防衛したワン！認定証とあいことばを受け取ろう！';
        const goClear = document.createElement('button');
        goClear.type = 'button';
        goClear.className = 'btn-primary guide-glow';
        goClear.textContent = '🏆 認定証＆あいことばを見る →';
        goClear.onclick = () => goToStage('clear');
        btns.appendChild(goClear);
    } else {
        sound.playClick();
        if (titleEl) titleEl.textContent = `📊 戦果：今回 ${examState.correctInRun} / ${examState.queue.length} 体撃墜（残存 ${remain} 体）`;
        if (descEl) descEl.textContent = `取り逃がした ${remain} 体だけ再出撃して全8体撃墜を目指そう！（このまま認定証へ進むこともできます）`;

        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className = 'btn-primary guide-glow';
        retryBtn.textContent = `🔥 残存 ${remain} 体だけ再出撃する！`;
        retryBtn.onclick = () => { sound.playClick(); startExam(true); };
        btns.appendChild(retryBtn);

        const skipBtn = document.createElement('button');
        skipBtn.type = 'button';
        skipBtn.className = 'btn-outline';
        skipBtn.textContent = 'このまま認定証＆あいことばへ →';
        skipBtn.onclick = () => goToStage('clear');
        btns.appendChild(skipBtn);
    }
}

// ==========================================
// 8. クリア画面＆合言葉コピー
// ==========================================
function initClear() {
    sound.playFanfare();
    const st = document.getElementById('clear-exam-stamp');
    if (st) st.textContent = state.examPerfect ? '全8体撃墜！' : `8体中 ${8 - examState.wrongSet.size}体撃墜`;
    const sc = document.getElementById('clear-ms-score');
    const pw = document.getElementById('clear-ms-pow');
    const ar = document.getElementById('clear-ms-arms');
    if (sc) sc.textContent = String(state.score).padStart(6, '0');
    if (pw) pw.textContent = `${state.completedStages.size} / 5`;
    if (ar) ar.textContent = ARMS_TIERS[Math.min(state.completedStages.size, ARMS_TIERS.length - 1)];
}

function copyPasscode() {
    const el = document.getElementById('passcode-text');
    const code = el ? el.textContent : '';
    const done = () => {
        sound.playSuccess();
        const m = document.getElementById('copy-msg');
        if (m) {
            m.style.display = 'block';
            setTimeout(() => { m.style.display = 'none'; }, 3000);
        }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(done).catch(() => fallbackCopy(code, done));
    } else {
        fallbackCopy(code, done);
    }
}

function fallbackCopy(text, cb) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); if (cb) cb(); } catch (e) {}
    document.body.removeChild(ta);
}

// ==========================================
// 9. 虎の巻モーダル（p.18〜p.23 4タブ）
// ==========================================
let toraModal = null;
function openToraModal(tabIdx = 0) { if (toraModal) toraModal.open(tabIdx); }

window.addEventListener('DOMContentLoaded', () => {
    const btnBgm = document.getElementById('btn-bgm');
    const btnSe = document.getElementById('btn-se');
    const btnHome = document.getElementById('btn-home');
    const btnTora = document.getElementById('btn-tora');

    if (btnBgm) btnBgm.addEventListener('click', () => sound.toggleBgm());
    if (btnSe) btnSe.addEventListener('click', () => sound.toggleSe());
    if (btnHome) btnHome.addEventListener('click', () => jumpToStage(0));

    if (window.LegoUI) {
        toraModal = window.LegoUI.createToraModal({
            modalId: 'shiba-tora-modal',
            title: '📘 拒否柴警備の虎の巻（第1章 p.18〜p.23 要点）',
            soundEngine: sound,
            tabs: [
                {
                    label: '1. 個人情報・加工',
                    html: `
                        <h4>🔐 個人情報保護法と4つの区分（p.18, p.20〜21）</h4>
                        <table class="tora-tbl">
                            <tr><th>用語</th><th>意味・ルール</th></tr>
                            <tr><td><strong>基本四情報</strong></td><td>氏名・住所・生年月日・性別（住民票の4項目。マイナンバーは含まない）</td></tr>
                            <tr><td><strong>個人識別符号</strong></td><td>指紋・顔データ等の生体情報、パスポート番号・運転免許証番号・マイナンバー</td></tr>
                            <tr><td><strong>要配慮個人情報</strong></td><td>人種・信条・社会的身分・病歴・犯罪の経歴（原則として本人の事前同意が必要）</td></tr>
                            <tr><td><strong>匿名加工情報</strong></td><td>復元不可能な形に加工 → <strong>本人同意なしで第三者提供OK</strong></td></tr>
                            <tr><td><strong>仮名加工情報</strong></td><td>名前を記号化するが照合で識別可 → <strong>第三者提供は禁止</strong></td></tr>
                        </table>
                        <p><strong>オプトイン：</strong>事前許諾で開始 ／ <strong>オプトアウト：</strong>停止申出で停止 ／ <strong>Cookie：</strong>ブラウザに保存される履歴分析データ（設定で拒否可）</p>
                    `
                },
                {
                    label: '2. プライバシー・肖像権',
                    html: `
                        <h4>📸 プライバシー・肖像権・パブリシティ権（p.19）</h4>
                        <ul>
                            <li><strong>プライバシー：</strong>私的な情報を無断公開・干渉されない自由。EUでは<strong>忘れられる権利</strong>が法制化。</li>
                            <li><strong>肖像権：</strong>一般人を含め、無断で顔や姿を撮影・公開されない<strong>人格的利益</strong>（※創作キャラには著作権）。</li>
                            <li><strong>パブリシティ権：</strong>有名人の肖像・氏名が持つ顧客吸引力（経済的価値）を独占する<strong>財産的利益</strong>。</li>
                            <li><strong>ジオタグ：</strong>スマホ写真に付加される緯度・経度（Exif位置情報）。自宅写真のSNS投稿前に必ずOFF/削除！</li>
                        </ul>
                    `
                },
                {
                    label: '3. サイバー犯罪・フィルタ',
                    html: `
                        <h4>🎣 サイバー犯罪とフィルタリング（p.22〜23）</h4>
                        <ul>
                            <li><strong>不正アクセス禁止法違反：</strong>他人のID・PWの不正使用（なりすましログインは善意の投稿でもアウト）。</li>
                            <li><strong>フィッシング詐欺：</strong>実在企業を装うメール/SMSで偽サイトへ誘導しID・口座情報を盗む手口。</li>
                            <li><strong>ワンクリック詐欺：</strong>リンクを1回押しただけで高額請求する詐欺（契約不成立のため無視）。</li>
                            <li><strong>ブラックリスト方式：</strong>危険サイト一覧を遮断（未分類は通る）。</li>
                            <li><strong>ホワイトリスト方式：</strong>安全サイト一覧のみ許可（未分類も遮断でき高安全）。</li>
                        </ul>
                    `
                },
                {
                    label: '4. 認証・ソーシャル対策',
                    html: `
                        <h4>🛡️ パスワード・多要素認証・ソーシャルエンジニアリング（p.23）</h4>
                        <ul>
                            <li><strong>認証の3要素：</strong>①<strong>知識</strong>（パスワード・秘密の質問）、②<strong>所有物</strong>（ワンタイムPW・ICカード）、③<strong>生体</strong>（指紋・顔・虹彩）。</li>
                            <li><strong>二要素認証 vs 二段階認証：</strong>異なる2要素を使うのが二要素認証！「パスワード＋秘密の質問」は知識×知識なので二要素認証ではない！</li>
                            <li><strong>ソーシャルエンジニアリング：</strong>IT技術を使わず、覗き見・成りすまし電話など人間の心理の隙を突いて情報を盗む手法。</li>
                        </ul>
                    `
                }
            ]
        });
    }

    if (btnTora) btnTora.addEventListener('click', () => openToraModal(0));
    updateNav();
    updateMsHud(false);
});
