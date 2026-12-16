export class ApiResponse {
  constructor(statusCode, data = null, message = 'Success', meta = undefined) {
    this.success = statusCode < 400;
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
    if (meta !== undefined) {
      this.meta = meta;
    }
  }

  static ok(res, data = null, message = 'Success', meta = undefined) {
    return res.status(200).json(new ApiResponse(200, data, message, meta));
  }

  static created(res, data = null, message = 'Created', meta = undefined) {
    return res.status(201).json(new ApiResponse(201, data, message, meta));
  }
}
