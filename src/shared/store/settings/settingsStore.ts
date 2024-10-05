import {
  createComment,
  getReceivedComments,
  getSentComments,
} from '@/services/comments/api';
import {
  ICreateComment,
  IReceivedComments,
  ISentComments,
} from '@/services/comments/interfaces';
import { getLogo } from '@/services/settings/api';
import { Ilogo } from '@/services/settings/interfaces';
import { create } from 'zustand';

interface CommentState {
  getLogo: (theme: string) => Promise<Ilogo>;
}

const useSettingsStore = create<CommentState>((set) => ({
  getLogo: async (theme: string): Promise<Ilogo> => {
    try {
      const response = await getLogo(theme);
      return response;
    } catch (error) {
      console.error('Error fetching logo', error);
      throw error;
    }
  },
}));

export default useSettingsStore;
