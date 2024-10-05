import { IUserProfile } from '@/services/user/interfaces';

export const setInformation = (information: any) =>
  typeof window !== 'undefined'
    ? localStorage.setItem('information', JSON.stringify(information))
    : false;

export const getInformation = (): IUserProfile =>
  typeof window !== 'undefined'
    ? localStorage.getItem('information')
      ? JSON.parse(localStorage.getItem('information')!)
      : null
    : false;
export const removeInformation = () =>
  typeof window !== 'undefined'
    ? localStorage.removeItem('information')
    : false;
