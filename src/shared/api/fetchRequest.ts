import { sendRefreshToken } from "@/services/auth/api";
import { getAccessToken, setAccessToken } from "@/shared/lib/cookies/token";

interface FetchOptions extends RequestInit {
  headers?: Record<string, string>;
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
      if (response.status === 401 && requiresAuth) {
        const newAccessToken = await sendRefreshToken(accessToken);
        if (newAccessToken) {
          const retryHeaders = {
            ...defaultHeaders,
            Authorization: `Bearer ${newAccessToken}`,
            ...options.headers,
          } as HeadersInit;

          const retryResponse = await fetch(url, {
            ...options,
            headers: retryHeaders,
          });

          if (!retryResponse.ok) {
            throw new Error("Failed to fetch after refreshing access token");
          }

          return retryResponse.json();
        } else {
          throw new Error("Unable to refresh access token");
        }
      } else {
        let errorMessage = "Something went wrong";
        try {
          const error = await response.json();
          errorMessage = error.message || errorMessage;
        } catch (e) {}
        throw new Error(errorMessage);
      }
    }

    return response.json();
  } catch (error) {
    console.error("Fetch error:", error);
    throw new Error("Network error");
  }
};

export default fetchRequest;
