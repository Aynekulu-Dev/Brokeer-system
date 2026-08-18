import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { AuthUser } from '../../libs/types/auth.types';

export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  const req = ctx.switchToHttp().getRequest();
  return req.user as AuthUser;
});
