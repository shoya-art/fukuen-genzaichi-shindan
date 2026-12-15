// This file only changes the purchase-before self-esteem V2.
function v2Questions(relationshipKind, saved = new Map()) {
  const base = coreQuestions.map((q,i) => ({
    ...q, options:[...q.options],
    phase:i < 7 ? '別れ方と今の2人' : i < 14 ? 'あなたの恋愛傾向' : '自信とこれからの関係'
  }));
  const byKey = key => base.find(q => q.key === key);
  if (Number.isInteger(relationshipKind) && relationshipKind !== 0) byKey('elapsed').text = '彼と距離ができてから、<br>どのくらい経ちますか？';
  byKey('elapsed').options.push('関係が終わったか、はっきりしていない');
  byKey('breakup_words').options.splice(-1,0,option('「この先、2人でうまくいく自信がない」',{flag:'future_doubt'}));
  const status = byKey('relationship_status');
  status.text = 'あなたと彼の関係や、現在の状況について<br>当てはまるものを教えてください';
  status.multiple = true;
  status.note = '複数選択できます。当てはまるものをすべて選んでください';
  status.options = [
    ...status.options.filter(opt => ['user_partner','married'].includes(opt.flag)),
    option('今回の彼とは不倫関係だった',{flag:'affair'}),
    option('過去に離婚したことがある'),
    option('復縁したい彼は元旦那さん',{flag:'former_spouse'}),
    option('自分に子どもがいる（一緒に暮らしている）',{flag:'has_children'}),
    option('自分に子どもがいる（別々に暮らしている）',{flag:'has_children'}),
    option('どれにも当てはまらない',{exclusive:true})
  ];
  const girlfriend = question('partner_girlfriend','彼に今、新しく付き合っている人いますか？',[
    option('いない'), option('いるかもしれない・いそう'), option('確実にいる',{flag:'new_partner'}), option('分からない')
  ],{phase:status.phase});
  const relationshipUpdates = [girlfriend];
  if (saved.get('partner_girlfriend') === 1) relationshipUpdates.push(question('girlfriend_context','「いるかもしれない・いそう」と思ったきっかけは？',[
    option('彼から、付き合っている人がいると直接聞いた',{flag:'new_partner'}),
    option('知人から「彼女がいるかも」と聞いた'),
    option('女性と一緒にいるところや、気になる投稿を見た'),
    option('本人からは聞いていないけど、なんとなくそう思った'),
    option('はっきりしたきっかけは分からない')
  ],{phase:status.phase}));
  base.splice(base.indexOf(status)+1,0,...relationshipUpdates);
  const contact = byKey('contact_path');
  contact.options[2] = option('職場・学校・趣味・共通の知人などで接点がある',{contact:1});
  contact.options[4] = option('彼にブロックされている',{contact:3,flag:'blocked'});
  byKey('trigger').options.splice(-1,0,option('会えない日に、彼が何をしているか分からなかった時',{tag:'monitoring'}));
  byKey('anxious_actions').options.splice(-1,0,
    option('寂しくても「大丈夫」と言って、本音は言えなかった',{heart:2,tag:'self_suppress'}),
    option('言葉で伝えられず、不機嫌な態度に出た',{heart:2,tag:'emotional'})
  );
  byKey('self_abandon').options.splice(-1,0,
    option('自分ばかり頑張っていると感じていた',{heart:2,tag:'over_adapt'}),
    option('自分がしたことと同じくらい、彼にも返してほしいと思っていた',{heart:2,tag:'love_check'}),
    option('自分にとって当たり前のことを、彼にも求めていた',{heart:2,tag:'emotional'})
  );
  const past = byKey('past_experience');
  past.text = 'これまでの人間関係で、<br>経験したことに近いものはありますか？';
  past.note = '複数選択・任意｜家族や友達、過去の恋人とのことも含めて、心当たりのあるものだけ選んでください。無理に思い出さなくて大丈夫です';
  past.optional = true;
  past.options = [
    ['家族の機嫌を見て、頼みごとや自分の希望を言えなかった','over_adapt'],
    ['家族に心配をかけたくなくて、困っていても「大丈夫」と言っていた','self_suppress'],
    ['失敗すると誰かと比べられたり、できたときだけ褒められたりした','worth'],
    ['寂しかったり困っていたりしても、気持ちを聞いてもらえなかった','worth'],
    ['家族と離れたり家庭の状況が変わったりして、安心できる居場所が変わった','abandonment'],
    ['学校や職場で、仲間に入れてもらえないことがあった','abandonment'],
    ['本音を話したら「気にしすぎ」などと言われ、話しづらくなった','self_suppress'],
    ['仲が良かった人が、理由が分からないまま急に離れていった','abandonment'],
    ['周りに合わせているときだけ、仲間に入れてもらえると感じた','over_adapt'],
    ['信じていた相手に浮気をされたり、大きな嘘をつかれたりした','betrayal'],
    ['恋人から急に別れを告げられたり、連絡が途切れたりした','abandonment'],
    ['寂しいと伝えたら「重い」と言われて、その後は言いにくくなった','self_suppress'],
    ['自分ばかりが予定や気持ちを合わせて、関係を続けていた','over_adapt']
  ].map(([text,tag]) => option(text,{past:text,tag})).concat(option('特に思い当たらない',{exclusive:true}));
  const belief = byKey('belief');
  belief.text = '恋愛をしているとき、<br>繰り返し考えやすいことはありますか？';
  belief.note = '複数選択できます。一度だけ思ったことより、気づくと何度も考えていることに近いものを選んでください';
  belief.options = [
    ['少し距離を感じると、このまま相手が離れていきそうに思う','abandonment'],
    ['相手が仕事や友達を優先すると、私は大事にされていない気がする','comparison'],
    ['「好き」と言ってもらえなかったり、確認できなかったりすると安心しづらい','love_check'],
    ['「会いたい」「寂しい」と言うと、重いと思われそう','self_suppress'],
    ['意見が違うときに本音を言うと、関係が悪くなりそう','self_suppress'],
    ['自分が折れたり我慢したりすれば、関係は続くと思う','over_adapt'],
    ['相手の態度が変わると、私が何か悪いことをしたのかもと思う','self_blame'],
    ['もっと頑張ったり役に立ったりしないと、大切にしてもらえない気がする','worth'],
    ['相手から求められていないと、自分に自信が持てなくなる','worth'],
    ['素の自分を見せたら、いつか好かれなくなる気がする','worth'],
    ['相手がどうしているか分からない時間は、何か悪いことを想像してしまう','monitoring'],
    ['相手を信じたいと思っても、また裏切られたり傷ついたりするのが怖い','betrayal']
  ].map(([text,tag]) => option(text,{belief:text,tag,heart:2})).concat(option('特に思い当たらない',{exclusive:true}));
  const twoChoices = {multiple:true,max:2,note:'近いものを2つまで選んでください',phase:'自信とこれからの関係'};
  const why = question('why_reconcile','なぜ彼と復縁したいですか？',[
    option('彼といると、自然体でいられて安心できた'),
    option('自分のことを理解してくれて、弱い部分も見せられた'),
    option('今までの恋愛で、一緒にいる時間が一番楽しかった'),
    option('彼の人柄や、仕事・物事に向き合う姿勢を尊敬している'),
    option('趣味や価値観が合い、彼といることで自分も成長できた'),
    option('彼の短所も含めて、大切に思っている'),
    option('結婚や同棲を話していた、または彼と叶えたい未来がある'),
    option('離れてから、彼の大切さに気づいた'),
    option('まだ気持ちを整理している途中',{exclusive:true})
  ],twoChoices);
  const needs = question('reconcile_needs','彼と復縁するために、<br>今のあなたには何が必要だと思いますか？',[
    option('彼が返信できない日も、自分の時間を楽しめるようになりたい'),
    option('不安になっても、深読みしすぎず一度落ち着いて考えたい'),
    option('気持ちが高ぶったときも、落ち着いて言葉で伝えたい'),
    option('相手に合わせすぎず、本音や自分の意見を伝えたい'),
    option('お互いの考えや予定を大切にしながら、付き合えるようになりたい'),
    option('自分自身に自信を持ち、ありのままの自分を好きになりたい'),
    option('恋愛以外でも、自分らしく過ごせるようになりたい'),
    option('まだ何を変えたいか分からない',{exclusive:true})
  ],twoChoices);
  const supportHistory = question('past_support','復縁について、これまで誰かに<br>相談したことはありますか？',[
    option('ジローの発信や無料プレゼントを見ている'),
    option('他の復縁アドバイザーの個別相談を受けた',{supportSignal:'他の復縁アドバイザーの個別相談あり'}),
    option('他の復縁サポートを有料で受けた'),
    option('有料の占いや恋愛相談を利用した',{supportSignal:'有料の占い・恋愛相談の利用あり'}),
    option('友人や家族に相談した'),
    option('誰にも相談したことがない',{exclusive:true})
  ],{multiple:true,note:'当てはまるものをすべて選んでください',phase:'自信とこれからの関係'});
  base.splice(base.length - 1,0,why);
  base.push(needs,supportHistory);
  const opening = [question('relationship_kind','彼との関係に一番近いものを教えてください',[
    '恋人として付き合っていた','付き合ってはいなかったけど、恋人に近い関係だった','友達・知り合いとして関わっていた',
    '私の片思いだった','直接会ったことはなく、LINEやSNSでやり取りしていた','どれにも当てはまらない'
  ],{phase:'付き合っていた頃'})];
  if (!Number.isInteger(relationshipKind) || relationshipKind < 2) opening.push(question('relationship_duration',
    relationshipKind === 1 ? '彼と恋人に近い関係だった期間は、どのくらいですか？' : '彼との交際期間は、どのくらいですか？',
    ['1ヶ月未満','1ヶ月以上〜2ヶ月未満','2ヶ月以上〜3ヶ月未満','3ヶ月以上〜4ヶ月未満','4ヶ月以上〜5ヶ月未満','5ヶ月以上〜6ヶ月未満','6ヶ月以上〜1年未満','1年以上〜2年未満','2年以上'],{phase:'付き合っていた頃'}));
  return [...opening,...base];
}

function v2DistanceQuestion() {
  return question('travel_distance','今、2人はどのくらい離れた場所に住んでいますか？',[
    option('近くに住んでいて、会いに行きやすい',{canTravel:true}),
    option('無理なく日帰りで会える距離',{canTravel:true}),
    option('時間やお金はかかるけど、日帰りで会える',{canTravel:true}),
    option('日帰りで会うのは難しい'), option('今はどれくらい離れているか分からない')
  ]);
}

function v2QuestionsForProfile(saved = new Map(), info = profile) {
  const base = v2Questions(saved.get('relationship_kind'),saved);
  const chosen = q => {
    const value = saved.get(q.key);
    return (q.multiple ? (Array.isArray(value) ? value : []) : Number.isInteger(value) ? [value] : []).map(index => q.options[index]);
  };
  const contact = chosen(base.find(q => q.key === 'contact_path'))[0] || {};
  if (contact.flag === 'no_contact') return [...base,...noContactBranch];
  if (contact.contact >= 3) return [...base,...blockedBranch];

  const originalReply = contactBranch[0];
  const reply = {
    ...originalReply,
    options: originalReply.options.flatMap(opt => opt.reply === 3 ? [
      option('連絡したけど、既読のまま返事が来ていない',{reply:3,flag:'read_ignored'}),
      option('連絡したけど、未読のまま返事が来ていない',{reply:3,flag:'unread_ignored'}),
      option('彼にブロックされている',{reply:3,flag:'blocked'})
    ] : [opt])
  };
  const flags = new Set([...base,reply].flatMap(q => chosen(q).map(opt => opt?.flag).filter(Boolean)));
  const near = Number.isInteger(saved.get(reply.key)) && isV2ConsultRoute(v2BeforeDistance(flags,info).routeKey);
  return [...base,reply,...(near ? [v2DistanceQuestion()] : []),contactBranch[1]];
}

const v2Prefectures = '北海道 青森県 岩手県 宮城県 秋田県 山形県 福島県 茨城県 栃木県 群馬県 埼玉県 千葉県 東京都 神奈川県 新潟県 富山県 石川県 福井県 山梨県 長野県 岐阜県 静岡県 愛知県 三重県 滋賀県 京都府 大阪府 兵庫県 奈良県 和歌山県 鳥取県 島根県 岡山県 広島県 山口県 徳島県 香川県 愛媛県 高知県 福岡県 佐賀県 長崎県 熊本県 大分県 宮崎県 鹿児島県 沖縄県 海外'.split(' ');
const v2Occupations = '看護師 医療系専門職 保育士・幼稚園教諭 介護士・福祉職 教員・学校関係 事務職 営業職 販売・接客・サービス業 美容関係 IT・エンジニア・Web関係 クリエイティブ職 製造・工場・技術職 専門職・士業 上記に当てはまらない'.split(' ');
const v2StudentWork = ['まだお仕事はしていない','アルバイト・パートをしている','会社員として働いている','自営業・フリーランスなどで働いている'];

function v2Field(id,label,choices,help) {
  const caption = document.createElement('label');
  caption.htmlFor = id;
  caption.textContent = label;
  const input = document.createElement(choices ? 'select' : 'input');
  input.id = id;
  input.className = 'form-control';
  if (choices) input.append(new Option('選択してください',''),...choices.map(text => new Option(text)));
  else input.placeholder = '普段の呼び名でOK';
  const nodes = [caption,input];
  if (help) {
    const note = document.createElement('small');
    note.className = 'field-note';
    note.textContent = help;
    nodes.push(note);
  }
  return nodes;
}

function installV2Profile(side) {
  const isPartner = side === 'partner';
  const prefix = isPartner ? '彼の' : '';
  const jobs = $(side+'-job-select');
  if (isPartner) jobs.parentElement.prepend(...v2Field('partner-name-input','彼のお名前（ニックネーム可）'));
  const jobLabel = document.querySelector('label[for="'+side+'-job-select"]');
  jobLabel.before(...v2Field(side+'-region',prefix+'お住まいの都道府県',isPartner ? [...v2Prefectures,'分からない'] : v2Prefectures,
    isPartner ? '※2人が住んでいる地域や距離に合わせて、復縁の進め方を考えるために教えてください。' : '※お住まいの地域や彼との距離に合わせて、復縁の進め方を考えるために教えてください。'));
  jobLabel.textContent = isPartner ? '彼の現在の働き方を教えてください' : '現在の働き方を教えてください';
  jobs.querySelectorAll('option').forEach(o => { if (o.value === '学生（仕事もしている）') o.remove(); });
  if (isPartner) jobs.add(new Option('専業主夫'),jobs.options[7]);
  const profession = v2Field(side+'-profession',isPartner ? '彼のお仕事の内容に一番近いものを教えてください' : '現在のお仕事の内容に一番近いものを教えてください',
    isPartner ? [...v2Occupations,'分からない'] : v2Occupations);
  const student = v2Field(side+'-student-work',isPartner ? '彼は学校に通いながら、お仕事もしていますか？' : '学校に通いながら、お仕事もしていますか？',
    isPartner ? [...v2StudentWork,'分からない'] : v2StudentWork);
  jobs.after(...profession,...student);
  const sync = () => {
    profession.forEach(node => { node.hidden = jobs.value !== '会社員'; });
    student.forEach(node => { node.hidden = jobs.value !== '学生'; });
  };
  jobs.addEventListener('change',sync);
  sync();
  const income = $(side+'-income-select');
  income.replaceChildren(new Option('選択してください',''),...prospectIncomeOptions.map(text => new Option(text)),new Option('現在は収入がない'),new Option('分からない'));
  if (!isPartner) income.nextElementSibling.textContent = '※あなたに合った無理のないデートプランや、彼への接し方を考えるために使用します。';
}

function readV2Profile(side) {
  const isPartner = side === 'partner';
  const error = $(isPartner ? 'partner-profile-error' : 'profile-error');
  const job = $(side+'-job-select').value;
  const region = $(side+'-region').value;
  const profession = job === '会社員' ? $(side+'-profession').value : '';
  const studentWork = job === '学生' ? $(side+'-student-work').value : '';
  const name = isPartner ? $('partner-name-input').value.trim() : '';
  if (!(region && (!isPartner || name) && (job !== '会社員' || profession) && (job !== '学生' || studentWork))) {
    error.textContent = 'お名前・お住まい・働き方の追加項目に入力漏れがないか確認してください';
    return null;
  }
  return isPartner ? {partnerName:name,partnerRegion:region,partnerProfession:profession,partnerStudentWork:studentWork}
    : {region,profession,studentWork};
}

const v2LineRoutes = {
  consult:{word:'未来設計'},
  first_step:{word:'復縁への第一歩'},
  income:{word:'後悔しない'},
  student:{word:'彼を諦めない'},
  young:{word:'初めての復縁'},
  relationship:{word:'自分を変える'}
};

function isV2ConsultRoute(routeKey) {
  return routeKey === 'consult' || routeKey === 'first_step';
}

function v2BeforeDistance(flags, info) {
  const reasons = (...pairs) => pairs.filter(([,matched]) => matched).map(([reason]) => reason);
  const relationship = reasons(
    ['既婚',flags.has('married')], ['不倫関係',flags.has('affair')],
    ['彼に新しい恋人がいる',flags.has('new_partner')], ['彼からブロック',flags.has('blocked')]
  );
  if (relationship.length) return {routeKey:'relationship',reason:relationship.join('／')};
  if (info.age < 18) return {routeKey:'young',reason:'本人が18歳未満'};
  const boundary = reasons(
    ['本人が海外在住',info.region === '海外'], ['彼が海外在住',info.partnerRegion === '海外'],
    ['彼から連絡しないでほしいと言われた',flags.has('contact_refused')], ['連絡先や居場所が不明',flags.has('no_contact')]
  );
  if (boundary.length) return {routeKey:null,reason:boundary.join('／')};
  if (info.job === '学生') return {routeKey:'student',reason:'本人が成人学生'};
  if (prospectIncomeOptions.slice(0,3).includes(info.income) || info.income === '現在は収入がない') {
    return {routeKey:'income',reason:info.income === '現在は収入がない' ? '本人の収入なし' : '本人年収300万円未満'};
  }
  if (!prospectIncomeOptions.slice(3).includes(info.income)) return {routeKey:null,reason:'本人の年収不明'};
  const ignored = reasons(['送信後に既読のまま返信なし',flags.has('read_ignored')],['送信後に未読のまま返信なし',flags.has('unread_ignored')]);
  if (ignored.length) return {routeKey:null,reason:ignored.join('／')};
  return info.income === '300〜349万円'
    ? {routeKey:'first_step',reason:'成人・学生以外・本人年収300〜349万円・除外条件なし'}
    : {routeKey:'consult',reason:'成人・学生以外・本人年収350万円以上・除外条件なし'};
}

function chooseV2LineRoute(flags, info, distance = selectedByKey('travel_distance')[0]) {
  const provisional = v2BeforeDistance(flags,info);
  if (!isV2ConsultRoute(provisional.routeKey)) return provisional;
  if (distance?.canTravel !== true) return {routeKey:null,reason:distance?.text || '会える距離か未確認'};
  // Only change the priority of an eligible consultation, never its eligibility.
  const review = [];
  if (flags.has('former_spouse')) review.push('復縁相手が元夫');
  if (flags.has('has_children')) {
    review.push('子どもあり');
    if (provisional.routeKey === 'consult') provisional.routeKey = 'first_step';
  }
  if (review.length) provisional.reason += '／個別確認：' + review.join('・');
  return provisional;
}

// Retain the original Google Form entries (Sheet Q1–Q7) while grouping by
// stable question keys, not by the positions that shift between V2 branches.
const v2AnswerColumns = {
  'entry.1005036062':['relationship_kind','relationship_duration','elapsed','initiator','breakup_style'],
  'entry.199990545':['breakup_reason','breakup_words','relationship_status','partner_girlfriend','girlfriend_context'],
  'entry.838626022':['contact_path','trigger','thought'],
  'entry.1200021442':['anxious_actions','self_abandon','partner_reaction'],
  'entry.1848582778':['repeat_pattern','current_self','past_experience','belief'],
  'entry.1178729743':['why_reconcile','desired_relation','reconcile_needs','past_support','reply_state','travel_distance','meeting_state',
    'block_trigger','after_block','current_distance','last_contact','lost_contact_reason','safe_contact_path']
};

// Stable key order for the separate Sheets view. Keep the original Form fields intact.
const v2ListQuestionKeys = [
  'relationship_kind','relationship_duration','elapsed','initiator','breakup_style','breakup_reason','breakup_words',
  'relationship_status','partner_girlfriend','girlfriend_context','travel_distance','contact_path','trigger','thought',
  'anxious_actions','self_abandon','partner_reaction','repeat_pattern','current_self','past_experience','belief',
  'why_reconcile','desired_relation','reconcile_needs','reply_state','meeting_state','block_trigger','after_block',
  'current_distance','last_contact','lost_contact_reason','safe_contact_path'
];

function buildV2ListPayload({routeKey,reason}, now = Date.now()) {
  const keyword = v2LineRoutes[routeKey]?.word ?? '表示なし';
  const bucket = routeKey === 'consult' ? '優先アポ候補' : routeKey === 'first_step' ? '通常アポ候補' : 'アポ対象外';
  const timestamp = new Date(now + 9 * 60 * 60 * 1000).toISOString().slice(0,16).replace('T',' ');
  const questionValues = v2ListQuestionKeys.map(key => {
    const q = questions.find(item => item.key === key);
    const values = selectedByKey(key).map(item => typeof item === 'string' ? item : item.text);
    return (q?.multiple ? values.map(value => `・${value}`) : values).join('\n');
  });
  const fields = [keyword,profile.name,profile.income,bucket,timestamp,profile.age,profile.region,profile.job,
    profile.profession,profile.studentWork,profile.partnerName,profile.partnerAge,profile.partnerRegion,
    profile.partnerJob,profile.partnerProfession,profile.partnerStudentWork,profile.partnerIncome,
    ...questionValues,reason];
  // Append after the existing 50 fields so earlier rows still line up with the same headers.
  const supportHistory = selectedByKey('past_support');
  fields.push(supportHistory.map(item => `・${item.text}`).join('\n'),
    supportHistory.filter(item => item.supportSignal).map(item => `・${item.supportSignal}`).join('\n'));
  const encode = value => String(value ?? '').replace(/[␝␞␟]/g,' ').replace(/\r\n?|\n/g,'␞') || '␝';
  return `␟V2LIST1␟${fields.map(encode).join('␟')}`;
}

function buildV2FormData({routeKey,reason}) {
  const keyword = v2LineRoutes[routeKey]?.word ?? '表示なし';
  const extraProfile = [
    ['本人都道府県',profile.region], ['本人仕事内容',profile.profession], ['本人学生の就労',profile.studentWork],
    ['彼の呼び名',profile.partnerName], ['彼の都道府県',profile.partnerRegion],
    ['彼の仕事内容',profile.partnerProfession], ['彼の学生の就労',profile.partnerStudentWork]
  ].filter(([, value]) => value).map(([key,value]) => `${key}:${value}`);
  const groups = Object.fromEntries(Object.keys(v2AnswerColumns).map(entry => [entry,[]]));
  const columnByQuestion = new Map(Object.entries(v2AnswerColumns).flatMap(([entry,keys]) => keys.map(key => [key,entry])));
  questions.forEach((q,i) => {
    // Keep later added questions even before they receive a dedicated group.
    const entry = columnByQuestion.get(q.key) ?? 'entry.1178729743';
    groups[entry].push(`Q${i + 1}:${answerSummary(i) || '未回答'}`);
  });
  return {
    'entry.808125093':profile.name,
    'entry.1761508389':[
      `本人年齢:${profile.age}`, `本人職業:${profile.job}`, `本人年収:${profile.income}`,
      `彼年齢:${profile.partnerAge}`, `彼職業:${profile.partnerJob}`, `彼年収:${profile.partnerIncome}`, ...extraProfile
    ].join('｜'),
    ...Object.fromEntries(Object.entries(groups).map(([entry,items]) => [entry,items.join('｜')])),
    'entry.721169860':[
      '対象:購入前','コンセプト:自己肯定感','診断版:V2',
      `heart_score:${diagnosis.heartScore}`, `heart_level:${diagnosis.heartLevel}`, `heart_tags:${diagnosis.tags.join(',')}`,
      `stage:${diagnosis.stage}`, `belief:${diagnosis.belief}`, `flags:${diagnosis.flags.join(',')}`,
      `除外:${isV2ConsultRoute(routeKey) ? 'なし' : reason}`, `CTA:${keyword}`, `案内判定:${reason}`,
      `相談見込み点:${diagnosis.leadScore}`, `本人年収点:${diagnosis.incomeScore}`, `連絡経路加点:${diagnosis.contactScore}`
    ].join('｜') + buildV2ListPayload({routeKey,reason})
  };
}

const v2Texts = {
  suppress:{
    title:'彼に嫌われたくないときほど、本音を言いにくくなっていました',
    loop:'あやこさんの回答で目に留まったのは、不安になったときに、彼を責めるより自分の気持ちを引っ込める方を選んでいたことです',
    effect:'その場で「大丈夫」と言えば、揉めずに済むことはあります。でも、寂しさはあやこさんの中に残って、彼には「何がつらかったのか」が伝わらないままになります',
    need:'自分の希望を言っても、関係が壊れないと思える安心',
    link:'「私はどうしたい？」を考えるより先に、「これを言っても相手は大丈夫？」を考えること'
  },
  checking:{
    title:'不安になると、まず彼の反応を確かめたくなっていました',
    loop:'気持ちが分からないと、返事を待つだけでも落ち着かなくなりますよね。返事や言葉を確かめるのは、その場の不安を早く終わらせたいからです',
    effect:'返事が来て一度落ち着いても、その次の反応がいつもと違うと、また同じ不安が出てきます。彼の返事のたびに安心と不安を行ったり来たりしやすい流れです',
    need:'相手の反応がすぐに分からなくても、自分は大切にされると思える安心',
    link:'相手の反応が変わったときに、理由をすぐに確かめたくなること'
  },
  emotional:{
    title:'分かってほしい気持ちが強くなると、伝え方も強くなっていました',
    loop:'言いたかったのは「責めたい」ではなく、「私がどんなふうに感じたか分かってほしい」だったのかもしれません',
    effect:'ただ、悲しい気持ちが強くなってから伝えると、相手には言い方の強さが先に届きます。こちらが伝えたかった寂しさと、相手が受け取ったものにずれが生まれます',
    need:'落ち着いて伝えた気持ちも、きちんと分かってもらえる安心',
    link:'気持ちを小さいうちに言葉にできず、あとから一度に強く出てしまうこと'
  }
};

function v2Reading(name) {
  const actions = selectedByKey('anxious_actions');
  const tags = new Set(actions.map(item => item.tag));
  const calm = actions.some(item => item.exclusive) || optionText('trigger') === '特に強く不安になることはなかった';
  const group = tags.has('self_suppress') || tags.has('over_adapt') ? 'suppress'
    : tags.has('emotional') ? 'emotional' : 'checking';
  const text = v2Texts[group];
  const trigger = optionText('trigger');
  const thought = optionText('thought');
  const thoughtIsSpecific = thought.startsWith('「');
  const why = selectedByKey('why_reconcile').find(item => !item.exclusive)?.text;
  const past = selectedByKey('past_experience').filter(item => item.past);
  const beliefs = selectedByKey('belief').filter(item => item.belief);
  const actionQuote = actions.slice(0,2).map(item => '「'+item.text+'」').join('、');
  const quoteSentence = thoughtIsSpecific ? '「'+trigger+'」に、'+thought+'と感じたと答えてくれました' : '不安が出やすい場面として「'+trigger+'」を選んでくれました';
  const relatedBackground = past.some(item => ['self_suppress','over_adapt'].includes(item.tag))
    && beliefs.some(item => ['self_suppress','over_adapt'].includes(item.tag)) && group === 'suppress';
  return {
    loopTitle: calm ? '揺れたときでも、落ち着いて過ごせた場面がありました' : text.title,
    loop: calm ? [
      '今回の回答では、不安になっても気持ちを落ち着けられた場面がありました',
      '恋愛で気持ちが揺れること自体は悪いことではありません。あのとき落ち着けたのは何が違ったのかという視点も、自分の傾向を知る手がかりになります'
    ] : [
      quoteSentence+(actionQuote ? '。そのときにしていたことは、'+actionQuote+'と答えてくれました' : ''),
      text.loop.replace('あやこさん',name+'さん'),
      text.effect.replace('あやこさん',name+'さん'),
      '別れに至った理由を1人で背負う必要はありません。まずは、彼の反応が変わったときに、どんな考えと行動がセットになっていたか。今回見えてきたのは、その部分です'
    ],
    selfTitle: calm ? '彼の反応と、自分の気持ちを分けられる場面があります'
      : thought === '「嫌われたかもしれない」' && trigger === '返信が遅くなった時' ? '「返信が遅い」から「嫌われたかも」まで、一気に考えてしまう' : '彼の反応によって、自分への見方が揺れやすくなっています',
    self: calm ? [
      '今回の回答には、気持ちが揺れても、自分のペースを取り戻せる部分が出ています',
      '何をするにも彼の反応だけが答えではありません。落ち着いていられたときの自分も、今の2人の進め方を考える材料になります'
    ] : [
      quoteSentence,
      '「彼がどう思っているか分からない」と「私に何か問題がある」は、別のことです。でも、不安が強いと、はっきりしていない理由まで自分のせいにしてしまいます',
      name+'さんが求めていたのは、'+text.need+'だったと読むことができます',
      '彼の反応を気にしなくなる必要はありません。彼を大切に思う気持ちと、自分自身まで否定しないことは、どちらも大事にできます'
    ],
    pastTitle: relatedBackground ? '自分の希望を言う前に、相手の機嫌を見ていました' : '過去の経験と、今の恋愛の回答をつなげてみると',
    past: [
      ...(past.length ? ['過去の経験では、'+past.slice(0,2).map(item => '「'+item.text+'」').join('、')+'と答えてくれました'] : ['今回の回答には、過去の具体的な出来事を無理につなげず、今の恋愛で起きていたことを見ていきます']),
      ...(beliefs.length ? ['恋愛中に繰り返し考えたこととして、'+beliefs.slice(0,2).map(item => '「'+item.text+'」').join('、')+'を選んでくれました'] : []),
      ...(relatedBackground ? [
        'この回答で共通しているのは、'+text.link+'です',
        '相手を大切にできるのは'+name+'さんの良さです。ただ、毎回自分の気持ちが後回しになると、気遣っているのに、自分は大切にされていないと感じる場面も出てきます'
      ] : past.length && beliefs.length ? [
        '過去の出来事だけで今を決めるのではなく、今回選んだ考え方がどんな場面に出ていたかを見ると、今の恋愛で繰り返していたことが分かりやすくなります'
      ] : []),
      ...(why ? ['彼を大切に思う理由として「'+why+'」を選んでくれました。その気持ちと、不安になったときの反応は、分けて考えていいんです'] : []),
      ...(!calm && group === 'suppress' ? ['無くしたいのは、相手への気遣いではありません。相手を大事にすることと、自分の希望をなかったことにしないことは、両立できます'] : [])
    ]
  };
}

function v2CurrentScene(name,flags) {
  const reply = optionText('reply_state');
  const meeting = optionText('meeting_state');
  const words = selectedByKey('breakup_words').filter(item => !item.exclusive);
  const concern = words.find(item => item.flag === 'same_again') || words.find(item => item.flag === 'future_doubt')
    || words.find(item => item.flag === 'relationship_tired');
  const contactLimit = flags.has('blocked') || flags.has('contact_refused');
  if (contactLimit || ['married','affair','new_partner'].some(flag => flags.has(flag))) {
    const observed = contactLimit
      ? (flags.has('blocked') ? '今は、彼からブロックされていると答えてくれました' : '彼から「連絡しないでほしい」と言われたと答えてくれました')
      : flags.has('new_partner') ? '今は彼に新しい交際相手がいると答えてくれました' : '今回の関係には、婚姻関係が関わっていると答えてくれました';
    return {
      title:contactLimit ? '今は、彼が示した距離を尊重するときです' : '今は、相手の状況を尊重して立ち止まるときです',
      partner:[observed,'大切な人のことだから、すぐに気持ちを切り替えられなくて当然です。ただ、今見えている状況を、気持ちの強さだけで変えようとする必要はありません'],
      doTitle:'今やること｜自分の気持ちを整えることを知る',
      do:['今は、彼に向けて次の一手を考えるより、自分が何につらさを感じ、どんな状況で気持ちが揺れやすいかを知ることです','別れたことや今の状態を、すべて自分が悪かったと結びつける必要はありません'],
      dontTitle:'今はやらないこと｜示された距離や今の関係を変えようとしない',
      dont:[contactLimit ? '別のSNSや電話、共通の知人などを使って連絡を取ろうとしないことです。連絡先が残っていても、それは連絡してよいという意味ではありません' : '今の関係を変えてほしいと迫ったり、返事だけを理由に距離を縮めようとしたりしないことです']
    };
  }
  if (flags.has('no_contact') || !reply || reply === '別れてからまだ連絡していない' || flags.has('read_ignored') || flags.has('unread_ignored')) {
    const notSent = reply === '別れてからまだ連絡していない';
    return {
      title:notSent ? 'まだ連絡していないことと、彼の気持ちは別です' : '今は、やり取りができているとは言えない状態です',
      partner:[notSent ? '別れてから、まだ連絡していないと答えてくれました。彼の反応を見ていないことと、彼がどう思っているかは別です'
        : flags.has('no_contact') ? '今は連絡先や接点が分からないと答えてくれました。その事実だけで、彼の気持ちまで決めることはできません'
        : '今は返信が返ってこないことが多いと答えてくれました。返事がないことは、連絡を増やしていいという合図ではありません',
        ...(concern ? ['別れ際には'+concern.text+'という言葉もありました。今の反応だけでなく、その言葉も含めて状況を見る必要があります'] : [])],
      doTitle:'今やること｜連絡を考える前に、今の状況に合う進め方を知る',
      do:['今必要なのは、彼に何かを送ることではありません。別れ方や、今どれくらい距離があるかに合わせて、考える順番を知ることです'],
      dontTitle:'今はやらないこと｜不安だけで連絡を急がない',
      dont:[notSent ? '彼の反応が分からないからといって、気持ちを確かめるためだけに連絡を急ぐ必要はありません'
        : '返事がないまま何通も続けたり、別の手段を使って反応を確かめようとしたりするのはおすすめしません']
    };
  }
  const demo = new URLSearchParams(location.search).get('demo') === 'ayako';
  const present = demo ? 'LINEの返信は来るけど、まだ2人では会えていない'
    : meeting === 'すでに誘って断られた' ? 'LINEの返信は来るけど、会う誘いは断られています'
    : '今のやり取りは「'+reply+'」。連絡が取れることと、次に2人で会えるかは別です';
  const hisWords = concern ? 'しかも彼は別れ際に'+concern.text+'と伝えています' : '';
  const partnerDetail = concern?.flag === 'same_again'
    ? '彼が口にしたのは、あやこさんの好きという気持ちが足りないことではなく、戻ったらまた同じことが起きるという心配です'.replace('あやこさん',name+'さん')
    : words.some(item => item.flag === 'friends_only' || item.flag === 'no_reunion')
      ? '彼が別れ際に言ったことと、今返信が来ていることは、どちらも大事です。返事が来たことで、それまでの言葉が変わったと受け取る必要はありません'
      : '連絡ができることは大事な事実です。でも返事が来ることだけで、彼が前の関係に戻りたいと考えているとは言えません';
  return {
    title:'LINEで話すことと、もう一度付き合うことは、今は別です',
    partner:[present, ...(hisWords ? [hisWords] : []),partnerDetail,
      'ここで見るのは、返信の早さだけじゃありません。聞いたことに答えてくれるだけなのか、彼からも質問や話題が出るのか。今の2人を考えるなら、そこを分けて見ることが大事です'],
    doTitle:'今やること｜今の2人にぴったりな、次の動き方を知る',
    do:['今'+name+'さんに必要なのは、彼に何かを送ることではなく、今の2人にぴったりな次の動き方を知ることです',
      [present,hisWords].filter(Boolean).join('。'),
      meeting === 'すでに誘って断られた' ? '会う誘いを断られた事実は、返信が来ることとは分けて考える必要があります。まずは、彼の意思を尊重したうえで今の状況に合う進め方を知ることです'
        : 'この状況で、返信が来るのを待つだけでは、次に会う話へ進むきっかけは作れません。彼が「また会ってみようかな」と思える関係を作るために、まずは今の'+name+'さんと彼に合った復縁の進め方を知ることが大切です'],
    dontTitle:'今はやらないこと｜返事が来ただけで、関係を前に進めようとしない',
    dont:['返事が来ると、「今なら会えるかも」と思いますよね。でも、LINEで話せることと、2人で会うこと、もう一度付き合うことは、それぞれ別の話です',
      '返信が来た流れで「また会いたい」と続けて誘ったり、今すぐ復縁する気があるかを聞いたりするのはおすすめしません',
      'ネットでよく見る「別れて何日経ったら連絡する」という方法も、今の'+name+'さんにはそのまま当てはまりません。別れてから何日経ったかより、彼が別れ際に伝えたことと、今の2人がどんなやり取りをしているかの方が大事です']
  };
}

function protectV2Words(node,text) {
  // Keep enough of each sentence ending together that a suffix never stands alone.
  const protectedWords = /((?:「[^」\n]{1,15}」[、。！？]?|次の動き方|復縁の進め方|知ることが大切です|知ることです|当てはまりません|そのまま|やり取り|[^\s、。！？]{2,6}(?:ではありません|ませんでした|ありません|でした|でしょう|ません|です|ます)(?=[。！？\n]|$)[。！？]?|ぴったりな|僕と一緒に|もう一度付き合う|公式LINE))/g;
  text.split(protectedWords).forEach((part,i) => {
    if (!part) return;
    if (i % 2 === 0) {
      node.append(document.createTextNode(part));
      return;
    }
    const span = document.createElement('span');
    span.className = 'v2-keep';
    span.textContent = part;
    node.append(span);
  });
}

function renderV2ResultLines(node,lines) {
  node.replaceChildren();
  lines.forEach((line,i) => {
    if (i) node.append(document.createElement('br'));
    protectV2Words(node,i < lines.length - 1 ? line.replace(/[、，,]$/,'') : line);
  });
}

function v2ActionHeading(node,title) {
  const [label,...description] = title.split('｜');
  const content = description.join('｜').replace(/([なで])、/g,'$1');
  node.textContent = label;
  if (!content) return;
  const subtitle = document.createElement('span');
  subtitle.className = 'v2-action-subtitle';
  subtitle.textContent = content;
  subtitle.style.setProperty('--v2-caption-characters',String(Array.from(content).length));
  node.append(document.createElement('br'),subtitle);
}

function v2Paragraphs(target,paragraphs,tag = 'p') {
  target.replaceChildren(...paragraphs.filter(Boolean).map(copy => {
    const elem = document.createElement(tag);
    elem.className = 'v2-paragraph';
    protectV2Words(elem,copy);
    return elem;
  }));
}

function renderVersion2Result() {
  const name = profile.name;
  const flags = new Set(diagnosis.flags);
  const decision = chooseV2LineRoute(flags,profile);
  const {routeKey} = decision;
  const route = v2LineRoutes[routeKey];
  const reading = v2Reading(name);
  const scene = v2CurrentScene(name,flags);
  const desired = selectedByKey('desired_relation').find(item => !item.exclusive)?.text;
  const needs = selectedByKey('reconcile_needs').filter(item => !item.exclusive).map(item => item.text);
  const boundaries = ['blocked','contact_refused','married','affair','new_partner'].some(flag => flags.has(flag));
  document.querySelectorAll('.result-person-name').forEach(node => { node.textContent = name; });
  if (boundaries) setLines('result-heading',[name+'さんの回答から','今大切にしたいことが見えてきました']);
  $('result-photo').src = stageData[diagnosis.stage].photo;
  setLines('loop-title',[reading.loopTitle]);
  setLines('heart-title',[reading.selfTitle]);
  setLines('past-title',[reading.pastTitle]);
  renderV2ResultLines($('partner-title'),scene.title === 'LINEで話すことと、もう一度付き合うことは、今は別です'
    ? ['LINEで話すことと','もう一度付き合うことは、今は別です'] : [scene.title]);
  const loopEntries = [optionText('trigger'),optionText('thought'),selectedByKey('anxious_actions').slice(0,2).map(item => item.text).join('・')].filter(Boolean);
  $('reaction-loop').replaceChildren(...loopEntries.flatMap((line,i) => {
    const node = document.createElement('div');
    node.className = 'loop-step';
    node.textContent = line;
    if (!i) return [node];
    const arrow = document.createElement('span');
    arrow.textContent = '↓';
    return [arrow,node];
  }));
  $('heart-tags').replaceChildren(...diagnosis.tags.slice(0,3).map(tag => {
    const node = document.createElement('span');
    node.textContent = tagLabels[tag];
    return node;
  }));
  v2Paragraphs($('loop-copy'),reading.loop,'span');
  v2Paragraphs($('heart-copy'),reading.self,'span');
  v2Paragraphs($('past-copy'),reading.past,'span');
  v2Paragraphs($('partner-copy'),[...scene.partner,...(desired && !boundaries ? [
    name+'さんが望んでいるのは「'+desired+'」ですよね。復縁を急いで約束することと、そういう関係が作れそうかを知ることは別です'
  ] : [])],'span');
  const action = document.querySelector('.action-panel');
  action.querySelector('.panel-label b').textContent = '5';
  v2ActionHeading(action.querySelector('.do h3'),scene.doTitle);
  v2ActionHeading(action.querySelector('.dont h3'),scene.dontTitle);
  v2Paragraphs($('do-list'),[...scene.do,...(needs.length && !boundaries ? [
    '今の自分に必要なこととして選んでくれた「'+needs.join('」「')+'」も、'+name+'さんに合う進め方を考えるうえで大切な答えです'
  ] : [])],'li');
  v2Paragraphs($('dont-list'),scene.dont,'li');
  const offer = $('offer-panel');
  offer.hidden = !route;
  $('member-panel').hidden = true;
  const followup = offer.querySelector('.manual-followup-note');
  followup.hidden = !isV2ConsultRoute(routeKey);
  if (route) {
    renderV2ResultLines(offer.querySelector('h3'),['ここからの復縁作戦は','僕と一緒に考えましょう。']);
    renderV2ResultLines($('keyword-copy'),[name+'さんにぴったりの復縁方法を','僕も一緒に考えます！']);
    renderV2ResultLines(offer.querySelector('.keyword-guide'),[
      'この診断を受け取った公式LINEに戻って',
      '下のキーワードをそのまま送ってください！'
    ]);
    $('result-keyword').textContent = route.word;
    $('copy-keyword-btn').textContent = '「'+route.word+'」をコピーする';
    $('copy-status').textContent = '';
    if (isV2ConsultRoute(routeKey)) renderV2ResultLines(followup.querySelector('p:not(.followup-title)'),['お送りいただいたLINEを確認します']);
  }
  showScreen('result-screen');
  return decision;
}

// Use the same rule as V1's result copy: break between complete phrases
// and omit the comma at the visible end of a manually broken line.
const v2OptionLineBreaks = new Map([
  '自分に子どもがいる|（一緒に暮らしている）',
  '自分に子どもがいる|（別々に暮らしている）',
  '付き合ってはいなかったけど、|恋人に近い関係だった',
  '直接会ったことはなく、|LINEやSNSでやり取りしていた',
  '連絡したけど、|既読のまま返事が来ていない',
  '連絡したけど、|未読のまま返事が来ていない',
  '女性と一緒にいるところや、|気になる投稿を見た',
  '本人からは聞いていないけど、|なんとなくそう思った',
  '自分から別れたため、|彼から理由は聞いていない',
  '職場・学校・趣味・共通の知人などで|接点がある',
  '会えない日に、彼が何をしているか|分からなかった時',
  '「どうして私の気持ちを|分かってくれないの？」',
  '寂しくても「大丈夫」と言って、|本音は言えなかった',
  '自分がしたことと同じくらい、|彼にも返してほしいと思っていた',
  '自分にとって当たり前のことを、|彼にも求めていた',
  '自分が我慢していたため、|彼は気づいていなかった',
  '家族の機嫌を見て、|頼みごとや自分の希望を言えなかった',
  '家族に心配をかけたくなくて、|困っていても「大丈夫」と言っていた',
  '失敗すると誰かと比べられたり、|できたときだけ褒められたりした',
  '寂しかったり困っていたりしても、|気持ちを聞いてもらえなかった',
  '家族と離れたり家庭の状況が変わったりして、|安心できる居場所が変わった',
  '学校や職場で、|仲間に入れてもらえないことがあった',
  '本音を話したら「気にしすぎ」などと言われ、|話しづらくなった',
  '仲が良かった人が、|理由が分からないまま急に離れていった',
  '周りに合わせているときだけ、|仲間に入れてもらえると感じた',
  '信じていた相手に浮気をされたり、|大きな嘘をつかれたりした',
  '恋人から急に別れを告げられたり、|連絡が途切れたりした',
  '寂しいと伝えたら「重い」と言われて、|その後は言いにくくなった',
  '自分ばかりが予定や気持ちを合わせて、|関係を続けていた',
  '少し距離を感じると、|このまま相手が離れていきそうに思う',
  '相手が仕事や友達を優先すると、|私は大事にされていない気がする',
  '「好き」と言ってもらえなかったり、|確認できなかったりすると安心しづらい',
  '「会いたい」「寂しい」と言うと、|重いと思われそう',
  '意見が違うときに本音を言うと、|関係が悪くなりそう',
  '自分が折れたり我慢したりすれば、|関係は続くと思う',
  '相手の態度が変わると、|私が何か悪いことをしたのかもと思う',
  'もっと頑張ったり役に立ったりしないと、|大切にしてもらえない気がする',
  '相手から求められていないと、|自分に自信が持てなくなる',
  '素の自分を見せたら、|いつか好かれなくなる気がする',
  '相手がどうしているか分からない時間は、|何か悪いことを想像してしまう',
  '相手を信じたいと思っても、|また裏切られたり傷ついたりするのが怖い',
  '自分のことを理解してくれて、|弱い部分も見せられた',
  '今までの恋愛で、|一緒にいる時間が一番楽しかった',
  '彼の人柄や、|仕事・物事に向き合う姿勢を尊敬している',
  '趣味や価値観が合い、|彼といることで自分も成長できた',
  '結婚や同棲を話していた、|または彼と叶えたい未来がある',
  '彼が返信できない日も、|自分の時間を楽しめるようになりたい',
  '不安になっても、|深読みしすぎず一度落ち着いて考えたい',
  '気持ちが高ぶったときも、|落ち着いて言葉で伝えたい',
  '相手に合わせすぎず、|本音や自分の意見を伝えたい',
  '他の復縁アドバイザーの|個別相談を受けた',
  'お互いの考えや予定を大切にしながら、|付き合えるようになりたい',
  '自分自身に自信を持ち、|ありのままの自分を好きになりたい',
  '恋愛以外でも、|自分らしく過ごせるようになりたい',
  '嫌いというより、|どう接すればいいか迷っていると思う',
  '長期間連絡していないうちに|分からなくなった',
  '共通の知人などを通して|近況を知ることはある',
  '接点はあるが、|連絡に使うべきではないと思う'
].map(value => [value.replace(/\|/g,''),value.split('|')]));

function renderV2OptionText(button,label) {
  const lines = v2OptionLineBreaks.get(label);
  if (!lines) {
    button.textContent = label;
    return;
  }
  button.setAttribute('aria-label',label);
  button.replaceChildren(...lines.map((line,i) => {
    const span = document.createElement('span');
    span.className = 'v2-option-line';
    span.textContent = i < lines.length - 1 ? line.replace(/[、，,]$/,'') : line;
    return span;
  }));
}

const v2QuestionPhrases = {
  relationship_kind:['彼との関係に一番近いものを','教えてください'],
  elapsed:['彼と別れてから、','どのくらい経ちますか？'],
  initiator:['別れを最初に切り出したのは','どちらですか？'],
  breakup_style:['別れ方で一番近いものは','どれですか？'],
  breakup_reason:['彼から伝えられた','別れの理由で、','一番近いものはどれですか？'],
  breakup_words:['別れ際や別れた後、','彼から言われた言葉は','ありますか？'],
  relationship_status:['あなたと彼の関係や、','現在の状況について','当てはまるものを','教えてください'],
  contact_path:['現在、彼との','連絡手段はありますか？'],
  trigger:['彼との関係で、','特に不安になりやすかったのは','どんな時ですか？'],
  thought:['不安になった時、','頭の中に浮かびやすかった','言葉はどれですか？'],
  anxious_actions:['不安になった時、','実際にしていたことを','教えてください。'],
  self_abandon:['彼との関係で、','自分を後回しにしていた','ことはありますか？'],
  partner_reaction:['あなたが不安になった時、','彼はどう反応することが','多かったですか？'],
  repeat_pattern:['過去に付き合った相手とも、','似たようなことは','ありましたか？'],
  current_self:['今、彼から反応がない時の','自分に一番近いものは','どれですか？'],
  past_experience:['これまでの人間関係で、','経験したことに近いものは','ありますか？'],
  belief:['恋愛をしているとき、','繰り返し考えやすいことは','ありますか？'],
  why_reconcile:['なぜ彼と','復縁したいですか？'],
  desired_relation:['彼と復縁した後、','どんな2人でいたいですか？'],
  reconcile_needs:['彼と復縁するために、','今のあなたには何が','必要だと思いますか？'],
  past_support:['復縁について、','これまで誰かに相談したことは','ありますか？'],
  reply_state:['彼との現在のやり取りで、','一番近いものはどれですか？'],
  meeting_state:['あなたが「会おう」と伝えたら、','彼はどんな反応を','しそうですか？'],
  interaction_state:['今の彼との会話や空気感で、','近いものを教えてください。'],
  block_trigger:['ブロックや連絡拒否の前に、','何がありましたか？'],
  after_block:['その後、','別の方法で連絡しましたか？'],
  current_distance:['今の彼が望んでいる距離について、','一番近いと思うものは','どれですか？'],
  last_contact:['彼と最後に','直接やり取りした時の状態で、','一番近いものはどれですか？'],
  lost_contact_reason:['現在の連絡先や居場所が','分からなくなった理由は','何ですか？'],
  safe_contact_path:['彼の意思を尊重したうえで','使える接点は、','現在残っていますか？']
};

function renderV2QuestionText(node,q) {
  const text = q.text.replace(/<br\s*\/?>/gi,'');
  let phrases = v2QuestionPhrases[q.key];
  if (q.key === 'elapsed' && text.startsWith('彼と距離が')) phrases = ['彼と距離ができてから、','どのくらい経ちますか？'];
  if (q.key === 'relationship_duration') phrases = text.startsWith('彼と恋人に')
    ? ['彼と恋人に近い関係だった','期間は、どのくらいですか？']
    : ['彼との交際期間は、','どのくらいですか？'];
  if (!phrases || phrases.join('') !== text) {
    node.textContent = text;
    return;
  }
  node.replaceChildren(...phrases.flatMap((phrase,i) => {
    const span = document.createElement('span');
    span.className = 'v2-question-phrase';
    span.textContent = phrase;
    return i ? [document.createElement('wbr'),span] : [span];
  }));
}

function renderV2QuestionNote(node,note = '') {
  const split = note.startsWith('複数選択・任意｜') ? note.indexOf('｜') : note.startsWith('複数選択できます。') ? note.indexOf('。') + 1 : -1;
  if (split < 0) {
    node.textContent = note;
    return;
  }
  node.replaceChildren(
    document.createTextNode(note.slice(0,split)),
    document.createElement('br'),
    document.createTextNode(note.slice(split).replace(/^｜/,''))
  );
}

function initializeVersion2() {
  document.body.classList.add('diagnosis-v2');
  installV2Profile('user');
  installV2Profile('partner');
  const dataNotice = document.createElement('small');
  dataNotice.className = 'field-note';
  dataNotice.textContent = '※回答はカルテの作成と、状況に合ったご案内のために運営側で保存します。';
  $('user-income-select').parentElement.append(dataNotice);
  setLines('start-lead',['今の彼とのことを思い浮かべながら','あなたに一番近い答えを選んでください。']);
  const promise = document.createElement('span');
  promise.className = 'v2-start-promise';
  promise.append('あなたの回答をもとに、',document.createElement('br'),'あなた専用の復縁カルテをお渡しします。');
  $('start-lead').append(promise);
  document.querySelector('.duration-note').hidden = true;
  document.querySelector('.start-note').hidden = true;
  $('start-btn').textContent = '無料で診断を始める';
  $('partner-profile-next-btn').textContent = '診断へ進む';
  document.querySelector('#loading-screen > p').textContent = '回答をつなぎ合わせ、今の2人に合う進め方を整理しています';
  const analysis = document.querySelectorAll('.analysis-item');
  analysis[4].replaceChildren(document.createTextNode('回答から読み取れる状況を整理'));
  $('result-heading').querySelectorAll('br').forEach(node => node.replaceWith(document.createElement('wbr')));
  document.querySelector('.stage-panel').hidden = true;
  document.querySelector('.judge-note').hidden = true;
  $('past-chain').hidden = true;
  $('pattern-impact').hidden = true;
  const saveNote = document.createElement('p');
  saveNote.className = 'v2-save-note';
  saveNote.textContent = 'カルテはスクショで保存できます';
  $('offer-panel').before(saveNote);
  if (new URLSearchParams(location.search).get('demo') === 'ayako') showAyakoDemo();
}

function showAyakoDemo() {
  profile = {...profile,name:'あやこ',age:28,job:'会社員',income:'400〜449万円',region:'東京都',partnerRegion:'神奈川県'};
  const preset = {
    relationship_kind:0,relationship_duration:6,elapsed:1,initiator:2,breakup_style:0,breakup_reason:2,
    breakup_words:[0],relationship_status:[8],partner_girlfriend:0,contact_path:0,trigger:0,thought:0,
    anxious_actions:[5,9],self_abandon:3,partner_reaction:7,repeat_pattern:1,current_self:2,past_experience:[0],belief:[4],
    why_reconcile:[1],desired_relation:[0],reconcile_needs:[3],past_support:[1,3],reply_state:1,travel_distance:1,meeting_state:1
  };
  questions = v2QuestionsForProfile(new Map(Object.entries(preset)));
  answers = questions.map(q => preset[q.key] ?? null);
  diagnosis = buildDiagnosis();
  completed = true;
  renderVersion2Result();
}
