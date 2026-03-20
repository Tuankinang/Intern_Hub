export class BaseResponse {
  static success(data: any = null, message: string = 'Thành công', statusCode: number = 200) {
    return {
      success: true,
      message,
      data,
    };
  }

  static error(message: string = 'Đã có lỗi xảy ra', statusCode: number = 400) {
    return {
      success: false,
      message,
    };
  }
}
