import { getReceivedComments, getSentComments } from "@/services/comments/api";
import {
  IReceivedComments,
  ISentComments,
} from "@/services/comments/interfaces";
import { create } from "zustand";

interface CommentState {
  getReceivedComments: (
    page: string,
    limit: string
  ) => Promise<IReceivedComments>;
  getSentComments: () => Promise<ISentComments[]>;
}

const useCommentStore = create<CommentState>((set) => ({
  getReceivedComments: async (
    page: string,
    limit: string
  ): Promise<IReceivedComments> => {
    try {
      const data = await getReceivedComments(page, limit);
      return data;
    } catch (error) {
      console.error("Error fetching received comments:", error);
      throw error;
    }
  },
  getSentComments: async (): Promise<ISentComments[]> => {
    try {
      const data = await getSentComments();
      return data;
    } catch (error) {
      console.error("Error fetching sent comments:", error);
      throw error;
    }
  },
}));

export default useCommentStore;
