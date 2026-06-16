import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { LoginComponent } from './features/auth/login/login.component';
import { SsoCallbackComponent } from './features/auth/sso-callback/sso-callback.component';

/**
 * Rutas de la aplicación:
 * '' → LoginComponent (ruta raíz, página de login)
 * 'sso/callback' → SsoCallbackComponent (retorno del proveedor SSO)
 * '**' → redirige al login (404 catch-all)
 */
const routes: Routes = [
  {
    path: '',
    component: LoginComponent,
    pathMatch: 'full'
  },
  {
    path: 'sso/callback',
    component: SsoCallbackComponent
  },
  {
    path: '**',
    redirectTo: ''
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
