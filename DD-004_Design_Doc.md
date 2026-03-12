# DD-004 / camera state を 1回保存して、1回戻す (30分版 Design Doc)

## 目的
Cesium Viewer の現在のカメラ状態を保存し、後でその保存された状態に復元する機能を提供する。

## ゴール
DD-003で構築したミニアプリ構成を拡張し、カメラ状態の保存と復元をUIから実行できるようにする。

## 今回やること
- `readCameraState.js` を `captureCameraState.js` にリネームし、役割を明確化する。
- `main.js` に `appOverlay` の null guard を追加し、堅牢性を向上させる。
- `src/camera/applyCameraState.js` を新規作成し、保存されたカメラ状態をビューアに適用する関数を実装する。
- `src/camera/savedShotStore.js` を新規作成し、メモリ上で単一のカメラ状態を保存・取得するストアを実装する。
- UIに「Capture Current Shot」ボタンと「Restore Saved Shot」ボタンを追加する。
- 「Capture Current Shot」ボタン押下で現在のカメラ状態を保存し、デバッグパネルに表示する。
- 「Restore Saved Shot」ボタン押下で保存されたカメラ状態をビューアに適用する。

## Done条件
- ページが開く
- globe が見える
- 右上に panel があり、「Capture Current Shot」と「Restore Saved Shot」ボタンがある
- 「Capture Current Shot」押下で panel に最新 state が表示され、内部的に保存される
- カメラを動かした後、「Restore Saved Shot」押下で元の構図に戻る

## 今回やらないこと
- 複数のカメラ状態の保存
- カメラ状態の永続化（localStorageなど）
- JSON ダウンロード/アップロード
- anchor_world
- PLATEAU 3D Tiles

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
│  │  ├─ captureCameraState.js  <-- readCameraState からリネーム
│  │  ├─ applyCameraState.js    <-- 新規
│  │  ├─ formatCameraState.js
│  │  └─ savedShotStore.js      <-- 新規
│  └─ ui/
│     ├─ mountToolbar.js
│     └─ mountDebugPanel.js
└─ styles/
   └─ app.css
```

## 実装コード

### 1. src/main.js (変更点)
```javascript
import { createViewer } from "./app/createViewer.js";
import { captureCameraState } from "./camera/captureCameraState.js"; // readCameraState から変更
import { applyCameraState } from "./camera/applyCameraState.js";     // 新規追加
import { formatCameraState } from "./camera/formatCameraState.js";
import { mountToolbar } from "./ui/mountToolbar.js";
import { mountDebugPanel } from "./ui/mountDebugPanel.js";
import { getSavedShot, setSavedShot } from "./camera/savedShotStore.js"; // 新規追加

const viewer = createViewer("cesiumContainer");
const overlay = document.getElementById("appOverlay");

// null guard を追加
if (!overlay) {
  throw new Error("#appOverlay not found");
}

const debugPanel = mountDebugPanel(overlay);

function updateDebugPanel(state) {
  const text = formatCameraState(state);
  debugPanel.setText(text);
}

function handleCaptureCurrentShot() {
  const state = captureCameraState(viewer);
  setSavedShot(state);
  updateDebugPanel(state);
  console.log("Captured camera state:", state);
}

function handleRestoreSavedShot() {
  const savedShot = getSavedShot();
  if (savedShot) {
    applyCameraState(viewer, savedShot);
    updateDebugPanel(savedShot);
    console.log("Restored camera state:", savedShot);
  } else {
    debugPanel.setText("No saved shot to restore.");
    console.warn("No saved shot to restore.");
  }
}

mountToolbar({
  container: overlay,
  onCapture: handleCaptureCurrentShot, // イベント名を変更
  onRestore: handleRestoreSavedShot,   // 新規追加
});

window.viewer = viewer;
window.captureCameraState = () => captureCameraState(viewer); // 関数名を変更
window.applyCameraState = (state) => applyCameraState(viewer, state); // 新規追加

// 初期表示
updateDebugPanel(captureCameraState(viewer));
```

### 2. src/camera/captureCameraState.js (readCameraState.js からリネーム)
```javascript
export function captureCameraState(viewer) {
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

### 3. src/camera/applyCameraState.js (新規)
```javascript
export function applyCameraState(viewer, state) {
  viewer.camera.setView({
    destination: new Cesium.Cartesian3(state.position.x, state.position.y, state.position.z),
    orientation: {
      heading: state.orientation.heading,
      pitch: state.orientation.pitch,
      roll: state.orientation.roll,
    },
  });

  // fovy/aspect の復元は、frustum の種類によって挙動が異なる可能性があるため、
  // 現時点では position/orientation の復元を優先し、fovy/aspect はオプションとする。
  // 必要に応じて、実機での検証後に実装を調整する。
  // if (viewer.camera.frustum && "fov" in viewer.camera.frustum) {
  //   viewer.camera.frustum.fov = state.fovy;
  //   viewer.camera.frustum.aspectRatio = state.aspect;
  // }
}
```

### 4. src/camera/savedShotStore.js (新規)
```javascript
let savedShot = null;

export function setSavedShot(shot) {
  savedShot = shot;
}

export function getSavedShot() {
  return savedShot;
}
```

### 5. src/ui/mountToolbar.js (変更点)
```javascript
export function mountToolbar({ container, onCapture, onRestore }) {
  const toolbar = document.createElement("div");
  toolbar.className = "toolbar";

  const captureButton = document.createElement("button");
  captureButton.type = "button";
  captureButton.textContent = "Capture Current Shot";
  captureButton.addEventListener("click", onCapture);

  const restoreButton = document.createElement("button");
  restoreButton.type = "button";
  restoreButton.textContent = "Restore Saved Shot";
  restoreButton.addEventListener("click", onRestore);

  toolbar.appendChild(captureButton);
  toolbar.appendChild(restoreButton);
  container.appendChild(toolbar);

  return { toolbar, captureButton, restoreButton };
}
```

### 6. src/ui/mountDebugPanel.js (変更点)
```javascript
export function mountDebugPanel(container) {
  const panel = document.createElement("section");
  panel.className = "debug-panel";

  const title = document.createElement("h2");
  title.textContent = "Camera State";

  const pre = document.createElement("pre");
  pre.textContent = "No shot captured yet. Press \"Capture Current Shot\"."; // 初期メッセージ変更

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

## 実行順
1. `src/camera/readCameraState.js` を `src/camera/captureCameraState.js` にリネーム
2. `src/camera/applyCameraState.js` を新規作成
3. `src/camera/savedShotStore.js` を新規作成
4. `src/main.js` を更新
5. `src/ui/mountToolbar.js` を更新
6. `src/ui/mountDebugPanel.js` を更新
7. ページを開く
8. globe が出るか確認
9. 「Capture Current Shot」を押す
10. panel に state が表示され、内部的に保存されることを確認
11. カメラを動かす
12. 「Restore Saved Shot」を押す
13. 元の構図に戻れば Done

## 検証ポイント
- `applyCameraState.js` における `fovy`/`aspect` の復元は、`Cesium.PerspectiveFrustum` の挙動に依存するため、`position`/`orientation` の復元を優先し、`fovy`/`aspect` はコメントアウトした状態で進める。必要に応じて実機検証後に調整する。
