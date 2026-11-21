
export const ACCESS_COOKIE_OPTION ={
  maxAge: 30 * 60 * 1000,
  httpOnly: true,
  secure: true,
  sameSite: 'none',
};

export const REFRESH_COOKIE_OPTION= {
  maxAge: 60 * 60 * 24 * 7 * 1000,
  httpOnly: true,
  secure: true,
  sameSite: 'none',
};
