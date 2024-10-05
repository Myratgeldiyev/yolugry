import fetchRequest from '@/shared/api/fetchRequest';
import {
  IAboutPassengers,
  IContacts,
  ILinks,
  Ilogo,
  ITerms,
} from './interfaces';
const BASE_URL = process.env.NEXT_PUBLIC_BASE_IP;
export const getLogo = async (theme: string): Promise<Ilogo> => {
  const url = `${BASE_URL}api/v1/settings/logo?type=web&theme=${theme}`;

  return fetchRequest<Ilogo>(url, {
    method: 'GET',
  });
};
export const getTerms = async (): Promise<ITerms> => {
  const url = `${BASE_URL}api/v1/settings/terms`;
  return fetchRequest<ITerms>(url, {});
};

export const getLinks = async (): Promise<ILinks[]> => {
  const url = `${BASE_URL}api/v1/settings/links`;
  return fetchRequest<ILinks[]>(url, {});
};

export const getAboutPassengers = async (
  locale: string,
): Promise<IAboutPassengers> => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_IP}api/v1/settings/about-passengers`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept-Language': locale,
        },
      },
    );
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    const data: IAboutPassengers = await response.json();
    return data;
  } catch (error) {
    throw error;
  }
};

export const getAboutDrivers = async (
  locale: string,
): Promise<IAboutPassengers> => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_IP}api/v1/settings/about-drivers`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept-Language': locale,
        },
      },
    );
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    const data: IAboutPassengers = await response.json();
    return data;
  } catch (error) {
    throw error;
  }
};
export const getContacts = async (locale: string): Promise<IContacts[]> => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_IP}api/v1/settings/contacts`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept-Language': locale,
        },
      },
    );
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    const data: IContacts[] = await response.json();
    return data;
  } catch (error) {
    throw error;
  }
};
export const getClickedLinks = async (): Promise<void> => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_IP}api/v1/settings/link/link_id/click`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      },
    );
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
  } catch (error) {
    throw error;
  }
};
