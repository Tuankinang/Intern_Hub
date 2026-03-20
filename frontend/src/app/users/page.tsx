"use client";

import { useState, useEffect } from "react";
import { Users, UserPlus, Search, Shield, Calendar, Trash2, Filter, AlertCircle } from "lucide-react";
import { userService, User } from "@/services/userService";
import { Card } from "@/components/ui/Card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { UserModal } from "@/components/admin/UserModal";

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await userService.getAll();
      setUsers(res.data);
    } catch (error) {
      console.error("Failed to fetch users", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (data: any) => {
    try {
      await userService.create(data);
      fetchUsers();
      setIsModalOpen(false);
    } catch (error) {
      console.error("Create user error", error);
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (confirm("Bạn có chắc chắn muốn xóa người dùng này? Thao tác này không thể hoàn tác.")) {
      try {
        await userService.delete(id);
        fetchUsers();
      } catch (error) {
        console.error("Delete user error", error);
      }
    }
  };

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
            <Users className="text-indigo-600" size={32} />
            Quản trị người dùng
          </h1>
          <p className="text-gray-500 mt-1 font-medium italic">
            Quản lý toàn bộ Mentor, Intern và quản trị viên trong hệ thống
          </p>
        </div>
        <Button 
          onClick={() => setIsModalOpen(true)}
          icon={UserPlus}
          className="bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-100"
        >
          Thêm người dùng
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card className="p-1 overflow-hidden border-gray-100 shadow-sm transition-all hover:shadow-md">
          <div className="p-5 border-b border-gray-50 bg-gray-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Shield size={20} className="text-indigo-500" />
              Danh sách tài khoản
              <span className="text-xs font-medium bg-white text-indigo-500 px-2.5 py-1 rounded-full border border-indigo-100 ml-2">
                {users.length} thành viên
              </span>
            </h2>
            <div className="relative group min-w-[300px]">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
              <Input 
                placeholder="Tìm theo email hoặc vai trò..." 
                className="pl-11 pr-4 py-2.5 bg-white border-gray-200 focus:bg-white focus:ring-2 focus:ring-indigo-500/10 transition-all rounded-2xl w-full"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="overflow-x-auto min-h-[400px]">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
              </div>
            ) : filteredUsers.length > 0 ? (
              <Table>
                <THead>
                  <TR className="bg-white border-b border-gray-50">
                    <TH>Người dùng</TH>
                    <TH className="text-center">Vai trò</TH>
                    <TH className="text-center">Ngày tạo</TH>
                    <TH className="text-right">Thao tác</TH>
                  </TR>
                </THead>
                <TBody>
                  {filteredUsers.map((user) => (
                    <TR key={user.id} className="group hover:bg-indigo-50/30 transition-all duration-200">
                      <TD>
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm shadow-sm transition-transform group-hover:scale-110 ${
                            user.role === 'ADMIN' ? 'bg-indigo-100 text-indigo-600' :
                            user.role === 'MENTOR' ? 'bg-purple-100 text-purple-600' :
                            'bg-blue-100 text-blue-600'
                          }`}>
                            {user.email.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-gray-900 text-sm">{user.email}</div>
                            <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                              ID: #{user.id}
                            </div>
                          </div>
                        </div>
                      </TD>
                      <TD className="text-center">
                        <Badge variant={
                          user.role === 'ADMIN' ? 'success' :
                          user.role === 'MENTOR' ? 'warning' : 'info'
                        } className="px-3 py-1 font-bold tracking-wider">
                          {user.role}
                        </Badge>
                      </TD>
                      <TD className="text-center">
                        <div className="text-xs font-semibold text-gray-600 flex items-center justify-center gap-2">
                          <Calendar size={14} className="text-gray-300" />
                          {new Date(user.createdAt).toLocaleDateString('vi-VN')}
                        </div>
                      </TD>
                      <TD className="text-right">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200">
                          <button 
                            onClick={() => handleDeleteUser(user.id)}
                            className="p-2.5 hover:bg-red-50 text-red-500 rounded-xl transition-colors shadow-sm hover:shadow-red-100 border border-transparent hover:border-red-100"
                            title="Xóa người dùng"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            ) : (
              <div className="flex flex-col items-center justify-center h-96 text-gray-400 space-y-4">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center">
                  <AlertCircle size={40} className="text-gray-200" />
                </div>
                <div className="space-y-1 text-center">
                  <p className="font-bold text-gray-600">Không tìm thấy người dùng</p>
                  <p className="text-sm">Hãy thử tìm kiếm với từ khóa khác</p>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>

      <UserModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateUser}
      />
    </div>
  );
}
