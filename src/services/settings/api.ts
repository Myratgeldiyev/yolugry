import fetchRequest from "@/shared/api/fetchRequest";
import { Ilogo } from "./interfaces";
const BASE_URL = process.env.NEXT_PUBLIC_BASE_IP;

export const getLogo = async (theme: string): Promise<Ilogo> => {
  const url = `${BASE_URL}api/v1/settings/logo?type=web&theme=${theme}`;
  return fetchRequest<Ilogo>(url, {
    method: "GET",
  });
};
