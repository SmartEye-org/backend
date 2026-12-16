import { ArgumentsHost, HttpStatus } from '@nestjs/common';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from '../../../domain/errors/domain.error';
import { HttpExceptionFilter } from './http-exception.filter';

describe('HttpExceptionFilter', () => {
  const filter = new HttpExceptionFilter();

  const createHost = () => {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const response = { status };
    const request = { method: 'GET', url: '/api/v1/test' };
    const host = {
      switchToHttp: () => ({
        getResponse: () => response,
        getRequest: () => request,
      }),
    } as unknown as ArgumentsHost;
    return { host, status, json };
  };

  it.each([
    [new NotFoundError('missing'), HttpStatus.NOT_FOUND],
    [new ConflictError('duplicate'), HttpStatus.CONFLICT],
    [new UnauthorizedError('unauth'), HttpStatus.UNAUTHORIZED],
    [new ForbiddenError('forbidden'), HttpStatus.FORBIDDEN],
    [new ValidationError('invalid'), HttpStatus.BAD_REQUEST],
  ])('maps %p to HTTP status %i', (error, expectedStatus) => {
    const { host, status } = createHost();
    filter.catch(error, host);
    expect(status).toHaveBeenCalledWith(expectedStatus);
  });
});
