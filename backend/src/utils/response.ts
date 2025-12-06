export interface ResponseType<T = any> {
  success: boolean;
  message: string;
  errors: any;
  data: T;
}

export function successResponse<T>(message: string, data: T): ResponseType<T> {
  return {
    success: true,
    message,
    errors: null,
    data,
  };
}

export function errorResponse(
  message: string,
  errors: any = null
): ResponseType<null> {
  return {
    success: false,
    message,
    errors,
    data: null,
  };
}
