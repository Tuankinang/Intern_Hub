import api from "./api";

export interface Comment {
  id: number;
  content: string;
  createdAt: string;
  user: {
    id: number;
    email: string;
    role: string;
  };
}

export interface CommentsResponse {
  success: boolean;
  message: string;
  data: Comment[];
}

export const commentService = {
  getCommentsByTask: async (taskId: number, internId?: number) => {
    const url = internId 
      ? `/comments/task/${taskId}?internId=${internId}`
      : `/comments/task/${taskId}`;
    const response = await api.get<CommentsResponse>(url);
    return response.data;
  },

  addComment: async (taskId: number, content: string, internId: number) => {
    const response = await api.post("/comments", { taskId, content, internId });
    return response.data;
  },
};
