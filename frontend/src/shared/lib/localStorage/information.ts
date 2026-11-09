import { IUserProfile } from '@/services/user/interfaces';

export const setInformation = (information: any) =>
  typeof window !== 'undefined'
    ? localStorage.setItem('information', JSON.stringify(information))
    : false;

export const getInformation = (): IUserProfile | null => {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('information');
  return raw ? JSON.parse(raw) : null;
};
export const removeInformation = () =>
  typeof window !== 'undefined'
    ? localStorage.removeItem('information')
    : false;
