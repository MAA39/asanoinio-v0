# DEBUG_REPORT_DD004_FAILING_STATE

## 基本情報
- **branch 名**: `debug/dd-004-boot-failing-state`
- **観測時刻**: 2026-03-12 07:35 (UTC)

## 観測事実
### 1. window.Cesium, window.viewer, #appOverlay の評価結果
```json
{
  "window.Cesium": "object",
  "window.viewer": "undefined",
  "appOverlay": "element exists"
}
```

### 2. Console 生ログ全文
```
(No console output)
```
※ `src/main.js` の冒頭に `console.log("[boot] main.js loaded", ...)` を配置しているが、コンソールに出力されていない。

### 3. Network で取得した src/main.js 先頭20行
```javascript
import { createViewer } from "./app/createViewer.js";
import { readCameraState } from "./camera/readCameraState.js";
import { formatCameraState } from "./camera/formatCameraState.js";
import { mountToolbar } from "./ui/mountToolbar.js";
import { mountDebugPanel } from "./ui/mountDebugPanel.js";

console.log("[boot] main.js loaded", {
  hasCesium: !!window.Cesium,
});

try {
  const viewer = createViewer("cesiumContainer");
  console.log("[boot] viewer created");

  const overlay = document.getElementById("appOverlay");
  if (!overlay) {
    throw new Error("#appOverlay not found");
  }
  console.log("[boot] overlay found");
```

## 変更ファイル一覧 (failing snapshot)
- `index.html` (type="module" で src/main.js を読み込み)
- `src/main.js` (boot log 差し込み済み、実行中断中)
- `src/camera/captureCameraState.js` (readCameraState から改名)
- `src/camera/applyCameraState.js` (新規追加)
- `src/camera/savedShotStore.js` (新規追加)
- `src/ui/mountToolbar.js` (ボタン追加済み)
- `src/ui/mountDebugPanel.js` (メッセージ変更済み)
- `DD-004_Design_Doc.md` (設計ドキュメント)
- `debug_screenshot_current.webp` (現在の画面状態)

## 備考
このブランチは、修正前の **failing snapshot** です。
`main.js` がロードされているにもかかわらず、実行が開始されていない（または極めて初期段階で中断している）状態を固定しています。
