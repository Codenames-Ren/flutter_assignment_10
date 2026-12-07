const API_KEY_STORAGE = 'notif_admin_api_key';

function getApiKey() {
  try {
    return localStorage.getItem(API_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

function setApiKey(key) {
  try {
    localStorage.setItem(API_KEY_STORAGE, key);
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
}

async function api(method, path, body) {
  const options = {
    method,
    headers: {
      'X-API-Key': getApiKey(),
      'Accept': 'application/json',
    },
  };

  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  const started = performance.now();
  let response, json;

  try {
    response = await fetch(path, options);
    json = await response.json();
  } catch (e) {
    throw new Error('Tidak bisa terhubung ke server / respons bukan JSON');
  }

  console.log(
    `[API] ${method} ${path} → ${response.status} (${Math.round(performance.now() - started)} ms)`,
    json
  );

  if (!json.success) {
    const err = new Error(json.message || `HTTP ${response.status}`);
    err.status = response.status;
    err.errors = json.errors;
    throw err;
  }

  return json;
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => (
    {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[c]
  ));
}


function formatDate(iso) {
  if (!iso) return '-';

  return new Date(iso).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function showMessage(el, text, type = 'ok') {
  el.className = `alert ${type}`;
  el.textContent = text;
  el.hidden = false;
}


document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('apiKey');

  if (!input) return;

  input.value = getApiKey();

  document.getElementById('saveKey').addEventListener('click', () => {
    setApiKey(input.value.trim());
    location.reload();
  });
});
