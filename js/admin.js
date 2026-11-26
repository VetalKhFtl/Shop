const S = window.ShopSupabase;
const supabaseClient = S.supabase;
const EDGE_URL = 'https://jpnfsyuclofoptmayacv.supabase.co/functions/v1/admin-users';

async function callAdmin(action, payload = {}) {
  const session = await S.getSession();
  const res = await fetch(EDGE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`
    },
    body: JSON.stringify({ action, ...payload })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Помилка');
  return data;
}

async function guardAdmin() {
  const user = await S.getCurrentUser();
  if (!user) { window.location.href = 'index.html'; return false; }
  const profile = await S.getProfile(user.id);
  if (profile?.banned) { await supabaseClient.auth.signOut(); window.location.href = 'index.html?banned=1'; return false; }
  if (profile?.role !== 'admin') { window.location.href = 'profile.html'; return false; }
  return true;
}

async function loadUsers() {
  try {
    const data = await callAdmin('list');
    const tbody = document.getElementById('usersBody');
    tbody.innerHTML = '';
    data.forEach(u => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${u.email || ''}</td>
        <td>${u.profile?.name || ''}</td>
        <td><span class="role-badge">${u.profile?.role || 'user'}</span>${u.profile?.banned ? ' <span class="role-badge" style="background:#fee2e2;color:#991b1b">banned</span>' : ''}</td>
        <td><button class="btn btn-sm btn-outline" data-id="${u.id}" data-email="${u.email || ''}" data-name="${u.profile?.name || ''}" data-role="${u.profile?.role || 'user'}" data-banned="${u.profile?.banned ? '1' : '0'}">Редагувати</button></td>
      `;
      tbody.appendChild(tr);
    });
    tbody.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => openEdit(btn.dataset));
    });
  } catch (err) {
    document.getElementById('msgBox').innerHTML = `<div class="msg error">${err.message}</div>`;
  }
}

function openEdit(data) {
  document.getElementById('editUserId').value = data.id;
  document.getElementById('editEmail').value = data.email;
  document.getElementById('editName').value = data.name;
  document.getElementById('editRole').value = data.role;
  document.getElementById('editPassword').value = '';
  document.getElementById('editBanned').checked = data.banned === '1';
  document.getElementById('editModal').classList.add('open');
}

document.getElementById('closeModal').addEventListener('click', () => {
  document.getElementById('editModal').classList.remove('open');
});

document.getElementById('editForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const userId = document.getElementById('editUserId').value;
  const name = document.getElementById('editName').value.trim();
  const role = document.getElementById('editRole').value;
  const password = document.getElementById('editPassword').value;
  const banned = document.getElementById('editBanned').checked;
  try {
    await callAdmin('update', { userId, name, role, password: password || undefined, banned });
    document.getElementById('editMsg').innerHTML = '<div class="msg success">Збережено</div>';
    document.getElementById('editModal').classList.remove('open');
    await loadUsers();
  } catch (err) {
    document.getElementById('editMsg').innerHTML = `<div class="msg error">${err.message}</div>`;
  }
});

document.getElementById('logoutBtn').addEventListener('click', async () => {
  await supabaseClient.auth.signOut();
  window.location.href = 'index.html';
});

(async () => {
  if (await guardAdmin()) await loadUsers();
})();