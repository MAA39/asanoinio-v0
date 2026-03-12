# Debug Report - DD-004 Boot Analysis

## 1. Network - src/main.js レスポンス本文（先頭20行）

```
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

## 2. Console の生ログ全文

```
(No console output)
```

ファイル: `/home/ubuntu/console_outputs/view_console_2026-03-12_07-29-42_337.log`
内容: 空

## 3. 評価結果

```
{
  "window.Cesium": "object",
  "window.viewer": "undefined",
  "appOverlay": "element exists"
}
```

## 4. 最初の失敗地点

**未確定**

- `window.Cesium`: 正常にロード（`object`）
- `window.viewer`: 未初期化（`undefined`）
- `#appOverlay`: DOM に存在
- console.log の出力: なし（boot log が出ていない）

boot log が出力されていないため、`main.js` の実行が開始されていない可能性がある。
または、`console.log("[boot] main.js loaded", ...)` の実行前に例外が発生している可能性がある。

## 5. 観測事実

- HTTP レスポンス: 200 OK
- ファイル内容: 正常
- Cesium ライブラリ: ロード完了
- DOM 要素: 存在
- boot log: 出力されていない
- window.viewer: 初期化されていない

## 6. 次のステップ

DD-004A に進めるかどうかの判断: **未確定**

main.js が実行されていない理由を特定する必要があります。
