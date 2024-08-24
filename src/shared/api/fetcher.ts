import fetchRequest from "./fetchRequest";

export const fetcher = async (url: string) => {
  const requiresAuth = true;

  return await fetchRequest(url, { method: "GET" }, requiresAuth);
};
