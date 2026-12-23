# snd.js

keygen式の効果音とBGM。WebAudio合成のみで、音声ファイルは使わない。
矩形波アルペジオ、ノコギリ波ベース、ノイズハット、マイナーコード基調。

## 読み込み

```html
<script src="assets/sounds/snd.js"></script>
```

AudioContextは初回呼び出し時に作るので、クリック等のユーザー操作の中で呼ぶこと。

## 効果音

```js
sndC.seF("ok");
```

`hover` `click` `select` `back` `open` `close` `ok` `ng` `error` `coin`
`save` `type` `jump` `hit` `warp` `levelup` `clear` `boot`

存在しない名前を渡すと `false` が返る。

## BGM

```js
sndC.bgmF("key");  // 開始・切替。同時に複数は鳴らない
sndC.stopF();      // 停止
```

- `key` … 本命。D minorの高速アルペジオ
- `goth` … 陰鬱・神聖寄り。遅めで、オルガン風の和音と鐘が入る
- `lite` … 明るめ。C majorの軽快なチップチューン

## 音量

```js
sndC.volF(0.5);  // 0〜1
sndC.muteF();    // ミュート切替。戻り値はミュート中かどうか
```
