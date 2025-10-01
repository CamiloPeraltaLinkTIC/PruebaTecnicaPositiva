// lib/msw-handlers.ts
import { http, HttpResponse } from 'msw';
import { mockApiHandlers } from './mock-api';

export const handlers = [
  // POST /users/login
  http.post('/users/login', async ({ request }) => {
    try {
      const { email, password } = await request.json() as { email: string; password: string };
      const result = await mockApiHandlers.login(email, password);
      return HttpResponse.json(result);
    } catch (error: any) {
      return HttpResponse.json(
        { error: error.message },
        { status: 401 }
      );
    }
  }),

  // POST /users/refresh
  http.post('/users/refresh', async ({ request }) => {
    try {
      const { refreshToken } = await request.json() as { refreshToken: string };
      const result = await mockApiHandlers.refresh(refreshToken);
      return HttpResponse.json(result);
    } catch (error: any) {
      return HttpResponse.json(
        { error: error.message },
        { status: 401 }
      );
    }
  }),

  // GET /users/me
  http.get('/users/me', async ({ request }) => {
    try {
      const authHeader = request.headers.get('Authorization');
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new Error('Token de acceso requerido');
      }
      
      const accessToken = authHeader.substring(7);
      const result = await mockApiHandlers.getMe(accessToken);
      return HttpResponse.json(result);
    } catch (error: any) {
      return HttpResponse.json(
        { error: error.message },
        { status: 401 }
      );
    }
  }),

  // PUT /users/me
  http.put('/users/me', async ({ request }) => {
    try {
      const authHeader = request.headers.get('Authorization');
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        throw new Error('Token de acceso requerido');
      }
      
      const accessToken = authHeader.substring(7);
      const updates = await request.json() as { name: string };
      const result = await mockApiHandlers.updateMe(accessToken, updates);
      return HttpResponse.json(result);
    } catch (error: any) {
      return HttpResponse.json(
        { error: error.message },
        { status: 401 }
      );
    }
  }),
];
