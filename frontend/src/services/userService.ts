import api from "./api";

export interface User {
  id: number;
  email: string;
  role: "ADMIN" | "MENTOR" | "INTERN";
  createdAt: string;
}

export interface UsersResponse {
  success: boolean;
  message: string;
  data: User[];
}

export interface UserResponse {
  success: boolean;
  message: string;
  data: User;
}

export const userService = {
  getAll: async () => {
    const response = await api.get<UsersResponse>("/users");
    return response.data;
  },

  create: async (data: any) => {
    const response = await api.post<UserResponse>("/users", data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await api.delete<{ success: boolean; message: string }>(`/users/${id}`);
    return response.data;
  },
};
