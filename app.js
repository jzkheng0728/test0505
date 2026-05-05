const modelURL = 'models/model.json';
const metadataURL = 'models/metadata.json';

const startCameraBtn = document.getElementById('startCameraBtn');
const captureBtn = document.getElementById('captureBtn');
const resetBtn = document.getElementById('resetBtn');
const uploadInput = document.getElementById('uploadInput');
const statusLabel = document.getElementById('status');
const predictionTag = document.getElementById('predictionTag');
const predictedLabel = document.getElementById('predictedLabel');
const predictedProbability = document.getElementById('predictedProbability');
const predictionList = document.getElementById('predictionList');
const placeholder = document.getElementById('placeholder');
const webcamElement = document.getElementById('webcam');
const captureCanvas = document.getElementById('captureCanvas');

let model = null;
let webcamStream = null;
let readyToClassify = false;

async function loadModel() {
  try {
    statusLabel.textContent = '載入模型中…';
    model = await tmImage.load(modelURL, metadataURL);
    statusLabel.textContent = '模型已就緒，請啟用相機或上傳照片進行辨識。';
    readyToClassify = true;
    captureBtn.disabled = false;
    resetBtn.disabled = false;
  } catch (error) {
    console.error(error);
    statusLabel.textContent = '模型載入失敗，請檢查模型檔案是否存在。';
  }
}

async function startCamera() {
  if (!navigator.mediaDevices?.getUserMedia) {
    statusLabel.textContent = '本裝置不支援相機功能，請改用上傳照片。';
    return;
  }

  try {
    webcamStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment' },
      audio: false,
    });
    webcamElement.srcObject = webcamStream;
    webcamElement.hidden = false;
    placeholder.hidden = true;
    statusLabel.textContent = '相機已啟動，請拍照進行辨識。';
    captureBtn.disabled = false;
    resetBtn.disabled = false;
  } catch (error) {
    console.error(error);
    statusLabel.textContent = '無法啟用相機，請確認權限或改用上傳照片。';
  }
}

function stopCamera() {
  if (webcamStream) {
    webcamStream.getTracks().forEach((track) => track.stop());
    webcamStream = null;
    webcamElement.srcObject = null;
  }
}

function showPlaceholder(message) {
  placeholder.textContent = message;
  placeholder.hidden = false;
  webcamElement.hidden = true;
}

async function captureAndClassify(source) {
  if (!readyToClassify) {
    return;
  }

  let imageElement;
  if (source === 'camera') {
    imageElement = webcamElement;
  } else if (source instanceof HTMLImageElement) {
    imageElement = source;
  } else {
    return;
  }

  captureCanvas.width = 224;
  captureCanvas.height = 224;
  const ctx = captureCanvas.getContext('2d');
  ctx.drawImage(imageElement, 0, 0, captureCanvas.width, captureCanvas.height);

  try {
    statusLabel.textContent = '辨識中…';
    const prediction = await model.predict(captureCanvas);
    showPrediction(prediction);
  } catch (error) {
    console.error(error);
    statusLabel.textContent = '辨識失敗，請再次嘗試。';
  }
}

function showPrediction(predictions) {
  const sorted = Array.from(predictions).sort((a, b) => b.probability - a.probability);
  const best = sorted[0];

  predictionTag.textContent = best.className;
  predictedLabel.textContent = best.className;
  predictedProbability.textContent = `${(best.probability * 100).toFixed(1)} %`;

  predictionList.innerHTML = '';
  sorted.slice(0, 5).forEach((item) => {
    const entry = document.createElement('div');
    entry.className = 'prediction-entry';
    entry.innerHTML = `<span>${item.className}</span><span>${(item.probability * 100).toFixed(1)}%</span>`;
    predictionList.appendChild(entry);
  });

  statusLabel.textContent = '辨識完成。';
}

function resetResult() {
  predictionTag.textContent = '尚未辨識';
  predictedLabel.textContent = '--';
  predictedProbability.textContent = '--';
  predictionList.innerHTML = '';
  statusLabel.textContent = '模型已就緒，請啟用相機或上傳照片進行辨識。';
  if (!webcamStream) {
    showPlaceholder('等待相機啟動或上傳照片');
  }
}

startCameraBtn.addEventListener('click', async () => {
  await startCamera();
});

captureBtn.addEventListener('click', async () => {
  if (webcamStream) {
    await captureAndClassify('camera');
  } else {
    statusLabel.textContent = '請先啟用相機或上傳照片。';
  }
});

uploadInput.addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  if (!file) {
    return;
  }

  const image = new Image();
  const url = URL.createObjectURL(file);
  image.src = url;

  image.onload = async () => {
    stopCamera();
    webcamElement.hidden = true;
    placeholder.hidden = true;
    await captureAndClassify(image);
    URL.revokeObjectURL(url);
  };

  image.onerror = () => {
    statusLabel.textContent = '無法讀取圖片，請選擇其他照片。';
    URL.revokeObjectURL(url);
  };
});

resetBtn.addEventListener('click', () => {
  stopCamera();
  resetResult();
});

window.addEventListener('beforeunload', () => {
  stopCamera();
});

loadModel();
