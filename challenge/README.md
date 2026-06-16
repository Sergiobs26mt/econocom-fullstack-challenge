# Backend de Autenticación - Econocom Challenge

Backend completo de autenticación con **Login Tradicional** y **SSO Simulado** desarrollado en Java 8 + Spring Boot 2.7.

## Descripción

Este proyecto implementa un backend REST de autenticación que soporta:

1. **Fase 1 - Login Tradicional**
   - Validación de credenciales (email/password)
   - Generación de tokens JWT (access + refresh)
   - Manejo de expiración y renovación de tokens
   - CORS configurado para frontend local

2. **Fase 2 - SSO Simulado**
   - Simulación de flujo OAuth 2.0 con redirección (302)
   - Validación de código autorización
   - Emisión de tokens tras validación SSO

## Stack Tecnológico

| Componente | Versión | Propósito |
|---|---|---|
| **Java** | 1.8 | Lenguaje obligatorio |
| **Spring Boot** | 2.7.18 | Framework principal |
| **Spring Web** | 2.7.18 | Controladores REST |
| **Spring Data JPA** | 2.7.18 | Acceso a datos |
| **H2 Database** | - | BD en memoria para pruebas |
| **JJWT** | 0.11.5 | Generación/validación JWT |
| **Lombok** | - | Limpieza de boilerplate |
| **JUnit 5** | - | Testing |
| **Mockito** | - | Mocks en tests unitarios |

## Requisitos Previos

- **JDK 1.8** (Java 8)
  - Mac Silicon: Zulu/Temurin ARM64
  - Intel/Linux: OpenJDK 8
- **Maven 3.6+** (ya incluido con `mvnw`)
- **IDE** (IntelliJ, Eclipse o VS Code)

## Cómo Levantar el Backend

### Opción 1: Desde Terminal

```bash
clean spring-boot:run
```

### Opción 2: Desde IntelliJ IDEA

1. **File → Project Structure**
   - Project SDK: JDK 1.8
   - Project language level: 8

2. Abre `src/main/java/com/econocom/challenge/ChallengeApplication.java`

3. Pulsa el triángulo verde **Run** o `Ctrl+R`

### Opción 3: Compilar y ejecutar JAR

```bash
./mvnw clean package
java -jar target/challenge-0.0.1-SNAPSHOT.jar
```

El backend estará disponible en **http://localhost:8080**

## Credenciales de Prueba

| Campo | Valor |
|---|---|
| **Email** | `admin@econocom.com` |
| **Password** | `Admin1234!` |

## Endpoints Disponibles

### 1. Login Tradicional

**POST** `/api/auth/login`

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@econocom.com",
    "password": "Admin1234!"
  }'
```

**Respuesta (200 OK):**
```json
{
  "success": true,
  "message": "Login correcto",
  "tokenType": "Bearer",
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiJ9...",
  "expiresIn": 900000,
  "refreshExpiresIn": 604800000,
  "email": "admin@econocom.com"
}
```

**Errores:**
- `400 Bad Request`: Email o contraseña ausentes/inválidos
- `401 Unauthorized`: Credenciales incorrectas

---

### 2. Inicio del Flujo SSO

**GET** `/api/auth/sso`

```bash
curl -X GET http://localhost:8080/api/auth/sso -L
```

**Respuesta (302 Found):**
Redirección a:
```
http://mock-sso.local/authorize?client_id=econocom-client&redirect_uri=http://localhost:4200/sso/callback&response_type=code&state=<uuid>
```

---

### 3. Callback SSO (Validación de Código)

**GET** `/api/auth/sso/callback?code=<code>`

```bash
# Válido
curl -X GET "http://localhost:8080/api/auth/sso/callback?code=SIMULATED-SSO-CODE-2026"

# Inválido
curl -X GET "http://localhost:8080/api/auth/sso/callback?code=wrong-code"
```

**Respuesta válida (200 OK):**
```json
{
  "success": true,
  "message": "SSO validado correctamente",
  "tokenType": "Bearer",
  "accessToken": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiJ9...",
  "expiresIn": 900000,
  "refreshExpiresIn": 604800000,
  "email": "sso-user@econocom.com"
}
```

**Errores:**
- `400 Bad Request`: Code faltante o inválido

---

## Tiempos de Validez de Tokens

| Tipo | Duración |
|---|---|
| **Access Token** | 15 minutos (900,000 ms) |
| **Refresh Token** | 7 días (604,800,000 ms) |

## Estructura del Proyecto

```
src/
├── main/java/com/econocom/challenge/
│   ├── ChallengeApplication.java          # Punto de entrada
│   ├── config/
│   │   └── CorsConfig.java                # Configuración CORS global
│   ├── controllers/
│   │   └── AuthController.java            # Endpoints REST
│   ├── services/
│   │   ├── AuthenticationService.java     # Contrato de autenticación
│   │   └── JwtService.java                # Contrato JWT
│   ├── services/impl/
│   │   ├── AuthenticationServiceImpl.java # Lógica de autenticación
│   │   └── JwtServiceImpl.java            # Generación/validación JWT
│   ├── dto/
│   │   ├── LoginRequestDto.java
│   │   ├── AuthResponseDto.java
│   │   ├── TokenRefreshRequestDto.java
│   │   ├── TokenValidationResponseDto.java
│   │   └── ErrorResponseDto.java
│   ├── security/
│   │   ├── InvalidCredentialsException.java
│   │   └── InvalidTokenException.java
│   └── repositories/                      # Para futuras entidades JPA
├── test/java/com/econocom/challenge/
│   ├── services/
│   │   └── AuthenticationServiceTest.java # Tests del servicio
│   └── controllers/
│       └── AuthControllerTest.java        # Tests del controlador
└── resources/
    └── application.yaml                   # Configuración Spring Boot
```

## Tests Unitarios

Ejecutar todos los tests:

```bash
./mvnw test
```

Ejecutar un test específico:

```bash
./mvnw test -Dtest=AuthenticationServiceTest
./mvnw test -Dtest=AuthControllerTest
```

**Cobertura:**
-  Login con credenciales válidas
-  Login con credenciales inválidas
-   Validación de email/password ausentes
-   Refresh de token
-  Validación de tokens (access/refresh)
-  SSO redirect (302)
-  SSO callback sin code
-  SSO callback con code inválido
-  SSO callback con code válido

## CORS Configurado

El backend permite peticiones desde:

```
Origin: http://localhost:4200
Methods: GET, POST, OPTIONS
Headers: *
Credentials: true
```

Para modificar, editar `src/main/java/com/econocom/challenge/config/CorsConfig.java`

##  Herramientas de Testing

### Postman / Insomnia

Importar desde estos ejemplos:

```json
{
  "collection": {
    "requests": [
      {
        "name": "Login",
        "method": "POST",
        "url": "http://localhost:8080/api/auth/login",
        "body": {
          "email": "admin@econocom.com",
          "password": "Admin1234!"
        }
      },
      {
        "name": "SSO Start",
        "method": "GET",
        "url": "http://localhost:8080/api/auth/sso"
      },
      {
        "name": "SSO Callback",
        "method": "GET",
        "url": "http://localhost:8080/api/auth/sso/callback?code=SIMULATED-SSO-CODE-2026"
      }
    ]
  }
}
```

### cURL (CLI)

Todos los ejemplos de endpoints arriba usan `curl`.

## Notas de Desarrollo

### Usuarios Hardcodeados (Fase 1)

Las credenciales están configuradas directamente en `AuthenticationService`:

```java
private static final String HARDCODED_EMAIL = "admin@econocom.com";
private static final String HARDCODED_PASSWORD = "Admin1234!";
```

Para usar una base de datos real en futuras fases:
1. Crear entidad `User` con JPA
2. Usar `UserRepository` en lugar de validación hardcodeada
3. Usar `BCryptPasswordEncoder` para hashes

### Token SSO Simulado

El código válido es: `SIMULATED-SSO-CODE-2026`

Para usar un proveedor SSO real (Google, Okta, etc.):
1. Registrar la aplicación en el proveedor
2. Reemplazar la lógica de `ssoCallback()` con llamadas reales
3. Usar `RestTemplate` o `WebClient` para intercambiar código por token

## Troubleshooting

### "Java version 1.8 not found"
```bash
# Instalar JDK 8
brew install openjdk@8  # Mac
# O descargar desde: https://adoptium.net/
```

### "CORS error en el frontend"
- Verificar que el frontend está en `http://localhost:4200`
- Revisar `CorsConfig.java` y que `/api/**` está permitido

### "Token expirado"
- Access Token dura 15 min, usar Refresh Token para renovar
- Refresh Token dura 7 días

### Tests fallan
```bash
./mvnw clean test -X  # Debug mode
```

## Build & Deploy

### Generar JAR empaquetado

```bash
./mvnw clean package
```

Genera: `target/challenge-0.0.1-SNAPSHOT.jar`

### Docker (opcional, no incluido)

```dockerfile
FROM adoptopenjdk:8-jre-hotspot
COPY target/challenge-0.0.1-SNAPSHOT.jar app.jar
ENTRYPOINT ["java","-jar","app.jar"]
```

## Licencia

Proyecto desarrollado para evaluación técnica - Econocom Challenge.

## Autor

Desarrollado con Spring Boot 2.7.18 + Java 8

---

**Última actualización:** Junio 2026
