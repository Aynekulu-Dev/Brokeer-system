import { Role } from '../constants/roles.constant';

// Shape stored inside the JWT and returned by JwtStrategy.validate()
export type JwtPayload = { sub: string; role: Role; storeName: string };

// Shape attached to req.user and read by @CurrentUser()
export type AuthUser = { userId: string; role: Role; storeName: string };
