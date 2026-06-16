import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { of, throwError } from 'rxjs';

import { SsoCallbackComponent } from './sso-callback.component';
import { AuthService } from '../../../core/services/auth.service';

describe('SsoCallbackComponent', () => {
  let component: SsoCallbackComponent;
  let fixture: ComponentFixture<SsoCallbackComponent>;
  let authServiceSpy: jest.Mocked<AuthService>;
  let queryParamMapGetSpy: jest.Mock;

  beforeEach(async () => {
    const authSpy = {
      handleSsoCallback: jest.fn()
    } as unknown as jest.Mocked<AuthService>;

    queryParamMapGetSpy = jest.fn();

    await TestBed.configureTestingModule({
      declarations: [SsoCallbackComponent],
      imports: [MatProgressSpinnerModule, MatIconModule],
      providers: [
        { provide: AuthService, useValue: authSpy },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: {
                get: queryParamMapGetSpy
              }
            }
          }
        }
      ]
    }).compileComponents();

    authServiceSpy = TestBed.inject(AuthService) as jest.Mocked<AuthService>;
  });

  const createComponent = () => {
    fixture = TestBed.createComponent(SsoCallbackComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  it('should create', () => {
    queryParamMapGetSpy.mockReturnValue(null);
    createComponent();
    expect(component).toBeTruthy();
  });

  describe('Without code param', () => {
    it('should set error state and message when code parameter is missing', () => {
      queryParamMapGetSpy.mockReturnValue(null);
      createComponent();

      expect(component.state).toBe('error');
      expect(component.errorMessage).toBe('No se recibió el código de autorización SSO. Por favor, inicia el proceso de nuevo.');
      expect(authServiceSpy.handleSsoCallback).not.toHaveBeenCalled();
    });
  });

  describe('With code param', () => {
    const mockCode = 'SIMULATED-CODE-XYZ';

    it('should call handleSsoCallback and set success state when backend returns success', () => {
      queryParamMapGetSpy.mockReturnValue(mockCode);
      const mockSuccessResponse = { message: '¡Autenticación SSO completada con éxito!', user: { id: 1 } };
      authServiceSpy.handleSsoCallback.mockReturnValue(of(mockSuccessResponse));

      createComponent();

      expect(authServiceSpy.handleSsoCallback).toHaveBeenCalledWith(mockCode);
      expect(component.state).toBe('success');
      expect(component.authData).toEqual(mockSuccessResponse);
      expect(component.successMessage).toBe('¡Autenticación SSO completada con éxito!');
      expect(component.errorMessage).toBeNull();
    });

    it('should call handleSsoCallback and set error state when backend returns error', () => {
      queryParamMapGetSpy.mockReturnValue(mockCode);
      const mockErrorResponse = { error: { message: 'El código SSO no es válido o ha expirado.' } };
      authServiceSpy.handleSsoCallback.mockReturnValue(throwError(() => mockErrorResponse));

      createComponent();

      expect(authServiceSpy.handleSsoCallback).toHaveBeenCalledWith(mockCode);
      expect(component.state).toBe('error');
      expect(component.errorMessage).toBe('El código SSO no es válido o ha expirado.');
      expect(component.successMessage).toBeNull();
    });

    it('should show fallback error message when backend returns error without message', () => {
      queryParamMapGetSpy.mockReturnValue(mockCode);
      authServiceSpy.handleSsoCallback.mockReturnValue(throwError(() => new Error('Server error')));

      createComponent();

      expect(component.state).toBe('error');
      expect(component.errorMessage).toBe('El código SSO no es válido o ha expirado.');
    });
  });
});
