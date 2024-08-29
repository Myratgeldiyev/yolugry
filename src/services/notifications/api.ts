import fetchRequest from "@/shared/api/fetchRequest";
import { iNotifyDev } from "./interfaces";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_IP;
export const notifyDevice = async (data: FormData): Promise<iNotifyDev> => {
  const url = `${BASE_URL}api/v1/notifications/devices`;
  return fetchRequest<iNotifyDev>(url, {
    method: "POST",
    body: data,
  }).then((response) => response);
};
