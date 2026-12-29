
// #region main
let mainD = document.getElementById('main');
let mainC = {
    spa: null,
    
    mvlsD: document.getElementById('movlis'),
     mvlsLD: document.querySelector('#movlis .list'),
    mvlsi: 0
}
let mainF = {};
mainF.move = (to) => {
    if(mainC.spa == to) return console.log('どういうわけか もう そこにいる');
	if(!to) return console.error(`せんぱ〜い？${to}ってどこですか〜？笑`);
	
	for(let a of Spaces) document.getElementById(a.name).classList.remove('show');
    document.getElementById(to).classList.add('show');
    mainC.spa = to;

    history.replaceState(null, "", `?${to}`);
}

mainF.load = () => {
    for(let spa of Spaces){
        let div = document.getElementById(spa.name);
        if(!div) continue;

        div.style.zIndex = spa.rank;
        Style[spa.name] = {
            back: spa.back ?? Style.ki["back"],
            bor:  spa.bor  ?? Style.ki["bor"]
        }
    }
    Style.tekiou();
}

//#region movlis
for(let n of Spaces){
    let li = document.createElement('div');
    li.textContent = n.name;
    li.className = 'item';

    li.addEventListener('click', () => mainF.move(n.name));

    mainC.mvlsLD.appendChild(li);
}
document.addEventListener('keydown', (e) => {
    if(e.key != 'm' || mainC.mvlsi) return;
    mainC.mvlsD.style.left = `${OBS.mx - mainC.mvlsD.offsetWidth/2}px`;
    mainC.mvlsD.style.top = `${OBS.my}px`;
    mainC.mvlsD.classList.add('tog');
    mainC.mvlsi = 1;
})
document.addEventListener('keyup',e => {
    if(e.key != 'm') return;
    mainC.mvlsD.classList.remove('tog');
    mainC.mvlsi = 0;
})
//#endregion
// #endregion

// #region Milano
let milD = document.getElementById('milano');
let milC = {
    Ds:{

    }
}
let milF = {};

milC.kuuD = milD.querySelector('.kuumae'); //空前(空港)
 milC.Ds["kuumae"] = milC.kuuD;
milC.kuuC = {
    Ds:{
        "atama": milC.kuuD.querySelector(".jantou"),
        "ride": milC.kuuD.querySelector(".kantue .ride"),
        "link": milC.kuuD.querySelector(".kantue .link"),
    },
    tog: false,
}
milC.kuuF = {};
milC.kuuF.tog = (code = null) => {
    let pre = milC.kuuC.tog;
     pre = !pre;
    if(code != null &&  code) pre = true;
    if(code != null && !code) pre = false;

    if(pre) milC.kuuD.classList.add("tog");
    else milC.kuuD.classList.remove("tog");
    
    milC.kuuC.tog = pre;
} //↑美しい関数（主観）
milC.kuuC.Ds["atama"].addEventListener("click", () => milC.kuuF.tog());

milC.kuuF.see = (li) => {
    if(li.no) return false;
    if(li.ura && !Chiave.ura) return false;
    if(li.dark && !Chiave.dark) return false;
    return true;
}
milC.kuuF.reload = (tag = null) => {
    let rideD = milC.kuuC.Ds["ride"];
    let linkD = milC.kuuC.Ds["link"];

    if(tag == null){ //乗り口を並べる
        rideD.replaceChildren();
        rideD.style.display = "flex";
        linkD.style.display = "none";

        let tags = [...new Set(Links.filter(li => milC.kuuF.see(li)).flatMap(li => li.tag ?? []))];
        for(let t of tags){
            let div = El('div', 'item');

            let name = El('div', 'name');
            name.innerText = t;
            div.appendChild(name);

            div.addEventListener('click', () => milC.kuuF.reload(t));

            rideD.appendChild(div);
        }
        return;
    }

    //乗り口を押したら、rideを隠してlinkにaを並べる
    linkD.replaceChildren();
    rideD.style.display = "none";
    linkD.style.display = "flex";

    let back = El('div', 'item');
    let backName = El('div', 'name');
    backName.innerText = "← 乗り口へ戻る";
    back.appendChild(backName);
    back.addEventListener('click', () => milC.kuuF.reload());
    linkD.appendChild(back);

    for(let li of Links){
        if(!milC.kuuF.see(li)) continue;
        if(!(li.tag ?? []).includes(tag)) continue;

        let a = El('a', 'item');
        a.href = li.href;
        a.target = "_blank";
        a.rel = "noopener";

        let name = El('div', 'name');
        name.innerText = li.name;
        if(li.desc) name.dataset.description = li.desc;
        a.appendChild(name);

        linkD.appendChild(a);
    }
}
milC.kuuF.reload();
// #endregion


// #region pisa
let pisD = document.getElementById("pisa");
let pisC = {
    Ds:{

    }
}
let pisF = {}

pisC.karD = pisD.querySelector(".kari");
 pisC.Ds["Kari"] = pisC.karD;
pisC.karC = {
    Ds:{
        "bgms":pisC.karD.querySelector(".ls.bgms .list"),
        "ses":pisC.karD.querySelector(".ls.ses .list"),
    }
}
pisC.karF = {};
pisC.karF.load = () => {
    sandF.vol(0.5);
    let stopD = El("div", "bt stop");
    stopD.textContent = "　　";
    stopD.addEventListener("click", () => {
        sandF.stop();
        sandF.se("back");
    });
    pisC.karC.Ds["bgms"].appendChild(stopD);

    //bgm
    for(let name of Object.keys(sandC.Bgms)){
        let div = El("div", "bt");
        div.textContent = name;
        div.addEventListener("click", () => {
            sandF.bgm(name);
        });
        pisC.karC.Ds["bgms"].appendChild(div);
    }

    //se
    for(let name of Object.keys(sandC.Ses)){
        let div = El("div", "bt");
        div.textContent = name;
        div.addEventListener("click", () => {
            sandF.se(name);
        });
        pisC.karC.Ds["ses"].appendChild(div);

    }

    //仮レバー。条件ができたらこのブロックごと消す
    let levD = El("div", "ls");
    let levT = El("small", "");
    levT.textContent = "Chiave 〈仮レバー〉";
    levD.appendChild(levT);
    let levL = El("div", "list");
    levD.appendChild(levL);
    for(let key of ["ura", "dark"]){
        let div = El("div", "bt");
        let draw = () => {
            if(Chiave[key]) div.textContent = key + ": ○";
            else div.textContent = key + ": ×";
        }
        draw();
        div.addEventListener("click", () => {
            Chiave[key] = !Chiave[key];
            draw();
            milC.kuuF.reload();
        });
        levL.appendChild(div);
    }
    pisC.karD.appendChild(levD);
}
// #endregion



//#region start
function start(){
    Style.tekiou();
    OBS.load();

    mainF.load();
    // milF.load();
    pisC.karF.load();

    let hash = location.hash.replace("?", "");
    let space = Spaces.find(a => a.name == hash);
    if(!space) space = Spaces.find(a => a.sho);
    mainF.move(space.name);
}
//#endregion

//#region DOM
let LoadOfWait = async() => await loaF.load();
if(document.readyState == "loading"){
    document.addEventListener("DOMContentLoaded", init);
}
else LoadOfWait();

async function init() {
    await LoadOfWait();
    start();
}
//#endregion