const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const saved={},nodes={},env={localStorage:{setItem:(k,v)=>saved[k]=v,getItem:k=>saved[k]},window:{},$:id=>nodes[id]||=( {setAttribute(){}} )};
function boot(){let ctx=vm.createContext({...env});vm.runInContext(fs.readFileSync(__dirname+'/../sound-settings.js','utf8'),ctx);return ctx}
let c=boot();assert.equal(c.soundLevel('fx'),1);assert.equal(c.soundLevel('voice'),.85);
nodes['fx-mute'].onclick();nodes['voice-level'].oninput({target:{value:37}});
c=boot();assert.equal(c.soundLevel('fx'),0);assert.equal(c.soundLevel('voice'),.37);
nodes['fx-mute'].onclick();assert.equal(c.soundLevel('fx'),1);nodes['voice-mute'].onclick();assert.equal(c.soundLevel('voice'),0);c.resetSounds();assert.equal(c.soundLevel('voice'),.85);console.log('Mixer preferences, mute and reset passed')
