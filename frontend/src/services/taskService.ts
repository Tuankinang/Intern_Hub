import api from "./api";

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: string;
  dueDate: string | null;
  createdAt: string;
  submissions?: {
    id: number;
    status: string;
    createdAt: string;
  }[];
  _count?: {
    submissions: number;
  };
}

export interface TasksResponse {
  success: boolean;
  message: string;
  data: any; // Trả về array hoặc object tùy context, để any cho linh hoạt
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const taskService = {
  getTasks: async (params?: { page?: number; limit?: number; search?: string; status?: string }) => {
    const response = await api.get<TasksResponse>("/tasks", { params });
    return response.data;
  },

  createTask: async (data: any) => {
    const response = await api.post("/tasks", data);
    return response.data;
  },

  updateTask: async (id: number, data: any) => {
    const response = await api.put(`/tasks/${id}`, data);
    return response.data;
  },

  deleteTask: async (id: number) => {
    const response = await api.delete(`/tasks/${id}`);
    return response.data;
  },

  // Phương thức nạp dữ liệu phía Server với Fetch Cache
  getTasksServer: async (token?: string, params?: { limit?: number }) => {
    const limit = params?.limit || 10;
    // Ưu tiên dùng INTERNAL_API_URL cho Server-side fetch (Docker network)
    const apiUrl = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
    const url = `${apiUrl}/tasks?limit=${limit}`;
    
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };
    
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      headers,
      cache: "no-store", // Tắt bộ đệm để dữ liệu luôn phản ánh theo thời gian thực
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch tasks on server: ${response.status}`);
    }
    
    return response.json() as Promise<TasksResponse>;
  },
};
