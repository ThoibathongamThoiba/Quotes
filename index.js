// --------------------
// Floating Emoji Confetti
// --------------------
const emojiSet = ["💖","⭐","🎵","✨","💫","🎶","💕","🌟","🌈","🎉"];
function createEmoji() {
  const emoji = document.createElement("div");
  emoji.classList.add("emoji");
  emoji.textContent = emojiSet[Math.floor(Math.random() * emojiSet.length)];
  
  // random position, size, duration
  emoji.style.left = Math.random() * 100 + "vw";
  emoji.style.fontSize = Math.random() * 24 + 16 + "px";
  emoji.style.animationDuration = Math.random() * 5 + 4 + "s";

  document.body.appendChild(emoji);

  // remove after animation
  setTimeout(() => {
    emoji.remove();
  }, 10000);
}

// spawn new emoji every 700ms
setInterval(createEmoji, 700);

const localQuotes = [
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "Life is what happens when you're busy making other plans.", author: "John Lennon" },
  { text: "The mind is everything. What you think you become.", author: "Buddha" },
  { text: "Do one thing every day that scares you.", author: "Eleanor Roosevelt" },
  { text: "Success is not final, failure is not fatal: It is the courage to continue that counts.", author: "Winston Churchill" },
  { text: "You miss 100% of the shots you don't take.", author: "Wayne Gretzky" },
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { text: "Act as if what you do makes a difference. It does.", author: "William James" },
  { text: "Everything you can imagine is real.", author: "Pablo Picasso" },
  { text: "Simplicity is the ultimate sophistication.", author: "Leonardo da Vinci" },
  { text: "Turn your wounds into wisdom.", author: "Oprah Winfrey" },
  { text: "Start where you are. Use what you have. Do what you can.", author: "Arthur Ashe" },
  { text: "Happiness depends upon ourselves.", author: "Aristotle" },
  { text: "What you do speaks so loudly that I cannot hear what you say.", author: "Ralph Waldo Emerson" },
  { text: "If opportunity doesn't knock, build a door.", author: "Milton Berle" }
];

// ----- DOM elements -----
const quoteEl = document.getElementById('quote');
const authorEl = document.getElementById('author');
const newBtn = document.getElementById('new-quote');
const copyBtn = document.getElementById('copy-quote');
const tweetLink = document.getElementById('tweet-quote');
const useApiCheckbox = document.getElementById('use-api');

let remoteQuotes = null; // will hold fetched array when available
let lastIndex = -1;

// Utility: pick random index not equal to last
function randIndex(max) {
  if (max <= 1) return 0;
  let idx;
  do { idx = Math.floor(Math.random() * max); } while (idx === lastIndex);
  lastIndex = idx;
  return idx;
}

// Render a quote object {text, author}
function renderQuote(q) {
  // fade out then in
  quoteEl.style.opacity = 0;
  authorEl.style.opacity = 0;
  setTimeout(() => {
    quoteEl.textContent = q.text || "No quote available.";
    authorEl.textContent = q.author ? `— ${q.author}` : "— Unknown";
    // update tweet link
    const tweetText = `${q.text} ${q.author ? `— ${q.author}` : ''}`.slice(0, 240);
    tweetLink.href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}`;
    // fade in
    quoteEl.style.opacity = 1;
    authorEl.style.opacity = 1;
  }, 180);
}

// Get a random quote (prefers remote if enabled and available)
function getRandomQuote() {
  const useApi = useApiCheckbox.checked;
  if (useApi && Array.isArray(remoteQuotes) && remoteQuotes.length) {
    const idx = randIndex(remoteQuotes.length);
    const item = remoteQuotes[idx];
    return { text: item.text || item.quote || "—", author: item.author || item.source || "Unknown" };
  }
  // local fallback
  const idx = randIndex(localQuotes.length);
  return localQuotes[idx];
}

// New quote click handler
newBtn.addEventListener('click', () => {
  const q = getRandomQuote();
  renderQuote(q);
});

// Copy to clipboard
copyBtn.addEventListener('click', async () => {
  const text = `${quoteEl.textContent} ${authorEl.textContent}`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => copyBtn.textContent = 'Copy', 1200);
    } catch (err) {
      fallbackCopy(text);
    }
  } else {
    fallbackCopy(text);
  }
});

function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    copyBtn.textContent = 'Copied!';
    setTimeout(() => copyBtn.textContent = 'Copy', 1200);
  } catch (err) {
    copyBtn.textContent = 'Failed';
    setTimeout(() => copyBtn.textContent = 'Copy', 1200);
  } finally {
    document.body.removeChild(ta);
  }
}

// Fetch remote quotes (type.fit public API)
async function fetchRemoteQuotes() {
  const url = 'https://type.fit/api/quotes'; // public, no auth
  try {
    const res = await fetch(url, {cache: "force-cache"});
    if (!res.ok) throw new Error('Network error');
    const data = await res.json();
    // data is usually array of {text, author}
    if (Array.isArray(data) && data.length) {
      remoteQuotes = data;
      console.info('Remote quotes fetched:', remoteQuotes.length);
      return true;
    }
  } catch (err) {
    console.warn('Failed to fetch remote quotes:', err);
    remoteQuotes = null;
    return false;
  }
}

// Load initial quote and attempt to prefetch remote quotes
async function init() {
  // try to fetch remote quotes in background
  fetchRemoteQuotes().catch(()=>{});
  // initial render from local while remote loads
  renderQuote(localQuotes[ randIndex(localQuotes.length) ]);
}

// allow pressing space or Enter to generate a new quote
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.key === 'Enter') {
    e.preventDefault();
    newBtn.click();
  }
});

// initialize
init();
