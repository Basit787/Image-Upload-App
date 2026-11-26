import {
  BadRequestException,
  ValidationPipe,
  type ValidationError,
} from '@nestjs/common';

const firstMessage = (errors: ValidationError[]): string | undefined => {
  for (const error of errors) {
    const message = Object.values(error.constraints ?? {})[0];
    if (message) return message;
    const nested = firstMessage(error.children ?? []);
    if (nested) return nested;
  }
  return undefined;
};

// The client shows `message` as-is, so reject with one string instead of Nest's array.
export const createValidationPipe = () =>
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (errors) =>
      new BadRequestException(firstMessage(errors) ?? 'Invalid request'),
  });
