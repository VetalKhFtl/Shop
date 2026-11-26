const S = window.ShopSupabase;
const supabaseClient = S.supabase;

const modal = document.getElementById('authModal');
document.getElementById('openAuth').addEventListener('click', () => modal.classList.add('open'));
modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });

document.querySelectorAll('.auth-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const isLogin = tab.dataset.tab === 'login';
    document.getElementById('loginForm').style.display = isLogin ? 'block' : 'none';
    document.getElementById('registerForm').style.display = isLogin ? 'none' : 'block';
  });
});

function showMsg(text, type='error') {
  const box = document.getElementById('msgBox');
  box.innerHTML = `<div class="msg ${type}">${text}</div>`;
}

async function redirectAfterAuth() {
  const user = await window.ShopSupabase.getCurrentUser();
  if (!user) return;
  const profile = await S.getProfile(user.id);
  if (profile?.banned) {
    await supabaseClient.auth.signOut();
    window.location.href = 'index.html?banned=1';
    return;
  }
  if (!S.isProfileComplete(profile)) {
    window.location.href = 'profile.html?complete=1';
  } else if (profile.role === 'admin') {
    window.location.href = 'admin.html';
  } else {
    window.location.href = 'profile.html';
  }
}

// If already logged in, update button
(async () => {
  const user = await window.ShopSupabase.getCurrentUser();
  if (user) {
    const btn = document.getElementById('openAuth');
    btn.textContent = 'Кабінет';
    btn.onclick = () => { window.location.href = 'profile.html'; };
  }
})();

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) { showMsg(error.message); return; }
  await redirectAfterAuth();
});

const pageParams = new URLSearchParams(location.search);
if (pageParams.get('banned') === '1') {
  showMsg('Ваш акаунт заблоковано адміністратором.', 'error');
}

document.getElementById('registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;
  const { error } = await supabaseClient.auth.signUp({ email, password });
  if (error) { showMsg(error.message); return; }
  showMsg('Реєстрація успішна. Перевірте пошту або увійдіть.', 'success');
});