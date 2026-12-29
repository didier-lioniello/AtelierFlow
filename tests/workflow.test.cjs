const test = require('node:test');
const assert = require('node:assert/strict');
const demo = require('../workflows/AtelierFlow-demo.json');
const live = require('../workflows/AtelierFlow-live.json');
const sample = require('../examples/cas-fictif.json');
const run = (w,name,data,upstream={}) => {
  const n=w.nodes.find(x=>x.name===name);
  return new Function('$input','$',n.parameters.jsCode)({first:()=>({json:data})}, key=>({first:()=>({json:upstream[key]})}))[0].json;
};
for(const w of [demo,live]) test(w.name+' : références valides et inactif',()=>{
  const names=new Set(w.nodes.map(n=>n.name));
  assert.equal(names.size,w.nodes.length);
  assert.equal(w.active,false);
  for(const [a,group] of Object.entries(w.connections)){
    assert(names.has(a));
    for(const output of group.main) for(const b of output) assert(names.has(b.node));
  }
});
const draft=()=>run(live,'Contrôler et préparer',{transcript:sample.transcript,report:sample.proposition_simulee});
test('les deux options et les incertitudes sont visibles',()=>{
  const d=draft();
  assert.equal(d.status,'A_VALIDER');
  assert.match(d.message,/18 juin/);
  assert.match(d.message,/28 mai/);
  assert.match(d.message,/sous réserve/i);
  assert.match(d.message,/heures non communiqué/i);
});
test('entrée malformée rejetée',()=>assert.throws(()=>run(live,'Contrôler et préparer',{transcript:'test',report:{constat:'test'}})));
test('HTML non fiable échappé',()=>{
  const d=run(live,'Contrôler et préparer',{transcript:'<script>test</script>',report:sample.proposition_simulee});
  assert(!d.reviewHtml.includes('<script>'));
  assert(d.reviewHtml.includes('&lt;script&gt;'));
});
for(const decision of ['REFUSER','',true,'APPROUVER ',undefined]) test('refus par défaut : '+String(decision),()=>{
  assert.equal(run(live,'Vérifier la décision',{decision},{'Contrôler et préparer':draft()}).approved,false);
});
test('approbation exacte du brouillon original',()=>{
  const d=draft();
  const result=run(live,'Vérifier la décision',{decision:'APPROUVER',message:'falsifié'},{'Contrôler et préparer':d});
  assert.equal(result.approved,true); assert.equal(result.message,d.message);
});
test('destinataire par défaut bloqué',()=>assert.throws(()=>run(live,'Configurer le destinataire',{}),/Mode sécurité/));
test('le chemin refus ne mène pas au SMTP',()=>{
  const [yes,no]=live.connections['Approbation explicite ?'].main;
  assert.equal(yes[0].node,'Configurer le destinataire');
  assert.equal(no[0].node,'Envoi bloqué');
  assert.equal(live.connections['Envoi bloqué'],undefined);
});
test('mode démo sans API ni SMTP',()=>{
  assert(demo.nodes.every(n=>['n8n-nodes-base.manualTrigger','n8n-nodes-base.code'].includes(n.type)));
  const d=run(demo,'Contrôler et préparer',{transcript:sample.transcript,report:sample.proposition_simulee});
  for(const decision of ['APPROUVER','REFUSER']){
    const g=run(demo,'Vérifier la décision',{decision},{'Contrôler et préparer':d});
    const result=run(demo,'Résultat sans envoi',g,{'Contrôler et préparer':d});
    assert.equal(result.emailEnvoye,false);
  }
});
