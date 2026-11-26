import {
  HttpException,
  InternalServerErrorException,
  type Logger,
} from '@nestjs/common';

// Nest exceptions (404, 400, …) pass through; anything else is logged and becomes a 500.
export const toHttpException = (
  error: unknown,
  message: string,
  logger?: Logger,
): HttpException => {
  if (error instanceof HttpException) return error;
  logger?.error(message, error instanceof Error ? error.stack : String(error));
  return new InternalServerErrorException(message);
};
