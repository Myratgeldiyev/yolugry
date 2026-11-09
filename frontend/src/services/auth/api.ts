import fetchRequest from '@/shared/api/fetchRequest';
import { CheckingProps, IRefreshToken, VerifyResponse } from './interfaces';
import { API_ENDPOINTS } from '@/shared/api/endpoint';

export const sendPhoneNumber = async (
  phone: string,
): Promise<VerifyResponse> => {
  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_IP}api/v1/${API_ENDPOINTS.AUTH}/${API_ENDPOINTS.VERIFY}`,
      {
        method: 'POST',
        body: JSON.stringify({ phone }),
        headers: {
          'Content-Type': 'application/json',
        },
      },
    );

    if (!response.ok) {
      if (response.status === 400) {
        const errorData = await response.json();
        throw new Error(
          errorData.message ||
            'Invalid phone number format. Please check and try again.',
        );
      }

      throw new Error('Failed to send phone number. Please try again.');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error in sendPhoneNumber:', error);
    throw error;
  }
};

export const checkVerification = async (
  unique_id: string | null,
): Promise<CheckingProps> => {
  try {
    const data = await fetchRequest<CheckingProps>(
      `${process.env.NEXT_PUBLIC_BASE_IP}api/v1/${API_ENDPOINTS.AUTH}/${API_ENDPOINTS.VERIFY}/${API_ENDPOINTS.CHECK}`,
      {
        method: 'POST',
        body: JSON.stringify({ unique_id }),
        headers: {
          'Content-Type': 'application/json',

          Accept: 'application/json',
        },
      },
    );
    return data;
  } catch (error) {
    console.error(error);
    throw error;
  }
};

export const sendRefreshToken = async (
  data: FormData,
): Promise<IRefreshToken> => {
  try {
    const response = await fetchRequest<IRefreshToken>(
      `${process.env.NEXT_PUBLIC_BASE_IP}api/v1/${API_ENDPOINTS.AUTH}/${API_ENDPOINTS.TOKEN}/${API_ENDPOINTS.REFRESH}`,
      {
        method: 'POST',
        body: data,
      },
    );
    return response;
  } catch (error) {
    console.error(error);
    throw error;
  }
};
