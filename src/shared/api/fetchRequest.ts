import { sendRefreshToken } from "@/services/auth/api";
import {
  getAccessToken,
  setAccessToken,
  setRefreshToken,
} from "@/shared/lib/cookies/token";

interface FetchOptions extends RequestInit {
  headers?: Record<string, string>;
}

interface FetchError {
  status: number;
  message: string;
}

const fetchRequest = async <T>(
  url: string,
  options: FetchOptions = {},
  requiresAuth: boolean = false
): Promise<T> => {
  const accessToken = getAccessToken();

  if (requiresAuth && !accessToken) {
    throw new Error("Authorization required, but no access token found.");
  }

  const defaultHeaders: Record<string, string> = {};

  const authHeaders = accessToken
    ? { Authorization: `Bearer ${accessToken}` }
    : {};

  const headers = {
    ...defaultHeaders,
    ...authHeaders,
    ...options.headers,
  } as HeadersInit;

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      if (response.status === 401 || requiresAuth) {
        const refresh = (localStorage.getItem("refreshToken") || "").replace(
          /"/g,
          ""
        );
        const data = new FormData();
        data.append("refresh", refresh);
        const newAccessToken = await sendRefreshToken(data);
        if (newAccessToken) {
          setAccessToken(newAccessToken.access);
          setRefreshToken(newAccessToken.refresh);
          localStorage.setItem("accessToken", newAccessToken.access);
          localStorage.setItem("refreshToken", newAccessToken.refresh);
          console.log(newAccessToken.access, "access");
          console.log(newAccessToken.refresh, "refresh");
          const retryHeaders = {
            ...defaultHeaders,
            Authorization: `Bearer ${newAccessToken.access}`,
            ...options.headers,
          } as HeadersInit;

          const retryResponse = await fetch(url, {
            ...options,
            headers: retryHeaders,
          });

          if (!retryResponse.ok) {
            const errorMessage = await extractErrorMessage(retryResponse);
            throw { status: retryResponse.status, message: errorMessage };
          }

          return retryResponse.json();
        } else {
          throw { status: 401, message: "Unable to refresh access token" };
        }
      } else {
        const errorMessage = await extractErrorMessage(response);
        throw { status: response.status, message: errorMessage };
      }
    }

    return response.json();
  } catch (error: any) {
    console.error("Fetch error:", error);
    if (error.status && error.message) {
      throw error;
    } else {
      throw { status: 0, message: "Network error" };
    }
  }
};

const extractErrorMessage = async (response: Response): Promise<string> => {
  try {
    const errorData = await response.json();
    return errorData.message || "Something went wrong";
  } catch {
    return "Something went wrong";
  }
};

export default fetchRequest;
