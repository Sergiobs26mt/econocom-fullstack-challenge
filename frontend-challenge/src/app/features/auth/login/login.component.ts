import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

/**
 * LoginComponent: Organismo principal de la página de login.
 * Gestiona el formulario reactivo con validaciones, el toggle de contraseña,
 * la llamada al backend y la presentación de errores en la interfaz.
 */
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  /** Formulario reactivo con validaciones de email y contraseña */
  loginForm!: FormGroup;

  /** Controla la visibilidad del campo contraseña */
  hidePassword = true;

  /** Mensaje de error recibido del backend (ej: credenciales inválidas) */
  errorMessage: string | null = null;

  /** Indica si hay una petición en curso para deshabilitar el botón */
  isLoading = false;

  /** Mensaje de éxito tras login correcto */
  successMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    // Inicializa el formulario con sus validaciones
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  /** Getter de conveniencia para acceder a los controles del formulario en la plantilla */
  get emailControl() { return this.loginForm.get('email'); }
  get passwordControl() { return this.loginForm.get('password'); }

  /**
   * Gestiona el envío del formulario de login tradicional.
   * Solo se ejecuta si el formulario es válido.
   */
  onSubmit(): void {
    if (this.loginForm.invalid) return;

    this.isLoading = true;
    this.errorMessage = null;
    this.successMessage = null;

    const { email, password } = this.loginForm.value;

    this.authService.login(email, password).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.successMessage = '¡Inicio de sesión exitoso!';
        console.log('Login exitoso:', response);
      },
      error: (err) => {
        this.isLoading = false;
        // Muestra el mensaje de error del backend o uno genérico
        if (err.status === 401) {
          this.errorMessage = err.error?.message || 'Credenciales inválidas. Por favor, inténtalo de nuevo.';
        } else {
          this.errorMessage = 'Ha ocurrido un error. Por favor, inténtalo más tarde.';
        }
      }
    });
  }

  /**
   * Inicia el flujo SSO redirigiendo el navegador al endpoint del backend.
   * El backend devuelve un 302 al proveedor SSO simulado.
   */
  onSsoLogin(): void {
    this.authService.initiateSso();
  }

  /** Alterna la visibilidad del campo contraseña */
  togglePasswordVisibility(): void {
    this.hidePassword = !this.hidePassword;
  }
}
