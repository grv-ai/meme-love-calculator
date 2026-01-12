const apiKey = 'YOUR_GIPHY_API_KEY'; // Replace with your Giphy API key
const calculateBtn = document.getElementById('calculateBtn');
const resultDiv = document.getElementById('result');
const loadingDiv = document.getElementById('loading');
const speakBtn = document.getElementById('speakBtn');
const shareBtn = document.getElementById('shareBtn');
const qrDiv = document.getElementById('qr');
const toggleHistoryBtn = document.getElementById('toggleHistory');
const historyDiv = document.getElementById('history');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
const canvas = document.getElementById('memeCanvas');
const ctx = canvas.getContext('2d');

let currentResult = {}; // Store current calculation for sharing/speaking

// Load history from localStorage
function loadHistory() {
    const history = JSON.parse(localStorage.getItem('memeLoveHistory') || '[]');
    historyList.innerHTML = '';
    history.forEach((item, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${item.name1} & ${item.name2}: ${item.compatibility}% - ${item.message}</span>
            <button class="deleteBtn" data-index="${index}">❌ Delete</button>
        `;
        historyList.appendChild(li);
    });
}

// Save to history
function saveToHistory(result) {
    const history = JSON.parse(localStorage.getItem('memeLoveHistory') || '[]');
    history.unshift(result); // Add to front
    if (history.length > 10) history.pop(); // Keep only last 10
    localStorage.setItem('memeLoveHistory', JSON.stringify(history));
    loadHistory();
}

// Delete individual history item
function deleteHistoryItem(index) {
    const history = JSON.parse(localStorage.getItem('memeLoveHistory') || '[]');
    history.splice(index, 1); // Remove the item at the specified index
    localStorage.setItem('memeLoveHistory', JSON.stringify(history));
    loadHistory();
}

// Clear all history
function clearAllHistory() {
    if (confirm('Are you sure you want to clear all history?')) {
        localStorage.removeItem('memeLoveHistory');
        loadHistory();
    }
}

// Fetch GIF from Giphy
async function fetchGif(query) {
    try {
        const response = await fetch(`https://api.giphy.com/v1/gifs/random?api_key=${apiKey}&tag=${query}&rating=g`);
        const data = await response.json();
        return data.data.images.fixed_height.url;
    } catch (error) {
        console.error('GIF fetch failed:', error);
        return 'https://via.placeholder.com/400x300?text=Meme+Fail'; // Fallback
    }
}

// Generate meme on canvas
async function generateMeme(gifUrl, text) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'white';
        ctx.strokeStyle = 'black';
        ctx.lineWidth = 2;
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        const lines = text.split('\n');
        lines.forEach((line, i) => {
            ctx.strokeText(line, canvas.width / 2, 50 + i * 30);
            ctx.fillText(line, canvas.width / 2, 50 + i * 30);
        });
        canvas.style.display = 'block';
    };
    img.src = gifUrl;
}

// Calculate compatibility
async function calculateLove() {
    const name1 = document.getElementById('name1').value.trim();
    const name2 = document.getElementById('name2').value.trim();
    if (!name1 || !name2) {
        alert('Please enter both names!');
        return;
    }

    loadingDiv.style.display = 'block';
    resultDiv.innerHTML = '';
    canvas.style.display = 'none';
    speakBtn.style.display = 'none';
    shareBtn.style.display = 'none';
    qrDiv.style.display = 'none';

    // Random compatibility (with meme bias)
    const compatibility = Math.floor(Math.random() * 101);
    let message, gifQuery;
    if (compatibility > 80) {
        message = "Soulmates! Time to break the internet with your love memes! 💕";
        gifQuery = 'love';
    } else if (compatibility > 50) {
        message = "Meh, compatible enough for Netflix and chill... or memes. 🤷‍♂️";
        gifQuery = 'meh';
    } else {
        message = "Epic fail! Your love story is a tragedy... but hilarious! 😂";
        gifQuery = 'fail';
    }

    const gifUrl = await fetchGif(gifQuery);
    const memeText = `${name1} + ${name2}\n${compatibility}% Compatible\n${message}`;
    await generateMeme(gifUrl, memeText);

    currentResult = { name1, name2, compatibility, message, gifUrl };
    resultDiv.innerHTML = `<strong>${compatibility}% Compatible:</strong> ${message}`;
    loadingDiv.style.display = 'none';
    speakBtn.style.display = 'inline-block';
    shareBtn.style.display = 'inline-block';

    saveToHistory(currentResult);
}

// Speak result
function speakResult() {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(`${currentResult.compatibility} percent compatible: ${currentResult.message}`);
        speechSynthesis.speak(utterance);
    } else {
        alert('Speech not supported in this browser.');
    }
}

// Share link
function shareResult() {
    const encoded = btoa(JSON.stringify(currentResult));
    const shareUrl = `${window.location.origin}${window.location.pathname}?result=${encoded}`;
    navigator.clipboard.writeText(shareUrl).then(() => alert('Link copied to clipboard!'));
    // Generate QR code
    qrDiv.innerHTML = '';
    QRCode.toCanvas(qrDiv, shareUrl, { width: 128 }, (error) => {
        if (error) console.error(error);
        qrDiv.style.display = 'block';
    });
}

// Load shared result from URL
function loadSharedResult() {
    const params = new URLSearchParams(window.location.search);
    const resultParam = params.get('result');
    if (resultParam) {
        try {
            const result = JSON.parse(atob(resultParam));
            document.getElementById('name1').value = result.name1;
            document.getElementById('name2').value = result.name2;
            currentResult = result;
            resultDiv.innerHTML = `<strong>${result.compatibility}% Compatible:</strong> ${result.message}`;
            generateMeme(result.gifUrl, `${result.name1} + ${result.name2}\n${result.compatibility}% Compatible\n${result.message}`);
            speakBtn.style.display = 'inline-block';
            shareBtn.style.display = 'inline-block';
        } catch (e) {
            console.error('Invalid shared result');
        }
    }
}

// Event listeners
calculateBtn.addEventListener('click', calculateLove);
speakBtn.addEventListener('click', speakResult);
shareBtn.addEventListener('click', shareResult);
toggleHistoryBtn.addEventListener('click', () => {
    historyDiv.style.display = historyDiv.style.display === 'none' ? 'block' : 'none';
});
clearHistoryBtn.addEventListener('click', clearAllHistory);

// Event delegation for delete buttons
historyList.addEventListener('click', (e) => {
    if (e.target.classList.contains('deleteBtn')) {
        const index = e.target.getAttribute('data-index');
        deleteHistoryItem(index);
    }
});

// Initialize
loadHistory();
loadSharedResult();