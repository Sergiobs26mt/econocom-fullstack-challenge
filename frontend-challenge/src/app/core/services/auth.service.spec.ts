import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  const originalLocation = window.location;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);

    // Mock window.location to capture native redirects
    delete (window as any).location;
    window.location = { href: '' } as any;
  });

  afterEach(() => {
    httpMock.verify();
  });

  afterAll(() => {
    (window as any).location = originalLocation;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('#login', () => {
    it('should send a POST request with email and password', () => {
      const email = 'test@example.com';
      const password = 'password123';
      const mockResponse = { success: true, token: 'fake-jwt-token' };

      service.login(email, password).subscribe(res => {
        expect(res).toEqual(mockResponse);
      });

      const req = httpMock.expectOne('http://localhost:8080/api/auth/login');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ email, password });
      req.flush(mockResponse);
    });
  });

  describe('#initiateSso', () => {
    it('should redirect to backend SSO URL by setting window.location.href', () => {
      service.initiateSso();
      expect(window.location.href).toBe('http://localhost:8080/api/auth/sso');
    });
  });

  describe('#handleSsoCallback', () => {
    it('should send a GET request to the callback URL with the code param', () => {
      const code = 'SIMULATED-CODE-123';
      const mockResponse = { message: 'SSO Success', token: 'sso-token' };

      service.handleSsoCallback(code).subscribe(res => {
        expect(res).toEqual(mockResponse);
      });

      const req = httpMock.expectOne(request => 
        request.url === 'http://localhost:8080/api/auth/sso/callback' && 
        request.params.get('code') === code
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);
    });
  });
});
