# DD-002 / 今の camera state を読む (30分版 Design Doc)

## 目的
Cesium Viewer の現在のカメラ状態（位置、向き、視野角）を読み取り、ブラウザのコンソールに出力する。

## ゴール
DD-001で起動したCesium Viewerのカメラ状態をリアルタイムで確認できる状態にする。

## 今回作る実物
`index.html` に数行のJavaScriptコードを追加し、カメラ状態をコンソールに出力する。

## 代表ケース
- 実行形態: 単体HTML 1枚 (`index.html`)
- 読み込み方法: Cesium CDN
- 表示対象: Cesium の標準 globe
- 実行方法: ローカルで HTML を開く、または簡易HTTPサーバで開く

## 入力
- 既存の `index.html` ファイル
- ブラウザ
- ネット接続

## 出力
- 更新された `index.html`
- ブラウザのコンソールにカメラ状態が出力される
- スクリーンショット1枚

## Done条件
次の3つを満たしたら完了。
1. ページが開く
2. console に値が出る
3. カメラを動かして再実行すると値が変わる

## 非スコープ
今回やらないこと。
- カメラ状態の保存
- UI の作り込み
- PLATEAU 3D Tiles の読み込み

## 実装内容
既存の `index.html` の `<script>` タグ内に、以下のコードを追加する。

```html
<script>
  const viewer = new Cesium.Viewer("cesiumContainer");
  window.viewer = viewer;

  const camera = viewer.camera;

  console.log("position", {
    x: camera.positionWC.x,
    y: camera.positionWC.y,
    z: camera.positionWC.z,
  });

  console.log("heading", camera.heading);
  console.log("pitch", camera.pitch);
  console.log("roll", camera.roll);
  console.log("fovy", camera.frustum.fovy);
</script>
```

## 30分の時間割

### 0〜5分
### Design Doc の確認

やること:
- この Design Doc の内容を確認する

完了条件:
- Design Doc の内容を理解している

---

### 5〜15分
### `index.html` の更新

やること:
- `index.html` を開き、既存の `<script>` タグ内にカメラ状態取得コードを追加する

完了条件:
- `index.html` が保存されている

---

### 15〜25分
### 動作確認とコンソール出力の検証

やること:
- 簡易HTTPサーバを起動し、ブラウザで `index.html` を開く
- DevTools Console を開き、カメラ状態が出力されていることを確認する
- カメラを動かし、ページを再読み込みして値が変化することを確認する

完了条件:
- コンソールにカメラ状態が正しく出力される
- カメラ操作で値が変化することを確認できる

---

### 25〜30分
### 完了記録と成果物のコミット

やること:
- スクリーンショットを1枚撮る
- `COMPLETION_LOG.md` を更新する
- 変更をコミットし、GitHub にプッシュする

完了条件:
- スクリーンショットが保存されている
- `COMPLETION_LOG.md` が更新されている
- 変更が GitHub に反映されている
