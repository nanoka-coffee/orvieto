// snd.js :: keygen式の効果音とBGM。WebAudio合成のみ、音声ファイルなし。
// 使い方:
//   sndC.seF("ok");        効果音を鳴らす（名前は下の seC 参照）
//   sndC.bgmF("key");      BGM開始/切替（"key" / "goth" / "lite"）
//   sndC.stopF();          BGM停止
//   sndC.volF(0.5);        音量 0〜1
//   sndC.muteF();          ミュート切替（戻り値はミュート中かどうか）
// AudioContextは初回呼び出し時に作るので、クリック等の操作の中で呼ぶこと。

let sndC = {
  ctx:null,mas:null,seG:null,bgmG:null,
  vol:0.5,mute:false,
  bgmName:null,loopId:null,step:0,

  ctxF:function(){
    if(sndC.ctx == null){
      let AC = window.AudioContext;
      if(AC == null) AC = window.webkitAudioContext;
      sndC.ctx = new AC();
      sndC.mas = sndC.ctx.createGain();
      sndC.mas.gain.value = sndC.vol;
      sndC.mas.connect(sndC.ctx.destination);
      sndC.seG = sndC.ctx.createGain();
      sndC.seG.gain.value = 1;
      sndC.bgmG = sndC.ctx.createGain();
      sndC.bgmG.gain.value = 0.8;
      let dly = sndC.ctx.createDelay(1);
      dly.delayTime.value = 0.23;
      let fb = sndC.ctx.createGain();
      fb.gain.value = 0.32;
      let wet = sndC.ctx.createGain();
      wet.gain.value = 0.25;
      sndC.seG.connect(sndC.mas);
      sndC.bgmG.connect(sndC.mas);
      sndC.seG.connect(dly);
      sndC.bgmG.connect(dly);
      dly.connect(fb);
      fb.connect(dly);
      dly.connect(wet);
      wet.connect(sndC.mas);
    }
    if(sndC.ctx.state == "suspended") sndC.ctx.resume();
    return sndC.ctx;
  },

  noteF:function(midi){
    return 440 * Math.pow(2,(midi - 69) / 12);
  },

  toneF:function(midi,at,len,type,vol,slide,dest){
    let ctx = sndC.ctxF();
    let osc = ctx.createOscillator();
    let gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(sndC.noteF(midi),at);
    if(slide != 0) osc.frequency.exponentialRampToValueAtTime(sndC.noteF(midi + slide),at + len);
    gain.gain.setValueAtTime(vol,at);
    gain.gain.exponentialRampToValueAtTime(0.001,at + len);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(at);
    osc.stop(at + len + 0.02);
  },

  noiseF:function(at,len,vol,hi,dest){
    let ctx = sndC.ctxF();
    let buf = ctx.createBuffer(1,Math.floor(ctx.sampleRate * len),ctx.sampleRate);
    let dat = buf.getChannelData(0);
    for(let i = 0;i < dat.length;i++) dat[i] = Math.random() * 2 - 1;
    let src = ctx.createBufferSource();
    src.buffer = buf;
    let fil = ctx.createBiquadFilter();
    fil.type = "highpass";
    fil.frequency.value = hi;
    let gain = ctx.createGain();
    gain.gain.setValueAtTime(vol,at);
    gain.gain.exponentialRampToValueAtTime(0.001,at + len);
    src.connect(fil);
    fil.connect(gain);
    gain.connect(dest);
    src.start(at);
  },

  kickF:function(at,vol){
    let ctx = sndC.ctxF();
    let osc = ctx.createOscillator();
    let gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(150,at);
    osc.frequency.exponentialRampToValueAtTime(45,at + 0.12);
    gain.gain.setValueAtTime(vol,at);
    gain.gain.exponentialRampToValueAtTime(0.001,at + 0.14);
    osc.connect(gain);
    gain.connect(sndC.bgmG);
    osc.start(at);
    osc.stop(at + 0.16);
  },

  // オルガン風。矩形波に倍音を重ねて長く伸ばす
  orgF:function(midi,at,len,vol){
    sndC.toneF(midi,at,len,"square",vol,0,sndC.bgmG);
    sndC.toneF(midi + 12,at,len,"triangle",vol * 0.6,0,sndC.bgmG);
    sndC.toneF(midi + 19,at,len,"triangle",vol * 0.3,0,sndC.bgmG);
  },

  // 鐘風。非整数倍音を重ねる
  bellF:function(midi,at,vol){
    sndC.toneF(midi,at,1.6,"triangle",vol,0,sndC.bgmG);
    sndC.toneF(midi + 12.02,at,1.1,"sine",vol * 0.5,0,sndC.bgmG);
    sndC.toneF(midi + 19.1,at,0.7,"sine",vol * 0.3,0,sndC.bgmG);
    sndC.toneF(midi + 24.2,at,0.4,"sine",vol * 0.18,0,sndC.bgmG);
  },

  arpF:function(notes,step,len,type,vol){
    let ctx = sndC.ctxF();
    let at = ctx.currentTime + 0.01;
    for(let i = 0;i < notes.length;i++) sndC.toneF(notes[i],at + i * step,len,type,vol,0,sndC.seG);
  },

  seC:{
    hover:function(){ sndC.arpF([86,93],0.03,0.07,"square",0.06); },
    click:function(){
      sndC.arpF([74,81,86],0.025,0.08,"square",0.1);
      sndC.noiseF(sndC.ctxF().currentTime,0.03,0.05,6000,sndC.seG);
    },
    select:function(){ sndC.arpF([81,86],0.035,0.1,"square",0.09); },
    back:function(){ sndC.arpF([86,81,74],0.03,0.09,"square",0.08); },
    open:function(){ sndC.arpF([69,74,81],0.04,0.14,"triangle",0.12); },
    close:function(){ sndC.arpF([81,74,69],0.04,0.12,"triangle",0.1); },
    ok:function(){ sndC.arpF([74,77,81,86,89],0.045,0.16,"square",0.11); },
    ng:function(){
      let at = sndC.ctxF().currentTime;
      sndC.toneF(50,at,0.22,"sawtooth",0.12,-4,sndC.seG);
      sndC.toneF(49,at + 0.02,0.22,"sawtooth",0.08,-4,sndC.seG);
    },
    error:function(){
      let at = sndC.ctxF().currentTime;
      for(let i = 0;i < 3;i++){
        sndC.toneF(46,at + i * 0.13,0.11,"sawtooth",0.13,0,sndC.seG);
        sndC.toneF(47,at + i * 0.13,0.11,"square",0.06,0,sndC.seG);
      }
    },
    coin:function(){ sndC.arpF([95,98,102],0.04,0.2,"square",0.1); },
    save:function(){ sndC.arpF([74,81,86,93],0.07,0.3,"triangle",0.12); },
    type:function(){
      let at = sndC.ctxF().currentTime;
      sndC.noiseF(at,0.025,0.07,5000,sndC.seG);
      sndC.toneF(88 + Math.floor(Math.random() * 5),at,0.04,"square",0.04,0,sndC.seG);
    },
    jump:function(){
      let at = sndC.ctxF().currentTime;
      sndC.toneF(69,at,0.18,"square",0.08,12,sndC.seG);
    },
    hit:function(){
      let at = sndC.ctxF().currentTime;
      sndC.noiseF(at,0.12,0.14,1200,sndC.seG);
      sndC.toneF(55,at,0.16,"sawtooth",0.13,-12,sndC.seG);
    },
    warp:function(){
      let at = sndC.ctxF().currentTime;
      sndC.toneF(62,at,0.35,"sawtooth",0.08,24,sndC.seG);
      sndC.noiseF(at,0.3,0.04,2000,sndC.seG);
    },
    levelup:function(){
      sndC.arpF([74,77,81,86,89,93,98],0.06,0.28,"square",0.1);
      sndC.arpF([62,69,74],0.12,0.4,"triangle",0.1);
    },
    clear:function(){
      sndC.arpF([74,77,81,86],0.09,0.35,"square",0.1);
      sndC.arpF([86,89,93,98],0.09,0.5,"triangle",0.1);
    },
    boot:function(){
      sndC.arpF([62,69,74,77,81,86,93],0.06,0.3,"triangle",0.14);
      sndC.arpF([74,81,86],0.06,0.3,"square",0.05);
    }
  },

  seF:function(name){
    let fn = sndC.seC[name];
    if(fn == null) return false;
    fn();
    return true;
  },

  // BGM定義。chordsは小節ごとの和音、rootsはベース音
  bgmC:{
    key:{ // 本命。D minor高速アルペジオ
      ms:107,arpType:"square",arpVol:0.07,arpLen:0.09,arpEvery:2,arpUp:12,
      bassType:"sawtooth",bassVol:0.16,hatVol:0.06,kickVol:0.5,org:false,bell:false,
      chords:[[62,65,69],[58,62,65],[53,57,60],[55,59,62]],
      roots:[50,46,41,43]
    },
    goth:{ // 陰鬱・神聖。遅め、オルガンと鐘
      ms:167,arpType:"triangle",arpVol:0.05,arpLen:0.22,arpEvery:4,arpUp:12,
      bassType:"triangle",bassVol:0.18,hatVol:0,kickVol:0.28,org:true,bell:true,
      chords:[[62,65,69],[58,62,65],[55,58,62],[57,61,64]],
      roots:[38,34,31,33]
    },
    lite:{ // 明るめ。C major、軽快
      ms:114,arpType:"triangle",arpVol:0.09,arpLen:0.1,arpEvery:2,arpUp:12,
      bassType:"square",bassVol:0.1,hatVol:0.04,kickVol:0.35,org:false,bell:false,
      chords:[[60,64,67],[57,60,64],[53,57,60],[55,59,62]],
      roots:[48,45,41,43]
    }
  },

  bgmF:function(name){
    let def = sndC.bgmC[name];
    if(def == null) return false;
    if(sndC.bgmName == name) return true;
    sndC.stopF();
    sndC.ctxF();
    sndC.bgmName = name;
    sndC.step = 0;
    sndC.loopId = setInterval(function(){
      let at = sndC.ctx.currentTime + 0.02;
      let bar = Math.floor(sndC.step / 16) % def.chords.length;
      let pos = sndC.step % 16;
      let chord = def.chords[bar];
      if(def.org && pos == 0){
        for(let i = 0;i < chord.length;i++) sndC.orgF(chord[i],at,def.ms * 16 / 1000,0.045);
      }
      if(def.bell && pos == 0 && bar % 2 == 0) sndC.bellF(chord[0] + 12,at,0.09);
      if(pos % def.arpEvery == 0){
        let idx = Math.floor(pos / def.arpEvery) % chord.length;
        sndC.toneF(chord[idx] + def.arpUp,at,def.arpLen,def.arpType,def.arpVol,0,sndC.bgmG);
      }
      if(pos % 4 == 0) sndC.toneF(def.roots[bar],at,0.18,def.bassType,def.bassVol,0,sndC.bgmG);
      if(def.hatVol > 0 && pos % 4 == 2) sndC.noiseF(at,0.04,def.hatVol,7000,sndC.bgmG);
      if(pos == 0 || pos == 8) sndC.kickF(at,def.kickVol);
      sndC.step++;
    },def.ms);
    return true;
  },

  stopF:function(){
    if(sndC.loopId != null) clearInterval(sndC.loopId);
    sndC.loopId = null;
    sndC.bgmName = null;
  },

  volF:function(v){
    if(v < 0) v = 0;
    if(v > 1) v = 1;
    sndC.vol = v;
    if(sndC.mas != null && sndC.mute == false) sndC.mas.gain.value = v;
    return sndC.vol;
  },

  muteF:function(){
    sndC.mute = sndC.mute == false;
    if(sndC.mas != null){
      if(sndC.mute) sndC.mas.gain.value = 0;
      else{
        sndC.mas.gain.value = sndC.vol;
      }
    }
    return sndC.mute;
  }
};
