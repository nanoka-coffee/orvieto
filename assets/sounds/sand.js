// sand.js :: keygen式の効果音とBGM。WebAudio合成のみ、音声ファイルなし。
// 使い方:
//     sandF.se("ok");       効果音を鳴らす（名前は下の sandC.Ses 参照）
//     sandF.bgm("key");     BGM開始/切替（"key" / "goth" / "lite"）
//     sandF.stop();         BGM停止
//     sandF.vol(0.5);       音量 0〜1
//     sandF.mute();         ミュート切替（戻り値はミュート中かどうか）
// AudioContextは初回呼び出し時に作るので、クリック等の操作の中で呼ぶこと。
//
// BGMの書き方:
//     曲は pats（パターン）と prog（並べる順番）で書く。
//     1マス=16分音符、16マス=1小節。0は休み、"x"はドラム、"o"は開いたハイハット。
//     音は "D5" "C#4" "Bb2" のような音名（数字のMIDI番号でも可）。
//     和音は ["D4","F4","A4"] のように配列で書く。
//     パターンの長さは一番長いトラックに合わせ、短いトラックは繰り返す。
//     progの要素を ["A","fill"] のように配列にすると、後のパターンの
//     トラックだけ差し替えて重ねられる（遺伝子組み換え用）。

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
    progPos:0,
}
let sandF = {};

// 楽器の定義（音の作り方）。曲ごとの insts で上書きできる。
sandC.Insts = {
    kick:  {kind:"kick",  vol:0.5},
    snare: {kind:"snare", vol:0.2},
    hihat: {kind:"hihat", vol:0.06},
    org:   {kind:"org",   vol:0.045, len:2.6},
    bell:  {kind:"bell",  vol:0.09},
};

sandC.Bgms = {
    key:{ // 本命。D minor高速アルペジオ
        tmp:140, // テンポ(BPM)。1マス=16分音符
        insts:{
            lead:{kind:"osc", type:"square",   vol:0.07, len:0.09},
            bass:{kind:"osc", type:"sawtooth", vol:0.16, len:0.18},
            hihat:{kind:"hihat", vol:0.06},
        },
        pats:{
            A:{
                lead:[
                    "D5", 0, "F5", 0, "A5", 0, "D5", 0, "F5", 0, "A5", 0, "D5", 0, "F5", 0,
                    "Bb4", 0, "D5", 0, "F5", 0, "Bb4", 0, "D5", 0, "F5", 0, "Bb4", 0, "D5", 0,
                ],
                bass:[
                    "D3", 0, 0, 0, "D3", 0, 0, 0, "D3", 0, 0, 0, "D3", 0, 0, 0,
                    "Bb2", 0, 0, 0, "Bb2", 0, 0, 0, "Bb2", 0, 0, 0, "Bb2", 0, 0, 0,
                ],
                kick:[
                    "x", 0, 0, 0, 0, 0, 0, 0, "x", 0, 0, 0, 0, 0, 0, 0,
                    "x", 0, 0, 0, 0, 0, 0, 0, "x", 0, 0, 0, 0, 0, 0, 0,
                ],
                hihat:[
                    0, 0, "x", 0, 0, 0, "x", 0, 0, 0, "x", 0, 0, 0, "x", 0,
                    0, 0, "x", 0, 0, 0, "x", 0, 0, 0, "x", 0, 0, 0, "x", 0,
                ],
            },
            B:{
                lead:[
                    "F4", 0, "A4", 0, "C5", 0, "F4", 0, "A4", 0, "C5", 0, "F4", 0, "A4", 0,
                    "G4", 0, "B4", 0, "D5", 0, "G4", 0, "B4", 0, "D5", 0, "G4", 0, "B4", 0,
                ],
                bass:[
                    "F2", 0, 0, 0, "F2", 0, 0, 0, "F2", 0, 0, 0, "F2", 0, 0, 0,
                    "G2", 0, 0, 0, "G2", 0, 0, 0, "G2", 0, 0, 0, "G2", 0, 0, 0,
                ],
                kick:[
                    "x", 0, 0, 0, 0, 0, 0, 0, "x", 0, 0, 0, 0, 0, 0, 0,
                    "x", 0, 0, 0, 0, 0, 0, 0, "x", 0, 0, 0, 0, 0, 0, 0,
                ],
                hihat:[
                    0, 0, "x", 0, 0, 0, "x", 0, 0, 0, "x", 0, 0, 0, "x", 0,
                    0, 0, "x", 0, 0, 0, "x", 0, 0, 0, "x", 0, 0, 0, "x", 0,
                ],
            },
        },
        prog:["A","B"],
    },
    goth:{ // 陰鬱・神聖。遅め、オルガンと鐘
        tmp:90, // テンポ(BPM)。1マス=16分音符
        insts:{
            lead:{kind:"osc", type:"triangle", vol:0.05, len:0.22},
            bass:{kind:"osc", type:"triangle", vol:0.18, len:0.18},
            kick:{kind:"kick", vol:0.28},
        },
        pats:{
            A:{
                lead:[
                    "D5", 0, 0, 0, "F5", 0, 0, 0, "A5", 0, 0, 0, "D5", 0, 0, 0,
                    "Bb4", 0, 0, 0, "D5", 0, 0, 0, "F5", 0, 0, 0, "Bb4", 0, 0, 0,
                ],
                bass:[
                    "D2", 0, 0, 0, "D2", 0, 0, 0, "D2", 0, 0, 0, "D2", 0, 0, 0,
                    "Bb1", 0, 0, 0, "Bb1", 0, 0, 0, "Bb1", 0, 0, 0, "Bb1", 0, 0, 0,
                ],
                org:[
                    ["D4","F4","A4"], 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                    ["Bb3","D4","F4"], 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                ],
                bell:[
                    "D5", 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                ],
                kick:[
                    "x", 0, 0, 0, 0, 0, 0, 0, "x", 0, 0, 0, 0, 0, 0, 0,
                    "x", 0, 0, 0, 0, 0, 0, 0, "x", 0, 0, 0, 0, 0, 0, 0,
                ],
            },
            B:{
                lead:[
                    "G4", 0, 0, 0, "Bb4", 0, 0, 0, "D5", 0, 0, 0, "G4", 0, 0, 0,
                    "A4", 0, 0, 0, "C#5", 0, 0, 0, "E5", 0, 0, 0, "A4", 0, 0, 0,
                ],
                bass:[
                    "G1", 0, 0, 0, "G1", 0, 0, 0, "G1", 0, 0, 0, "G1", 0, 0, 0,
                    "A1", 0, 0, 0, "A1", 0, 0, 0, "A1", 0, 0, 0, "A1", 0, 0, 0,
                ],
                org:[
                    ["G3","Bb3","D4"], 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                    ["A3","C#4","E4"], 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                ],
                bell:[
                    "G4", 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
                ],
                kick:[
                    "x", 0, 0, 0, 0, 0, 0, 0, "x", 0, 0, 0, 0, 0, 0, 0,
                    "x", 0, 0, 0, 0, 0, 0, 0, "x", 0, 0, 0, 0, 0, 0, 0,
                ],
            },
        },
        prog:["A","B"],
    },
    lite:{ // 明るめ。C major、軽快
        tmp:132, // テンポ(BPM)。1マス=16分音符
        insts:{
            lead:{kind:"osc", type:"triangle", vol:0.09, len:0.10},
            bass:{kind:"osc", type:"square",   vol:0.10, len:0.18},
            kick:{kind:"kick", vol:0.35},
            hihat:{kind:"hihat", vol:0.04},
        },
        pats:{
            A:{
                lead:[
                    "C5", 0, "E5", 0, "G5", 0, "C5", 0, "E5", 0, "G5", 0, "C5", 0, "E5", 0,
                    "A4", 0, "C5", 0, "E5", 0, "A4", 0, "C5", 0, "E5", 0, "A4", 0, "C5", 0,
                ],
                bass:[
                    "C3", 0, 0, 0, "C3", 0, 0, 0, "C3", 0, 0, 0, "C3", 0, 0, 0,
                    "A2", 0, 0, 0, "A2", 0, 0, 0, "A2", 0, 0, 0, "A2", 0, 0, 0,
                ],
                kick:[
                    "x", 0, 0, 0, 0, 0, 0, 0, "x", 0, 0, 0, 0, 0, 0, 0,
                    "x", 0, 0, 0, 0, 0, 0, 0, "x", 0, 0, 0, 0, 0, 0, 0,
                ],
                hihat:[
                    0, 0, "x", 0, 0, 0, "x", 0, 0, 0, "x", 0, 0, 0, "x", 0,
                    0, 0, "x", 0, 0, 0, "x", 0, 0, 0, "x", 0, 0, 0, "x", 0,
                ],
            },
            B:{
                lead:[
                    "F4", 0, "A4", 0, "C5", 0, "F4", 0, "A4", 0, "C5", 0, "F4", 0, "A4", 0,
                    "G4", 0, "B4", 0, "D5", 0, "G4", 0, "B4", 0, "D5", 0, "G4", 0, "B4", 0,
                ],
                bass:[
                    "F2", 0, 0, 0, "F2", 0, 0, 0, "F2", 0, 0, 0, "F2", 0, 0, 0,
                    "G2", 0, 0, 0, "G2", 0, 0, 0, "G2", 0, 0, 0, "G2", 0, 0, 0,
                ],
                kick:[
                    "x", 0, 0, 0, 0, 0, 0, 0, "x", 0, 0, 0, 0, 0, 0, 0,
                    "x", 0, 0, 0, 0, 0, 0, 0, "x", 0, 0, 0, 0, 0, 0, 0,
                ],
                hihat:[
                    0, 0, "x", 0, 0, 0, "x", 0, 0, 0, "x", 0, 0, 0, "x", 0,
                    0, 0, "x", 0, 0, 0, "x", 0, 0, 0, "x", 0, 0, 0, "x", 0,
                ],
            },
        },
        prog:["A","B"],
    },
}

sandC.Ses = {
    hover:() => { sandF.arp(["D6","A6"],0.03,0.07,"square",0.06); },
    click:() => {
        sandF.arp(["D5","A5","D6"],0.025,0.08,"square",0.1);
        sandF.noise(sandF.ctx().currentTime,0.03,0.05,6000,sandC.seG);
    },
    select:() => { sandF.arp(["A5","D6"],0.035,0.1,"square",0.09); },
    back:() => { sandF.arp(["D6","A5","D5"],0.03,0.09,"square",0.08); },
    open:() => { sandF.arp(["A4","D5","A5"],0.04,0.14,"triangle",0.12); },
    close:() => { sandF.arp(["A5","D5","A4"],0.04,0.12,"triangle",0.1); },
    ok:() => { sandF.arp(["D5","F5","A5","D6","F6"],0.045,0.16,"square",0.11); },
    ng:() => {
        let at = sandF.ctx().currentTime;
        sandF.tone("D3",at,0.22,"sawtooth",0.12,-4,sandC.seG);
        sandF.tone("C#3",at + 0.02,0.22,"sawtooth",0.08,-4,sandC.seG);
    },
    error:() => {
        let at = sandF.ctx().currentTime;
        for(let i = 0;i < 3;i++){
            sandF.tone("Bb2",at + i * 0.13,0.11,"sawtooth",0.13,0,sandC.seG);
            sandF.tone("B2",at + i * 0.13,0.11,"square",0.06,0,sandC.seG);
        }
    },
    coin:() => { sandF.arp(["B6","D7","F#7"],0.04,0.2,"square",0.1); },
    save:() => { sandF.arp(["D5","A5","D6","A6"],0.07,0.3,"triangle",0.12); },
    type:() => {
        let at = sandF.ctx().currentTime;
        sandF.noise(at,0.025,0.07,5000,sandC.seG);
        sandF.tone(88 + Math.floor(Math.random() * 5),at,0.04,"square",0.04,0,sandC.seG);
    },
    jump:() => {
        let at = sandF.ctx().currentTime;
        sandF.tone("A4",at,0.18,"square",0.08,12,sandC.seG);
    },
    hit:() => {
        let at = sandF.ctx().currentTime;
        sandF.noise(at,0.12,0.14,1200,sandC.seG);
        sandF.tone("G3",at,0.16,"sawtooth",0.13,-12,sandC.seG);
    },
    warp:() => {
        let at = sandF.ctx().currentTime;
        sandF.tone("D4",at,0.35,"sawtooth",0.08,24,sandC.seG);
        sandF.noise(at,0.3,0.04,2000,sandC.seG);
    },
    levelup:() => {
        sandF.arp(["D5","F5","A5","D6","F6","A6","C7"],0.06,0.28,"square",0.1);
        sandF.arp(["D4","A4","D5"],0.12,0.4,"triangle",0.1);
    },
    clear:() => {
        sandF.arp(["D5","F5","A5","D6"],0.09,0.35,"square",0.1);
        sandF.arp(["D6","F6","A6","C7"],0.09,0.5,"triangle",0.1);
    },
    boot:() => {
        sandF.arp(["D4","A4","D5","F5","A5","D6","A6"],0.06,0.3,"triangle",0.14);
        sandF.arp(["D5","A5","D6"],0.06,0.3,"square",0.05);
    }
}

sandF.ctx = () => {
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

// 音名（"C4" "C#4" "Bb2"）やMIDI番号を、MIDI番号にそろえる
sandF.midi = (name) => {
    if(typeof name == "number") return name;
    let m = /^([A-G])(#|b)?(-?\d)$/.exec(name);
    if(m == null) return null;
    let base = {C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]];
    if(m[2] == "#") base++;
    if(m[2] == "b") base--;
    return (Number(m[3]) + 1) * 12 + base; // C4=60, A4=69
}

// 音名やMIDI番号から周波数（Hz）
sandF.freq = (name) => {
    return 440 * Math.pow(2,(sandF.midi(name) - 69) / 12);
}

sandF.tone = (note,at,len,type,vol,slide,dest) => {
    let ctx = sandF.ctx();
    let osc = ctx.createOscillator();
    let gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(sandF.freq(note),at);
    if(slide != 0) osc.frequency.exponentialRampToValueAtTime(sandF.freq(sandF.midi(note) + slide),at + len);
    gain.gain.setValueAtTime(vol,at);
    gain.gain.exponentialRampToValueAtTime(0.001,at + len);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(at);
    osc.stop(at + len + 0.02);
}

sandF.noise = (at,len,vol,hi,dest,type) => {
    let ctx = sandF.ctx();
    let buf = ctx.createBuffer(1,Math.floor(ctx.sampleRate * len),ctx.sampleRate);
    let dat = buf.getChannelData(0);
    for(let i = 0;i < dat.length;i++) dat[i] = Math.random() * 2 - 1;
    let src = ctx.createBufferSource();
    src.buffer = buf;
    let fil = ctx.createBiquadFilter();
    fil.type = type == null ? "highpass" : type;
    fil.frequency.value = hi;
    let gain = ctx.createGain();
    gain.gain.setValueAtTime(vol,at);
    gain.gain.exponentialRampToValueAtTime(0.001,at + len);
    src.connect(fil);
    fil.connect(gain);
    gain.connect(dest);
    src.start(at);
}

sandF.kick = (at,vol) => {
    let ctx = sandF.ctx();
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
sandF.org = (note,at,len,vol) => {
    let midi = sandF.midi(note);
    sandF.tone(midi,at,len,"square",vol,0,sandC.bgmG);
    sandF.tone(midi + 12,at,len,"triangle",vol * 0.6,0,sandC.bgmG);
    sandF.tone(midi + 19,at,len,"triangle",vol * 0.3,0,sandC.bgmG);
}

// 鐘風。非整数倍音を重ねる
sandF.bell = (note,at,vol) => {
    let midi = sandF.midi(note);
    sandF.tone(midi,at,1.6,"triangle",vol,0,sandC.bgmG);
    sandF.tone(midi + 12.02,at,1.1,"sine",vol * 0.5,0,sandC.bgmG);
    sandF.tone(midi + 19.1,at,0.7,"sine",vol * 0.3,0,sandC.bgmG);
    sandF.tone(midi + 24.2,at,0.4,"sine",vol * 0.18,0,sandC.bgmG);
};

sandF.arp = (notes,step,len,type,vol) => {
    let ctx = sandF.ctx();
    let at = ctx.currentTime + 0.01;
    for(let i = 0;i < notes.length;i++) sandF.tone(notes[i],at + i * step,len,type,vol,0,sandC.seG);
}

// 楽器を1つ鳴らす。noteは音名・和音の配列・ドラムの "x"/"o"
sandF.playInst = (inst,note,at) => {
    if(inst == null || note == 0 || note == null) return;
    if(Array.isArray(note)){
        for(let i = 0;i < note.length;i++) sandF.playInst(inst,note[i],at);
        return;
    }
    if(inst.kind == "osc"){
        sandF.tone(note,at,inst.len,inst.type,inst.vol,0,sandC.bgmG);
    }else if(inst.kind == "org"){
        sandF.org(note,at,inst.len,inst.vol);
    }else if(inst.kind == "bell"){
        sandF.bell(note,at,inst.vol);
    }else if(inst.kind == "kick"){
        sandF.kick(at,inst.vol);
    }else if(inst.kind == "snare"){
        sandF.noise(at,0.14,inst.vol,1800,sandC.bgmG,"bandpass");
        sandF.tone("F#3",at,0.08,"triangle",inst.vol * 0.7,0,sandC.bgmG);
    }else if(inst.kind == "hihat"){
        sandF.noise(at,note == "o" ? 0.3 : 0.045,inst.vol,7500,sandC.bgmG);
    }
}

sandF.se = (name) => {
    let fn = sandC.Ses[name];
    if(fn == null) return false;
    fn();
    return true;
}

sandF.bgm = (name) => {
    let def = sandC.Bgms[name];
    if(def == null) return false;
    if(sandC.bgmName == name) return true;
    sandF.stop();
    sandF.ctx();
    sandC.bgmName = name;
    sandC.step = 0;
    sandC.progPos = 0;
    let ms = 60000 / def.tmp / 4; // 1マス=16分音符
    sandC.loopId = setInterval(() => {
        let at = sandC.ctx.currentTime + 0.02;
        let entry = def.prog[sandC.progPos % def.prog.length];
        let patNames = Array.isArray(entry) ? entry : [entry];
        // パターンを重ねる。後のパターンのトラックが優先
        let tracks = {};
        for(let i = 0;i < patNames.length;i++){
            let pat = def.pats[patNames[i]];
            if(pat == null) continue;
            for(let trackName in pat) tracks[trackName] = pat[trackName];
        }
        let patLen = 0;
        for(let trackName in tracks){
            if(tracks[trackName].length > patLen) patLen = tracks[trackName].length;
        }
        if(patLen == 0) patLen = 16;
        for(let trackName in tracks){
            let arr = tracks[trackName];
            let note = arr[sandC.step % arr.length]; // 短いトラックは繰り返す
            let inst = (def.insts != null && def.insts[trackName] != null)
                ? def.insts[trackName] : sandC.Insts[trackName];
            sandF.playInst(inst,note,at);
        }
        sandC.step++;
        if(sandC.step >= patLen){
            sandC.step = 0;
            sandC.progPos++;
        }
    },ms);
    return true;
}

sandF.stop = () => {
    if(sandC.loopId != null) clearInterval(sandC.loopId);
    sandC.loopId = null;
    sandC.bgmName = null;
    sandC.step = 0;
    sandC.progPos = 0;
}

sandF.vol = (v) => {
    if(v < 0) v = 0;
    if(v > 1) v = 1;
    sandC.vol = v;
    if(sandC.mas != null && sandC.mute == false) sandC.mas.gain.value = v;
    return sandC.vol;
}

sandF.mute = () => {
    sandC.mute = sandC.mute == false;
    if(sandC.mas != null){
        if(sandC.mute) sandC.mas.gain.value = 0;
        else{
            sandC.mas.gain.value = sandC.vol;
        }
    }
    return sandC.mute;
}

sandF.list = (code) => {
    if(code =="se") return Object.key(sandC.Ses);
    if(code == "bgm") return Object.key(sandC.Bgms);
}