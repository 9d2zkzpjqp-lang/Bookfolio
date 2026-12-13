export function accountForms({ state, CONFIG, $, activate, toast }) {
  function authFeedback(message, isError = false) {
    const el = $('#authFeedback');
    if (el) {
      el.textContent = message;
      el.classList.toggle('auth-error', isError);
    }
    if (isError) toast(message);
  }
  function rememberAuthEmail(email) {
    try {
      localStorage.setItem('bookfolio-login-email', email);
    } catch {}
  }
  function getAuthEmail() {
    return $('#authEmail')?.value.trim() || '';
  }
  function parseVerificationLink(raw, projectUrl) {
    let u;
    try {
      u = new URL(String(raw || '').trim());
    } catch {
      throw Error('Bitte den vollständigen Link aus der Anmelde-E-Mail einfügen.');
    }
    const expected = new URL(projectUrl);
    if (u.protocol !== 'https:' || u.origin !== expected.origin || u.pathname !== '/auth/v1/verify')
      throw Error('Dieser Link gehört nicht zur Bookfolio-Supabase-Anmeldung.');
    const hash = u.searchParams.get('token_hash') || u.searchParams.get('token');
    const t = u.searchParams.get('type') || 'email';
    if (!hash || !/^[A-Za-z0-9_-]+$/.test(hash)) throw Error('Im Link fehlt ein gültiges Anmeldetoken.');
    if (!['email', 'magiclink', 'signup'].includes(t))
      throw Error('Das ist kein unterstützter E-Mail-Anmeldelink.');
    return { token_hash: hash, type: t };
  }
  async function sendMagicLink(email) {
    if (!state.supabase) {
      authFeedback('Supabase ist noch nicht bereit.', true);
      return;
    }
    rememberAuthEmail(email);
    const btn = $('#authForm button[type=submit]');
    if (btn) btn.disabled = true;
    try {
      const { error } = await state.supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: new URL('./', location.href).href },
      });
      if (error) throw error;
      authFeedback(
        'E-Mail ist unterwegs. Den Code hier eingeben oder den Link in Mail kopieren und unten einfügen.',
      );
    } catch (e) {
      console.warn('Anmelde-E-Mail fehlgeschlagen', e?.message);
      authFeedback(
        'E-Mail konnte nicht gesendet werden. Bitte Adresse prüfen und später erneut versuchen.',
        true,
      );
    } finally {
      if (btn) btn.disabled = false;
    }
  }
  async function finishAppLogin(result) {
    if (!result?.user && !result?.session?.user) {
      const { data } = await state.supabase.auth.getSession();
      if (!data?.session?.user) throw Error('Keine aktive Sitzung zurückgegeben.');
      result = data;
    }
    const user = result?.user || result?.session?.user || state.user;
    authFeedback('Anmeldung erfolgreich. Deine Bücher werden synchronisiert.');
    await activate(user);
  }
  async function verifyEmailCode(email, token) {
    if (!state.supabase) {
      authFeedback('Supabase ist noch nicht bereit.', true);
      return;
    }
    if (!/^[0-9]{6,8}$/.test(token)) {
      authFeedback('Bitte den vollständigen Zahlencode eingeben.', true);
      return;
    }
    const btn = $('#authOtpForm button[type=submit]');
    if (btn) btn.disabled = true;
    try {
      const { data, error } = await state.supabase.auth.verifyOtp({ email, token, type: 'email' });
      if (error) throw error;
      $('#authOtpCode').value = '';
      await finishAppLogin(data);
    } catch (e) {
      console.warn('Anmeldecode ungültig', e?.message);
      authFeedback('Der Code ist ungültig oder abgelaufen. Bitte neuen Code anfordern.', true);
    } finally {
      if (btn) btn.disabled = false;
    }
  }
  async function verifyCopiedMagicLink(raw) {
    if (!state.supabase) {
      authFeedback('Supabase ist noch nicht bereit.', true);
      return;
    }
    const btn = $('#authLinkForm button[type=submit]');
    if (btn) btn.disabled = true;
    try {
      const payload = parseVerificationLink(raw, CONFIG.supabaseUrl);
      const { data, error } = await state.supabase.auth.verifyOtp(payload);
      if (error) throw error;
      $('#authLinkInput').value = '';
      await finishAppLogin(data);
    } catch (e) {
      console.warn('Anmeldelink ungültig', e?.message);
      authFeedback(
        e?.message?.includes('Bookfolio-Supabase') ||
          e?.message?.startsWith('Bitte den vollständigen') ||
          e?.message?.startsWith('Im Link') ||
          e?.message?.startsWith('Das ist kein')
          ? e.message
          : 'Link abgelaufen oder bereits geöffnet. Bitte neue E-Mail anfordern und den Link kopieren, ohne ihn anzutippen.',
        true,
      );
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  // Passwort-Anmeldung für dasselbe Konto wie der bisherige Magic Link.
  // Passwörter werden ausschließlich an Supabase Auth geschickt, nie in localStorage oder Bücherdaten geschrieben.
  function passwordFeedback(target, message, isError = false) {
    const el = $(target);
    if (!el) return;
    el.textContent = message;
    el.classList.toggle('auth-error', isError);
  }
  async function signInBookfolioWithPassword(email, password) {
    if (!state.supabase) {
      passwordFeedback('#passwordLoginFeedback', 'Supabase ist noch nicht bereit.', true);
      return;
    }
    if (!email || !password) {
      passwordFeedback('#passwordLoginFeedback', 'E-Mail und Passwort eingeben.', true);
      return;
    }
    const button = $('#passwordLoginForm button[type=submit]');
    if (button) button.disabled = true;
    passwordFeedback('#passwordLoginFeedback', 'Anmeldung wird geprüft …');
    try {
      const { data, error } = await state.supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      rememberAuthEmail(email);
      $('#passwordLoginPassword').value = '';
      await finishAppLogin(data);
      passwordFeedback('#passwordLoginFeedback', 'Angemeldet. Deine Bücher werden synchronisiert.');
      toast('Mit Passwort angemeldet');
    } catch (error) {
      console.warn('Passwort-Anmeldung fehlgeschlagen', error?.name || 'AuthError');
      passwordFeedback(
        '#passwordLoginFeedback',
        'Anmeldung nicht möglich. Bitte E-Mail und Passwort prüfen. Falls du noch keines eingerichtet hast, melde dich zunächst in deiner bereits angemeldeten Browser-Sitzung an.',
        true,
      );
    } finally {
      if (button) button.disabled = false;
    }
  }
  async function setBookfolioPassword(password, confirmation) {
    if (!state.supabase || !state.user) {
      passwordFeedback('#passwordChangeFeedback', 'Bitte zuerst in deinem bestehenden Konto anmelden.', true);
      return;
    }
    if (password.length < 12) {
      passwordFeedback(
        '#passwordChangeFeedback',
        'Bitte ein Passwort mit mindestens 12 Zeichen wählen.',
        true,
      );
      return;
    }
    if (password !== confirmation) {
      passwordFeedback('#passwordChangeFeedback', 'Die beiden Passwörter stimmen nicht überein.', true);
      return;
    }
    const button = $('#passwordChangeForm button[type=submit]');
    if (button) button.disabled = true;
    passwordFeedback('#passwordChangeFeedback', 'Passwort wird gespeichert …');
    try {
      const { error } = await state.supabase.auth.updateUser({ password });
      if (error) throw error;
      $('#passwordChangeForm').reset();
      passwordFeedback(
        '#passwordChangeFeedback',
        'Passwort gespeichert. Du kannst dich jetzt in deiner Home-Bildschirm-App mit derselben E-Mail-Adresse und diesem Passwort anmelden.',
      );
      toast('Passwort gespeichert');
    } catch (error) {
      console.warn('Passwort-Änderung fehlgeschlagen', error?.name || 'AuthError');
      const requiresReauth = String(error?.message || '')
        .toLowerCase()
        .includes('reauth');
      passwordFeedback(
        '#passwordChangeFeedback',
        requiresReauth
          ? 'Supabase verlangt eine erneute Bestätigung deiner Anmeldung. Bitte melde dich erneut an und versuche es anschließend.'
          : 'Passwort konnte nicht gespeichert werden. Bitte prüfe die Supabase-Passwortregeln und versuche es erneut.',
        true,
      );
    } finally {
      if (button) button.disabled = false;
    }
  }

  return {
    signInBookfolioWithPassword,
    setBookfolioPassword,
    sendMagicLink,
    verifyEmailCode,
    getAuthEmail,
    verifyCopiedMagicLink,
  };
}
