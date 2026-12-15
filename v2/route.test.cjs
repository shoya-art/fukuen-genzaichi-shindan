const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = ['version2.js','main.js'].map(file => readFileSync(path.join(__dirname,file),'utf8'));
const live = 'https://shoya-art.github.io/fukuen-genzaichi-shindan/v2/';
const profile = {name:'テスト␟名前',age:28,region:'福岡県',income:'350〜399万円',job:'会社員',profession:'事務職',
  partnerName:'相手',partnerAge:30,partnerRegion:'福岡県',partnerIncome:'分からない',partnerJob:'会社員'};

function browser(url = live) {
  const submitted = [];
  const element = () => ({children:[],append(...nodes) { this.children.push(...nodes); },appendChild(node) { this.children.push(node); },remove() {},
    submit() { submitted.push(Object.fromEntries(this.children.map(input => [input.name,input.value]))); }});
  const ctx = vm.createContext({URLSearchParams,location:new URL(url),window:{setTimeout() {}},
    document:{createElement:element,body:element(),addEventListener() {}}});
  source.forEach(script => vm.runInContext(script,ctx));
  return {ctx,submitted,run:(code) => vm.runInContext(code,ctx)};
}

function scenario({person = {}, picks = {}, url} = {}) {
  const b = browser(url);
  b.ctx.person = {...profile,...person};
  b.ctx.picks = {relationship_kind:0,relationship_status:[8],partner_girlfriend:0,contact_path:0,
    reply_state:1,travel_distance:0,meeting_state:5,reconcile_needs:[7],...picks};
  b.run(`profile = person; questions = v2QuestionsForProfile(new Map(Object.entries(picks)));
    answers = questions.map(q => picks[q.key] ?? null);
    diagnosis = buildDiagnosis();
    const decision = chooseV2LineRoute(new Set(diagnosis.flags),profile);`);
  return b;
}

test('350万円で優先枠、300〜349万円で通常枠。同じ距離・返信・関係の条件を見る', () => {
  for (const [income,route] of [['250〜299万円','income'],['300〜349万円','first_step'],['350〜399万円','consult'],['500万円以上','consult']]) {
    const b = scenario({person:{income}});
    assert.equal(b.run('decision.routeKey'),route);
    assert.equal(b.run("questions.some(q=>q.key==='travel_distance')"),route !== 'income');
  }
  for (const [distance,expected] of [[0,'consult'],[1,'consult'],[2,'consult'],[3,null],[4,null],[null,null]]) {
    assert.equal(scenario({picks:{travel_distance:distance}}).run('decision.routeKey'),expected);
  }
  for (const [reply,expected] of [[0,'consult'],[1,'consult'],[2,'consult'],[3,'consult'],[4,'consult'],[5,null],[6,null],[7,'relationship'],[8,'consult'],[9,'consult']]) {
    const b = scenario({picks:{reply_state:reply}});
    assert.equal(b.run('decision.routeKey'),expected,`reply ${reply}`);
    assert.equal(b.run("questions.some(q=>q.key==='travel_distance')"),expected === 'consult');
  }
  for (const meeting of [0,1,2,3,4,5,6]) assert.equal(scenario({picks:{meeting_state:meeting}}).run('decision.routeKey'),'consult');
});

test('恋人の追加確認は「かもしれない」だけ。分からない・又聞き・推測は除外しない', () => {
  for (const [girlfriend,evidence,route] of [[0,null,'consult'],[1,0,'relationship'],[1,1,'consult'],
    [1,2,'consult'],[1,3,'consult'],[1,4,'consult'],[2,null,'relationship'],[3,null,'consult']]) {
    const b = scenario({picks:{partner_girlfriend:girlfriend,girlfriend_context:evidence}});
    assert.equal(b.run('decision.routeKey'),route);
    assert.equal(b.run("questions.some(q=>q.key==='girlfriend_context')"),girlfriend === 1);
  }
  const b = scenario({picks:{partner_girlfriend:3,girlfriend_context:0}});
  assert.equal(b.run('decision.routeKey'),'consult','戻る操作で外れた分岐の回答は使わない');
});

test('従来の除外・学生・年齢・他導線を維持し、候補以外に距離を聞かない', () => {
  for (const [person,picks,route] of [
    [{age:17},{},'young'],[{job:'学生'},{},'student'],[{income:'分からない'},{},null],
    [{partnerRegion:'海外'},{},null],[{},{relationship_status:[1]},'relationship'],
    [{income:'500万円以上'},{relationship_status:[3]},'relationship'],
    [{},{breakup_words:[8]},null],[{},{contact_path:4},'relationship'],[{},{contact_path:5},null]
  ]) {
    const b = scenario({person,picks});
    assert.equal(b.run('decision.routeKey'),route);
    assert.equal(b.run("questions.some(q=>q.key==='travel_distance'||q.key==='interaction_state')"),false);
  }
  const standard = scenario();
  assert.equal(standard.run('questions.length'),26);
  assert.equal(standard.run('questions.at(-1).key'),'meeting_state');
  assert.equal(scenario({person:{age:17}}).run('questions.length'),25);
  assert.equal(scenario({picks:{partner_girlfriend:1,girlfriend_context:1}}).run('questions.length'),27);
});

test('子どもありは同居・別居とも通常枠。離婚歴や元夫だけなら従来どおり', () => {
  const baseline = scenario();
  const family = "questions.find(q=>q.key==='relationship_status')";
  assert.equal(baseline.run("optionText('relationship_status')"),'どれにも当てはまらない');
  assert.equal(baseline.run(family+'.options.filter(o=>o.exclusive).length'),1);
  assert.equal(baseline.run(family+'.options.length'),9);
  for (const [status,review] of [[[4],''],[[5],'復縁相手が元夫'],[[6],'子どもあり'],
    [[7],'子どもあり'],[[4,5,7],'復縁相手が元夫・子どもあり'],[[4,6,7],'子どもあり']]) {
    for (const income of ['300〜349万円','350〜399万円','400〜449万円','450〜499万円','500万円以上']) {
      const normal = income === '300〜349万円' || status.includes(6) || status.includes(7);
      const b = scenario({person:{income},picks:{relationship_status:status}});
      assert.equal(b.run('decision.routeKey'),normal ? 'first_step' : 'consult');
      assert.equal(b.run("decision.reason.split('／個別確認：')[1] || ''"),review);
      assert.equal(b.run('questions.map(q=>q.key).join()'),baseline.run('questions.map(q=>q.key).join()'));
      assert.equal(b.run('diagnosis.heartScore'),baseline.run('diagnosis.heartScore'));
      assert.equal(b.run('diagnosis.stage'),baseline.run('diagnosis.stage'));
      const form = b.run('buildV2FormData(decision)');
      const row = form['entry.721169860'].split('␟V2LIST1␟')[1].split('␟');
      assert.equal(row.length,52);
      assert.equal(row[0],normal ? '復縁への第一歩' : '未来設計');
      assert.equal(row[2],income);
      assert.equal(row[3],normal ? '通常アポ候補' : '優先アポ候補');
      assert.equal(row[49],b.run('decision.reason'));
      if (status.join() === '4,5,7') {
        assert.equal(row[24],'・過去に離婚したことがある␞・復縁したい彼は元旦那さん␞・自分に子どもがいる（別々に暮らしている）');
        assert.match(form['entry.199990545'],/復縁したい彼は元旦那さん／自分に子どもがいる（別々に暮らしている）/);
      }
    }
  }
  for (const [person,picks,route] of [
    [{age:17},{},'young'],[{job:'学生'},{},'student'],[{income:'250〜299万円'},{},'income'],
    [{},{relationship_status:[1,6]},'relationship'],[{},{relationship_status:[3,7]},'relationship'],
    [{},{contact_path:4},'relationship'],[{},{partner_girlfriend:2},'relationship'],
    [{},{reply_state:5},null],[{},{travel_distance:3},null]
  ]) {
    const b = scenario({person,picks:{relationship_status:[5,7],...picks}});
    assert.equal(b.run('decision.routeKey'),route);
    assert.doesNotMatch(b.run('decision.reason'),/個別確認/);
  }
});

test('相談経験は全ルートで聞き、②と④だけ裏側の確認ポイントに載せる', () => {
  const answer = '・他の復縁アドバイザーの個別相談を受けた␞・他の復縁サポートを有料で受けた␞・有料の占いや恋愛相談を利用した';
  const signal = '・他の復縁アドバイザーの個別相談あり␞・有料の占い・恋愛相談の利用あり';
  for (const [person,picks,route] of [[{},{},'consult'],[{income:'300〜349万円'},{},'first_step'],[{job:'学生'},{},'student'],[{}, {contact_path:4},'relationship']]) {
    const b = scenario({person,picks:{...picks,past_support:[1,2,3]}});
    assert.equal(b.run('decision.routeKey'),route);
    assert.equal(b.run(`questions[questions.findIndex(q=>q.key==='reconcile_needs')+1].key`),'past_support');
    assert.equal(b.run(`questions.find(q=>q.key==='past_support').options.filter(o=>o.exclusive).map(o=>o.text).join()`),'誰にも相談したことがない');
    assert.equal(b.run(`buildV2ListPayload(decision).split('␟').slice(-2).join('|')`),`${answer}|${signal}`);
  }
  assert.equal(scenario({picks:{past_support:[2]}}).run(`buildV2ListPayload(decision).split('␟').at(-1)`),'␝');
});

test('表示なしを含め全ルートで既存Formに送信し、一覧用の1行を渡す', () => {
  const cases = [[{},'未来設計'],[{person:{income:'300〜349万円'}},'復縁への第一歩'],
    [{picks:{relationship_status:[6],reply_state:9,meeting_state:6}},'復縁への第一歩'],
    [{picks:{relationship_status:[4,7],reply_state:9,meeting_state:6}},'復縁への第一歩'],
    [{person:{age:17}},'初めての復縁'],[{person:{job:'学生'}},'彼を諦めない'],
    [{person:{income:'250〜299万円'}},'後悔しない'],[{picks:{contact_path:4}},'自分を変える'],
    [{picks:{reply_state:5}},'表示なし']];
  for (const [args,keyword] of cases) {
    const b = scenario({...args,picks:{breakup_words:[0,1],...args.picks}});
    b.run('renderVersion2Result = () => decision; renderResult(); renderResult();');
    assert.equal(b.submitted.length,1);
    const post = b.submitted[0];
    assert.equal(Object.keys(post).length,9);
    assert.equal(post['entry.808125093'],profile.name);
    const saved = post['entry.721169860'];
    assert.ok(saved.includes(`CTA:${keyword}｜案内判定:`));
    const fields = saved.split('␟V2LIST1␟')[1].split('␟');
    assert.equal(fields.length,52);
    assert.equal(fields[0],keyword);
    assert.equal(fields[1],'テスト 名前');
    assert.equal(fields[23],'・「また同じことになると思う」␞・「もう好きじゃない」');
    assert.equal(fields[26],'␝');
  }
  for (const query of ['?preview=1','?demo=ayako','?audience=member','?concept=heart']) {
    const b = browser(live+query);
    b.run('submitToGoogleForm({shouldNotWrite:true})');
    assert.equal(b.submitted.length,0);
  }
});
