const S = window.ShopSupabase;
const supabaseClient = S.supabase;

const params = new URLSearchParams(location.search);
if (params.get('complete') === '1') {
  document.getElementById('completeNotice').style.display = 'block';
}

async function init() {
  const user = await S.getCurrentUser();
  if (!user) { window.location.href = 'index.html'; return; }
  document.getElementById('email').value = user.email || '';
  const profile = await S.getProfile(user.id);
  if (profile?.banned) {
    await supabaseClient.auth.signOut();
    window.location.href = 'index.html?banned=1';
    return;
  }
  document.getElementById('name').value = profile?.name || '';
  document.getElementById('role').value = profile?.role || 'user';
  if (profile?.role === 'admin') {
    document.getElementById('adminLink').style.display = 'inline-block';
  }
}

document.getElementById('profileForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const user = await S.getCurrentUser();
  if (!user) return;
  const name = document.getElementById('name').value.trim();
  try {
    await S.updateProfile(user.id, { name });
    document.getElementById('msgBox').innerHTML = '<div class="msg success">Профіль збережено</div>';
    // if was completing, go to shop or admin
    setTimeout(async () => {
      const profile = await S.getProfile(user.id);
      if (profile.role === 'admin') window.location.href = 'admin.html';
      else window.location.href = 'index.html';
    }, 800);
  } catch (err) {
    document.getElementById('msgBox').innerHTML = `<div class="msg error">${err.message}</div>`;
  }
});

document.getElementById('logoutBtn').addEventListener('click', async () => {
  await supabaseClient.auth.signOut();
  window.location.href = 'index.html';
});

init();