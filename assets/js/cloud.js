/* Boost: konta (Supabase Auth) i dane użytkownika (REST), bez SDK.
   Konto demo nie korzysta z chmury: działa lokalnie, osobno w każdej przeglądarce. */
window.Cloud = (() => {
  const URL = 'https://oejmvejgihyzxxihuclj.supabase.co';
  const KEY = 'sb_publishable_SRjMbt6UHXYBogF5vDk_LA_Z7P1PVef'; // klucz publiczny, dane chroni RLS
  const SK = 'boost.session';
  const HOME = 'https://boost-taupe-theta.vercel.app/'; // tu wraca link z maila
  let ses = null, refreshing = null;
  try { ses = JSON.parse(localStorage.getItem(SK)); } catch (e) { ses = null; }

  const store = s => {
    ses = s && s.access_token ? { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: Date.now() + (s.expires_in || 3600) * 1000, id: s.user.id, email: s.user.email } : null;
    try { ses ? localStorage.setItem(SK, JSON.stringify(ses)) : localStorage.removeItem(SK); } catch (e) { /* tryb prywatny */ }
  };
  /* błąd ma .code z Supabase albo 'network' */
  const fail = (code, status) => Object.assign(new Error(code), { code, status });
  async function call(path, opt = {}, token) {
    const headers = Object.assign({ apikey: KEY, 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}, opt.headers);
    let r;
    try { r = await fetch(URL + path, Object.assign({}, opt, { headers })); } catch (e) { throw fail('network', 0); }
    const txt = await r.text();
    let body = null;
    try { body = txt ? JSON.parse(txt) : null; } catch (e) { /* odpowiedź bez JSON */ }
    if (!r.ok) throw fail((body && (body.error_code || body.code)) || 'http_' + r.status, r.status);
    return body;
  }
  const post = (path, data, token) => call(path, { method: 'POST', body: JSON.stringify(data) }, token);

  async function token() {
    if (!ses) throw fail('no_session', 401);
    if (Date.now() < ses.expires_at - 60000) return ses.access_token;
    refreshing = refreshing || post('/auth/v1/token?grant_type=refresh_token', { refresh_token: ses.refresh_token })
      .then(store, e => { if (e.status >= 400 && e.status < 500 && e.status !== 429) { store(null); throw fail('session_expired', 401); } throw e; })
      .finally(() => { refreshing = null; });
    await refreshing;
    if (!ses) throw fail('no_session', 401);
    return ses.access_token;
  }
  const rest = async (path, opt) => call('/rest/v1/' + path, opt, await token());

  const isUuid = id => /^[0-9a-f-]{36}$/i.test(id || '');
  const sending = new Set(); // egzaminy w trakcie wysyłania, żeby nie dodać ich dwa razy

  const api = {
    /* czy ten użytkownik ma aktywną sesję w Supabase */
    owns: u => !!(u && ses && ses.email === u.email),

    /* zwraca { session: bool }; false = trzeba potwierdzić e-mail */
    async signUp(email, password, name) {
      const r = await post('/auth/v1/signup?redirect_to=' + encodeURIComponent(HOME), { email, password, data: { name } });
      if (r && r.access_token) { store(r); return { session: true }; }
      const u = (r && r.user) || r;
      if (u && u.identities && !u.identities.length) throw fail('user_already_exists', 422);
      return { session: false };
    },
    async signIn(email, password) {
      const r = await post('/auth/v1/token?grant_type=password', { email, password });
      store(r);
      return { name: (r.user.user_metadata || {}).name || '' };
    },
    /* powrót z linku w mailu: #access_token=… albo #error_code=…; null = zwykłe wejście */
    async fromLink() {
      const h = new URLSearchParams(location.hash.slice(1));
      if (!h.get('access_token') && !h.get('error_code')) return null;
      history.replaceState(null, '', location.pathname + location.search);
      if (h.get('error_code')) throw fail(h.get('error_code'), 400);
      const user = await call('/auth/v1/user', {}, h.get('access_token'));
      store({ access_token: h.get('access_token'), refresh_token: h.get('refresh_token'), expires_in: Number(h.get('expires_in')), user });
      return { email: user.email, name: (user.user_metadata || {}).name || '', recovery: h.get('type') === 'recovery' };
    },
    /* mail z linkiem do nowego hasła; odpowiedź jest taka sama, gdy konta nie ma */
    recover: email => post('/auth/v1/recover?redirect_to=' + encodeURIComponent(HOME), { email }),
    /* nowe hasło dla zalogowanej osoby; pozostałe urządzenia zostają wylogowane */
    async setPassword(password) {
      const t = await token();
      await call('/auth/v1/user', { method: 'PUT', body: JSON.stringify({ password }) }, t);
      call('/auth/v1/logout?scope=others', { method: 'POST' }, t).catch(() => {});
    },
    /* usuwa własne konto z profilem i egzaminami (funkcja delete_account w bazie) */
    async deleteAccount() {
      await rest('rpc/delete_account', { method: 'POST', body: '{}' });
      store(null);
    },
    signOut() {
      const t = ses && ses.access_token;
      store(null);
      if (t) call('/auth/v1/logout?scope=local', { method: 'POST' }, t).catch(() => {});
    },

    /* profil: imię, plan nauki i dni w jednym wierszu; null = jeszcze nie zapisany */
    async pullProfile() {
      const r = await rest('profiles?select=data&limit=1');
      return r && r[0] ? r[0].data : null;
    },
    async pushProfile(data) {
      await token();
      return rest('profiles?on_conflict=user_id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ user_id: ses.id, data, updated_at: new Date().toISOString() }) });
    },

    async addExam(u, ex) {
      if (!api.owns(u) || sending.has(ex)) return;
      sending.add(ex);
      try {
        const r = await rest('exams', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ name: ex.name, date: ex.date }) });
        ex.id = r[0].id;
        if (!u.exams.includes(ex)) api.delExam(u, ex.id); // usunięty, zanim baza odpowiedziała
      } finally { sending.delete(ex); }
    },
    delExam(u, id) {
      if (!api.owns(u) || !isUuid(id)) return;
      rest('exams?id=eq.' + id, { method: 'DELETE' }).catch(() => {});
    },
    /* baza jest źródłem prawdy; lokalne egzaminy bez identyfikatora z bazy są dosyłane */
    async syncExams(u) {
      const rows = await rest('exams?select=id,name,date&order=date.asc');
      const fresh = (u.exams || []).filter(x => !isUuid(x.id));
      u.exams = rows.concat(fresh);
      for (const ex of fresh) await api.addExam(u, ex);
    }
  };
  return api;
})();
