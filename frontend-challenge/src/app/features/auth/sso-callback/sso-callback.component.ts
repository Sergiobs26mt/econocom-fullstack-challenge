import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

/** Estado del proceso de callback SSO */
type CallbackState = 'loading' | 'success' | 'error';

/**
 * SsoCallbackComponent: Gestiona el retorno desde el proveedor SSO.
 * Flujo:
 * 1. El proveedor SSO redirige a /sso/callback?code=...
 * 2. Este componente lee el `code` de la URL
 * 3. Envía el code al backend para su validación
 * 4. Muestra el resultado al usuario en la interfaz
 */
@Component({
  selector: 'app-sso-callback',
  templateUrl: './sso-callback.component.html',
  styleUrls: ['./sso-callback.component.scss']
})
export class SsoCallbackComponent implements OnInit {

  /** Estado actual del proceso de callback */
  state: CallbackState = 'loading';

  /** Mensaje de éxito recibido del backend */
  successMessage: string | null = null;

  /** Mensaje de error para mostrar al usuario */
  errorMessage: string | null = null;

  /** Datos de autenticación recibidos (tokens, usuario) */
  authData: any = null;

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    // Lee el parámetro `code` de la query string de la URL actual
    const code = this.route.snapshot.queryParamMap.get('code');

    if (!code) {
      // Sin código: error de parámetro obligatorio
      this.state = 'error';
      this.errorMessage = 'No se recibió el código de autorización SSO. Por favor, inicia el proceso de nuevo.';
      return;
    }

    // Envía el code al backend para su validación e intercambio por tokens
    this.authService.handleSsoCallback(code).subscribe({
      next: (response) => {
        this.state = 'success';
        this.authData = response;
        this.successMessage = response.message || '¡Autenticación SSO completada con éxito!';
        console.log('SSO Callback exitoso:', response);
      },
      error: (err) => {
        this.state = 'error';
        this.errorMessage = err.error?.message || 'El código SSO no es válido o ha expirado.';
        console.error('SSO Callback error:', err);
      }
    });
  }
}
