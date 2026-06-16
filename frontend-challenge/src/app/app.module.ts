import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

// Módulo Core: provee HttpClient y AuthService (singleton)
import { CoreModule } from './core/core.module';

// Módulo de Features: componentes de autenticación (Login, SsoCallback)
import { AuthModule } from './features/auth/auth.module';

/**
 * AppModule: Módulo raíz de la aplicación.
 * Importa CoreModule (una sola vez) y AuthModule con los componentes de login.
 */
@NgModule({
  declarations: [
    AppComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    CoreModule,    // Singleton: HttpClient + AuthService
    AuthModule,    // Login + SsoCallback components
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
