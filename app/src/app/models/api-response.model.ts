/** Formato de todas las respuestas del backend: { success, message, body }. */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  body: T;
}
