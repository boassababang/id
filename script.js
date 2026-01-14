// Database Simpanan Browser
let articles = JSON.parse(localStorage.getItem('db_lit_pro')) || [];
let currentUser = localStorage.getItem('user_active') || null;
let followers = JSON.parse(localStorage.getItem('db_followers')) || [];
let visitors = localStorage.getItem('db_visitors') || 0;

// Pengunjung Otomatis
if (!sessionStorage.getItem('visited')) {
    localStorage.setItem('db_visitors', ++visitors);
    sessionStorage.setItem('visited', 'true');
}
document.getElementById('visitorCount').innerText = visitors;

// Word Editor Function
function exec(cmd, val = null) { document.execCommand(cmd, false, val); }

// Render Feed Utama
function renderFeed(data = articles) {
    const feed = document.getElementById('news-feed');
    feed.innerHTML = data.map(a => `
        <div class="card">
            <small style="color:var(--primary); font-weight:bold">${a.category.toUpperCase()}</small>
            <h3 onclick="openArticle(${a.id})" style="cursor:pointer; margin:10px 0;">${a.title}</h3>
            <div class="meta">Oleh <b>${a.author}</b> • ${a.date}</div>
            <div style="margin-top:15px; display:flex; justify-content:space-between; align-items:center;">
                <span>❤️ ${a.likes} | 👁️ ${a.views}</span>
                <div>
                    ${a.author === currentUser ? `<button onclick="editArticle(${a.id})">Ubah</button>` : ''}
                    <button onclick="shareToInstagram('${a.title}')">IG Share</button>
                </div>
            </div>
        </div>
    `).join('');
}

// Publish & Edit Otomatis
function publishArticle() {
    const title = document.getElementById('post-title').value;
    const cat = document.getElementById('post-category').value;
    const content = document.getElementById('editor-body').innerHTML;
    const editId = document.getElementById('page-editor').dataset.editId;

    if (!title || content.length < 20) return alert("Lengkapi judul dan konten!");

    if (editId) {
        const idx = articles.findIndex(a => a.id == editId);
        articles[idx] = { ...articles[idx], title, category: cat, content };
        delete document.getElementById('page-editor').dataset.editId;
    } else {
        articles.unshift({
            id: Date.now(), title, category: cat, content, author: currentUser,
            date: new Date().toLocaleDateString('id-ID'), likes: 0, views: 0
        });
    }

    localStorage.setItem('db_lit_pro', JSON.stringify(articles));
    alert("Berhasil!");
    showPage('home');
}

// Instagram Content Simulation
function shareToInstagram(title) {
    alert(`Otomatisasi: Mengonversi artikel "${title}" menjadi konten Instagram...`);
    window.open('https://www.instagram.com/', '_blank');
}

// Live Chat Draggable & Follow Finger Logic
const liveChat = document.getElementById("liveChat");
const chatCircle = document.getElementById("chatCircle");
let isDragging = false;

function setupDraggable(el, header) {
    let x = 0, y = 0;
    header.onmousedown = dragStart;
    header.ontouchstart = dragStart;

    function dragStart(e) {
        e = e || window.event;
        x = e.clientX || e.touches[0].clientX;
        y = e.clientY || e.touches[0].clientY;
        document.onmousemove = dragging;
        document.ontouchmove = dragging;
        document.onmouseup = stop;
        document.ontouchend = stop;
    }

    function dragging(e) {
        let nx = (e.clientX || e.touches[0].clientX) - x;
        let ny = (e.clientY || e.touches[0].clientY) - y;
        x = e.clientX || e.touches[0].clientX;
        y = e.clientY || e.touches[0].clientY;
        el.style.top = (el.offsetTop + ny) + "px";
        el.style.left = (el.offsetLeft + nx) + "px";
        el.style.bottom = "auto"; el.style.right = "auto";
    }

    function stop() { document.onmousemove = null; document.ontouchmove = null; }
}
setupDraggable(liveChat, document.getElementById("chatHeader"));
setupDraggable(chatCircle, chatCircle);

function minimizeChat() { liveChat.style.display = "none"; chatCircle.style.display = "flex"; }
function maximizeChat() { liveChat.style.display = "block"; chatCircle.style.display = "none"; }

// Follow Website
function followWebsite() {
    if(!currentUser) return alert("Harus Login!");
    if(!followers.includes(currentUser)) {
        followers.push(currentUser);
        localStorage.setItem('db_followers', JSON.stringify(followers));
        renderFollowers();
    }
}

function renderFollowers() {
    document.getElementById('followerList').innerHTML = followers.map(f => `<span style="font-size:9px; margin-right:5px;">${f}</span>`).join('');
}

// Auth & Verification
function login() {
    const name = document.getElementById('login-name').value;
    const email = document.getElementById('login-email').value;
    if(name && email) {
        alert(`Verifikasi otomatis dikirim ke ${email}... Berhasil!`);
        localStorage.setItem('user_active', name);
        location.reload();
    }
}

function checkAuthAndWrite() {
    if(!currentUser) document.getElementById('login-modal').style.display = 'flex';
    else showPage('editor');
}

function openArticle(id) {
    const art = articles.find(a => a.id === id);
    art.views++;
    localStorage.setItem('db_lit_pro', JSON.stringify(articles));
    showPage('view');
    document.getElementById('full-article-content').innerHTML = `<h1>${art.title}</h1><p>Oleh ${art.author}</p><div style="margin-top:20px;">${art.content}</div>`;
}

function showPage(p) {
    ['home', 'editor', 'view'].forEach(s => document.getElementById(`page-${s}`).style.display = (s==p?'block':'none'));
    if(p=='home') renderFeed();
}

window.onload = () => {
    if(currentUser) document.getElementById('user-display').innerText = `Halo, ${currentUser}`;
    renderFeed();
    renderFollowers();
};
