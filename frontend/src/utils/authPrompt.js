export const AUTH_REQUIRED_EVENT = "rentease:auth-required";

export const requestLogin = (afterLogin) => {
  window.dispatchEvent(
    new CustomEvent(AUTH_REQUIRED_EVENT, {
      detail: { afterLogin },
    }),
  );
};
