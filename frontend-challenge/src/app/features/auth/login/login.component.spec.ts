import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { of, throwError } from 'rxjs';

import { LoginComponent } from './login.component';
import { AuthService } from '../../../core/services/auth.service';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authServiceSpy: jest.Mocked<AuthService>;

  beforeEach(async () => {
    const spy = {
      login: jest.fn(),
      initiateSso: jest.fn()
    } as unknown as jest.Mocked<AuthService>;

    await TestBed.configureTestingModule({
      declarations: [LoginComponent],
      imports: [
        ReactiveFormsModule,
        NoopAnimationsModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatProgressSpinnerModule
      ],
      providers: [
        { provide: AuthService, useValue: spy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    authServiceSpy = TestBed.inject(AuthService) as jest.Mocked<AuthService>;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Form Validation', () => {
    it('should initialize the form with empty values', () => {
      expect(component.loginForm).toBeDefined();
      expect(component.emailControl?.value).toBe('');
      expect(component.passwordControl?.value).toBe('');
    });

    it('should mark form as invalid if fields are empty', () => {
      expect(component.loginForm.invalid).toBe(true);
    });

    it('should validate email format correctly', () => {
      const email = component.emailControl;
      email?.setValue('invalid-email-format');
      expect(email?.hasError('email')).toBe(true);

      email?.setValue('valid@example.com');
      expect(email?.hasError('email')).toBe(false);
    });

    it('should require email and password fields', () => {
      const email = component.emailControl;
      const password = component.passwordControl;

      email?.setValue('');
      password?.setValue('');
      expect(email?.hasError('required')).toBe(true);
      expect(password?.hasError('required')).toBe(true);
    });
  });

  describe('Password Visibility', () => {
    it('should toggle hidePassword value', () => {
      expect(component.hidePassword).toBe(true);
      component.togglePasswordVisibility();
      expect(component.hidePassword).toBe(false);
      component.togglePasswordVisibility();
      expect(component.hidePassword).toBe(true);
    });
  });

  describe('SSO Login', () => {
    it('should call initiateSso on AuthService', () => {
      component.onSsoLogin();
      expect(authServiceSpy.initiateSso).toHaveBeenCalled();
    });
  });

  describe('onSubmit', () => {
    it('should not perform login submission if form is invalid', () => {
      component.onSubmit();
      expect(authServiceSpy.login).not.toHaveBeenCalled();
    });

    it('should call authService.login and set success message on successful response', () => {
      const mockResponse = { message: 'Success', token: 'some-token' };
      authServiceSpy.login.mockReturnValue(of(mockResponse));

      component.loginForm.patchValue({
        email: 'admin@econocom.com',
        password: 'Admin1234!'
      });

      component.onSubmit();

      expect(component.isLoading).toBe(false);
      expect(component.successMessage).toBe('¡Inicio de sesión exitoso!');
      expect(component.errorMessage).toBeNull();
      expect(authServiceSpy.login).toHaveBeenCalledWith('admin@econocom.com', 'Admin1234!');
    });

    it('should set authorization error message when backend returns 401', () => {
      const mockError = { status: 401, error: { message: 'Credenciales inválidas' } };
      authServiceSpy.login.mockReturnValue(throwError(() => mockError));

      component.loginForm.patchValue({
        email: 'invalid@example.com',
        password: 'WrongPassword'
      });

      component.onSubmit();

      expect(component.isLoading).toBe(false);
      expect(component.errorMessage).toBe('Credenciales inválidas');
      expect(component.successMessage).toBeNull();
    });

    it('should set generic error message when backend returns status other than 401', () => {
      const mockError = { status: 500 };
      authServiceSpy.login.mockReturnValue(throwError(() => mockError));

      component.loginForm.patchValue({
        email: 'admin@econocom.com',
        password: 'Admin1234!'
      });

      component.onSubmit();

      expect(component.isLoading).toBe(false);
      expect(component.errorMessage).toBe('Ha ocurrido un error. Por favor, inténtalo más tarde.');
      expect(component.successMessage).toBeNull();
    });
  });
});
