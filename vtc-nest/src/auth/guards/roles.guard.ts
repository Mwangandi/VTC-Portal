import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common'
import { Reflector } from '@nestjs/core'

export const ROLES_KEY = 'roles'

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required: string[] = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ])
    if (!required || required.length === 0) return true

    const { user } = context.switchToHttp().getRequest()
    const userRoles: string[] = user?.roles ?? []

    // System Manager is a super-admin — passes all role checks
    if (userRoles.includes('System Manager')) return true

    const hasRole = required.some((r) => userRoles.includes(r))
    if (!hasRole) throw new ForbiddenException('Insufficient role')
    return true
  }
}
