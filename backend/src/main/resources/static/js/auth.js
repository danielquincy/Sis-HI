const Auth = {
  session() {
    const raw = sessionStorage.getItem('sishi_session');
    return raw ? JSON.parse(raw) : null;
  },

  save(loginResponse) {
    sessionStorage.setItem('sishi_token', loginResponse.token);
    sessionStorage.setItem('sishi_session', JSON.stringify({
      usuario: loginResponse.usuario,
      cargo: loginResponse.cargo,
      maestroId: loginResponse.maestroId || null,
      debeCambiarPassword: !!loginResponse.debeCambiarPassword
    }));
  },

  setPasswordChanged() {
    const s = Auth.session();
    if (!s) return;
    s.debeCambiarPassword = false;
    sessionStorage.setItem('sishi_session', JSON.stringify(s));
  },

  mustChangePassword() {
    return !!Auth.session()?.debeCambiarPassword;
  },

  async logout() {
    try { await API.post('/auth/logout'); } catch (_) { /* ignore */ }
    sessionStorage.clear();
    window.location.reload();
  },

  isCoordinador() {
    return Auth.session()?.cargo === 'Coordinador';
  },

  /** Maestro y Maestro Apoyo comparten permisos. */
  isMaestro() {
    const c = Auth.session()?.cargo;
    return c === 'Maestro' || c === 'Maestro Apoyo';
  },

  /** Sonidista y Grupo de Refrigerio: solo dashboard de asistencias. */
  isSoloDashboardAsistencia() {
    const c = Auth.session()?.cargo;
    return c === 'Sonidista' || c === 'Grupo de Refrigerio';
  },

  /** Coordinador, Sonidista y Grupo de Refrigerio: vista global con filtro por fecha. */
  canViewDashboardGlobal() {
    return Auth.isCoordinador() || Auth.isSoloDashboardAsistencia();
  },

  canViewEncuentros() {
    return Auth.isCoordinador() || Auth.isMaestro();
  },

  canCreateEncuentros() {
    return Auth.isMaestro();
  },

  /** Maestro y Maestro Apoyo: asistencia, niños y encuentros en su salón. */
  canGestionarClase() {
    return Auth.isMaestro();
  }
};
