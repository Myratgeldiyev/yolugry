import { API_V1 } from '@/shared/config/env';
import fetchRequest from '@/shared/api/fetchRequest';
import { INotifications, iNotifyDev } from './interfaces';

export const notifyDevice = async (data: FormData): Promise<iNotifyDev> => {
  const url = `${API_V1}/notifications/devices`;
  return fetchRequest<iNotifyDev>(url, {
    method: 'POST',
    body: data,
  }).then((response) => response);
};
export const getNotifications = async (): Promise<INotifications[]> => {
  const url = `${API_V1}/notifications`;
  return await fetchRequest<INotifications[]>(url, {});
};
