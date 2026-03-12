# DD-003 / camera state を画面で読むためのミニアプリ化 (30分版 Design Doc)

## 目的
単体HTMLのスモークテストを、次の拡張に耐える最小構成へ切り替える。同時に、camera state を console ではなく画面上で確認 できるようにする。

## 今回やること
- `index.html` の inline script をやめる
- `src/` 配下に責務ごとに分ける
- viewer 生成を関数化
- `readCameraState()` を関数化
- debug panel を右上に出す
- ボタンを押したら panel に最新 state を表示

## Done条件
- ページが開く
- globe が見える
- 右上に panel がある
- 「Read Camera State」押下で state が表示される
- カメラを動かして再度押すと値が変わる

## 今回やらないこと
- save / restore
- JSON ダウンロード
- anchor_world
- PLATEAU 3D Tiles
- localStorage
- 複数shot

## ディレクトリ構成

```
asanoinio-v0/
├─ index.html
├─ COMPLETION_LOG.md
├─ src/
│  ├─ main.js
│  ├─ app/
│  │  └─ createViewer.js
│  ├─ camera/
│  │  ├─ readCameraState.js
│  │  └─ formatCameraState.js
│  └─ ui/
│     ├─ mountToolbar.js
│     └─ mountDebugPanel.js
└─ styles/
   └─ app.css
```

## 実装コード

### 1. index.html
```html
<!doctype html>
<html lang="ja">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>asanoinio-v0 / Camera Debug</title>

    <script src="https://cesium.com/downloads/cesiumjs/releases/1.133/Build/Cesium/Cesium.js"></script>
    <link
      href="https://cesium.com/downloads/cesiumjs/releases/1.133/Build/Cesium/Widgets/widgets.css"
      rel="stylesheet"
    />
    <link href="./styles/app.css" rel="stylesheet" />
  </head>
  <body>
    <div id="cesiumContainer"></div>
    <div id="appOverlay"></div>

    <script type="module" src="./src/main.js"></script>
  </body>
</html>
```

### 2. styles/app.css
```css
html,
body,
#cesiumContainer {
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  overflow: hidden;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

#appOverlay {
  position: fixed;
  top: 12px;
  right: 12px;
  z-index: 999;
  display: flex;
  flex-direction: column;
  gap: 8px;
  pointer-events: none;
}

.toolbar,
.debug-panel {
  pointer-events: auto;
  background: rgba(20, 20, 24, 0.85);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
}

.toolbar {
  padding: 8px;
  display: flex;
  gap: 8px;
}

.toolbar button {
  appearance: none;
  border: 0;
  border-radius: 8px;
  padding: 8px 12px;
  cursor: pointer;
  background: #2f6fed;
  color: white;
  font-size: 14px;
}

.debug-panel {
  width: min(360px, calc(100vw - 24px));
  max-height: 50vh;
  overflow: auto;
  padding: 12px;
}

.debug-panel h2 {
  margin: 0 0 8px;
  font-size: 14px;
}

.debug-panel pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 12px;
  line-height: 1.5;
}
```

### 3. src/app/createViewer.js
```javascript
export function createViewer(containerId) {
  const CesiumLib = window.Cesium;

  if (!CesiumLib) {
    throw new Error("Cesium is not loaded on window.");
  }

  const viewer = new CesiumLib.Viewer(containerId);

  return viewer;
}
```

### 4. src/camera/readCameraState.js
```javascript
export function readCameraState(viewer) {
  const camera = viewer.camera;
  const frustum = camera.frustum;

  return {
    position: {
      x: camera.positionWC.x,
      y: camera.positionWC.y,
      z: camera.positionWC.z,
    },
    orientation: {
      heading: camera.heading,
      pitch: camera.pitch,
      roll: camera.roll,
    },
    fovy: frustum.fovy,
    aspect: frustum.aspectRatio,
  };
}
```

### 5. src/camera/formatCameraState.js
```javascript
function round(value, digits = 6) {
  return Number(value.toFixed(digits));
}

export function formatCameraState(state) {
  const rounded = {
    position: {
      x: round(state.position.x, 3),
      y: round(state.position.y, 3),
      z: round(state.position.z, 3),
    },
    orientation: {
      heading: round(state.orientation.heading, 6),
      pitch: round(state.orientation.pitch, 6),
      roll: round(state.orientation.roll, 6),
    },
    fovy: round(state.fovy, 6),
    aspect: round(state.aspect, 6),
  };

  return JSON.stringify(rounded, null, 2);
}
```

### 6. src/ui/mountToolbar.js
```javascript
export function mountToolbar({ container, onRead }) {
  const toolbar = document.createElement("div");
  toolbar.className = "toolbar";

  const readButton = document.createElement("button");
  readButton.type = "button";
  readButton.textContent = "Read Camera State";
  readButton.addEventListener("click", onRead);

  toolbar.appendChild(readButton);
  container.appendChild(toolbar);

  return { toolbar, readButton };
}
```

### 7. src/ui/mountDebugPanel.js
```javascript
export function mountDebugPanel(container) {
  const panel = document.createElement("section");
  panel.className = "debug-panel";

  const title = document.createElement("h2");
  title.textContent = "Camera State";

  const pre = document.createElement("pre");
  pre.textContent = "Press “Read Camera State”";

  panel.appendChild(title);
  panel.appendChild(pre);
  container.appendChild(panel);

  function setText(text) {
    pre.textContent = text;
  }

  return {
    panel,
    setText,
  };
}
```

### 8. src/main.js
```javascript
import { createViewer } from "./app/createViewer.js";
import { readCameraState } from "./camera/readCameraState.js";
import { formatCameraState } from "./camera/formatCameraState.js";
import { mountToolbar } from "./ui/mountToolbar.js";
import { mountDebugPanel } from "./ui/mountDebugPanel.js";

const viewer = createViewer("cesiumContainer");
const overlay = document.getElementById("appOverlay");

const debugPanel = mountDebugPanel(overlay);

function handleReadCameraState() {
  const state = readCameraState(viewer);
  const text = formatCameraState(state);

  console.log("cameraState", state);
  debugPanel.setText(text);
}

mountToolbar({
  container: overlay,
  onRead: handleReadCameraState,
});

window.viewer = viewer;
window.readCameraState = () => readCameraState(viewer);
```

## 実行順
1. `index.html` の inline script を消す
2. 上の構成でファイルを作る
3. ページを開く
4. globe が出るか確認
5. Read Camera State を押す
6. panel に値が出るか確認
7. カメラを動かしてもう一回押す
8. 値が変われば Done

## このチケットがいい理由
これで次の save / restore がかなり簡単になります。次は `camera/serializeShot.js` と `camera/restoreCameraState.js` を足すだけで済むからです。

つまり、次の自然なチケットはこれです。

**DD-004 / camera state を 1回保存して、1回戻す**

そのときの追加ファイルはこの2つだけで済みます。

```
src/camera/
├─ restoreCameraState.js
└─ serializeShot.js
```

## 今のおすすめ
次は DD-003 をやる
理由は、少し複雑にしつつ、まだ挫折しにくいからです。

save / restore にいきなり進むより、
- 構成を切る
- 読み取りを画面化する
を先にやる方が、その後ずっと楽です。
