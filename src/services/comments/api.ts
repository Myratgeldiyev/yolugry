import fetchRequest from "@/shared/api/fetchRequest";
import { IReceivedComments, ISentComments } from "./interfaces";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_IP;

export const getReceivedComments = async (
  page: string,
  limit: string
): Promise<IReceivedComments> => {
  const url = `${BASE_URL}api/v1/user/received-comments`;
  return fetchRequest<IReceivedComments>(url, {});
};

export const getSentComments = async (): Promise<ISentComments[]> => {
  const url = `${BASE_URL}api/v1/user/sent_comments`;
  return fetchRequest<ISentComments[]>(url, {});
};
