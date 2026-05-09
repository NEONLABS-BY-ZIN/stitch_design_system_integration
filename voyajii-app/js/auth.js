/* Splash & session bootstrap — JWT mock + role routing */
const VoyajiiAuth = (function () {
  async function afterSplash() {
    const { token, role, user } = VoyajiiState.get();
    if (!token) {
      VoyajiiRouter.navigate('profile-select');
      return;
    }
    try {
      const valid = await VoyajiiAPI.validateToken(token);
      if (!valid) throw new Error('invalid');
    } catch {
      VoyajiiState.clearSession();
      VoyajiiRouter.navigate('profile-select');
      return;
    }
    if (!user || !role) {
      VoyajiiState.clearSession();
      VoyajiiRouter.navigate('profile-select');
      return;
    }
    if (role === 'driver') VoyajiiRouter.navigate('driver-home');
    else VoyajiiRouter.navigate('student-home');
  }

  function logout() {
    VoyajiiState.clearSession();
    VoyajiiRouter.navigate('profile-select');
  }

  return { afterSplash, logout };
})();
