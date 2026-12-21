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

milC.linD = milD.querySelector('.links');
 milC.Ds["link"] = milC.linD;
milC.linC = {

}
milC.linF = {};
milC.linF.open = () => {
    
}
milC.linF.load = () => {
    for(let li of Links){
        let div = El('div', 'item');
        
        let name = El('div', 'name');
        name.innerText = li.name;
        if(li.desc) name.dataset.description = li.desc;
        div.appendChild(name);

        div.addEventListener('click', () => {
            // li.hrefを_blankで開く
            window.open(li.href, '_blank');
        });
        
        milC.linkD.appendChild(div);
    }
}
// #endregion


//#region start
function start(){
    Style.tekiou();
    OBS.load();

    mainF.load();
    milF.load();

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