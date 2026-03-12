# 完了ログ

## DD-003 / camera state を画面で読むためのミニアプリ化
✅ **Done: ミニアプリ構成への移行とデバッグパネルの実装**

### 完了内容
- `index.html` の inline script を分離し、`src/` 配下のモジュール構成に移行
- 役割ごとにファイルを分割（Viewer生成、カメラ読み取り、UI構築）
- 右上にデバッグパネルと「Read Camera State」ボタンを実装
- ボタン押下により、リアルタイムのカメラ状態が画面上に表示されることを確認

### 成果物
- モジュール化されたソースコード（`src/` 配下）
- アプリ用スタイルシート（`styles/app.css`）
- スクリーンショット: `dd003_debug_panel_screenshot.webp`

### Done条件の確認
1. ✅ ページが開く
2. ✅ globe が見える
3. ✅ 右上に panel がある
4. ✅ 「Read Camera State」押下で state が表示される
5. ✅ カメラを動かして再度押すと値が変わる

### 次のステップ
**DD-004 / camera state を 1回保存して、1回戻す**

---

## DD-002 / 今の camera state を読む
✅ **Done: カメラ状態の取得とコンソール出力の確認**

---

## DD-001 / Cesium画面を1回出す
✅ **Done: Cesium Viewer がローカルで起動した**
