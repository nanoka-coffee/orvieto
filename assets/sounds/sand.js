// sand.js :: keygen式の効果音とBGM。WebAudio合成のみ、音声ファイルなし。
// 使い方:
//     sandF.se("ok");       効果音を鳴らす（名前は下の sandC.Ses 参照）
//     sandF.bgm("key");     BGM開始/切替（"key" / "goth" / "lite"）
//     sandF.stop();         BGM停止
//     sandF.vol(0.5);       音量 0〜1
//     sandF.mute();         ミュート切替（戻り値はミュート中かどうか）
// AudioContextは初回呼び出し時に作るので、クリック等の操作の中で呼ぶこと。
//
// BGMの書き方（譜面グリッド形式。sandbox.htmlのシーケンサーと共通）:
//     sandC.Bgms.<name> = { tmp, rows, grid }
//     tmp: テンポ(BPM)。1マス=16分音符。
//     rows: 上から順の音名（"D5" "C#4" "Bb2"）。ドラム行は "kick" / "hihat"。
//     grid: rowsと同じ並びの文字列。1マス=16進2桁の波形ビットマスク。
//           01=sine 02=square 04=sawtooth 08=triangle
//           10=org  20=bell   40=kick     80=hihat
//           重ねたい時は足す（例: square+triangle=0a）。00は休み。
//     譜面の作成・編集は sandbox.html で行い、EXPORTしたテキストを貼る。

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

sandC.Bgms = {
    key:{
        tmp:140,
        rows:["A5","F5","D5","C5","B4","Bb4","A4","G4","F4","D3","Bb2","G2","F2","hihat","kick"],
        grid:[
            "00000000020000000000020000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000", // A5
            "00000200000000000200000000000200000000000200000000000200000000000000000000000000000000000000000000000000000000000000000000000000", // F5
            "02000000000002000000000002000000000002000000000002000000000002000000000000000000000000000000000000000000020000000000020000000000", // D5
            "00000000000000000000000000000000000000000000000000000000000000000000000002000000000002000000000000000000000000000000000000000000", // C5
            "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000200000000000200000000000200", // B4
            "00000000000000000000000000000000020000000000020000000000020000000000000000000000000000000000000000000000000000000000000000000000", // Bb4
            "00000000000000000000000000000000000000000000000000000000000000000000020000000000020000000000020000000000000000000000000000000000", // A4
            "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000002000000000002000000000002000000", // G4
            "00000000000000000000000000000000000000000000000000000000000000000200000000000200000000000200000000000000000000000000000000000000", // F4
            "04000000040000000400000004000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000", // D3
            "00000000000000000000000000000000040000000400000004000000040000000000000000000000000000000000000000000000000000000000000000000000", // Bb2
            "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000004000000040000000400000004000000", // G2
            "00000000000000000000000000000000000000000000000000000000000000000400000004000000040000000400000000000000000000000000000000000000", // F2
            "00008000000080000000800000008000000080000000800000008000000080000000800000008000000080000000800000008000000080000000800000008000", // hihat
            "40000000000000004000000000000000400000000000000040000000000000004000000000000000400000000000000040000000000000004000000000000000", // kick
        ],
    },
    goth:{
        tmp:90,
        rows:["A5","F5","E5","D5","C#5","Bb4","A4","G4","F4","E4","D4","C#4","Bb3","A3","G3","D2","Bb1","A1","G1","kick"],
        grid:[
            "00000000000000000800000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000", // A5
            "00000000080000000000000000000000000000000000000008000000000000000000000000000000000000000000000000000000000000000000000000000000", // F5
            "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000800000000000000", // E5
            "28000000000000000000000008000000000000000800000000000000000000000000000000000000080000000000000000000000000000000000000000000000", // D5
            "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000080000000000000000000000", // C#5
            "00000000000000000000000000000000080000000000000000000000080000000000000008000000000000000000000000000000000000000000000000000000", // Bb4
            "10000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000008000000000000000000000008000000", // A4
            "00000000000000000000000000000000000000000000000000000000000000002800000000000000000000000800000000000000000000000000000000000000", // G4
            "10000000000000000000000000000000100000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000", // F4
            "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000010000000000000000000000000000000", // E4
            "10000000000000000000000000000000100000000000000000000000000000001000000000000000000000000000000000000000000000000000000000000000", // D4
            "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000010000000000000000000000000000000", // C#4
            "00000000000000000000000000000000100000000000000000000000000000001000000000000000000000000000000000000000000000000000000000000000", // Bb3
            "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000010000000000000000000000000000000", // A3
            "00000000000000000000000000000000000000000000000000000000000000001000000000000000000000000000000000000000000000000000000000000000", // G3
            "08000000080000000800000008000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000", // D2
            "00000000000000000000000000000000080000000800000008000000080000000000000000000000000000000000000000000000000000000000000000000000", // Bb1
            "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000008000000080000000800000008000000", // A1
            "00000000000000000000000000000000000000000000000000000000000000000800000008000000080000000800000000000000000000000000000000000000", // G1
            "40000000000000004000000000000000400000000000000040000000000000004000000000000000400000000000000040000000000000004000000000000000", // kick
        ],
    },
    lite:{
        tmp:132,
        rows:["G5","E5","D5","C5","B4","A4","G4","F4","C3","A2","G2","F2","hihat","kick"],
        grid:[
            "00000000080000000000080000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000", // G5
            "00000800000000000800000000000800000000000800000000000800000000000000000000000000000000000000000000000000000000000000000000000000", // E5
            "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000080000000000080000000000", // D5
            "08000000000008000000000008000000000008000000000008000000000008000000000008000000000008000000000000000000000000000000000000000000", // C5
            "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000800000000000800000000000800", // B4
            "00000000000000000000000000000000080000000000080000000000080000000000080000000000080000000000080000000000000000000000000000000000", // A4
            "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000008000000000008000000000008000000", // G4
            "00000000000000000000000000000000000000000000000000000000000000000800000000000800000000000800000000000000000000000000000000000000", // F4
            "02000000020000000200000002000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000", // C3
            "00000000000000000000000000000000020000000200000002000000020000000000000000000000000000000000000000000000000000000000000000000000", // A2
            "00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000002000000020000000200000002000000", // G2
            "00000000000000000000000000000000000000000000000000000000000000000200000002000000020000000200000000000000000000000000000000000000", // F2
            "00008000000080000000800000008000000080000000800000008000000080000000800000008000000080000000800000008000000080000000800000008000", // hihat
            "40000000000000004000000000000000400000000000000040000000000000004000000000000000400000000000000040000000000000004000000000000000", // kick
        ],
    },
    "0001":{
        tmp:70,
        rows:["A5","G5","F5","E5","D5","C5","B4","A4","G4","F4","E4","D4","C4","B3","A3"],
        grid:[
            "00000000000000000000000000000000", // A5
            "00000000000000000000000000000000", // G5
            "00000001000000000000000000000000", // F5
            "00000000000001000000000000000000", // E5
            "04050400000000000100000100000100", // D5
            "01000000000000000000000000000000", // C5
            "00000000000000000000000000000000", // B4
            "00000000000400000004000000000000", // A4
            "00000000040000000400000000000000", // G4
            "00000004000000040000000400000000", // F4
            "00000000000000000000000000000004", // E4
            "00020002000200020002000200020402", // D4
            "00020002000200020002000200060002", // C4
            "00000000000000000000000000000000", // B3
            "08000800080008000800080008000800", // A3
        ],
    }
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

sandF.tone = (note,at,len,type,vol,slide,dest,detune) => {
    let ctx = sandF.ctx();
    let osc = ctx.createOscillator();
    let gain = ctx.createGain();
    osc.type = type;
    if(detune) osc.detune.value = detune;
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
    let ms = 60000 / def.tmp / 4; // 1マス=16分音符
    let steps = def.grid[0].length / 2;
    sandC.loopId = setInterval(() => {
        let at = sandC.ctx.currentTime + 0.02;
        for(let r = 0;r < def.rows.length;r++){
            let mask = parseInt(def.grid[r].substr(sandC.step * 2,2),16);
            if(mask == 0) continue;
            let note = def.rows[r];
            // 波形ビット: 01=sine 02=square 04=sawtooth 08=triangle（各±7セントの2重ね）
            let waves = [[1,"sine",0.055],[2,"square",0.023],[4,"sawtooth",0.038],[8,"triangle",0.05]];
            for(let i = 0;i < waves.length;i++){
                if(mask & waves[i][0]){
                    sandF.tone(note,at,0.16,waves[i][1],waves[i][2],0,sandC.bgmG,-7);
                    sandF.tone(note,at,0.16,waves[i][1],waves[i][2],0,sandC.bgmG,7);
                }
            }
            if(mask & 16) sandF.org(note,at,2.6,0.045);
            if(mask & 32) sandF.bell(note,at,0.09);
            if(mask & 64) sandF.kick(at,0.4);
            if(mask & 128) sandF.noise(at,0.045,0.06,7500,sandC.bgmG);
        }
        sandC.step++;
        if(sandC.step >= steps) sandC.step = 0;
    },ms);
    return true;
}

sandF.stop = () => {
    if(sandC.loopId != null) clearInterval(sandC.loopId);
    sandC.loopId = null;
    sandC.bgmName = null;
    sandC.step = 0;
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
    if(code =="se") return Object.keys(sandC.Ses);
    if(code == "bgm") return Object.keys(sandC.Bgms);
}