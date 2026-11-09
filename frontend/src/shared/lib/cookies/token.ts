import Cookies from 'js-cookie';
export const getAccessToken = () => Cookies.get('accessToken');
export const setAccessToken = (token: string) =>
  Cookies.set('accessToken', token);
export const removeAccessToken = () => Cookies.remove('accessToken');

export const getRefreshToken = () => Cookies.get('refreshToken');
export const setRefreshToken = (token: string) =>
  Cookies.set('refreshToken', token);
export const removeRefreshToken = () => Cookies.remove('refreshToken');
