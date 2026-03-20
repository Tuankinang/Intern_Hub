import { CommentRepository } from '../repositories/commentRepository';

const commentRepo = new CommentRepository();

export class CommentService {
  async addComment(content: string, taskId: number, userId: number, internId: number) {
    return commentRepo.create({ content, taskId, userId, internId });
  }

  async getCommentsByTask(taskId: number, internId?: number) {
    return commentRepo.findByTaskId(taskId, internId);
  }
}
