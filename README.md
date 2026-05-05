# test0505

這是一個純前端垃圾分類手機網頁應用，使用本機瀏覽器載入 `models/` 內的已訓練模型進行辨識。

## 使用方式

1. 將專案以靜態伺服器開啟（例如：`python3 -m http.server 8000`）。
2. 在手機或桌機瀏覽器打開 `http://localhost:8000`。
3. 允許相機存取後點擊「啟用相機」，拍照後即可辨識垃圾類別。
4. 若相機無法使用，可改為「選擇照片」上傳本機圖片進行辨識。

## 專案檔案

- `index.html`：主頁面。
- `styles.css`：手機響應式外觀。
- `app.js`：相機控制、模型載入與辨識邏輯。
- `models/model.json`、`models/weights.bin`、`models/metadata.json`：已訓練模型檔案。

## 注意事項

- 為了讓模型檔案正常載入，必須透過 http(s) 伺服器開啟網頁，不建議直接用檔案協定開啟 `index.html`。
