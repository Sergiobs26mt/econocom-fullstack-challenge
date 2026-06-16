import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

// Angular Material Modules
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

// Components
import { LoginComponent } from './login/login.component';
import { SsoCallbackComponent } from './sso-callback/sso-callback.component';

/**
 * AuthModule: Agrupa todos los componentes relacionados con autenticación.
 * Importa los módulos de Angular Material necesarios para el formulario de login.
 */
@NgModule({
  declarations: [
    LoginComponent,
    SsoCallbackComponent,
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ]
})
export class AuthModule { }
