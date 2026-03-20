import api from "./api";

export interface Submission {
  id: number;
  fileUrl: string;
  note: string | null;
  status: string;
  createdAt: string;
  task: {
    id: number;
    title: string;
    dueDate: string | null;
  };
  user?: {
    id: number;
    email: string;
    role: string;
  };
}

export interface SubmissionsResponse {
  success: boolean;
  message: string;
  data: Submission[];
}

export const submissionService = {
  submit: async (taskId: number, file: File, note?: string) => {
    const formData = new FormData();
    formData.append("taskId", taskId.toString());
    formData.append("file", file);
    if (note) formData.append("note", note);

    const response = await api.post("/submissions", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  getMySubmissions: async () => {
    const response = await api.get<SubmissionsResponse>("/submissions/me");
    return response.data;
  },

  getByTask: async (taskId: number) => {
    const response = await api.get<SubmissionsResponse>(`/submissions/task/${taskId}`);
    return response.data;
  },
};
