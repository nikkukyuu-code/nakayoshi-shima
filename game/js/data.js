/* なかよし島 — game data (all original). Japanese strings are the source text; ../i18n/*.js translate them at runtime. */
(function () {
  'use strict';
  var BUILD_TIME = 1796180947707;
  var NK = window.NK = window.NK || {};
  NK.BUILD_TIME = BUILD_TIME;

  // hours: 'all' | 'day' (5:00-18:00) | 'night' (18:00-5:00)
  NK.FISH = [
    { id: 'iwashi', name: 'イワシ', price: 40, w: 30, hours: 'all', len: 0.5, col: '#9fb8d0', desc: '群れで泳ぐ小さな魚。銀色のうろこがキラキラ光る。' },
    { id: 'aji', name: 'アジ', price: 80, w: 24, hours: 'all', len: 0.6, col: '#a7c0a0', desc: '体の横に、トゲトゲの固いうろこが一列にならんでいる。' },
    { id: 'karei', name: 'カレイ', price: 150, w: 14, hours: 'all', len: 0.7, col: '#b49470', desc: '海の底でじっとしている平たい魚。両目が体の片側にある。' },
    { id: 'suzuki', name: 'スズキ', price: 250, w: 12, hours: 'all', len: 0.85, col: '#8fa3b5', desc: '大きくなるにつれて呼び名が変わる「出世魚」。' },
    { id: 'fugu', name: 'フグ', price: 300, w: 10, hours: 'night', len: 0.6, col: '#d8c27a', desc: 'おこるとおなかをふくらませて、まんまるになる。' },
    { id: 'tako', name: 'タコ', price: 400, w: 8, hours: 'night', len: 0.7, col: '#e07a5f', desc: '8本の足で岩にはりつく。すみをはいてにげる。' },
    { id: 'tai', name: 'タイ', price: 600, w: 6, hours: 'day', len: 0.8, col: '#f08a8a', desc: '赤くてめでたい魚。お祝いの日によく食べられる。' },
    { id: 'katsuo', name: 'カツオ', price: 800, w: 5, hours: 'day', len: 0.9, col: '#5f7fa8', desc: 'とても速く泳ぐ。おいしいだしのもとになる。' },
    { id: 'maguro', name: 'マグロ', price: 1500, w: 2, hours: 'all', len: 1.1, col: '#3f5f8f', desc: '泳ぎつづけないと息ができない、海のスプリンター。' },
    { id: 'ryugu', name: 'リュウグウノツカイ', price: 3000, w: 0.8, hours: 'night', len: 1.3, col: '#d9dde6', desc: '銀色の長い体に赤いひれ。めったに見られない深い海の魚。' }
  ];
  // place: fly | flower | tree | ground
  NK.BUGS = [
    { id: 'monshiro', name: 'モンシロチョウ', price: 60, w: 30, hours: 'day', place: 'fly', col: '#f4f4f4', desc: '白いはねのチョウ。キャベツ畑が大好き。' },
    { id: 'ageha', name: 'アゲハチョウ', price: 200, w: 14, hours: 'day', place: 'fly', col: '#f2c94c', desc: '黒と黄色のもようが美しい、大きなチョウ。' },
    { id: 'mitsubachi', name: 'ミツバチ', price: 150, w: 18, hours: 'day', place: 'flower', col: '#f2b134', desc: '花のみつを集めて巣に運ぶ働きもの。' },
    { id: 'tentou', name: 'テントウムシ', price: 100, w: 22, hours: 'day', place: 'flower', col: '#e63946', desc: '赤に黒い水玉。幸運を運ぶと言われている。' },
    { id: 'tonbo', name: 'トンボ', price: 120, w: 20, hours: 'day', place: 'fly', col: '#4fb3bf', desc: '前にしか飛ばないので「勝ち虫」とも呼ばれる。' },
    { id: 'semi', name: 'セミ', price: 180, w: 14, hours: 'day', place: 'tree', col: '#7a6a4f', desc: '夏の木で、ミーンミーンと大きな声で鳴く。' },
    { id: 'suzumushi', name: 'スズムシ', price: 220, w: 24, hours: 'night', place: 'ground', col: '#3d3a2a', desc: 'リーンリーンと、きれいな声で鳴く秋の虫。' },
    { id: 'hotaru', name: 'ホタル', price: 300, w: 20, hours: 'night', place: 'fly', col: '#d9f27a', desc: 'おしりが光る虫。きれいな水のそばにいる。' },
    { id: 'kabuto', name: 'カブトムシ', price: 800, w: 7, hours: 'night', place: 'tree', col: '#5a3a22', desc: '大きなツノが自慢の、虫の王さま。' },
    { id: 'kuwagata', name: 'クワガタ', price: 1000, w: 5, hours: 'night', place: 'tree', col: '#2e2a26', desc: '大きなあごで木をはさむ。とても人気がある。' }
  ];
  NK.FRUITS = [
    { id: 'ringo', name: 'りんご', price: 100, col: '#e04848', desc: 'あまずっぱくて、シャキシャキしている。' },
    { id: 'momo', name: 'もも', price: 120, col: '#f6a5a5', desc: 'やわらかくて、とてもあまい。' },
    { id: 'mikan', name: 'みかん', price: 80, col: '#f7a531', desc: '皮をむくと、いいにおいがする。' }
  ];
  NK.FURNI = [
    { id: 'isu', name: 'きのいす', price: 300, desc: '木でできたシンプルないす。' },
    { id: 'table', name: 'まるいテーブル', price: 500, desc: 'みんなでかこめる丸いテーブル。' },
    { id: 'rug', name: 'まるいラグ', price: 450, desc: 'ふわふわのじゅうたん。すわるとあったかい。' },
    { id: 'plant', name: 'かんようしょくぶつ', price: 400, desc: '緑があると、部屋がいきいきする。' },
    { id: 'lamp', name: 'ランプ', price: 600, desc: 'あたたかい光で部屋をてらす。' },
    { id: 'tansu', name: 'たんす', price: 900, desc: '服をたくさんしまえる。' },
    { id: 'hondana', name: 'ほんだな', price: 1000, desc: '好きな本をならべよう。' },
    { id: 'bed', name: 'ベッド', price: 1200, desc: 'ふかふかのベッド。ぐっすりねむれる。' },
    { id: 'clock', name: 'はしらどけい', price: 1300, desc: 'コチコチと時をきざむ。' },
    { id: 'tv', name: 'テレビ', price: 1500, desc: '島のニュースが見られる…かも。' },
    { id: 'suiso', name: 'すいそう', price: 2000, desc: '小さな魚が泳ぐ水そう。' },
    { id: 'piano', name: 'ピアノ', price: 3000, desc: 'ポロンと、きれいな音が出る。' }
  ];
  NK.CLOTHES = [
    { id: 'shirt_yellow', slot: 'shirt', name: 'きいろのシャツ', price: 0, col: '#f6d55c', desc: '島に来たときから着ている、お気に入りのシャツ。' },
    { id: 'shirt_red', slot: 'shirt', name: 'あかいシャツ', price: 300, col: '#e85d5d', desc: '元気が出る赤いシャツ。' },
    { id: 'shirt_blue', slot: 'shirt', name: 'あおいシャツ', price: 300, col: '#5d8de8', desc: '海の色みたいな青いシャツ。' },
    { id: 'shirt_stripe', slot: 'shirt', name: 'しましまシャツ', price: 500, col: '#ffffff', col2: '#3a6ea5', desc: '白と紺のしましま。船乗りみたい。' },
    { id: 'shirt_green', slot: 'shirt', name: 'みどりのパーカー', price: 600, col: '#6fbf73', desc: 'フードつきで、夜の散歩にもぴったり。' },
    { id: 'hat_straw', slot: 'hat', name: 'むぎわらぼうし', price: 400, col: '#e9c46a', desc: '日ざしの強い日にぴったり。' },
    { id: 'hat_knit', slot: 'hat', name: 'ニットぼう', price: 400, col: '#c4577a', desc: 'あたたかい毛糸のぼうし。' }
  ];
  NK.TOOLS = [
    { id: 'rod', name: 'つりざお', price: 0, desc: '海に向かって使うと、魚がつれる。' },
    { id: 'net', name: 'あみ', price: 0, desc: '虫に近づいて使うと、虫がとれる。' },
    { id: 'rod2', name: 'じょうぶなつりざお', price: 2500, desc: '「！」のあとに引ける時間が長くなり、大物もかかりやすい。' },
    { id: 'net2', name: 'おおきなあみ', price: 2000, desc: '遠くの虫にもとどき、にがしにくい。' }
  ];
  NK.HOUSE_UP = { id: 'house2', name: 'いえにひっこす', price: 6000, desc: 'テントから、広いいえにひっこします。家具を20こまで置けます。' };
  NK.ROOM = { 1: { name: 'テント', cols: 4, rows: 3 }, 2: { name: 'いえ', cols: 5, rows: 4 } };

  NK.VILLAGERS = [
    { id: 'miruru', name: 'ミルル', sp: 'rabbit', spName: 'うさぎ', kind: 'げんき', col: '#f7c6d9', col2: '#ffffff',
      lines: ['きょうも元気いっぱい！いっしょに走ろうよ！', '島をひとまわりしたら、おなかがすいちゃった。', 'ねえねえ、虫とり競争しない？わたし、負けないよ！', '朝の空気って、すっごく気持ちいいよね！', 'ジャンプしたら、雲にとどきそうな気がする！', 'きみが来てから、島がもっと楽しくなったよ！'] },
    { id: 'gonbe', name: 'ゴンベエ', sp: 'bear', spName: 'くま', kind: 'のんびり', col: '#b07a4f', col2: '#e8c9a0',
      lines: ['ふわぁ…いい天気だと、ねむくなるねぇ。', 'はちみつって、どうしてあんなにおいしいんだろう…。', 'いそがなくていいんだよ。島の時間はゆっくりだから。', 'さっき、木の下でお昼寝してたんだ。', '魚つり？ぼくは待つのが得意なんだ。', 'きみといると、なんだか落ち着くなぁ。'] },
    { id: 'chocola', name: 'ショコラ', sp: 'cat', spName: 'ねこ', kind: 'おしゃれ', col: '#8b5e3c', col2: '#f3e0c8',
      lines: ['その服、なかなかいいじゃない。', 'きょうのわたしのコーデ、どうかしら？', 'おみせに新しい服が入ったら、教えてね。', '部屋のかざりつけって、センスが出るのよ。', '海辺でお茶をするのが、わたしの楽しみなの。', 'あなたの家、こんど見せてもらえる？'] },
    { id: 'hayate', name: 'ハヤテ', sp: 'dog', spName: 'いぬ', kind: 'スポーツ好き', col: '#e8b04a', col2: '#fff3d6',
      lines: ['よーし、きょうも島を10周するぞ！', '体をうごかすと、ごはんがうまい！', '大物の魚をつるには、うでの力も大事だぜ！', 'かけっこなら、だれにも負けないぜ！', '朝のストレッチ、きみもやってみなよ！', 'きみ、いい顔してるな！その調子だ！'] },
    { id: 'penta', name: 'ペンタ', sp: 'penguin', spName: 'ペンギン', kind: 'ものしり', col: '#34495e', col2: '#ffffff',
      lines: ['知ってる？トンボは前にしか飛ばないんだよ。', '夜になると、出てくる虫や魚が変わるんだ。', '図鑑をうめるのは、研究みたいで楽しいよ。', 'ぼく、寒いところの出身なんだ。この島はあったかいね。', 'ホタルは、きれいな水のそばで光るんだって。', 'マグロは、泳ぎつづけないと息ができないんだ。'] },
    { id: 'momoko', name: 'モモコ', sp: 'pig', spName: 'ぶた', kind: 'やさしい', col: '#f4a7b9', col2: '#ffd6e0',
      lines: ['きょうも来てくれて、うれしいわ。', 'おなかすいてない？くだものは、木をゆらすと落ちてくるわよ。', '花に水をあげるのが、毎日の楽しみなの。', 'つかれたら、むりしないでね。', 'みんなが仲よしだと、島もにこにこしてるみたい。', 'なにか困ったことがあったら、いつでも言ってね。'] }
  ];
  NK.SHOPKEEPER = { name: 'マロン', sp: 'hedgehog', spName: 'ハリネズミ' };
  NK.GREET = { morning: 'おはよう！', noon: 'こんにちは！', evening: 'もう夕方だね。', night: 'こんばんは。夜の島もすてきだね。' };
  NK.GIFT_POOL = ['ringo', 'momo', 'mikan', 'isu', 'plant', 'lamp', 'rug', 'shirt_red', 'shirt_blue', 'hat_straw', 'hat_knit', 'table'];

  var ALL = {};
  [['fish', NK.FISH], ['bug', NK.BUGS], ['fruit', NK.FRUITS], ['furni', NK.FURNI], ['cloth', NK.CLOTHES], ['tool', NK.TOOLS]].forEach(function (p) {
    p[1].forEach(function (it) { it.cat = p[0]; ALL[it.id] = it; });
  });
  NK.ITEM = ALL;
})();
