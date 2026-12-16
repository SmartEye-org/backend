import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import {
  ConflictError,
  DomainError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from '../../../domain/errors/domain.error';
import { ApiErrorResponseDto } from '../dto/common/api-error-response.dto';

interface HttpExceptionResponse {
  statusCode?: number;
  message?: string | string[];
  error?: string;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let error: string | undefined;
    let errors: string[] | undefined;

    if (exception instanceof DomainError) {
      status = this.mapDomainErrorToStatus(exception);
      message = exception.message;
      error = exception.code;
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();

      const rawResponse = exception.getResponse();
      const exceptionResponse = rawResponse as HttpExceptionResponse;

      if (typeof exceptionResponse.message === 'string') {
        message = exceptionResponse.message;
      }

      if (Array.isArray(exceptionResponse.message)) {
        errors = exceptionResponse.message;
        message = 'Validation failed';
      }

      if (exceptionResponse.error) {
        error = exceptionResponse.error;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
      error = exception.name;
    }

    this.logger.error(
      `${request.method} ${request.url} - Status: ${status} - Error: ${message}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    const errorResponse = new ApiErrorResponseDto(
      message,
      status,
      error,
      errors,
      request.url,
    );

    return response.status(status).json(errorResponse);
  }

  private mapDomainErrorToStatus(error: DomainError): HttpStatus {
    if (error instanceof NotFoundError) return HttpStatus.NOT_FOUND;
    if (error instanceof ConflictError) return HttpStatus.CONFLICT;
    if (error instanceof UnauthorizedError) return HttpStatus.UNAUTHORIZED;
    if (error instanceof ForbiddenError) return HttpStatus.FORBIDDEN;
    if (error instanceof ValidationError) return HttpStatus.BAD_REQUEST;
    return HttpStatus.INTERNAL_SERVER_ERROR;
  }
}
