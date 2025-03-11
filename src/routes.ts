// ** Array of public routes for non-logged in users ** //
export const publicRoutues = [
    "/",
    "/about",
    "/technologies",
    "/login",
    "/signup",
    "/tos",
    "/en/privacy-policy",
    "/pt/privacy-policy",
]

export const protectedRoutePrefixes = [
    '/dashboard',
    '/connect',
    '/profile',    
 ];
  
export const authRoutes = [
    '/login',
    '/signup'
]

export const apiPrefix = "/api/auth/";

export const DEFAULT_LOGIN_REDIRECT = "/dashboard";