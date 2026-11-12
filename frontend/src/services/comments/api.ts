import { API_V1 } from '@/shared/config/env';
import fetchRequest from '@/shared/api/fetchRequest';
import { ICreateComment, IReceivedComments, ISentComments } from './interfaces';

export const getReceivedComments = async (
  page: string,
  limit: string,
): Promise<IReceivedComments> => {
  const url = `${API_V1}/user/received-comments?page=${page}&limit=${limit}`;
  return fetchRequest<IReceivedComments>(url, {}, true);
};

export const getSentComments = async (): Promise<ISentComments[]> => {
  const url = `${API_V1}/user/sent-comments`;
  return fetchRequest<ISentComments[]>(url, {}, true);
};

export const createComment = async (
  data: FormData,
): Promise<ICreateComment> => {
  const url = `${API_V1}/user/sent-comments`;
  const response = fetchRequest<ICreateComment>(
    url,
    {
      method: 'POST',
      body: data,
    },
    true,
  );
  return response;
};
export const createFeedback = async (
  data: FormData,
): Promise<ICreateComment> => {
  const url = `${API_V1}/feedback`;
  const response = fetchRequest<ICreateComment>(url, {
    method: 'POST',
    body: data,
  });
  return response;
};
