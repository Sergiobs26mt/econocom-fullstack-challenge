import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/**
 * AuthService: Servicio centralizado para toda la lógica de autenticación.
 * - login(): autenticación tradicional con email y contraseña
 * - initiateSso(): redirige el navegador al endpoint SSO del backend (estrategia de redirect nativo)
 * - handleSsoCallback(): intercambia el code recibido por un token
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {

  /** URL base del backend */
  private readonly apiUrl = 'http://localhost:8080/api/auth';

  constructor(private http: HttpClient) {}

  /**
   * Fase 1: Login tradicional.
   * Envía email y password al backend. Devuelve el Observable para que
   * el componente gestione éxito y error.
   */
  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, { email, password });
  }

  /**
   * Fase 2: Inicia el flujo SSO.
   * El backend responde con un 302 hacia el proveedor simulado.
   * Usamos window.location.href para dejar que el navegador siga el redirect
   * de forma nativa, evitando problemas de CORS con HttpClient.
   */
  initiateSso(): void {
    window.location.href = `${this.apiUrl}/sso`;
  }

  /**
   * Fase 2: Gestiona el callback SSO.
   * Envía el `code` recibido por la URL al backend para su validación.
   */
  handleSsoCallback(code: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/sso/callback`, {
      params: { code }
    });
  }
}
