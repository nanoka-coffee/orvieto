(function(){
    let ooD = document.getElementById('logOutput');
    ooD.addEventListener("dblclick", () => ooD.classList.remove("on"));

    let div0 = ooD.querySelector(".logs")
    function hookConsole(type){
        let oldFunc = console[type];
        console[type] = function(){
            oldFunc.apply(console, arguments);

            let text = Array.from(arguments)
            .map(a => {
                if(typeof a == "object") return JSON.stringify(a);
                else return a;
            }).join(" ");

            let div = document.createElement("div");
             div.className = type
             div.innerText = text;
             div0.appendChild(div);
            div0.scrollTop = div0.scrollHeight;

            let arr = div0.children;
            while(40 < arr.length){
                div0.firstElementChild.remove();
            }
        };
    }
    hookConsole("log");
    hookConsole("error");
    hookConsole("warn");

    let codeInput = ooD.querySelector("textarea")
    let runBtn = ooD.querySelector(".bt")

    function executeCode(){
        let code = codeInput.value;
         if(!code) return;

        console.log("> " + code);

        try {
            let result = eval(code);
            console.log(result);
        }
        catch(err){
            // 文法エラーや実行時エラーのキャッチ
            console.error(err);
        }

        codeInput.value = "";
    }

    runBtn.addEventListener('click', executeCode);
    codeInput.addEventListener('keydown', function(e){
        if(e.key == "Enter" && !(e.ctrlKey || e.metaKey || e.shiftKey)){
            e.preventDefault();
            executeCode();
        }
    })
    codeInput.addEventListener("resize", () => {
        runBtn.style.height = codeInput.offsetWidth;
    })
})();

let Style = {
    iPhone:{ //16
        "width": "393px",
    },
    ki:{
        "back": "#000000",
        "bor":  "#ffffff",
        "aima": "#808080"
    },
    tekiou: function() {
        for (let section in this) {
            if (section == 'apply') continue;
            for (let key in this[section]) {
                document.documentElement.style
                    .setProperty(`--${section}-${key}`, this[section][key]);
            }
        }
    }
}

const Spaces = [
    { name:"milano", rank:2,sho:1 },
    { name:"rimini", rank:2 },
    { name:"pisa", rank:2 },
    { name:"napoli", rank:2, },
    { name:"venezia", rank:2, },

    { name:"sicilia", rank:1, },
    { name:"sardegna", rank:1, },
];


const Fonts = [
    {src:'comicsans', type:'ttf'},
    {src:'papyrus', type:'ttf'},
    {src:'cube12', type:'ttf'},
];

const Images = {
    systems:['error'],
}

const Sounds = {
    // se:['error'],
    // bgm:[],
}

const Secrates = [
    {
        ind:0,
        name:'koppepan',
        arr:['k','o','p','p','e','p','a','n'],
        limit:3,
        func: async function(){
            nicoText('なんにも起こらない＝ヨーン');
        }
    },
    {
        ind:0,
        name:'re',
        arr:['r','e'],
        limit:1,
        func: async function(){
            let img = document.createElement('img');
            img.id = 'hakaisatsu';
            img.src = 'assets/images/systems/hakai_1.png'
            img.dataset.phase = 1;
            document.querySelector('body').appendChild(img);

            setTimeout(() => {
                img.remove();
                this.ind = 0;
                this.limit = 1;
            }, 3000)

            return 0;
        }
    },
    {
        ind:0,
        name:'rere',
        arr:['r','e','r','e'],
        limit:1,
        func: async function(){
            let img = document.getElementById('hakaisatsu');
            if(!img) return;

            img.src = 'assets/images/systems/hakai_2.png'
            img.dataset.phase = 2;

            setTimeout(() => {
                img.remove();
                this.ind = 0;
                this.limit = 1;
            }, 3000)

            return 0;
        }
    },
    {
        ind:0,
        name:'rerere',
        arr:['r','e','r','e','r','e'],
        limit:1,
        func: async function(){
            let img = document.getElementById('hakaisatsu');
            if(!img) return 1;
            console.log(img.dataset.phase);
            if(img.dataset.phase != '2') return 1;
            location.reload();
        }
    },
    {
        ind:0,
        name:'wawawwa',
        arr:['w','a','w','a','w','w','a'],
        limit:'n',
        func: async function(){
            staF.resetP();
        }
    }
]

let Links = [
    {
        name:'オーバー！',
        href:'https://koppepan-orange.github.io/test-site/',
        tag:["自社コラボ"],
        desc:'パスワードは ひ み つ だった'
    },
    {
        name:'game-site',
        href:'https://koppepan-orange.github.io/game-site/',
		tag:["自社コラボ"]
    },
    {
        name:'france_bread',
        href:'https://koppepan-orange.github.io/france_bread/',
        tag:["自社コラボ"]
    },
    {
        name:'forSchool',
        href:'https://koppepan-orange.github.io/forSchool/',
        tag:["自社コラボ"]
    },
    {
        name:'together',
        href:'https://koppepan-orange.github.io/together/aaaa/',
        tag:["自社コラボ"]
    },

    {
        name:'nvacod',
        href:'https://mps.nvacod.top/',
        tag:["他社界隈"]
    },
    {
        name:'nvacod_hisa',
        href:'https://mps.nvacod.top/hisa/',
        tag:["他社界隈"]
    },
	
	{
		name:"writebox",
		href:"aaaaa",
		tag:["道具の類"]
	},
	{
		name:"メモweb",
		href:"https://memo.onl.jp/?Koppepan23",
		tag:["道具の類"]
	},
	{
		name:"書類web",
		href:"https://file.onl.jp/?Koppepan23",
		tag:["道具の類"]
	},
	{
		name:"音声抽出",
		href:"https://online-audio-converter.com/ja/",
		tag:["道具の類"],
		desc:"左上からその他にもアクセス"
	},
	{
		name:"動画圧縮",
		href:"https://openreplay.com/ja/tools/video-compressor/",
		tag:["道具の類"],
		desc:"下の方に画像圧縮等も有り"
	},
	{
		name:"色して",
		href:"https://www.color-site.com",
		tag:["道具の類"]
	},
    
	{
		name:"あすとらつーる",
		href:"https://aspa.qwqb.net/",
		tag:["wiki"]
	},
	{
		name:"てっらりあ",
		href:"https://terraria.wiki.gg/wiki/Terraria_Wiki/ja",
		tag:["wiki"]
	},
	{
		name:"あーくないつ",
		href:"https://arknights.wikiru.jp",
		tag:["wiki"]
	},
	{
		name:"ぶるーあーかいぶ！",
		href:"https://bluearchive.wikiru.jp",
		tag:["wiki"]
	},
	{
		name:"5つめの人格",
		href:"https://wikiwiki.jp/identity5ch/",
		tag:["wiki"]
	},
	
	{
		name:"dotpict",
		href:"https://dotpict.net",
		tag:["創作活動"]
	},
	{
		name:"pixnote",
		href:"https://pixnote.net/apps/editor2/?lh=ja",
		tag:["創作活動"]
	},
	{
		name:"pixilart",
		href:"https://www.pixilart.com/koppepanorange",
		tag:["創作活動"]
	},
	{
		name:"scratch.mit.edu",
		href:"https://scratch.mit.edu/users/koppepan_orange/",
		tag:["創作活動"]
	},
	{
		name:"flat.io",
		href:"https://flat.io/library/allScores",
		tag:["創作活動"]
	},
	{
		name:"musescore",
		href:"https://musescore.com/user/41107809",
		tag:["創作活動"]
	},
	
	{
		name:"Gemini",
		href:"https://gemini.google.com/app",
		tag:["愛ないアイ"]
	},
	{
		name:"トジピッティ",
		href:"https://chatgpt.com",
		tag:["愛ないアイ"]
	},
	{
		name:"aaaaa",
		href:"aaaaa",
		tag:["愛ないアイ"]
	},
	{
		name:"aaaaa",
		href:"aaaaa",
		tag:["愛ないアイ"]
	},
	{
		name:"aaaaa",
		href:"aaaaa",
		tag:["愛ないアイ"]
	},
	{
		name:"aaaaa",
		href:"aaaaa",
		tag:["愛ないアイ"]
	},
]