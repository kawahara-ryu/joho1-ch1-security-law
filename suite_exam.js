/**
 * 拒否柴警備の情報社会サバイバル — 共通テスト実戦演習＆全マシマシ (suite_exam.js)
 */
(function () {
    if (typeof LegoSuite === 'undefined') return;
    const sfx = (typeof LegoSoundEngine !== 'undefined') ? new LegoSoundEngine() : { playClick() {}, playSuccess() {}, playHarisen() {} };
    let bonusScore = 0;

    const suite = LegoSuite.create({
        appId: 'ch1-security-law',
        appTitle: '拒否柴警備の情報社会サバイバル',
        unitTitle: '個人情報保護法・不正アクセス＆認証3要素',
        shortUnit: '法規＆警備',
        chapter: 1,
        charName: '拒否柴警備長＆ハムスター隊員',
        mascotSrc: './avatar_shiba.svg',
        mascotQuote: '他人のID・パスを無断入力しただけで不正アクセス禁止法違反ワン！二要素認証で完全防御ワン！',
        passcode: 'ジオタグ消して二要素認証でフィッシングを拒否する柴犬',
        sound: sfx,
        getScore: () => bonusScore,
        addScore: (pts) => { bonusScore += pts; },
        jobLadder: [
            { minScore: 0, title: '時給1,100円 門番見習い柴' },
            { minScore: 800, title: 'ジオタグ検問主任' },
            { minScore: 1800, title: '二要素認証 警備副長' },
            { minScore: 3000, title: '名誉コタツ最高警備長' }
        ],
        epithets: ['偽URLを秒で見抜く拒否柴', '要配慮個人情報の鉄壁ガード', '二要素認証の絶対守護犬'],
        cramFormulas: [
            { head: '① 個人情報保護法の鉄則', body: '利用目的を特定・通知！本人の同意なしに目的外利用・第三者提供は原則禁止！' },
            { head: '② 要配慮個人情報＆匿名加工', body: '病歴・信条・犯罪歴等＝要配慮個人情報（取得自体に原則本人同意必要！）／復元不可加工＝匿名加工情報！' },
            { head: '③ 不正アクセス禁止法', body: '他人のID・パスワードを無断入力してログインする行為・他人のIDを無断で教える行為も違法！' },
            { head: '④ 認証の3要素 ＆ 二要素認証', body: '①知識(パスワード) ②所有(スマホ/ICカード) ③生体(指紋/顔)！異なる2種類組合せ＝二要素認証！' }
        ],
        diagnoseMistake: (q, txt) => {
            if (txt.includes('同じ種類') || txt.includes('2つのパスワード')) {
                return { id: 'mfa_mix', name: '二段階⇔二要素あべこべ症候群', tip: 'パスワード＋秘密の質問はどちらも「知識」なので1要素！知識＋所有など「異なる要素」が二要素認証！' };
            }
            if (txt.includes('匿名') || txt.includes('要配慮')) {
                return { id: 'priv_mix', name: '個人情報分類ごっちゃ症候群', tip: '病歴・人種など差別恐れ＝要配慮個人情報（取得に本人同意必須）、復元不能加工＝匿名加工情報！' };
            }
            return { id: 'law_core', name: '情報法規うっかり症候群', tip: '個人情報保護法（利用目的・同意）と不正アクセス禁止法（他人ID無断ログイン禁止）を区別しよう！' };
        },
        problemSets: [
            {
                shortName: '類題1（基本）：個人情報保護法・要配慮情報＆プライバシー',
                badge: '包含ベン図・義務比較表（全7空欄）',
                rescueSteps: [
                    { head: 'STEP 1：個人情報の範囲', body: '生存する個人を特定できる情報（氏名・顔写真・マイナンバー・他と照合で特定可能も含む）！' },
                    { head: 'STEP 2：要配慮＆匿名加工', body: '病歴等＝<b>要配慮個人情報</b>（取得に原則同意必要）／復元不可＝<b>匿名加工情報</b>！' },
                    { head: 'STEP 3：ジオタグ＆肖像権', body: '写真に自動で付くGPS位置情報＝<b>ジオタグ</b>！無断撮影・公開は<b>肖像権</b>侵害！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        生存する個人を識別できる情報（他の情報と容易に照合して特定できるものを含む）を <strong>図1</strong> のとおり <span class="ls-blank-chip" id="ls-chip-0">ア</span> といい、このうち病歴・信条・人種など不当な差別や偏見が生じないよう特に配慮が必要なものを <span class="ls-blank-chip" id="ls-chip-1">イ</span> という。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">🛡️ 図1：個人情報保護法における情報の分類関係図 ＆ 表1：事業者の義務</div>
                        <div class="ls-img-figure">
                            <img src="./hero_shiba.svg" alt="拒否柴警備の情報社会サバイバル" class="ls-img-thumb">
                            <div class="ls-svg-dark">
                                <svg viewBox="0 0 340 94" role="img" aria-label="個人情報と要配慮個人情報と匿名加工情報の図">
                                    <rect x="6" y="8" width="196" height="78" rx="9" fill="rgba(56,189,248,0.14)" stroke="#38BDF8" stroke-width="1.8"/>
                                    <text x="104" y="24" fill="#A5F3FC" font-size="9.5" font-weight="900" text-anchor="middle">［ア］（生存する個人を特定可能）</text>
                                    <rect x="18" y="34" width="172" height="42" rx="7" fill="rgba(251,113,133,0.22)" stroke="#FB7185" stroke-width="1.6"/>
                                    <text x="104" y="51" fill="#FECDD3" font-size="9.5" font-weight="900" text-anchor="middle">［イ］（病歴・信条・犯罪歴など）</text>
                                    <text x="104" y="67" fill="#FFFFFF" font-size="8.5" font-weight="800" text-anchor="middle">※ 取得自体に原則「本人の同意」必須!</text>

                                    <rect x="212" y="18" width="122" height="58" rx="8" fill="rgba(52,211,153,0.18)" stroke="#34D399" stroke-width="1.6"/>
                                    <text x="273" y="38" fill="#A7F3D0" font-size="9.5" font-weight="900" text-anchor="middle">［エ］</text>
                                    <text x="273" y="54" fill="#E2E8F0" font-size="8.2" font-weight="700" text-anchor="middle">復元不可へ加工済</text>
                                    <text x="273" y="68" fill="#6EE7B7" font-size="8" font-weight="800" text-anchor="middle">ビッグデータ活用OK</text>
                                </svg>
                            </div>
                        </div>
                        <table class="ls-table" style="margin-top:6px;">
                            <thead><tr><th>場面</th><th>個人情報取扱事業者が守るべき原則（2025共テ模試型）</th></tr></thead>
                            <tbody>
                                <tr><td><b>収集するとき</b></td><td class="hl-blank">［ウ］をできる限り特定し、あらかじめ通知・公表する</td></tr>
                                <tr><td><b>第三者提供</b></td><td>原則としてあらかじめ<strong>本人の同意</strong>が必要（オプトイン）</td></tr>
                                <tr><td><b>利活用の例外</b></td><td>特定個人を復元できないよう加工した［エ］なら同意なく活用可</td></tr>
                            </tbody>
                        </table>
                    </div>

                    <p class="ls-passage-text">
                        <strong>表1</strong>のとおり、事業者は個人情報を収集する際に <span class="ls-blank-chip" id="ls-chip-2">ウ</span> を特定し、原則として本人の同意なく目的外利用してはならない。一方、個人を復元できないよう適切に加工した <span class="ls-blank-chip" id="ls-chip-3">エ</span> は、一定のルールのもとでビッグデータ分析等に活用できる。
                    </p>
                    <p class="ls-passage-text">
                        また、私生活をみだりに公開されない権利を <span class="ls-blank-chip" id="ls-chip-4">オ</span> といい、他人の顔や容姿を無断で撮影・公開されない権利を <span class="ls-blank-chip" id="ls-chip-5">カ</span> という。スマホ写真に自動記録される撮影場所のGPS位置情報 <span class="ls-blank-chip" id="ls-chip-6">キ</span> を消さずにSNSへ上げると自宅が特定される危険がある。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：生存する個人を識別できる情報（図1外枠）', opts: ['個人情報', '公開情報', '機密情報', '統計情報'], ans: 0, hint: '氏名・生年月日・顔写真・マイナンバーなど個人を特定できる情報！', exp: '生存する特定の個人を識別できる情報を<strong>個人情報</strong>といいます。' },
                    { label: 'イ', title: '空欄［イ］：病歴・信条など差別防止のため取得に原則同意が必要な情報', opts: ['要配慮個人情報', '匿名加工情報', '仮名加工情報', '統計集計情報'], ans: 0, hint: '不当な差別や偏見が生じないよう「特に配慮が必要（要配慮）」な個人情報！', exp: '病歴・人種・信条など取得自体に原則本人同意が必要なものを<strong>要配慮個人情報</strong>といいます。' },
                    { label: 'ウ', title: '空欄［ウ］：事業者が個人情報を収集する際に特定すべきもの（表1）', opts: ['利用目的', '利益目標', '契約年数', '端末機種'], ans: 0, hint: '「何のために集めるのか」を明確にして本人に知らせる義務！', exp: '個人情報保護法では<strong>利用目的</strong>をできる限り特定し、範囲内で扱う義務があります。' },
                    { label: 'エ', title: '空欄［エ］：特定個人を復元できないよう加工した情報（図1右）', opts: ['匿名加工情報', '要配慮個人情報', '個人識別符号', '生体認証情報'], ans: 0, hint: '誰のデータか「匿名」にして元に戻せないよう「加工」した情報！', exp: '特定個人を復元できないよう加工した情報を<strong>匿名加工情報</strong>といいます。' },
                    { label: 'オ', title: '空欄［オ］：私生活をみだりに公開されない権利', opts: ['プライバシー権', '産業財産権', '著作人格権', 'パブリシティ権'], ans: 0, hint: '個人の私生活上の秘密を守る権利（Privacy）！', exp: '私生活をみだりに公開されない権利を<strong>プライバシー権</strong>といいます。' },
                    { label: 'カ', title: '空欄［カ］：顔や容姿を無断で撮影・公開されない権利', opts: ['肖像権', '特許権', '商標権', '意匠権'], ans: 0, hint: 'SNSに友達の顔を無断で載せると侵害する「肖像（顔・姿）」の権利！', exp: '無断で撮影・公開されない権利を<strong>肖像権</strong>といいます。' },
                    { label: 'キ', title: '空欄［キ］：スマホ写真（Exif）に記録されるGPS位置情報', opts: ['ジオタグ', 'ハッシュタグ', 'メタタグ', 'タイトルタグ'], ans: 0, hint: '地理（Geo）の位置情報タグ！', exp: '写真ファイルに埋め込まれるGPS位置情報を<strong>ジオタグ</strong>といいます。' }
                ]
            },
            {
                shortName: '類題2（応用）：フィッシング偽URL・不正アクセス＆認証3要素',
                badge: '偽ブラウザ画面・認証3要素表（全6空欄）',
                rescueSteps: [
                    { head: 'STEP 1：フィッシング見抜き', body: '偽サイトへ誘導してID・カード番号を盗む＝<b>フィッシング詐欺</b>！本物ドメインかURLを確認！' },
                    { head: 'STEP 2：不正アクセス禁止法', body: '他人のID・パスワードを無断入力してログインする行為だけでなく、<b>他人のIDを無断で第三者に教える行為</b>も違法！' },
                    { head: 'STEP 3：二要素認証の条件', body: '<b>知識・所有・生体</b>の3要素から「異なる2種類」を組み合わせること！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        実在する銀行や宅配業者を装ったメールから <strong>図1</strong> のような偽サイトへ誘導し、ID・パスワードやクレジットカード番号を盗み取る手口を <span class="ls-blank-chip" id="ls-chip-0">ア</span> という。また、他人のIDとパスワードを無断で入力してネットワーク経由でログインする行為は <span class="ls-blank-chip" id="ls-chip-1">イ</span> に違反する。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">🎣 図1：偽メール誘導サイト（［ア］）のブラウザ画面検証</div>
                        <div class="ls-browser-mock">
                            <div class="ls-browser-bar">⚠️ http://shiba-bank.verify-login-99.example.xyz/pass  ← 本物とドメインが違う!</div>
                            <div class="ls-browser-body" style="font-size:0.78rem;">
                                🚨【緊急】24時間以内に口座が凍結されます！今すぐID・パスワード・カード番号を入力してください！
                            </div>
                        </div>
                        <div class="ls-mini-note" style="margin-top:4px;">💡 対策：メール内リンクを押さず、公式アプリや普段のブックマークから確認する！</div>
                    </div>

                    <p class="ls-passage-text">
                        <span class="ls-blank-ref" data-ref="1">イ</span> では、実際にログインする行為だけでなく、正当な理由なく <span class="ls-blank-chip" id="ls-chip-2">ウ</span> 行為も処罰の対象となる。アカウント乗っ取りを防ぐ最も強力な対策が、<strong>表1</strong>の3つの認証要素のうち異なる2種類以上を組み合わせる <span class="ls-blank-chip" id="ls-chip-3">エ</span> である。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">🔐 表1：本人認証の3要素 ＆ 二要素認証の組合せチェック表</div>
                        <table class="ls-table">
                            <thead><tr><th>認証の3要素</th><th>具体例</th><th>特徴</th></tr></thead>
                            <tbody>
                                <tr><td><b>知識情報</b></td><td>パスワード・暗証番号・秘密の質問</td><td>忘却・使い回し・漏えいに注意</td></tr>
                                <tr><td><b>所有物情報</b></td><td>スマホのワンタイムパス・ICカード</td><td>物理的な所持が必要</td></tr>
                                <tr><td class="hl-blank">［オ］</td><td>指紋・顔・虹彩・静脈パターン</td><td>なりすまし困難・忘れない</td></tr>
                            </tbody>
                        </table>
                        <div class="ls-svg-dark" style="margin-top:6px;">
                            <svg viewBox="0 0 440 52" role="img" aria-label="二要素認証OKとNGの比較">
                                <rect x="6" y="6" width="208" height="40" rx="6" fill="rgba(52,211,153,0.16)" stroke="#34D399" stroke-width="1.5"/>
                                <text x="110" y="23" fill="#6EE7B7" font-size="9.5" font-weight="900" text-anchor="middle">✅ 正しい［エ］（異なる2要素）</text>
                                <text x="110" y="38" fill="#E2E8F0" font-size="8.5" font-weight="800" text-anchor="middle">パスワード(知識) ＋ スマホSMS(所有)</text>
                                <rect x="226" y="6" width="208" height="40" rx="6" fill="rgba(251,113,133,0.16)" stroke="#FB7185" stroke-width="1.5"/>
                                <text x="330" y="23" fill="#FECDD3" font-size="9.5" font-weight="900" text-anchor="middle">❌ 単一要素（同じ要素を2回）</text>
                                <text x="330" y="38" fill="#E2E8F0" font-size="8.5" font-weight="800" text-anchor="middle">パスワード(知識) ＋ 秘密の質問(知識)</text>
                            </svg>
                        </div>
                    </div>

                    <p class="ls-passage-text">
                        <strong>表1</strong>の指紋や顔など身体の特徴を使う認証要素を <span class="ls-blank-chip" id="ls-chip-4">オ</span> といい、表1の組合せの中で「<span class="ls-blank-ref" data-ref="3">エ</span>」に正しく該当する例は <span class="ls-blank-chip" id="ls-chip-5">カ</span> である。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：偽サイトへ誘導してIDやカード番号を盗む手口（図1）', opts: ['フィッシング詐欺', 'ランサムウェア攻撃', 'DoSサービス妨害', 'SQLインジェクション'], ans: 0, hint: '偽のえさ（メール）で個人情報を釣り上げる（Phishing）詐欺！', exp: '偽サイトへ誘導して認証情報等を盗む手口を<strong>フィッシング詐欺</strong>といいます。' },
                    { label: 'イ', title: '空欄［イ］：他人のID・パスワードの無断ログインを禁じる法律', opts: ['不正アクセス禁止法', '個人情報保護法', 'プロバイダ責任法', '著作権法'], ans: 0, hint: 'ネットワーク経由の「不正アクセス」を取り締まる法律！', exp: '他人の認証情報を無断使用してログインする行為は<strong>不正アクセス禁止法</strong>違反です。' },
                    { label: 'ウ', title: '空欄［ウ］：不正アクセス禁止法でログイン以外に処罰される行為', opts: ['他人のIDとパスワードを無断で第三者に教える', '自分のパスワードを紙の手帳に書いて保管する', '公開されているWebサイトのトップ画面を見る', '自分のスマホに顔認証ロックを新しく設定する'], ans: 0, hint: '他人のアカウント情報を無断で取得・保管・提供する「助長行為」もNG！', exp: '不正アクセスを助長するため、<strong>他人のID・パスワードを無断で第三者に教える行為</strong>も処罰対象です。' },
                    { label: 'エ', title: '空欄［エ］：表1の異なる2種類以上の認証要素を組み合わせる方式', opts: ['二要素認証', '単一認証', '公開鍵認証', '電子署名法'], ans: 0, hint: '「知識・所有・生体」の3要素から異なる2つの「要素」を使う！', exp: '異なる2種類以上の要素を組み合わせる方式を<strong>二要素認証</strong>といいます。' },
                    { label: 'オ', title: '空欄［オ］：指紋・顔・虹彩など身体的特徴を使う認証要素（表1）', opts: ['生体情報', '位置情報', '履歴情報', '通信情報'], ans: 0, hint: 'バイオメトリクス＝人の「生体」の特徴！', exp: '指紋や顔など身体的特徴を用いる要素を<strong>生体情報（バイオメトリクス）</strong>といいます。' },
                    { label: 'カ', title: '空欄［カ］：異なる2要素を組み合わせた「二要素認証」の正しい例', opts: ['パスワードとスマホのワンタイムパス', 'パスワードと秘密の質問の2つを入力', '4桁の暗証番号と生年月日の入力', '複数のサイトで同じパスワードを使用'], ans: 0, hint: 'パスワード（知識）＋ 秘密の質問（知識）は同じ要素！異なる要素の組は？', exp: 'パスワード（<strong>知識</strong>）＋ スマホのワンタイムパス（<strong>所有</strong>）が正しい二要素認証です！' }
                ]
            }
        ],
        redPenCases: [
            {
                id: 'sec-rp1', tab: '答案1：二要素認証の罠', student: '🐕 拒否柴警備長（眠気MAX）の答案',
                intro: '二要素認証の例でよくある引っかけに引っかかっているワン！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '認証の3要素には知識情報・所有物情報・生体情報があるワン。', isWrong: false },
                    { text: 'パスワードと「秘密の質問」の2つを入力すれば異なる要素なので二要素認証になるワン！', isWrong: true },
                    { text: 'パスワードの使い回しはリスト型攻撃の被害を広げるので危険ワン。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 知識×知識の罠を論破せよ！',
                tsukkomiOpts: ['両方「知識情報」だから1要素！知識＋所有や生体が必要だよ！', '秘密の質問は「生体情報」に分類されるから二要素だよ！', 'パスワードの文字数を8桁にすればそれだけで二要素認証だよ！'],
                tsukkomiAns: 0,
                diag: { id: 'mfa_mix', name: '二段階⇔二要素あべこべ症候群', tip: 'パスワード＋秘密の質問はどちらも知識！異なる2要素（知識＋所有／生体）が二要素認証！' },
                exp: 'パスワードも秘密の質問もどちらも<strong>知識情報</strong>なので二要素認証ではありません！'
            },
            {
                id: 'sec-rp2', tab: '答案2：家族のIDログイン', student: '🐹 ハムスター隊員の答案',
                intro: '不正アクセス禁止法の適用範囲を甘く見ているワン！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '他人のIDとパスワードを勝手に使ってSNSへログインするのは危険だハム。', isWrong: false },
                    { text: 'ただし悪意がなく友達の画面を見ただけでデータを消さなければ不正アクセス禁止法違反にはならないハム！', isWrong: true },
                    { text: '他人のIDとパスワードを無断で第三者に教える行為も禁止されているハム。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 不正アクセス禁止法を正しく教えよう！',
                tsukkomiOpts: ['データを消さなくても無断ログインした時点で違法だよ！', 'ログインして3分以内にログアウトすれば無罪になるよ！', '友達どうしなら事後報告で法律違反は取り消せるよ！'],
                tsukkomiAns: 0,
                diag: { id: 'law_core', name: '不正アクセス過小評価症候群', tip: '悪意やデータ改ざんの有無にかかわらず、無断ログインした時点で不正アクセス禁止法違反！' },
                exp: 'データ削除などの被害がなくても、<strong>他人の認証情報を無断入力してログインした時点</strong>で違法です！'
            },
            {
                id: 'sec-rp3', tab: '答案3：要配慮個人情報', student: '🐕 拒否柴警備長（おやつ待ち）の答案',
                intro: '要配慮個人情報の扱いについて重大なミスがあるワン！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '病歴や信条などは不当な差別を防ぐため要配慮個人情報とされるワン。', isWrong: false },
                    { text: '要配慮個人情報でも利用目的をWebに載せれば本人の同意なしで自由に取得できるワン！', isWrong: true },
                    { text: '特定個人を復元できないよう加工した匿名加工情報はルールに従い利活用できるワン。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 要配慮個人情報の厳格ルールで論破！',
                tsukkomiOpts: ['要配慮個人情報は取得自体に原則「本人の同意」が必要だよ！', '要配慮個人情報はそもそも法律の保護対象外だよ！', '要配慮個人情報とは電話番号とメールアドレスのことだよ！'],
                tsukkomiAns: 0,
                diag: { id: 'priv_mix', name: '要配慮ルール見落とし症候群', tip: '要配慮個人情報は「取得する段階」から原則として本人の同意（オプトイン）が必須！' },
                exp: '<strong>要配慮個人情報</strong>は、取得する段階から原則として<strong>あらかじめ本人の同意</strong>が必要です！'
            }
        ],
        generateSpeedQ: () => {
            const pool = [
                { tag: '個人情報', text: '病歴や信条など取得自体に原則本人同意が必要な情報は？', o: ['要配慮個人情報', '匿名加工情報', '統計公開情報', 'メタデータ情報'], a: 0 },
                { tag: '法規', text: '他人のID・パスワードを無断入力してログインすると何法違反？', o: ['不正アクセス禁止法', '著作権法', '意匠法', '電波法'], a: 0 },
                { tag: '認証', text: 'パスワード(知識)＋スマホのワンタイムパス(所有)の認証方式は？', o: ['二要素認証', '生体単独認証', '単一知識認証', '匿名認証'], a: 0 },
                { tag: 'プライバシー', text: 'スマホ写真に自動で埋め込まれるGPS位置情報を何という？', o: ['ジオタグ', 'ハッシュタグ', 'バーコード', 'クッキー'], a: 0 },
                { tag: '詐欺対策', text: '偽サイトへ誘導してIDやカード番号を盗み取る手口は？', o: ['フィッシング詐欺', 'クラッキング', 'ランサムウェア', 'マルウェア'], a: 0 },
                { tag: 'データ活用', text: '特定の個人を復元できないよう加工した情報を何という？', o: ['匿名加工情報', '要配慮個人情報', '個人識別符号', '機密ログ情報'], a: 0 }
            ];
            const p = pool[Math.floor(Math.random() * pool.length)];
            const ansTxt = p.o[p.a];
            const sh = [...p.o].sort(() => Math.random() - 0.5);
            return { tag: p.tag, text: p.text, opts: sh, ans: sh.indexOf(ansTxt) };
        },
        projectorQuestions: [
            { badge: 'LIVE Q1 // 要配慮', q: '取得する段階から原則「本人の同意」が必須な情報はどれ？', choices: ['① 氏名のみ', '② 病歴・信条（要配慮）', '③ 学校の郵便番号', '④ 公開統計データ'], ans: 1, exp: '病歴・人種・信条などの「要配慮個人情報」は取得自体に原則本人同意が必要！' },
            { badge: 'LIVE Q2 // ジオタグ', q: '自宅前で撮った写真をSNSに上げる前に消すべき位置情報は？', choices: ['① ジオタグ', '② ハッシュタグ', '③ アルト属性', '④ タイトルタグ'], ans: 0, exp: 'スマホ写真に含まれるGPS位置情報「ジオタグ」から自宅特定される危険あり！' },
            { badge: 'LIVE Q3 // 二要素認証', q: '正しい「二要素認証」の組み合わせはどれ？', choices: ['① パスワード＋秘密の質問', '② パスワード＋スマホSMS認証', '③ 暗証番号＋生年月日', '④ ID＋メールアドレス'], ans: 1, exp: '知識(パスワード)＋所有(スマホSMS)のように異なる2要素の組合せ！' },
            { badge: 'LIVE Q4 // 法律', q: '友達のSNSパスワードを勝手に使ってログインした。何法違反？', choices: ['① 不正アクセス禁止法', '② 著作権法', '③ 商標法', '④ 違法ではない'], ans: 0, exp: '悪意やデータ変更がなくても無断ログイン時点で不正アクセス禁止法違反！' },
            { badge: 'LIVE Q5 // 加工情報', q: '特定個人を復元できないよう加工し利活用しやすくした情報は？', choices: ['① 匿名加工情報', '② 要配慮個人情報', '③ 個人識別符号', '④ 生体認証情報'], ans: 0, exp: '復元不可に加工した「匿名加工情報」はビッグデータ等に利活用できます！' }
        ]
    });

    window.appExamSuite = suite;
    window.addEventListener('DOMContentLoaded', () => {
        document.getElementById('btn-suite-mock')?.addEventListener('click', () => suite.openMock());
        document.getElementById('btn-suite-hub')?.addEventListener('click', () => suite.openHub());
    });
})();
