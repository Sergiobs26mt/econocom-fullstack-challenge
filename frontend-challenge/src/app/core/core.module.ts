import { NgModule, Optional, SkipSelf } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';

/**
 * CoreModule: Módulo singleton que se importa UNA SOLA VEZ en AppModule.
 * Provee servicios globales como AuthService y configura HttpClient.
 * Guard `throwIfAlreadyLoaded` previene importaciones duplicadas.
 */
@NgModule({
  imports: [
    CommonModule,
    HttpClientModule,
  ],
  exports: [
    HttpClientModule,
  ]
})
export class CoreModule {
  constructor(@Optional() @SkipSelf() parentModule: CoreModule) {
    if (parentModule) {
      throw new Error('CoreModule ya está cargado. Impórtalo solo en AppModule.');
    }
  }
}
