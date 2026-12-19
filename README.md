# おかえり文具 · Okaeri Stationery

A return desk for classroom supply bags. Two bags can each contain three things and still be missing different pieces. The desk shows which bags to put beside each other, what to move in each direction, and what the room actually needs from the shelf.

**Code Olympics Winter Championship 2026 · Freestyle · しば**

## Try it

[Open the return desk](https://rekishiroman660-crypto.github.io/okaeri-stationery/). Switch between Japanese and English at the top. All counts stay in the open tab. Reloading opens the original example.

For a fresh checkout, run these commands from the project directory:

```sh
python3 -m http.server 8080
```

Open `http://localhost:8080` in a modern browser. No dependency installation, API key or external service is required. Run the reconciliation tests with Node.js 20 or later:

```sh
node --test test.mjs
```

## One minute at the return desk

1. Star has a spare eraser and Moon has a spare ruler. Notice that both bags have the right total count. Give Star's eraser to Moon and Moon's ruler to Star, then press **Record transfer**. Two bags are ready.
2. Cloud is missing one eraser. Put a spare eraser in Cloud and press **Record shelf move**. All three bags are ready.
3. Undo one step. Select Cloud and mark it unchecked. The shelf total changes to **Waiting for all counts**. Open Cloud and enter three zeroes to record an empty bag. The shelf requirement becomes one of each item.

Edit the kit recipe to change how many pencils, erasers and rulers each bag needs. Add up to eight marked bags. A pencil count of zero is valid; a blank field means the count has not been entered and cannot be saved.

## How it works

- `model.mjs` stores the recipe and each checked bag as item counts in the same order. An unchecked bag is `null`. It considers every pair of checked bags. For each item, a transfer is capped by both the donor's surplus and the recipient's shortage.
- The next pair is the one that would complete the most bags, with total useful units moved as the tiebreaker. A remaining tie uses ledger order. Each unit moved fills an existing shortage. The method makes a local choice and does not guarantee the fewest moves across all bags.
- Once every bag is counted, the shelf total for each item is the recipe multiplied by the bag count minus the recorded room inventory. After no bag pair can help, the next shelf move brings one bag to its recipe or puts its extras back on the shelf.
- `app.mjs` renders the ledger, task and totals. A suggestion never changes a count. Recording a move or saving an edit stores the previous state for Undo. The editor accepts integer counts from 0 to 99. `index.html` and `style.css` supply the controls, table, dialog and responsive layout.
- `test.mjs` covers the three-bag demo, uncounted and empty bags, one-way transfers, surplus returns and conservation across 256 small inventories.

## 制作分担と説明

しばが貸出袋の取り違えを扱う企画と、星・月・雲の実演例を採用しました。OpenAI Codexが大会期間内にコード、画面、テスト、説明書を作成しました。人名や児童の記録を扱わず、架空の在庫だけで試せます。

**AI disclosure.** しば chose the project and the three-bag demonstration. OpenAI Codex wrote the implementation, interface, tests and documentation during the build window. The tool runs with ordinary arithmetic in the browser.

## コードを説明するための実演

- 表を読む順番は鉛筆・消しゴム・定規。星は `[1,2,0]`、月は `[1,0,2]`。一組の必要数は `[1,1,1]` です。
- `between` が返す `[0,1,-1]` のプラスは星から月へ、マイナスは月から星へ動かす数です。`bestPair` は各組を試し、そろう袋数、次に移せる個数を比べます。
- `applyPair` は選んだ二袋を更新した新しい記録を返します。画面の「移動を記録」を押したときだけ適用します。`history` から直前の記録を取り出すと一手戻せます。
- `balance` は品目ごとに「必要数 × 袋数 − 教室の実数」を計算します。一袋でも未確認なら保留します。`shelfStep` は袋どうしで動かせる品が尽きたときだけ予備棚との受け渡しを示します。
