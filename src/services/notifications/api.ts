import fetchRequest from "@/shared/api/fetchRequest";
import { INotifications, iNotifyDev } from "./interfaces";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_IP;
export const notifyDevice = async (data: FormData): Promise<iNotifyDev> => {
  const url = `${BASE_URL}api/v1/notifications/devices`;
  return fetchRequest<iNotifyDev>(url, {
    method: "POST",
    body: data,
  }).then((response) => response);
};
export const getNotifications = async (): Promise<INotifications[]> => {
  const url = `${BASE_URL}api/v1/notifications`;
  return await fetchRequest<INotifications[]>(url, {});
};
