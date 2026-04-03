// Selecionando os elementos do HTML
const btn = document.getElementById('btn-gravar');
const campoTexto = document.getElementById('texto-transcrito');

// Verificando se o navegador suporta a API
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
    const recognition = new SpeechRecognition();
    recognition.lang = 'pt-BR'; // Define o idioma para Português
    recognition.continuous = true; // Continua ouvindo até você parar

    btn.addEventListener('click', () => {
        // Alternar entre iniciar e parar
        if (btn.textContent === 'Iniciar Gravação') {
            recognition.start();
            btn.textContent = 'Parar Gravação';
            btn.style.backgroundColor = 'red';
        } else {
            recognition.stop();
            btn.textContent = 'Iniciar Gravação';
            btn.style.backgroundColor = '#007bff';
        }
    });

    // O que fazer quando ele reconhecer a fala
    recognition.onresult = (event) => {
        const transcricao = event.results[event.results.length - 1][0].transcript;
        campoTexto.innerText = transcricao;
    };

} else {
    campoTexto.innerText = "Desculpe, seu navegador não suporta transcrição de áudio.";
}
