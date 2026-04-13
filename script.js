// Importa biblioteca via CDN. Garante carregamento assíncrono.
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.0';

env.allowLocalModels = false;
env.useBrowserCache = true;

const ui = {
  selectBtn: document.getElementById('selectBtn'),
  audioInput: document.getElementById('audioInput'),
  progressContainer: document.getElementById('progressContainer'),
  progressBar: document.getElementById('progressBar'),
  progressText: document.getElementById('progressText'),
  outputContainer: document.getElementById('outputContainer'),
  transcriptionText: document.getElementById('transcriptionText'),
  copyBtn: document.getElementById('copyBtn')
};

let transcriber = null;

ui.selectBtn.onclick = () => ui.audioInput.click();
ui.audioInput.onchange = handleFile;
ui.copyBtn.onclick = () => {
  navigator.clipboard.writeText(ui.transcriptionText.textContent);
  ui.copyBtn.textContent = 'Copiado!';
  setTimeout(() => (ui.copyBtn.textContent = 'Copiar Transcrição'), 2000);
};

async function handleFile(e) {
  const file = e.target.files[0];
  if (!file) return;
  resetUI();
  setProgress('Decodificando áudio...', 10);

  try {
    // Decodifica e resampleia para 16kHz (padrão Whisper)
    const float32 = await decodeAudio(file);
    setProgress('Áudio pronto.', 100);

    if (!transcriber) {
      setProgress('Baixando modelo Whisper Tiny...', 0);
      // Carrega pipeline com callback de progresso de download
      transcriber = await pipeline('automatic-speech-recognition', 'Xenova/whisper-tiny', {
        progress_callback: updateDownloadProgress
      });
    }

    setProgress('Transcrevendo (processamento local)...', 50);

    // Chunking automático para áudios longos. Retorna timestamps por palavra.
    const result = await transcriber(float32, {      chunk_length_s: 30,
      stride_length_s: 5,
      language: 'portuguese',
      task: 'transcribe',
      return_timestamps: 'word'
    });

    displayResult(result);
  } catch (err) {
    console.error(err);
    setProgress(`Erro: ${err.message}`, 0);
  }
}

// Converte arquivo para Float32Array a 16kHz via AudioContext
function decodeAudio(file) {
  return new Promise((resolve, reject) => {
    const ctx = new AudioContext({ sampleRate: 16000 });
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const buffer = await ctx.decodeAudioData(e.target.result);
        resolve(buffer.getChannelData(0));
      } catch (err) { reject(err); }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

function updateDownloadProgress(data) {
  if (data.status === 'download') {
    const percent = Math.round((data.loaded / data.total) * 100);
    setProgress(`Baixando modelo: ${percent}%`, percent);
  }
}

function setProgress(text, percent) {
  ui.progressContainer.classList.remove('hidden');
  ui.progressText.textContent = text;
  ui.progressBar.style.width = `${percent}%`;
}

function resetUI() {
  ui.transcriptionText.textContent = '';
  ui.outputContainer.classList.add('hidden');
  ui.progressBar.style.width = '0%';
}

function displayResult(result) {  // Concatena chunks palavra por palavra mantendo a ordem temporal
  const text = result.chunks ? result.chunks.map(c => c.text).join(' ') : result.text;
  ui.transcriptionText.textContent = text;
  ui.outputContainer.classList.remove('hidden');
  setProgress('Concluído.', 100);
}