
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

//鍵。pisaで条件を達成したら Chiave.ura = true のように開ける
let Chiave = {
    ura: false,
    dark: false,
};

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
        name:"Sprite Sheet",
        href:"https://www.finalparsec.com/tools/sprite_sheet_maker",
        tag:["道具の類"]  
    },
    {
        name:".rarを展開",
        href:"https://www.ezyzip.com/jp-rar.html",
        tag:["道具の類"]  
    },
    {
        name:"png -> svg",
        href:"https://png2svg.com/ja/",
        tag:["道具の類"]  
    },
    {
        name:"きゅうくらりん",
        href:"https://www.haraheri5ro.com/kyukurarin/",
        tag:["道具の類"]  
    },
    {
        name:"Minecraftエンチャンター (Java)",
        href:"https://minecraft-blog.net/ja/tools/enchant-java",
        tag:["道具の類"]  
    },
    {
        name:"signalmidi",
        href:"https://signalmidi.app/edit",
        tag:["道具の類"]  
    },
    {
        name:"scratchをhtmlに",
        href:"https://packager.turbowarp.org/",
        tag:["道具の類"]  
    },
    {
        name:"difff 比較",
        href:"https://difff.jp/",
        tag:["道具の類"]  
    },
    {
        name:"原神 報酬コード",
        href:"https://genshin.hoyoverse.com/ja/gift",
        tag:["道具の類"]  
    },
    {
        name:"音程アナライザー",
        href:"https://app.borightsblog.com/webapps/pitchviewer/",
        tag:["道具の類"]
    },
    {
        name:"あの頃当時",
        href:"https://kotoba-page-kazuki-20261102.ribasukinokoxiao.chatgpt.site/",
        tag:["道具の類"],
        ura: true //ura:: pisaで特定の条件を達成しないと出てこない
    },

	{
		name:"あすとらつーる",
		href:"https://aspa.qwqb.net/",
		tag:["文献調査"]
	},
	{
		name:"てっらりあ",
		href:"https://terraria.wiki.gg/wiki/Terraria_Wiki/ja",
		tag:["文献調査"]
	},
	{
		name:"あーくないつ",
		href:"https://arknights.wikiru.jp",
		tag:["文献調査"]
	},
	{
		name:"ぶるーあーかいぶ！",
		href:"https://bluearchive.wikiru.jp",
		tag:["文献調査"]
	},
	{
		name:"5つめの人格",
		href:"https://wikiwiki.jp/identity5ch/",
		tag:["文献調査"]
	},
    {
        name:"大アルカナ-意味たち",
        href:"https://tarotfun.jp/major-arcana-all/#dai00",
        tag:["文献調査"]  
    },
    {
        name:"bread.jp.net",
        href:"https://bread.jp.net/japanese_syllabary.php",
        tag:["文献調査"]  
    },
    {
        name:"Minecraft効果音",
        href:"https://pluspecommand.blogspot.com/2017/08/playsound.html",
        tag:["文献調査"]  
    },
    {
        name:"敵キャラの作り方",
        href:"https://opengameseeker.com/archives/7251",
        tag:["文献調査"]  
    },
    {
        name:"ブロスタ ドロップ 確率",
        href:"https://brawlinsights.com/ja/tools/starrdrop_chances",
        tag:["文献調査"]  
    },
    {
        name:"デュエマ カード探し",
        href:"https://dm.takaratomy.co.jp/card/",
        tag:["文献調査"]  
    },
    
	
    {
        name:"Github",
        href:"https://github.com",
        tag:["創作活動", "ソーシャルネット"]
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
		name:"Muse",
		href:"https://muse.ai/?aymh_complete=1",
		tag:["愛ないアイ"]
	},
	{
		name:"Claude",
		href:"https://claude.ai",
		tag:["愛ないアイ"]
	},
	{
		name:"Suno 〈音楽〉",
		href:"https://suno.com/create?redirected_from=signup&wid=default",
		tag:["愛ないアイ"]
	},
	{
		name:"ZETA DIVISION",
		href:"https://zeta-ai.io/ja",
		tag:["愛ないアイ"]
	},
	{
		name:"character.ai キャラゲー",
		href:"https://character.ai/",
		tag:["愛ないアイ"]
	},
    
    {
        name:"Instagram",
        href:"https://www.instagram.com/2tqre_/",
        tag:["ソーシャルネット"]
    },
    {
        name:"Threads",
        href:"https://threads.com",
        tag:["ソーシャルネット"]
    },
    {
        name:"Twitter",
        href:"https://x.com/koppepan_orange",
        tag:["ソーシャルネット"]
    },
    {
        name:"Karotter",
        href:"https://karotter.com/?tab=recommended",
        tag:["ソーシャルネット"]
    },
    {
        name:"Taittsuu",
        href:"https://taittsuu.com/home",
        tag:["ソーシャルネット"]
    },
    {
        name:"spotify",
        href:"https://open.spotify.com/intl-ja",
        tag:["ソーシャルネット"]
    },
    {
        name:"kiite",
        href:"https://kiite.jp/creator/Jw9F6Bqtmh",
        tag:["ソーシャルネット"]
    },
    {
        name:"bandcamp",
        href:"https://bandcamp.com/",
        tag:["ソーシャルネット"]
    },
    
    {
        name:"Aternos 〈MinecraftServer〉",
        href:"https://aternos.org/go/",
        tag:["ゲーミング"]
    },
    {
        name:"BoardGameArena",
        href:"boardgamearena.com/welcome",
        tag:["ゲーミング"]
    },
    {
        name:"Arsmagia",
        href:"https://arcmagia.com",
        tag:["ゲーミング"]
    },
    {
        name:"cybercodeonline",
        href:"https://cybercodeonline.com/",
        tag:["ゲーミング"]
    },

    {
        name:"DLSite",
        href:"https://www.dlsite.com/maniax/mypage/wishlist",
        tag:["おお", "ソーシャルネット"],
        dark:true //dark:: pisaで、uraよりもさらに難解な、サイト制作者しかできないレベルの条件を達成してようやく出てくる
    },
    {
        name:"Charm Breaker",
        href:"https://charm-breaker-demo-v03-20260926.charmbreaker-demo.workers.dev/",
        tag:["おお", "ゲーミング"],
        dark:true
    }
]