/* ============================================================
   INKWELL — FRONTEND APP LOGIC
   Handles: routing, auth, posts CRUD, comments
   ============================================================ */

const API = 'http://localhost:5000/api';

// ── STATE ───────────────────────────────────────────────────
let state = {
  token: localStorage.getItem('inkwell_token') || null,
  user:  JSON.parse(localStorage.getItem('inkwell_user') || 'null'),
  currentPostId: null,
};

// ── INIT ────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  updateNavUI();
  showPage('home');
  window.addEventListener('scroll', handleScroll);
});

function handleScroll() {
  const navbar = document.getElementById('navbar');
  navbar.classList.toggle('scrolled', window.scrollY > 20);
}

// ── NAVIGATION ──────────────────────────────────────────────
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const page = document.getElementById('page-' + name);
  if (!page) return;
  page.classList.add('active');

  // Close mobile menu
  document.getElementById('navLinks').classList.remove('open');

  // Page-specific init
  if (name === 'home')   loadPosts();
  if (name === 'post')   loadPost(state.currentPostId);
  if (name === 'create') initEditor();
  if (name === 'login' || name === 'register') clearAuthForms();

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleMenu() {
  document.getElementById('navLinks').classList.toggle('open');
}

function scrollToPosts() {
  document.getElementById('postsSection').scrollIntoView({ behavior: 'smooth' });
}

// ── AUTH UI ─────────────────────────────────────────────────
function updateNavUI() {
  const navAuth = document.getElementById('navAuth');
  const navUser = document.getElementById('navUser');
  const navUsername = document.getElementById('navUsername');
  const heroCta = document.getElementById('heroCta');

  if (state.user) {
    navAuth.style.display = 'none';
    navUser.style.display = 'contents';
    navUsername.textContent = state.user.username;

    if (heroCta) {
      heroCta.innerHTML = `
        <a href="#" onclick="showPage('create')" class="btn-primary">Write a Story</a>
        <a href="#" onclick="scrollToPosts()" class="btn-ghost">Read Stories</a>
      `;
    }
  } else {
    navAuth.style.display = 'contents';
    navUser.style.display = 'none';
    if (heroCta) {
      heroCta.innerHTML = `
        <a href="#" onclick="showPage('register')" class="btn-primary">Start Writing</a>
        <a href="#" onclick="scrollToPosts()" class="btn-ghost">Read Stories</a>
      `;
    }
  }
}

function clearAuthForms() {
  ['loginUsername','loginPassword','regUsername','regPassword','regConfirm'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  ['loginError','registerError'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = '';
  });
}

// ── AUTH HANDLERS ────────────────────────────────────────────
async function handleLogin(e) {
  e.preventDefault();
  const btn = document.getElementById('loginBtn');
  const errEl = document.getElementById('loginError');
  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value;

  errEl.textContent = '';
  btn.disabled = true; btn.textContent = 'Signing in…';

  try {
    const data = await apiPost('/auth/login', { username, password });
    state.token = data.token;
    state.user  = data.user;
    localStorage.setItem('inkwell_token', data.token);
    localStorage.setItem('inkwell_user', JSON.stringify(data.user));
    updateNavUI();
    showToast(`Welcome back, ${data.user.username}!`, 'success');
    showPage('home');
  } catch (err) {
    errEl.textContent = err.message || 'Login failed.';
  } finally {
    btn.disabled = false; btn.textContent = 'Sign In';
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const btn = document.getElementById('registerBtn');
  const errEl = document.getElementById('registerError');
  const username = document.getElementById('regUsername').value.trim();
  const password = document.getElementById('regPassword').value;
  const confirm  = document.getElementById('regConfirm').value;

  errEl.textContent = '';

  if (password !== confirm) {
    errEl.textContent = 'Passwords do not match.';
    return;
  }
  if (password.length < 6) {
    errEl.textContent = 'Password must be at least 6 characters.';
    return;
  }

  btn.disabled = true; btn.textContent = 'Creating account…';

  try {
    const data = await apiPost('/auth/register', { username, password });
    state.token = data.token;
    state.user  = data.user;
    localStorage.setItem('inkwell_token', data.token);
    localStorage.setItem('inkwell_user', JSON.stringify(data.user));
    updateNavUI();
    showToast(`Welcome to Inkwell, ${data.user.username}!`, 'success');
    showPage('home');
  } catch (err) {
    errEl.textContent = err.message || 'Registration failed.';
  } finally {
    btn.disabled = false; btn.textContent = 'Create Account';
  }
}

function logout() {
  state.token = null;
  state.user  = null;
  localStorage.removeItem('inkwell_token');
  localStorage.removeItem('inkwell_user');
  updateNavUI();
  showToast('Signed out successfully.', 'success');
  showPage('home');
}

// ── POSTS ────────────────────────────────────────────────────
async function loadPosts() {
  const grid = document.getElementById('postsGrid');
  grid.innerHTML = `<div class="loading-state"><div class="spinner"></div><p>Loading stories…</p></div>`;

  try {
    const posts = await apiFetch('/posts');
    if (!posts.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">✒</div>
          <h3>No stories yet</h3>
          <p>Be the first to write something.</p>
        </div>`;
      return;
    }
    grid.innerHTML = posts.map((p, i) => renderPostCard(p, i)).join('');
  } catch (err) {
    grid.innerHTML = `<div class="empty-state"><p>Could not load stories. Is the backend running?</p></div>`;
  }
}

function renderPostCard(post, index) {
  const date = formatDate(post.createdAt);
  const excerpt = post.content.slice(0, 180) + (post.content.length > 180 ? '…' : '');
  const author = post.author?.username || 'Unknown';
  return `
    <div class="post-card" onclick="openPost('${post._id}')" style="animation-delay:${index * 0.07}s">
      <div class="post-card-meta">
        <span class="post-card-author">${escHtml(author)}</span>
        <span class="post-card-dot">●</span>
        <span class="post-card-date">${date}</span>
      </div>
      <h3 class="post-card-title">${escHtml(post.title)}</h3>
      <p class="post-card-excerpt">${escHtml(excerpt)}</p>
      <div class="post-card-footer">
        <span class="read-more">Read story →</span>
      </div>
    </div>
  `;
}

function openPost(id) {
  state.currentPostId = id;
  showPage('post');
}

async function loadPost(id) {
  const article = document.getElementById('postArticle');
  const commentsList = document.getElementById('commentsList');
  article.innerHTML = `<div class="loading-state"><div class="spinner"></div></div>`;
  commentsList.innerHTML = `<div class="loading-state"><div class="spinner"></div></div>`;

  try {
    const [post, comments] = await Promise.all([
      apiFetch(`/posts/${id}`),
      apiFetch(`/comments/${id}`)
    ]);

    renderPostDetail(post);
    renderComments(comments, id);
  } catch (err) {
    article.innerHTML = `<div class="empty-state"><p>Could not load post.</p></div>`;
  }
}

function renderPostDetail(post) {
  const article = document.getElementById('postArticle');
  const isAuthor = state.user && state.user.id === post.author?._id;
  const author = post.author?.username || 'Unknown';

  article.innerHTML = `
    <header class="post-header">
      <div class="post-meta-row">
        <span class="post-tag">Story</span>
        <span class="post-author-meta">by <strong>${escHtml(author)}</strong></span>
        <span class="post-date-meta">${formatDate(post.createdAt)}</span>
      </div>
      <h1 class="post-full-title">${escHtml(post.title)}</h1>
      <div class="post-divider"></div>
    </header>
    <div class="post-body">${escHtml(post.content)}</div>
    ${isAuthor ? `
    <div class="post-actions">
      <button class="btn-edit" onclick="editPost('${post._id}', ${JSON.stringify(post.title).replace(/"/g, '&quot;')}, ${JSON.stringify(post.content).replace(/"/g, '&quot;')})">Edit Story</button>
      <button class="btn-delete" onclick="deletePost('${post._id}')">Delete</button>
    </div>` : ''}
  `;
}

// ── EDITOR ───────────────────────────────────────────────────
function initEditor(postId = null, title = '', content = '') {
  if (!state.user) {
    showToast('Please sign in to write.', 'error');
    showPage('login');
    return;
  }
  document.getElementById('editorTitle').textContent = postId ? 'Edit Story' : 'New Story';
  document.getElementById('editPostId').value = postId || '';
  document.getElementById('postTitle').value = title;
  document.getElementById('postContent').value = content;
  document.getElementById('savePostBtn').textContent = postId ? 'Save Changes' : 'Publish';
  document.getElementById('postError').textContent = '';
}

function editPost(id, title, content) {
  initEditor(id, title, content);
  showPage('create');
}

async function handleSavePost(e) {
  e.preventDefault();
  const title   = document.getElementById('postTitle').value.trim();
  const content = document.getElementById('postContent').value.trim();
  const postId  = document.getElementById('editPostId').value;
  const btn     = document.getElementById('savePostBtn');
  const errEl   = document.getElementById('postError');

  if (!title || !content) { errEl.textContent = 'Title and content are required.'; return; }

  btn.disabled = true;
  btn.textContent = postId ? 'Saving…' : 'Publishing…';
  errEl.textContent = '';

  try {
    let result;
    if (postId) {
      result = await apiPut(`/posts/${postId}`, { title, content });
      showToast('Story updated!', 'success');
    } else {
      result = await apiPost('/posts', { title, content });
      showToast('Story published!', 'success');
    }
    state.currentPostId = result._id;
    showPage('post');
  } catch (err) {
    errEl.textContent = err.message || 'Failed to save post.';
  } finally {
    btn.disabled = false;
    btn.textContent = postId ? 'Save Changes' : 'Publish';
  }
}

async function deletePost(id) {
  if (!confirm('Delete this story? This cannot be undone.')) return;
  try {
    await apiDelete(`/posts/${id}`);
    showToast('Story deleted.', 'success');
    showPage('home');
  } catch (err) {
    showToast(err.message || 'Failed to delete.', 'error');
  }
}

// ── COMMENTS ─────────────────────────────────────────────────
function renderComments(comments, postId) {
  const listEl = document.getElementById('commentsList');
  const formWrap = document.getElementById('commentFormWrap');
  const loginPrompt = document.getElementById('commentLoginPrompt');

  // Show form or login prompt
  if (state.user) {
    formWrap.style.display = 'block';
    loginPrompt.style.display = 'none';
    document.getElementById('commentText').dataset.postId = postId;
  } else {
    formWrap.style.display = 'none';
    loginPrompt.style.display = 'block';
  }

  if (!comments.length) {
    listEl.innerHTML = `<p class="no-comments">No responses yet. Be the first to share your thoughts.</p>`;
    return;
  }

  listEl.innerHTML = comments.map((c, i) => `
    <div class="comment-item" style="animation-delay:${i * 0.05}s">
      <div class="comment-header">
        <div class="comment-avatar">${(c.author?.username?.[0] || '?').toUpperCase()}</div>
        <span class="comment-username">${escHtml(c.author?.username || 'Unknown')}</span>
        <span class="comment-date">${formatDate(c.createdAt)}</span>
      </div>
      <p class="comment-text">${escHtml(c.text)}</p>
    </div>
  `).join('');
}

async function handleAddComment(e) {
  e.preventDefault();
  const textEl = document.getElementById('commentText');
  const errEl  = document.getElementById('commentError');
  const text   = textEl.value.trim();
  const postId = textEl.dataset.postId;

  if (!text) return;
  errEl.textContent = '';

  try {
    const comment = await apiPost('/comments', { text, postId });
    textEl.value = '';
    // Reload comments
    const comments = await apiFetch(`/comments/${postId}`);
    renderComments(comments, postId);
    showToast('Response posted!', 'success');
  } catch (err) {
    errEl.textContent = err.message || 'Failed to post comment.';
  }
}

// ── API HELPERS ──────────────────────────────────────────────
async function apiFetch(path) {
  const res = await fetch(API + path, {
    headers: state.token ? { Authorization: `Bearer ${state.token}` } : {}
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

async function apiPost(path, body) {
  const res = await fetch(API + path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(state.token ? { Authorization: `Bearer ${state.token}` } : {})
    },
    body: JSON.stringify(body)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

async function apiPut(path, body) {
  const res = await fetch(API + path, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${state.token}`
    },
    body: JSON.stringify(body)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

async function apiDelete(path) {
  const res = await fetch(API + path, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${state.token}` }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

// ── UTILITIES ────────────────────────────────────────────────
function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function escHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

let toastTimer;
function showToast(msg, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = `toast ${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}
