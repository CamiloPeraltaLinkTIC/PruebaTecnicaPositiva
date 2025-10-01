// lib/jwt.ts
import { jwtDecode } from "jwt-decode";

export interface DecodedToken {
  sub: string;
  email: string;
  exp: number;
  iat: number;
}

export function decodeToken(token: string): DecodedToken | null {
  try {
    return jwtDecode<DecodedToken>(token);
  } catch {
    return null;
  }
}
