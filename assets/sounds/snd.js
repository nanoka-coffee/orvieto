// sand.js :: keygen式の効果音とBGM。WebAudio合成のみ、音声ファイルなし。
// 使い方:
//     sandC.seF("ok");                効果音を鳴らす（名前は下の seC 参照）
//     sandC.bgmF("key");            BGM開始/切替（"key" / "goth" / "lite"）
//     sandC.stopF();                    BGM停止
//     sandC.volF(0.5);                音量 0〜1
//     sandC.muteF();                    ミュート切替（戻り値はミュート中かどうか）
// AudioContextは初回呼び出し時に作るので、クリック等の操作の中で呼ぶこと。

let sandC = {
    ctx:null,
    mas:null,
    seG:null,
    bgmG:null,
    vol:0.5,
    mute:false,
    bgmName:null,
    loopId:null,
    step:0,
}
let sandF = {};
sandF.ctxF = () => {
    if(sandC.ctx == null){
        let AC = window.AudioContext;
        if(AC == null) AC = window.webkitAudioContext;
        sandC.ctx = new AC();
        sandC.mas = sandC.ctx.createGain();
        sandC.mas.gain.value = sandC.vol;
        sandC.mas.connect(sandC.ctx.destination);
        sandC.seG = sandC.ctx.createGain();
        sandC.seG.gain.value = 1;
        sandC.bgmG = sandC.ctx.createGain();
        sandC.bgmG.gain.value = 0.8;
        let dly = sandC.ctx.createDelay(1);
        dly.delayTime.value = 0.23;
        let fb = sandC.ctx.createGain();
        fb.gain.value = 0.32;
        let wet = sandC.ctx.createGain();
        wet.gain.value = 0.25;
        sandC.seG.connect(sandC.mas);
        sandC.bgmG.connect(sandC.mas);
        sandC.seG.connect(dly);
        sandC.bgmG.connect(dly);
        dly.connect(fb);
        fb.connect(dly);
        dly.connect(wet);
        wet.connect(sandC.mas);
    }
    if(sandC.ctx.state == "suspended") sandC.ctx.resume();
    return sandC.ctx;
}

sandF.noteF = (midi) => {
    return 440 * Math.pow(2,(midi - 69) / 12);
}

sandF.toneF = (midi,at,len,type,vol,slide,dest) => {
    let ctx = sandC.ctxF();
    let osc = ctx.createOscillator();
    let gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(sandC.noteF(midi),at);
    if(slide != 0) osc.frequency.exponentialRampToValueAtTime(sandC.noteF(midi + slide),at + len);
    gain.gain.setValueAtTime(vol,at);
    gain.gain.exponentialRampToValueAtTime(0.001,at + len);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(at);
    osc.stop(at + len + 0.02);
}

sandF.noiseF = (at,len,vol,hi,dest) => {
    let ctx = sandC.ctxF();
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
}

sandF.kickF = (at,vol) => {
    let ctx = sandC.ctxF();
    let osc = ctx.createOscillator();
    let gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(150,at);
    osc.frequency.exponentialRampToValueAtTime(45,at + 0.12);
    gain.gain.setValueAtTime(vol,at);
    gain.gain.exponentialRampToValueAtTime(0.001,at + 0.14);
    osc.connect(gain);
    gain.connect(sandC.bgmG);
    osc.start(at);
    osc.stop(at + 0.16);
}

// オルガン風。矩形波に倍音を重ねて長く伸ばす
sandF.orgF = (midi,at,len,vol) => {
    sandC.toneF(midi,at,len,"square",vol,0,sandC.bgmG);
    sandC.toneF(midi + 12,at,len,"triangle",vol * 0.6,0,sandC.bgmG);
    sandC.toneF(midi + 19,at,len,"triangle",vol * 0.3,0,sandC.bgmG);
}

// 鐘風。非整数倍音を重ねる
sandF.bellF = (midi,at,vol) => {
    sandC.toneF(midi,at,1.6,"triangle",vol,0,sandC.bgmG);
    sandC.toneF(midi + 12.02,at,1.1,"sine",vol * 0.5,0,sandC.bgmG);
    sandC.toneF(midi + 19.1,at,0.7,"sine",vol * 0.3,0,sandC.bgmG);
    sandC.toneF(midi + 24.2,at,0.4,"sine",vol * 0.18,0,sandC.bgmG);
};

sandF.arpF = (notes,step,len,type,vol) => {
    let ctx = sandC.ctxF();
    let at = ctx.currentTime + 0.01;
    for(let i = 0;i < notes.length;i++) sandC.toneF(notes[i],at + i * step,len,type,vol,0,sandC.seG);
}

sandC.Ses = {
    hover:() => { sandC.arpF([86,93],0.03,0.07,"square",0.06); },
    click:() => {
        sandC.arpF([74,81,86],0.025,0.08,"square",0.1);
        sandC.noiseF(sandC.ctxF().currentTime,0.03,0.05,6000,sandC.seG);
    },
    select:() => { sandC.arpF([81,86],0.035,0.1,"square",0.09); },
    back:() => { sandC.arpF([86,81,74],0.03,0.09,"square",0.08); },
    open:() => { sandC.arpF([69,74,81],0.04,0.14,"triangle",0.12); },
    close:() => { sandC.arpF([81,74,69],0.04,0.12,"triangle",0.1); },
    ok:() => { sandC.arpF([74,77,81,86,89],0.045,0.16,"square",0.11); },
    ng:() => {
        let at = sandC.ctxF().currentTime;
        sandC.toneF(50,at,0.22,"sawtooth",0.12,-4,sandC.seG);
        sandC.toneF(49,at + 0.02,0.22,"sawtooth",0.08,-4,sandC.seG);
    },
    error:() => {
        let at = sandC.ctxF().currentTime;
        for(let i = 0;i < 3;i++){
            sandC.toneF(46,at + i * 0.13,0.11,"sawtooth",0.13,0,sandC.seG);
            sandC.toneF(47,at + i * 0.13,0.11,"square",0.06,0,sandC.seG);
        }
    },
    coin:() => { sandC.arpF([95,98,102],0.04,0.2,"square",0.1); },
    save:() => { sandC.arpF([74,81,86,93],0.07,0.3,"triangle",0.12); },
    type:() => {
        let at = sandC.ctxF().currentTime;
        sandC.noiseF(at,0.025,0.07,5000,sandC.seG);
        sandC.toneF(88 + Math.floor(Math.random() * 5),at,0.04,"square",0.04,0,sandC.seG);
    },
    jump:() => {
        let at = sandC.ctxF().currentTime;
        sandC.toneF(69,at,0.18,"square",0.08,12,sandC.seG);
    },
    hit:() => {
        let at = sandC.ctxF().currentTime;
        sandC.noiseF(at,0.12,0.14,1200,sandC.seG);
        sandC.toneF(55,at,0.16,"sawtooth",0.13,-12,sandC.seG);
    },
    warp:() => {
        let at = sandC.ctxF().currentTime;
        sandC.toneF(62,at,0.35,"sawtooth",0.08,24,sandC.seG);
        sandC.noiseF(at,0.3,0.04,2000,sandC.seG);
    },
    levelup:() => {
        sandC.arpF([74,77,81,86,89,93,98],0.06,0.28,"square",0.1);
        sandC.arpF([62,69,74],0.12,0.4,"triangle",0.1);
    },
    clear:() => {
        sandC.arpF([74,77,81,86],0.09,0.35,"square",0.1);
        sandC.arpF([86,89,93,98],0.09,0.5,"triangle",0.1);
    },
    boot:() => {
        sandC.arpF([62,69,74,77,81,86,93],0.06,0.3,"triangle",0.14);
        sandC.arpF([74,81,86],0.06,0.3,"square",0.05);
    }
}

sandF.seF = (name) => {
    let fn = sandC.Ses[name];
    if(fn == null) return false;
    fn();
    return true;
}

// BGM定義。chordsは小節ごとの和音、rootsはベース音
sandC.Bgms = {
    key:{ // 本命。D minor高速アルペジオ
        ms:107, arpType:"square",
        arpVol:0.07, arpLen:0.09, arpEvery:2, arpUp:12,
        bassType:"sawtooth",
        bassVol:0.16, hatVol:0.06, kickVol:0.5,
        org:false, bell:false,
        chords:[[62,65,69],[58,62,65],[53,57,60],[55,59,62]],
        roots:[50,46,41,43]
    },
    goth:{ // 陰鬱・神聖。遅め、オルガンと鐘
        ms:167, arpType:"triangle",
        arpVol:0.05, arpLen:0.22, arpEvery:4, arpUp:12,
        bassType:"triangle",
        bassVol:0.18, hatVol:0, kickVol:0.28,
        org:true, bell:true,
        chords:[[62,65,69],[58,62,65],[55,58,62],[57,61,64]],
        roots:[38,34,31,33]
    },
    lite:{ // 明るめ。C major、軽快
        ms:114, arpType:"triangle",
        arpVol:0.09, arpLen:0.1, arpEvery:2 ,arpUp:12,
        bassType:"square",
        bassVol:0.1, hatVol:0.04, kickVol:0.35,
        org:false, bell:false,
        chords:[[60,64,67],[57,60,64],[53,57,60],[55,59,62]],
        roots:[48,45,41,43]
    }
}

sandF.bgmF = (name) => {
    let def = sandC.Bgms[name];
    if(def == null) return false;
    if(sandC.bgmName == name) return true;
    sandC.stopF();
    sandC.ctxF();
    sandC.bgmName = name;
    sandC.step = 0;
    sandC.loopId = setInterval(() => {
        let at = sandC.ctx.currentTime + 0.02;
        let bar = Math.floor(sandC.step / 16) % def.chords.length;
        let pos = sandC.step % 16;
        let chord = def.chords[bar];
        if(def.org && pos == 0){
            for(let i = 0;i < chord.length;i++) sandC.orgF(chord[i],at,def.ms * 16 / 1000,0.045);
        }
        if(def.bell && pos == 0 && bar % 2 == 0) sandC.bellF(chord[0] + 12,at,0.09);
        if(pos % def.arpEvery == 0){
            let idx = Math.floor(pos / def.arpEvery) % chord.length;
            sandC.toneF(chord[idx] + def.arpUp,at,def.arpLen,def.arpType,def.arpVol,0,sandC.bgmG);
        }
        if(pos % 4 == 0) sandC.toneF(def.roots[bar],at,0.18,def.bassType,def.bassVol,0,sandC.bgmG);
        if(def.hatVol > 0 && pos % 4 == 2) sandC.noiseF(at,0.04,def.hatVol,7000,sandC.bgmG);
        if(pos == 0 || pos == 8) sandC.kickF(at,def.kickVol);
        sandC.step++;
    },def.ms);
    return true;
}

sandF.stopF = () => {
    if(sandC.loopId != null) clearInterval(sandC.loopId);
    sandC.loopId = null;
    sandC.bgmName = null;
}

sandF.volF = (v) => {
    if(v < 0) v = 0;
    if(v > 1) v = 1;
    sandC.vol = v;
    if(sandC.mas != null && sandC.mute == false) sandC.mas.gain.value = v;
    return sandC.vol;
}

sandF.muteF = () => {
    sandC.mute = sandC.mute == false;
    if(sandC.mas != null){
        if(sandC.mute) sandC.mas.gain.value = 0;
        else{
            sandC.mas.gain.value = sandC.vol;
        }
    }
    return sandC.mute;
}
