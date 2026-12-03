const option = (text, data = {}) => ({ text, ...data });
const question = (key, text, options, data = {}) => ({ key, text, options, ...data });
const pageParams = new URLSearchParams(location.search);
const audienceMode = pageParams.get('audience') === 'member' ? 'member' : 'prospect';
const conceptMode = pageParams.get('concept') === 'heart' ? 'heart' : 'selfesteem';
const v2Mode = conceptMode === 'selfesteem' && audienceMode === 'prospect';
// Only the published purchase-before V2 can write to the existing response sheet.
const isPublishedV2 = location.origin === 'https://shoya-art.github.io'
  && /^\/fukuen-genzaichi-shindan\/v2\/(?:index\.html)?$/.test(location.pathname);
const previewMode = !v2Mode || !isPublishedV2 || pageParams.get('preview') === '1' || pageParams.has('demo');
const analyticsEnabled = false;
const memberKeyword = conceptMode === 'selfesteem' ? '彼との復縁を叶える' : '購入者診断';
const prospectIncomeOptions = ['200万円未満','200〜249万円','250〜299万円','300〜349万円','350〜399万円','400〜449万円','450〜499万円','500万円以上'];
// 相談の優先順位を整理するための運用点。復縁の確率を表す点数ではありません。
const prospectIncomeScores = [0,20,40,70,75,80,85,90];

const coreQuestions = [
  question('elapsed', '彼と別れてから、<br>どのくらい経ちますか？', ['1ヶ月未満','1〜3ヶ月','3〜6ヶ月','6ヶ月〜1年','1年以上','まだ正式には別れていない']),
  question('initiator', '別れを最初に切り出したのは<br>どちらですか？', ['彼から','自分から','話し合って決めた','自然消滅に近い','はっきり別れていない']),
  question('breakup_style', '別れ方で一番近いものは<br>どれですか？', ['落ち着いて話し合って別れた','彼から一方的に別れを告げられた','喧嘩や感情的なやり取りの中で別れた','何度も別れ話が出た末に別れた','連絡が減り、自然に関係が終わった','自分から別れを切り出した','別れた後も、恋人のような関係が続いている','その他']),
  question('breakup_reason', '彼から伝えられた別れの理由で、<br>一番近いものはどれですか？', ['気持ちが冷めた','好きか分からなくなった','喧嘩やすれ違いに疲れた','束縛や愛情確認が負担だった','性格や価値観が合わないと言われた','仕事・遠距離・家族など環境の問題','他に気になる人や恋人ができた','今は恋愛をする余裕がない','理由をはっきり言われていない','自分から別れたため、彼から理由は聞いていない']),
  question('breakup_words', '別れ際や別れた後、<br>彼から言われた言葉はありますか？', [
    option('「また同じことになると思う」',{flag:'same_again'}), option('「もう好きじゃない」',{flag:'not_love'}),
    option('「仕事が忙しく、恋愛に時間を使えない」',{flag:'work_busy'}), option('「関係に少し疲れた」',{flag:'relationship_tired'}),
    option('「今は恋愛を考えられない」',{flag:'no_romance'}), option('「友達ならいい」',{flag:'friends_only'}),
    option('「復縁は考えていない」',{flag:'no_reunion'}), option('「少し時間が欲しい」',{flag:'need_space'}),
    option('「連絡しないでほしい」',{flag:'contact_refused'}), option('「嫌いになったわけではない」',{flag:'not_hate'}),
    option('特に言われていない',{exclusive:true})
  ], { multiple:true, note:'複数選択できます。当てはまるものをすべて選んでください' }),
  question('relationship_status', '現在の2人の状況を<br>教えてください。', [
    option('お互い特定の交際相手はいない'), option('彼に気になる女性がいる可能性がある',{flag:'possible_other'}),
    option('彼に新しい恋人がいる',{flag:'new_partner'}), option('自分に現在の交際相手がいる',{flag:'user_partner'}),
    option('自分または彼のどちらかが既婚',{flag:'married'}), option('お互いに既婚',{flag:'married'}), option('分からない',{flag:'status_unknown'})
  ]),
  question('contact_path', '現在、彼との連絡手段は<br>ありますか？', [
    option('LINEで連絡できる',{contact:0}), option('LINE以外のSNSや電話で連絡できる',{contact:0}),
    option('職場・学校・共通の知人などで接点がある',{contact:1}), option('連絡先は分かるが、今は連絡しづらい',{contact:2}),
    option('ブロックされていて直接連絡できない',{contact:3,flag:'blocked'}), option('連絡先や現在いる場所が分からない',{contact:3,flag:'no_contact'})
  ]),
  question('trigger', '彼との関係で、特に不安に<br>なりやすかったのはどんな時ですか？', [
    option('返信が遅くなった時',{tag:'abandonment'}), option('会える回数が減った時',{tag:'abandonment'}),
    option('愛情表現が減った時',{tag:'love_check'}), option('彼の機嫌が悪い時',{tag:'over_adapt'}),
    option('他の女性の存在を感じた時',{tag:'betrayal'}), option('彼が仕事や趣味を優先した時',{tag:'comparison'}),
    option('喧嘩や意見の違いが起きた時',{tag:'self_suppress'}), option('特に強く不安になることはなかった',{heart:0})
  ]),
  question('thought', '不安になった時、頭の中に<br>浮かびやすかった言葉はどれですか？', [
    option('「嫌われたかもしれない」',{heart:2,tag:'abandonment'}), option('「他に好きな人ができたかもしれない」',{heart:2,tag:'betrayal'}),
    option('「私が何か悪いことをしたのかもしれない」',{heart:2,tag:'self_blame'}), option('「このまま別れることになるかもしれない」',{heart:3,tag:'abandonment'}),
    option('「もっと頑張らないと愛されない」',{heart:2,tag:'worth'}), option('「私より大切なものがあるんだ」',{heart:2,tag:'comparison'}),
    option('「どうして私の気持ちを分かってくれないの？」',{heart:2,tag:'emotional'}), option('不安でも、落ち着いて考えられていた',{heart:0}), option('自分では分からない',{heart:1})
  ]),
  question('anxious_actions', '不安になった時、実際にしていたことを<br>教えてください。', [
    option('彼の気持ちを何度も確認した',{heart:2,tag:'love_check'}), option('返信がなくても追加でLINEした',{heart:2,tag:'monitoring'}),
    option('彼のSNSや行動を確認した',{heart:2,tag:'monitoring'}), option('会いたいと何度も伝えた',{heart:2,tag:'abandonment'}),
    option('嫌われないように彼へ合わせた',{heart:2,tag:'over_adapt'}), option('言いたいことを我慢した',{heart:2,tag:'self_suppress'}),
    option('自分が悪いと思って何度も謝った',{heart:2,tag:'self_blame'}), option('悲しさや怒りを彼にぶつけた',{heart:3,tag:'emotional'}),
    option('何も言わず、1人で抱え込んだ',{heart:2,tag:'self_suppress'}), option('自分の生活へ気持ちを戻せていた',{heart:0,exclusive:true})
  ], { multiple:true, note:'複数選択できます。当てはまるものをすべて選んでください', heartCap:5 }),
  question('self_abandon', '彼との関係で、自分を後回しに<br>していたことはありますか？', [
    option('自分の予定より彼を優先していた',{heart:2,tag:'partner_centered'}), option('彼の機嫌を悪くしないことを優先していた',{heart:2,tag:'over_adapt'}),
    option('嫌なことでも断れなかった',{heart:2,tag:'self_suppress'}), option('本音を伝えずに我慢していた',{heart:2,tag:'self_suppress'}),
    option('彼に愛されるために無理をしていた',{heart:3,tag:'worth'}), option('彼の言葉や態度で一日の気分が決まっていた',{heart:3,tag:'partner_centered'}),
    option('お互いの生活を大切にできていた',{heart:0}), option('あまり思い当たらない',{heart:0})
  ]),
  question('partner_reaction', 'あなたが不安になった時、<br>彼はどう反応することが多かったですか？', [
    option('優しく安心させてくれた',{partner:0}), option('最初は安心させてくれたが、次第に減った',{partner:2}),
    option('困ったり、どう返せばいいか迷っていた',{partner:2}), option('「重い」「疲れる」などと言われた',{partner:3}),
    option('返信を遅らせたり、距離を取った',{partner:3}), option('喧嘩や言い合いになった',{partner:3}),
    option('彼も感情的になった',{partner:2}), option('自分が我慢していたため、彼は気づいていなかった',{partner:1}), option('よく分からない',{partner:1})
  ]),
  question('repeat_pattern', '過去に付き合った相手とも、<br>似たようなことはありましたか？', [
    option('毎回、嫌われることが不安になった',{heart:2,tag:'abandonment'}), option('相手に合わせすぎることが多かった',{heart:2,tag:'over_adapt'}),
    option('愛されているか確認したくなった',{heart:2,tag:'love_check'}), option('我慢して、最後に感情が爆発した',{heart:3,tag:'emotional'}),
    option('相手の反応で生活や気分が変わった',{heart:3,tag:'partner_centered'}), option('過去の恋愛でも相手を追いかけた',{heart:3,tag:'abandonment'}),
    option('今回の彼との恋愛で初めて起きた',{heart:1}), option('あまり思い当たらない',{heart:0}), option('恋愛経験がほとんどない',{heart:0})
  ]),
  question('current_self', '今、彼から反応がない時の自分に<br>一番近いものはどれですか？', [
    option('不安でも、自分の生活に戻れる',{heart:0}), option('気になるが、落ち着いて待てる',{heart:0}),
    option('嫌われた理由を何度も考えてしまう',{heart:2,tag:'self_blame'}), option('スマホやSNSを何度も確認する',{heart:2,tag:'monitoring'}),
    option('追加でLINEしたくなる',{heart:2,tag:'love_check'}), option('何をしていても彼のことを考える',{heart:3,tag:'partner_centered'}),
    option('彼の反応で一日の気分が大きく変わる',{heart:3,tag:'partner_centered'}), option('今は自分が何をしたいかも分からない',{heart:3,tag:'partner_centered'})
  ]),
  question('past_experience', 'これまでの経験で、<br>心当たりがあるものを教えてください。', [
    option('親が厳しく、顔色や期待を気にして育った',{past:'親の顔色や期待を気にして育った経験',tag:'over_adapt'}),
    option('学生時代に、仲間外れやいじめにあったことがある',{past:'学生時代の仲間外れやいじめの経験',tag:'abandonment'}),
    option('過去に付き合った相手から、浮気や裏切りを受けた',{past:'過去の恋人から浮気や裏切りを受けた経験',tag:'betrayal'}),
    option('両親が離婚し、片親の家庭で育った',{past:'両親の離婚や片親の家庭で育った経験',tag:'abandonment'}),
    option('父親または母親から、十分な愛情を感じられなかった',{past:'親から十分な愛情を感じられなかった経験',tag:'worth'}),
    option('頑張った時だけ認めてもらえると感じていた',{past:'頑張った時だけ認めてもらえると感じた経験',tag:'worth'}),
    option('自分の気持ちを伝えて、否定されたことがある',{past:'自分の気持ちを否定された経験',tag:'self_suppress'}),
    option('家族の機嫌を気にして過ごすことが多かった',{past:'家族の機嫌を気にして過ごした経験',tag:'over_adapt'}),
    option('特に思い当たらない',{exclusive:true}), option('分からない・答えたくない',{exclusive:true})
  ], { multiple:true, note:'複数選択できます。無理に思い出さなくて大丈夫です', heartCap:0 }),
  question('belief', 'その経験から感じるようになったことで、<br>近いものはありますか？', [
    option('そのままの自分では愛されない',{belief:'そのままの自分では愛されない',heart:2,tag:'worth'}),
    option('相手に合わせないと嫌われる',{belief:'相手に合わせないと嫌われる',heart:2,tag:'over_adapt'}),
    option('本音を言うと関係が壊れる',{belief:'本音を言うと関係が壊れる',heart:2,tag:'self_suppress'}),
    option('人はいつか自分から離れていく',{belief:'人はいつか自分から離れていく',heart:2,tag:'abandonment'}),
    option('愛されているか確認しないと不安',{belief:'愛されているか確認しないと不安',heart:2,tag:'love_check'}),
    option('自分が我慢すれば関係は続く',{belief:'自分が我慢すれば関係は続く',heart:2,tag:'self_suppress'}),
    option('誰かに必要とされないと自信が持てない',{belief:'誰かに必要とされないと自信が持てない',heart:2,tag:'worth'}),
    option('人を信じすぎると傷つく',{belief:'人を信じすぎると傷つく',heart:2,tag:'betrayal'}),
    option('特に思い当たらない',{belief:'まだ明確ではない',heart:0,exclusive:true}), option('分からない・答えたくない',{belief:'まだ明確ではない',heart:0,exclusive:true})
  ], { multiple:true, note:'複数選択できます。当てはまるものをすべて選んでください', heartCap:6 }),
  question('desired_relation', '彼と復縁した後、<br>どんな2人でいたいですか？', [
    option('お互いに本音を伝えられる2人'),option('前と同じ問題を繰り返さない2人'),option('お互いの生活も大切にできる2人'),option('不安になっても話し合える2人'),option('安心して一緒にいられる2人'),option('結婚や将来まで考えられる2人'),option('とにかく、もう一度付き合いたい',{exclusive:true}),option('まだそこまでは考えられない',{exclusive:true})
  ], { multiple:true, note:'複数選択できます。近いものをすべて選んでください' })
];

const contactBranch = [
  question('reply_state', '彼との現在のやり取りで、<br>一番近いものはどれですか？', [
    option('彼から連絡が来る',{reply:0}), option('送れば普通に返信が来る',{reply:0}), option('彼から質問や話題が出る',{reply:0,positive:1}),
    option('用事がある時だけ返信が来る',{reply:1}), option('返信は遅いが返ってくる',{reply:1}), option('既読・未読スルーが多い',{reply:3}),
    option('そっけない・必要最低限',{reply:2}), option('別れてからまだ連絡していない',{reply:2})
  ]),
  question('meeting_state', 'あなたが「会おう」と伝えたら、<br>彼はどんな反応をしそうですか？', [
    option('喜んで予定を合わせてくれそう',{meeting:0,positive:2}), option('予定が合えば会ってくれそう',{meeting:0}),
    option('予定が合わないと言われそう',{meeting:1}), option('やんわり断られそう',{meeting:3}),
    option('会う話を避けられそう',{meeting:3}), option('すでに誘って断られた',{meeting:3}), option('今はまだ想像できない',{meeting:2})
  ]),
  question('interaction_state', '今の彼との会話や空気感で、<br>近いものを教えてください。', [
    option('彼から楽しそうに話してくれる',{reunion:0,positive:2}), option('以前より自然で落ち着いた雰囲気',{reunion:0,positive:2}),
    option('思い出話や自分の近況を話してくれる',{reunion:0,positive:2}), option('会話はできるが友達のような雰囲気',{reunion:2}),
    option('どこか警戒されている感じがする',{reunion:3}), option('そっけない・早く終わらせたそう',{reunion:3}), option('まだ判断できるやり取りがない',{reunion:2})
  ])
];

const blockedBranch = [
  question('block_trigger', 'ブロックや連絡拒否の前に、<br>何がありましたか？', [
    option('復縁したいと繰り返し伝えた',{reply:3}), option('返信がなくても連絡を続けた',{reply:3}),
    option('喧嘩や感情的なやり取りがあった',{reply:3}), option('会いに行った・会おうとした',{reply:3}),
    option('他の女性について問い詰めた',{reply:3}), option('特に大きな出来事はなかった',{reply:2}), option('分からない',{reply:2})
  ]),
  question('after_block', 'その後、別の方法で<br>連絡しましたか？', [
    option('何も連絡していない',{boundary:0}), option('一度だけ別の方法で連絡した',{boundary:1}),
    option('別のSNSから何度か連絡した',{boundary:3}), option('電話をかけた',{boundary:2}),
    option('共通の知人を通して連絡した',{boundary:2}), option('会いに行った',{boundary:3}), option('答えたくない',{boundary:1})
  ]),
  question('current_distance', '今の彼が望んでいる距離について、<br>一番近いと思うものはどれですか？', [
    option('今は連絡せず、距離を置いてほしいと思う',{reply:3}), option('落ち着くまで時間が欲しいと思う',{reply:3}),
    option('必要な連絡だけなら受け取れると思う',{reply:2}), option('嫌いというより、どう接すればいいか迷っていると思う',{reply:2}),
    option('自分ではまだ分からない',{reply:3})
  ])
];

const noContactBranch = [
  question('last_contact', '彼と最後に直接やり取りした時の状態で、<br>一番近いものはどれですか？', [
    option('普通に会話ができていた',{reply:1}), option('少し距離を感じていた',{reply:2}),
    option('そっけない・必要最低限だった',{reply:3}), option('喧嘩や感情的なやり取りで終わった',{reply:3}),
    option('自然に連絡が途切れた',{reply:3}), option('覚えていない・分からない',{reply:3})
  ]),
  question('lost_contact_reason', '現在の連絡先や居場所が<br>分からなくなった理由は何ですか？', [
    option('彼が連絡先を変更した'), option('SNSのアカウントがなくなった'),
    option('引っ越しや転職などで接点がなくなった'), option('共通の知人との接点もなくなった'),
    option('長期間連絡していないうちに分からなくなった'), option('詳しい理由は分からない')
  ]),
  question('safe_contact_path', '彼の意思を尊重したうえで使える接点は、<br>現在残っていますか？', [
    option('自然に会う可能性がある',{reply:2}), option('共通の知人などを通して近況を知ることはある',{reply:2}),
    option('接点はあるが、連絡に使うべきではないと思う',{reply:3}), option('安全に使える接点は一つもない',{reply:3}),
    option('分からない',{reply:3})
  ])
];

const tagLabels = {
  abandonment:'置いていかれる怖さ', love_check:'愛情を確認したくなる不安', over_adapt:'相手に合わせすぎる考え方',
  self_suppress:'本音を言うことへの怖さ', worth:'そのままでは愛されない不安', betrayal:'人を信じることへの怖さ',
  comparison:'自分より誰かを選ばれる不安', self_blame:'自分を責めてしまう考え方', emotional:'感情が大きく揺れる状態',
  monitoring:'反応を確認し続ける状態', partner_centered:'彼の反応が生活の中心になる状態'
};

const stageData = {
  reply:{label:'返信のブロック',title:'まずは、自然に連絡できる関係へ戻す段階です',photo:'images/result-c-couple.png'},
  remeet:{label:'再会のブロック',title:'また2人で自然に会える関係を作る段階です',photo:'images/result-a-couple.png'},
  reunion:{label:'復縁のブロック',title:'「また同じことになるかも」を外す段階です',photo:'images/result-b-couple.png'},
  accelerator:{label:'復縁のアクセル',title:'「やっぱり戻りたい」を育てていく段階です',photo:'images/result-s-couple.png'}
};

let questions = [...coreQuestions];
let answers = Array(20).fill(null);
let currentIndex = 0;
let profile = { name:'', age:'', job:'', income:'', partnerAge:'', partnerJob:'', partnerIncome:'' };
let diagnosis = null;
let completed = false;
let responseSubmitted = false;

const $ = id => document.getElementById(id);
const screens = ['start-screen','profile-screen','partner-profile-screen','question-screen','loading-screen','result-screen'];

function setLines(id, lines) {
  const node = $(id);
  node.replaceChildren();
  const visibleLines = lines.filter(Boolean);
  visibleLines.forEach((line,index) => {
    if (index) node.appendChild(document.createElement('br'));
    const displayLine = conceptMode === 'selfesteem' && index < visibleLines.length - 1
      ? line.replace(/[、，,]\s*$/, '') : line;
    node.appendChild(document.createTextNode(displayLine));
  });
}

const paragraphLabels = {
  'loop-copy':['回答から見えたこと','本当に求めていた安心','2人の間で起きていたこと','復縁に向けて整える部分'],
  'heart-copy':conceptMode === 'selfesteem'
    ? ['回答に表れている傾向','自己肯定感とのつながり','不安が強くなる瞬間','2人のすれ違いにつながった行動']
    : ['回答に表れている傾向','ハートの欠けとは','不安が動く瞬間','行動が強くなった理由'],
  'past-copy':['回答から見える背景','同じ経験をした方に多い傾向','今回の回答とのつながり','恋愛で起きていたこと'],
  'pattern-impact':['今の彼との復縁への影響','ここから整える意味'],
  'partner-copy':['回答から確認できること','彼が今、迷っていること','気持ちを動かすポイント']
};

function setParagraphs(id, paragraphs) {
  const node = $(id);
  node.replaceChildren();
  paragraphs.filter(Boolean).forEach(text => {
    const paragraph = document.createElement('span');
    paragraph.className = 'copy-paragraph';
    const label = paragraphLabels[id]?.[node.childElementCount];
    if (label) {
      const heading = document.createElement('strong');
      heading.className = 'copy-label';
      heading.textContent = label;
      paragraph.appendChild(heading);
    }
    paragraph.appendChild(document.createTextNode(text));
    node.appendChild(paragraph);
  });
}

function showScreen(id) {
  screens.forEach(screenId => $(screenId).classList.toggle('active', screenId === id));
  window.scrollTo(0,0);
}

function track(event, detail = {}) {
  if (previewMode || !analyticsEnabled) return;
  const payload = { event, timestamp:new Date().toISOString(), ...detail };
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
  try {
    const history = JSON.parse(localStorage.getItem('jiroKaruteEvents') || '[]');
    localStorage.setItem('jiroKaruteEvents', JSON.stringify([...history.slice(-199), payload]));
  } catch (_) {}
}

function selectedOptions(index) {
  const q = questions[index];
  const value = answers[index];
  if (!q) return [];
  if (q.multiple) return (value || []).map(i => q.options[i]);
  return value == null ? [] : [q.options[value]];
}

function selectedByKey(key) {
  const index = questions.findIndex(q => q.key === key);
  return selectedOptions(index);
}

function renderQuestion() {
  const q = questions[currentIndex];
  const total = v2Mode ? questions.length : 20;
  $('progress-label').textContent = `${currentIndex + 1} / ${total}`;
  $('progress-bar').style.width = `${((currentIndex + 1) / total) * 100}%`;
  $('phase-label').textContent = v2Mode ? (q.phase || 'あなたに合わせた確認') : currentIndex < 7 ? '別れ方と今の2人' : currentIndex < 14 ? 'あなたの恋愛反応' : currentIndex < 17 ? (conceptMode === 'selfesteem' ? '自己肯定感の背景' : 'ハートの背景') : 'あなたに合わせた確認';
  $('question-number').textContent = `Q${currentIndex + 1}`;
  if (v2Mode) renderV2QuestionText($('question-text'),q);
  else $('question-text').innerHTML = q.text;
  if (v2Mode) renderV2QuestionNote($('question-note'),q.note);
  else $('question-note').textContent = q.note || '';
  $('question-note').hidden = !q.note;
  $('branch-message').hidden = currentIndex !== (v2Mode ? total - 3 : 17);
  $('options-container').innerHTML = '';
  const selected = answers[currentIndex] || (q.multiple ? [] : null);
  q.options.forEach((opt, optionIndex) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'option-btn';
    const label = typeof opt === 'string' ? opt : opt.text;
    if (v2Mode) renderV2OptionText(button,label);
    else button.textContent = label;
    if (q.multiple && selected.includes(optionIndex)) button.classList.add('selected');
    if (q.max && selected.length >= q.max && !selected.includes(optionIndex) && !opt.exclusive) button.disabled = true;
    button.addEventListener('click', () => q.multiple ? toggleMultiple(optionIndex) : chooseSingle(optionIndex));
    $('options-container').appendChild(button);
  });
  $('multi-next-btn').hidden = !q.multiple;
  if (q.multiple) $('multi-next-btn').disabled = !q.optional && selected.length === 0;
  $('multi-next-btn').textContent = q.optional && !selected.length ? '次へ進む' : '選んだ内容で次へ';
  $('back-btn').hidden = currentIndex === 0;
}

function chooseSingle(optionIndex) {
  if (v2Mode) {
    $('options-container').querySelectorAll('button').forEach(button => { button.disabled = true; });
    $('back-btn').disabled = true;
  }
  answers[currentIndex] = optionIndex;
  track('question_answered',{question_number:currentIndex + 1,question_key:questions[currentIndex].key});
  window.setTimeout(() => { $('back-btn').disabled = false; nextQuestion(); }, 150);
}

function toggleMultiple(optionIndex) {
  const q = questions[currentIndex];
  const opt = q.options[optionIndex];
  let selected = Array.isArray(answers[currentIndex]) ? [...answers[currentIndex]] : [];
  if (opt.exclusive) selected = selected.includes(optionIndex) ? [] : [optionIndex];
  else {
    selected = selected.filter(i => !q.options[i].exclusive);
    selected = selected.includes(optionIndex) ? selected.filter(i => i !== optionIndex) : [...selected, optionIndex];
  }
  answers[currentIndex] = selected;
  renderQuestion();
}

function nextQuestion() {
  if (v2Mode) {
    const currentKey = questions[currentIndex].key;
    const saved = new Map(questions.map((q, i) => [q.key, answers[i]]));
    const contact = selectedByKey('contact_path')[0] || {};
    const branch = contact.flag === 'no_contact' ? noContactBranch : contact.contact >= 3 ? blockedBranch : contactBranch;
    questions = [...v2Questions(saved.get('relationship_kind')), ...branch];
    answers = questions.map(q => saved.get(q.key) ?? null);
    currentIndex = questions.findIndex(q => q.key === currentKey) + 1;
    if (currentIndex < questions.length) renderQuestion();
    else finishDiagnosis();
    return;
  }
  currentIndex += 1;
  if (currentIndex === 17) {
    const contact = selectedByKey('contact_path')[0] || {};
    const branch = contact.flag === 'no_contact' ? noContactBranch : contact.contact >= 3 ? blockedBranch : contactBranch;
    questions = [...coreQuestions, ...branch];
    answers.splice(17,3,null,null,null);
  }
  if (currentIndex < 20) renderQuestion();
  else finishDiagnosis();
}

function optionText(key) {
  return selectedByKey(key).map(opt => typeof opt === 'string' ? opt : opt.text).join('・');
}

function buildDiagnosis() {
  let heartScore = 0;
  const tagCounts = {};
  const flags = new Set();
  questions.forEach((q,index) => {
    const selected = selectedOptions(index);
    const subtotal = selected.reduce((sum,opt) => sum + (typeof opt === 'string' ? 0 : opt.heart || 0),0);
    heartScore += q.heartCap === undefined ? subtotal : Math.min(q.heartCap, subtotal);
    selected.forEach(opt => {
      if (typeof opt === 'string') return;
      if (opt.tag) tagCounts[opt.tag] = (tagCounts[opt.tag] || 0) + 1;
      if (opt.flag) flags.add(opt.flag);
    });
  });
  const tags = Object.entries(tagCounts).sort((a,b) => b[1]-a[1]).map(([tag]) => tag);
  const contact = selectedByKey('contact_path')[0] || {};
  const reply = selectedByKey('reply_state')[0] || selectedByKey('block_trigger')[0] || selectedByKey('last_contact')[0] || {};
  const meeting = selectedByKey('meeting_state')[0] || {};
  const interaction = selectedByKey('interaction_state')[0] || {};
  let stage = 'reply';
  if (contact.contact < 3 && (reply.reply || 0) < 2) {
    stage = (meeting.meeting || 0) >= 2 ? 'remeet' : (interaction.reunion || 0) >= 2 ? 'reunion' : (interaction.positive || 0) >= 2 ? 'accelerator' : 'reunion';
  }
  const heartLevel = heartScore <= 5 ? 'steady' : heartScore <= 12 ? 'swayed' : 'affected';
  const past = selectedByKey('past_experience').filter(opt => opt.past).map(opt => opt.past);
  const beliefs = selectedByKey('belief').map(opt => opt.belief).filter(value => value && value !== 'まだ明確ではない');
  const belief = beliefs.length ? beliefs.slice(0,2).join('・') : 'まだ明確ではない';
  const exclusions = [];
  let incomeScore = null;
  let contactScore = null;
  let leadScore = null;
  if (audienceMode === 'prospect') {
    incomeScore = prospectIncomeScores[prospectIncomeOptions.indexOf(profile.income)] ?? 0;
    contactScore = [10,5,8,0][contact.contact] ?? 0;
    leadScore = incomeScore + contactScore;
    if (incomeScore < 70) exclusions.push(`本人年収:${profile.income}`);
    if (profile.age < 18) exclusions.push('年齢:18歳未満');
  } else if (conceptMode === 'selfesteem') {
    const eligibleJobs = ['会社員','公務員','経営者・役員','自営業・フリーランス'];
    const eligibleIncomes = ['400〜499万円','500〜699万円','700〜999万円','1,000万円以上'];
    if (profile.age < 25) exclusions.push('年齢:25歳未満');
    if (!eligibleJobs.includes(profile.job)) exclusions.push(`職業:${profile.job}`);
    if (!eligibleIncomes.includes(profile.income)) exclusions.push(`本人年収:${profile.income}`);
  } else {
    const excludedJobs = ['学生','パート・アルバイト','求職中','無職'];
    if (excludedJobs.includes(profile.job)) exclusions.push(`職業:${profile.job}`);
  }
  if (flags.has('married')) exclusions.push('既婚関係');
  if (audienceMode === 'member' && (flags.has('blocked') || flags.has('no_contact'))) exclusions.push('直接の連絡経路なし');
  return { heartScore, heartLevel, tags, flags:[...flags], past, belief, stage, exclusions, incomeScore, contactScore, leadScore, canConsult:exclusions.length === 0 };
}

const tendencyInsights = {
  abandonment:'彼との距離が少し変わっただけでも、その先の別れまで想像し、早く安心を確かめたくなる反応です。',
  love_check:'愛情がなくなった事実を確認したいのではなく、今も大切にされているという安心を何度も確かめたくなる反応です。',
  over_adapt:'自分の気持ちよりも彼が離れないことを優先し、無意識に「彼にとって都合のいい自分」でいようとする反応です。',
  self_suppress:'本音を伝えて関係が壊れることを避けるために、言いたいことを飲み込み続ける反応です。',
  worth:'ありのままでは足りないと感じ、愛されるために頑張り続けようとする反応です。',
  betrayal:'信じたあとに傷つくことを避けるために、彼の言葉よりも変化や違和感を探そうとする反応です。',
  comparison:'彼の時間や関心が自分以外へ向くと、自分の価値が下がったように感じやすい反応です。',
  self_blame:'関係の変化を自分の責任として受け取り、正解を探すように自分の言動を振り返り続ける反応です。',
  emotional:'分かってほしい気持ちを長く我慢した結果、一度に強い言葉や感情として出やすくなる反応です。',
  monitoring:'分からない時間に耐えるため、返信・SNS・行動を確認することで安心を探そうとする反応です。',
  partner_centered:'彼の反応を基準に安心や自信が変わり、自分の生活より彼の状態を優先しやすくなる反応です。'
};

const heartNeeds = {
  abandonment:'離れていかないと感じられる安心', love_check:'言葉で確認しなくても愛されていると感じられる安心',
  over_adapt:'相手に合わせなくても関係は壊れないという安心', self_suppress:'本音を伝えても受け止めてもらえる安心',
  worth:'頑張らない自分にも価値があると思える安心', betrayal:'相手を信じても自分を守れるという安心',
  comparison:'誰かと比べなくても自分は大切にされるという安心', self_blame:'すべてを自分の責任にしなくていいという安心',
  emotional:'気持ちを少しずつ言葉にしても大丈夫という安心', monitoring:'分からない時間があっても関係は壊れないという安心',
  partner_centered:'彼の反応がなくても自分の毎日を保てる安心'
};

const pastInsights = {
  '親の顔色や期待を気にして育った経験':'親の顔色や期待を気にして育った方には、「今の自分のままでは認めてもらえない」「相手に合わせないと関係が悪くなる」という考え方が残ることがあります。',
  '学生時代の仲間外れやいじめの経験':'仲間外れやいじめを経験した方には、少し反応が変わるだけで「また自分だけが外されるかもしれない」と先回りして身を守る反応が見られることがあります。',
  '過去の恋人から浮気や裏切りを受けた経験':'信じた相手から裏切られた方には、同じ痛みを避けるために、相手の返信や行動の小さな変化を強く確認する反応が見られることがあります。',
  '両親の離婚や片親の家庭で育った経験':'身近な関係が変化した経験を持つ方には、「大切な関係も突然終わるかもしれない」という不安が恋愛の中で表れやすいことがあります。',
  '親から十分な愛情を感じられなかった経験':'親から十分な愛情を感じられなかった方には、「そのままの自分では愛されない」「もっと求めないと気持ちは伝わらない」という考え方が残ることがあります。',
  '頑張った時だけ認めてもらえると感じた経験':'頑張った時に認められてきた方には、恋愛でも「役に立つ自分」「彼に合わせられる自分」でいないと愛されないと感じる傾向が見られることがあります。',
  '自分の気持ちを否定された経験':'気持ちを伝えた時に否定された方には、本音を言う前に相手の反応を考え、我慢したあとで不安が大きくなる傾向が見られることがあります。',
  '家族の機嫌を気にして過ごした経験':'家族の機嫌を気にして過ごした方には、相手の表情や返信の温度から気持ちを読み取り、自分より相手を優先する傾向が見られることがあります。'
};

function reactionInsight(reaction) {
  if (reaction.includes('優しく安心')) return '彼が優しく安心させてくれると一度は落ち着けても、安心を彼の言葉だけに任せる状態では、次に反応が変わった時に前より強い不安が起きやすくなります。';
  if (reaction.includes('次第に減った')) return '最初は安心させてくれた彼の反応が減ったことで、「もっと伝えれば分かってもらえるかも」と確認が増え、彼はさらに距離を取りたくなる流れが生まれていた可能性があります。';
  if (reaction.includes('距離') || reaction.includes('重い') || reaction.includes('疲れる')) return '安心したくて起こした行動が彼には負担として伝わり、彼が距離を取るほど、さらに不安が強くなる循環ができていた可能性があります。';
  if (reaction.includes('喧嘩') || reaction.includes('感情的')) return 'お互いに「分かってほしい」という気持ちが強くなるほど、安心を作る会話ではなく、どちらが正しいかを確かめるやり取りになっていた可能性があります。';
  return '彼の反応がはっきり分からない状態でも、不安を1人で抱える時間が長くなり、頭の中で悪い結末を大きくしていた可能性があります。';
}

function partnerMessage() {
  const flags = new Set(diagnosis.flags);
  const reaction = selectedByKey('partner_reaction')[0] || {};
  const contact = selectedByKey('contact_path')[0] || {};
  if (flags.has('contact_refused') || flags.has('blocked')) return ['今は、自分の気持ちと距離を尊重してほしいと思っていそうです','完全に嫌いだと決めつける必要はありません。ただ、今は彼が求めている距離を守ることで、これ以上警戒を強めないことが大切です。'];
  if (flags.has('work_busy')) return ['あなたを嫌いというより、今は恋愛に向き合う余裕がなくなっていそうです','仕事が忙しいという言葉の裏には、関係を完全に切りたい気持ちではなく、恋愛に使える心や時間が足りない状態が考えられます。負担の少ない関わり方から、安心感を作り直せる可能性があります。'];
  if (flags.has('relationship_tired')) return ['あなたを嫌いというより、以前と同じ関わり方になることに疲れや不安を感じていそうです','関係そのものを否定しているというより、同じすれ違いを繰り返すことを避けたい気持ちが強い可能性があります。以前とは違う安心感を体験してもらうことが必要です。'];
  if (flags.has('same_again')) return ['彼はあなたを嫌いなのではなく、「復縁しても、また苦しくなるかも」と心配していそうです','彼が避けたいのはあなた自身というより、以前と同じ不安や確認のやり取りが繰り返されることかもしれません。気持ちがないから戻らないのではなく、戻って大丈夫だと思える材料がまだ足りない状態だと考えられます。'];
  if (flags.has('friends_only')) return ['関係を切りたいわけではないものの、恋愛に戻ることには迷いがありそうです','まずは安心して関われる相手として、以前とは違う関係を体験してもらうことが大切です。'];
  if ((reaction.partner || 0) >= 2) return ['彼はあなたを嫌いというより、「どう接すれば不安にさせずに済むのか」が分からなくなっていそうです','気持ちを確認されるたびに、安心させ続けなければならない負担を感じていた可能性があります。今は好き嫌いの答えよりも、以前とは違う落ち着いた関係を作れるかを見ている段階かもしれません。'];
  if (contact.contact < 3) return ['あなたとのつながりを、完全に手放した状態ではなさそうです','連絡手段や接点が残っていることは、少なくとも今すぐ関係を完全に切ろうとしていないサインの一つです。焦って答えを求めず、安心して関われる時間を重ねることで、気持ちが動く余地はあります。'];
  return ['あなたとの関係を完全に終わらせたい状態とは限りません','今は無理に距離を縮めず、彼の気持ちを尊重しながら、関係を悪化させないことが次の可能性につながります。'];
}

function currentRelationshipAnswer() {
  return diagnosis.stage === 'reply' ? optionText('reply_state') || optionText('current_distance') || optionText('last_contact') : diagnosis.stage === 'remeet' ? optionText('meeting_state') : optionText('interaction_state');
}

const stageExplanations = {
  reply:'「返信のブロック」とは、彼が返信しても大丈夫だと思える安心感がまだ足りず、やり取りが止まっている理由のことです。',
  remeet:'「再会のブロック」とは、連絡はできても、彼がまた会いたいと思える安心感がまだ足りず、再会の手前で関係が止まっている理由のことです。',
  reunion:'「復縁のブロック」とは、会うことはできても、彼の中に「また同じ関係になるかもしれない」という不安が残り、復縁の手前で止まっている理由のことです。',
  accelerator:'今は大きなブロックを外すよりも、彼の中にある「また一緒にいたい」という気持ちを育てるフェーズです。'
};

const selfesteemStageExplanations = {
  reply:'彼が返信を負担に感じない距離感を作ることが、次の一歩です。連絡を急がず、今の彼の反応に合わせて進める必要があります。',
  remeet:'連絡は取れていても、2人で会うところまでは進めていません。彼が「また会いたい」と思える関係を作ることが、次の一歩です。',
  reunion:'会うことはできても、もう一度付き合うところまでは進めていません。以前とは違う安心感を彼に感じてもらうことが、次の一歩です。',
  accelerator:'返信や再会はできている状態です。焦って答えを求めず、彼が「また付き合いたい」と思える関係を育てる段階です。'
};

function stageReason() {
  const breakup = optionText('breakup_style');
  const current = currentRelationshipAnswer();
  return conceptMode === 'selfesteem'
    ? [`別れ方は「${breakup}」`,`今の2人は「${current}」という状況です`,selfesteemStageExplanations[diagnosis.stage]]
    : [`「${breakup}」という別れ方と、`,`現在の「${current}」という回答を見ると、`,stageExplanations[diagnosis.stage]];
}

const actionContent = {
  reply:{do:['彼が求めている距離を尊重する','彼の反応がなくても、自分の生活へ戻れる状態を作る','次に動く前に、別れ方と現在の状況を整理する'],dont:['別の連絡手段から追いかける','不安なまま追加の連絡を重ねる','復縁できるかを今すぐ彼に確認する']},
  remeet:{do:['彼の反応だけで一日が崩れない状態を作る','彼が負担を感じにくい自然な関係へ戻す','会うことを急がず、今の反応を丁寧に見る'],dont:['不安な状態で会おうとする','一つの返信だけで距離が縮まったと判断する','復縁の気持ちを繰り返し伝える']},
  reunion:{do:['言葉ではなく、以前と違う自分を関わりの中で見せる','安心して一緒にいられる時間を増やす','彼の反応を複数合わせて判断する'],dont:['会えたことだけで復縁できると判断する','彼に答えや決断を急がせる','変わったことを言葉だけで証明しようとする']},
  accelerator:{do:['今の良い関係を焦らず維持する','一緒にいる心地よさと楽しい感情を増やす','復縁後に作りたい関係を自分の中で明確にする'],dont:['良い反応一つで復縁を迫る','彼の気持ちを試す行動をする','不安から関係を急に進める']}
};

function renderResult() {
  if (v2Mode) {
    const decision = renderVersion2Result();
    if (!previewMode) submitToGoogleForm(buildV2FormData(decision));
    return;
  }
  const stage = stageData[diagnosis.stage];
  const partner = partnerMessage();
  document.querySelectorAll('.result-person-name').forEach(node => { node.textContent = profile.name; });
  $('result-photo').src = stage.photo;
  const trigger = optionText('trigger');
  const thought = optionText('thought');
  const actions = selectedByKey('anxious_actions').slice(0,2).map(opt => opt.text).join('・');
  const reaction = optionText('partner_reaction');
  const dominantTag = diagnosis.tags[0] || 'abandonment';
  const coreNeed = heartNeeds[dominantTag] || heartNeeds.abandonment;
  const tendencyInsight = tendencyInsights[dominantTag] || tendencyInsights.abandonment;
  setLines('loop-title',[`「${thought.replace(/[「」]/g,'')}」と感じた時、`,'このような行動が起きやすかったようです']);
  $('reaction-loop').innerHTML = [trigger,thought,actions,reaction,'さらに不安が大きくなる'].map((text,index) => `<div class="loop-step">${text}</div>${index < 4 ? '<span>↓</span>' : ''}`).join('');
  setParagraphs('loop-copy',[
    `${profile.name}さんは、${trigger}に${thought}と考え、「${actions}」という行動で安心を取り戻そうとしていたようです。`,
    `この時に本当に欲しかったのは、彼からの答えそのものではなく、「${coreNeed}」だった可能性があります。`,
    reactionInsight(reaction),
    conceptMode === 'selfesteem'
      ? `${tendencyInsight}自分への自信が彼の反応で揺れやすいと、安心を求める行動が増えることがあります。復縁に向けて、まず整えたい部分です。`
      : `${tendencyInsight}これは性格の問題ではなく、不安から自分を守るために身についた反応です。ここが、復縁に向けて最初に整えたいポイントです。`
  ]);
  const topTags = diagnosis.tags.slice(0,3);
  setLines('heart-title',conceptMode === 'selfesteem'
    ? (diagnosis.belief === 'まだ明確ではない'
      ? ['彼の反応によって、自分への自信が','揺れやすくなっているようです']
      : [`「${diagnosis.belief}」という考えが、`,'自分への自信を揺らしている可能性があります'])
    : (diagnosis.belief === 'まだ明確ではない' ? ['今は、彼の反応によって','ハートが揺れやすくなっています'] : [`「${diagnosis.belief}」という不安が、`,'表れている可能性があります']));
  $('heart-tags').innerHTML = topTags.map(tag => `<span>${tagLabels[tag]}</span>`).join('');
  setParagraphs('heart-copy',conceptMode === 'selfesteem' ? [
    `${profile.name}さんの回答では、彼の反応が変わると「${thought.replace(/[「」]/g,'')}」と考え、「${actions}」という行動を取りやすかったようです。`,
    `本当に欲しかったのは「${coreNeed}」だったのかもしれません。自分の価値や安心感を彼の反応だけで確かめようとすると、自己肯定感が揺れやすくなります。`,
    `${trigger}、実際には気持ちが離れたと決まっていなくても、自分に自信が持てず、悪い結末を想像しやすくなります。`,
    `その不安から「${actions}」という行動が増え、彼とのすれ違いを重ねて別れにつながった可能性があります。自己肯定感を整えることは、復縁に向けて彼と落ち着いて向き合うための土台になります。`
  ] : [
    `${profile.name}さんの回答内容を見ると、彼へ愛情を求めすぎたり、嫌われないように自分を抑えたりする傾向が起きやすいようです。`,
    `満たしたかったのは、彼の愛情そのものというより、「${coreNeed}」です。この安心を自分の中で感じにくい部分を、ここでは「ハートの欠け」と呼んでいます。`,
    `この欠けが反応すると、${trigger}だけで心が危険を感じ、実際には別れが決まっていなくても、${thought}と考えやすくなります。`,
    `その結果、「${actions}」という行動で欠けを埋めようとしていた可能性があります。彼を好きだからだけではなく、安心を失う怖さが行動を強くしていたと考えられます。`
  ]);
  const hasPast = diagnosis.past.length > 0;
  const selectedPast = diagnosis.past.slice(0,2);
  const pastText = hasPast ? selectedPast.join('・') : 'まだ言葉になっていない過去の体験';
  const pastFirstStep = hasPast ? selectedPast.join('<br>') : pastText;
  $('past-chain').innerHTML = `<div>${pastFirstStep}</div><span>↓</span><div>「${diagnosis.belief}」という考え方</div><span>↓</span><div>${trigger}${conceptMode === 'selfesteem' ? '<br>自分への自信が揺らぐ' : 'にハートが反応'}</div><span>↓</span><div>${actions}</div>`;
  setLines('past-title',diagnosis.belief === 'まだ明確ではない' ? ['今の不安につながる背景を、回答から整理しました'] : [`「${diagnosis.belief}」と感じやすい背景が、回答から見えてきました`]);
  const commonPastPattern = selectedPast.map(item => pastInsights[item]).filter(Boolean).join(' ');
  setParagraphs('past-copy',hasPast ? [
    `${profile.name}さんが選んだ「${pastText}」には、今の恋愛で起きている不安と重なる部分があります。`,
    commonPastPattern,
    conceptMode === 'selfesteem'
      ? `${profile.name}さんの場合、その経験と「${diagnosis.belief}」という考え方が重なり、${trigger}に自分への自信が揺れた可能性があります。`
      : `${profile.name}さんの場合は、その経験から「${diagnosis.belief}」という考え方が残り、${trigger}にハートの欠けが反応した可能性があります。`,
    `その瞬間、目の前の返信や出来事だけでなく、過去に感じた寂しさや怖さまで一緒に動くため、「${actions}」という行動が必要以上に強くなっていたと考えられます。`
  ] : [
    '今回の回答だけでは、過去のどの体験とつながっているかまでは断定できません。',
    `ただ、${trigger}に${thought}と感じ、「${actions}」という行動で安心を取り戻そうとする流れは見えてきました。`,
    'はっきりした出来事を思い出せなくても、安心を彼の反応だけに任せない状態を作ることが、同じ不安を繰り返さないために大切です。'
  ]);
  setParagraphs('pattern-impact',conceptMode === 'selfesteem' ? [
    '自己肯定感が揺れたときの反応は、今の彼との関係だけでなく、今後の恋愛にも影響することがあります。',
    '自分への安心感を育てると、不安なまま追ったり我慢したりせず、彼との関係に合った行動を選びやすくなります。復縁の可能性を高めるためにも大切な土台です。'
  ] : [
    'この恋愛傾向は、今の彼との復縁だけでなく、今後の恋愛にも影響します。',
    '彼との関係だけを変えるのではなく、不安が起きる仕組みから整えることで、復縁したあとも同じ問題を繰り返しにくくなります。'
  ]);
  const partnerTitle = partner[0].split('、');
  setLines('partner-title',partnerTitle.length > 1 ? [`${partnerTitle.shift()}、`,partnerTitle.join('、')] : partnerTitle);
  const breakupReason = optionText('breakup_reason');
  const breakupWords = optionText('breakup_words');
  const partnerEvidence = [`別れの理由として「${breakupReason}」を選び`];
  if (breakupWords && breakupWords !== '特に言われていない') partnerEvidence.push(`別れ際には${breakupWords}と言われ`);
  partnerEvidence.push(`今は「${currentRelationshipAnswer()}」という状況です。`);
  setParagraphs('partner-copy',[
    partnerEvidence.join('、'),
    partner[1],
    diagnosis.stage === 'accelerator' ? '今の彼は、あなたとの時間に心地よさを感じる余地がありそうです。ただし、一つの良い反応だけで復縁を急ぐより、「前とは違う関係を作れそう」と感じてもらうことが、気持ちを復縁へ動かす鍵になります。' : '彼の中で迷いが残っているのは、気持ちが完全になくなったからとは限りません。「戻っても同じことを繰り返さない」と思える安心が増えることで、関係の見え方が変わる余地があります。'
  ]);
  const selfesteemStageTitles = {
    reply:'今は「返信」の手前で止まっています',
    remeet:'今は「再会」の手前で止まっています',
    reunion:'今は「復縁」の手前で止まっています',
    accelerator:'今は復縁に向けて関係を深める段階です'
  };
  setLines('stage-title',[conceptMode === 'selfesteem' ? selfesteemStageTitles[diagnosis.stage] : (diagnosis.stage === 'accelerator' ? '今は「復縁のアクセル」を踏むフェーズです' : `今は「${stage.label}」を越えるフェーズです`)]);
  setLines('stage-reason',stageReason());
  document.querySelectorAll('.stage-road div').forEach(node => node.classList.toggle('current', node.dataset.stage === diagnosis.stage));
  $('do-list').innerHTML = actionContent[diagnosis.stage].do.map(item => `<li>${item}</li>`).join('');
  $('dont-list').innerHTML = actionContent[diagnosis.stage].dont.map(item => `<li>${item}</li>`).join('');
  const isMember = audienceMode === 'member';
  const keyword = diagnosis.canConsult ? '未来設計' : '後悔しない';
  $('offer-panel').hidden = isMember;
  $('member-panel').hidden = !isMember;
  $('result-keyword').textContent = keyword;
  $('copy-keyword-btn').textContent = `「${keyword}」をコピーする`;
  $('copy-status').textContent = '';
  showScreen('result-screen');
  track('result_view',{heart_level:diagnosis.heartLevel,current_stage:diagnosis.stage,audience:audienceMode});
  if (!previewMode) submitToGoogleForm();
}

function finishDiagnosis() {
  if (completed) return;
  completed = true;
  diagnosis = buildDiagnosis();
  track('diagnosis_complete',{heart_level:diagnosis.heartLevel,current_stage:diagnosis.stage});
  showScreen('loading-screen');
  const items = [...document.querySelectorAll('.analysis-item')];
  const statuses = ['別れ方を確認しています…','恋愛中の反応をつないでいます…',conceptMode === 'selfesteem' ? '自己肯定感が揺れる場面を整理しています…' : 'ハートの傷を整理しています…','今の彼の気持ちを考えています…',v2Mode ? '回答から今の状況を整理しています…' : '復縁ステージを確認しています…','カルテを仕上げています…'];
  items.forEach(item => item.classList.remove('done'));
  $('loading-bar').style.width = '0%';
  statuses.forEach((status,index) => window.setTimeout(() => {
    items[index].classList.add('done');
    $('loading-status').textContent = status;
    $('loading-bar').style.width = `${((index + 1) / statuses.length) * 100}%`;
  }, index * 900));
  window.setTimeout(() => { $('loading-status').textContent = 'あなた専用の復縁カルテが完成しました'; }, 5700);
  window.setTimeout(renderResult, 6800);
}

function answerSummary(index) {
  return selectedOptions(index).map(opt => typeof opt === 'string' ? opt : opt.text).join('／');
}

function groupedAnswers(start,end) {
  const lines = [];
  for (let i = start; i <= end; i += 1) lines.push(`Q${i + 1}:${answerSummary(i)}`);
  return lines.join('｜');
}

function submitToGoogleForm(responseData) {
  if (previewMode || responseSubmitted) return;
  const iframe = document.createElement('iframe');
  const iframeName = `karute_${Date.now()}`;
  iframe.name = iframeName;
  iframe.hidden = true;
  const form = document.createElement('form');
  form.action = 'https://docs.google.com/forms/d/e/1FAIpQLScQG2p7YdrsRRnE2Y8LSCMWKNTwpKdRfDLsorCwqzWxz61ONw/formResponse';
  form.method = 'POST';
  form.target = iframeName;
  form.hidden = true;
  const data = responseData ?? {
    'entry.808125093':profile.name,
    'entry.1761508389':`本人年齢:${profile.age}｜本人職業:${profile.job}｜本人年収:${profile.income}｜彼年齢:${profile.partnerAge}｜彼職業:${profile.partnerJob}｜彼年収:${profile.partnerIncome}`,
    'entry.1005036062':groupedAnswers(0,2),
    'entry.199990545':groupedAnswers(3,5),
    'entry.838626022':groupedAnswers(6,8),
    'entry.1200021442':groupedAnswers(9,11),
    'entry.1848582778':groupedAnswers(12,15),
    'entry.1178729743':groupedAnswers(16,19),
    'entry.721169860':`対象:${audienceMode === 'member' ? '購入者' : '購入前'}｜コンセプト:${conceptMode === 'selfesteem' ? '自己肯定感' : 'ハートの欠け'}｜heart_score:${diagnosis.heartScore}｜heart_level:${diagnosis.heartLevel}｜heart_tags:${diagnosis.tags.join(',')}｜stage:${diagnosis.stage}｜belief:${diagnosis.belief}｜flags:${diagnosis.flags.join(',')}｜除外:${diagnosis.exclusions.join('/') || 'なし'}｜CTA:${audienceMode === 'member' ? memberKeyword : (diagnosis.canConsult ? '未来設計' : '後悔しない')}${audienceMode === 'prospect' ? `｜相談見込み点:${diagnosis.leadScore}｜本人年収点:${diagnosis.incomeScore}｜連絡経路加点:${diagnosis.contactScore}` : ''}`
  };
  Object.entries(data).forEach(([name,value]) => {
    const input = document.createElement('input');
    input.type = 'hidden'; input.name = name; input.value = value; form.appendChild(input);
  });
  document.body.append(iframe,form);
  responseSubmitted = true;
  form.submit();
  window.setTimeout(() => { iframe.remove(); form.remove(); },15000);
}

document.addEventListener('DOMContentLoaded',() => {
  if (audienceMode === 'prospect') {
    for (const [id, unknownLabel] of [['user-income-select','分からない'],['partner-income-select','分からない']]) {
      $(id).replaceChildren(
        new Option('選択してください',''),
        ...prospectIncomeOptions.map(value => new Option(value,value)),
        new Option(unknownLabel,unknownLabel)
      );
    }
    document.querySelector('label[for="user-income-select"]').textContent = '現在の年収（分かる範囲で）';
    document.querySelector('label[for="partner-income-select"]').textContent = '彼の現在の年収（分かる範囲で）';
  }
  if (conceptMode === 'selfesteem') {
    document.body.classList.add('selfesteem-mode');
    $('start-lead').innerHTML = '20個の質問から、<br>自己肯定感と別れのつながり、<br>今の彼の気持ちと次にやることを整理します。';
    $('analysis-self').innerHTML = '<b>✓</b>自己肯定感が揺れる場面を整理';
    $('result-heading').innerHTML = '<span id="result-name" class="result-person-name">あなた</span>さんが復縁するために<br>やるべきことが見えてきました';
    $('self-panel-label').innerHTML = '<span class="result-person-name">あなた</span>さんの自己肯定感が揺れる場面';
    $('past-panel-label').innerHTML = '<span class="result-person-name">あなた</span>さんの自信が下がりやすい背景';
    document.querySelector('.stage-panel .panel-label').innerHTML = '<b>5</b>別れ方から見る復縁の現在地';
    document.querySelector('.stage-road [data-stage="accelerator"]').textContent = '関係を深める';
    document.querySelector('.judge-note').innerHTML = '彼の一つの反応だけで<br>次の段階へ進んでいいとは限りません。<br>自分に都合よく判断せず<br>彼の言葉や反応を合わせて見る必要があります。';
    document.querySelector('#user-income-select + .field-note').textContent = '※無理のない進め方や、個別相談のご案内を考えるために使用します。';
    $('self-map-title').hidden = false;
  }
  if (audienceMode === 'member') {
    document.body.classList.add('member-mode');
    $('audience-badge').hidden = false;
    $('start-title').innerHTML = 'ジロー式 <span>復縁診断</span>';
    $('start-lead').innerHTML = '20個の質問から、<br>今の彼の気持ちと、<br>これからのサポート方針を整理します。';
    $('start-btn').textContent = 'サポート受講生専用の診断を始める';
    $('member-keyword').textContent = memberKeyword;
    $('copy-member-keyword-btn').textContent = `「${memberKeyword}」をコピーする`;
  }
  if (v2Mode) initializeVersion2();
  track('diagnosis_view',{audience:audienceMode});
  $('start-btn').addEventListener('click',() => showScreen('profile-screen'));
  $('profile-next-btn').addEventListener('click',() => {
    const name = $('user-name-input').value.trim();
    const age = Number($('user-age-input').value);
    const job = $('user-job-select').value;
    const income = $('user-income-select').value;
    if (!name) return $('profile-error').textContent = '公式LINEで使用しているお名前を入力してください。';
    if (!Number.isInteger(age) || age < 15 || age > 99) return $('profile-error').textContent = '年齢を半角数字で入力してください。';
    if (!job) return $('profile-error').textContent = '現在のお仕事を選択してください。';
    if (!income) return $('profile-error').textContent = '現在の年収に近いものを選択してください。';
    const extras = v2Mode ? readV2Profile('user') : {};
    if (!extras) return;
    profile = { ...profile,...extras,name,age,job,income };
    $('profile-error').textContent = '';
    showScreen('partner-profile-screen');
  });
  $('partner-profile-next-btn').addEventListener('click',() => {
    const partnerAge = Number($('partner-age-input').value);
    const partnerJob = $('partner-job-select').value;
    const partnerIncome = $('partner-income-select').value;
    if (!Number.isInteger(partnerAge) || partnerAge < 15 || partnerAge > 99) return $('partner-profile-error').textContent = '彼の年齢を半角数字で入力してください。';
    if (!partnerJob) return $('partner-profile-error').textContent = '彼の現在のお仕事を選択してください。';
    if (!partnerIncome) return $('partner-profile-error').textContent = '彼の現在の年収に近いものを選択してください。';
    const extras = v2Mode ? readV2Profile('partner') : {};
    if (!extras) return;
    profile = { ...profile,...extras,partnerAge,partnerJob,partnerIncome };
    $('partner-profile-error').textContent = '';
    questions = v2Mode ? [...v2Questions(), ...contactBranch] : [...coreQuestions];
    answers = Array(v2Mode ? questions.length : 20).fill(null); currentIndex = 0; completed = false; responseSubmitted = false;
    track('diagnosis_start'); renderQuestion(); showScreen('question-screen');
  });
  $('partner-profile-back-btn').addEventListener('click',() => showScreen('profile-screen'));
  $('multi-next-btn').addEventListener('click',() => {
    if (!(v2Mode && questions[currentIndex].optional) && (!answers[currentIndex] || answers[currentIndex].length === 0)) return;
    track('question_answered',{question_number:currentIndex + 1,question_key:questions[currentIndex].key});
    nextQuestion();
  });
  $('back-btn').addEventListener('click',() => {
    if (currentIndex === 0) return;
    track('question_back',{from_question:currentIndex + 1,to_question:currentIndex});
    currentIndex -= 1; renderQuestion();
  });
  $('copy-keyword-btn').addEventListener('click',async() => {
    const keyword = $('result-keyword').textContent;
    try { await navigator.clipboard.writeText(keyword); }
    catch (_) {
      const input = document.createElement('textarea');
      input.value = keyword;
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      input.remove();
    }
    $('copy-status').textContent = `「${keyword}」をコピーしました。公式LINEに戻って送ってください。`;
    track('keyword_copy',{keyword,heart_level:diagnosis?.heartLevel,current_stage:diagnosis?.stage});
  });
  $('copy-member-keyword-btn').addEventListener('click',async() => {
    try { await navigator.clipboard.writeText(memberKeyword); }
    catch (_) { window.prompt('この言葉をコピーしてください',memberKeyword); }
    $('copy-member-keyword-btn').textContent = 'コピーしました ✓';
    track('member_keyword_copy',{keyword:memberKeyword,heart_level:diagnosis?.heartLevel,current_stage:diagnosis?.stage});
  });
  $('close-btn').addEventListener('click',() => window.close());
  window.addEventListener('pagehide',() => {
    if (!completed && currentIndex > 0) track('diagnosis_abandon',{question_number:currentIndex + 1});
  });
});
