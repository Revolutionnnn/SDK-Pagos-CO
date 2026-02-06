# Contribuir a SDK Pagos Colombia

¡Gracias por tu interés en contribuir! 🇨🇴

## 🚀 Cómo empezar

1. **Fork** el repositorio
2. **Clona** tu fork: `git clone https://github.com/tu-usuario/sdk-pagos-colombia.git`
3. **Instala** dependencias: `npm install`
4. **Crea** una rama: `git checkout -b feat/mi-feature`
5. **Desarrolla** tu cambio
6. **Testea**: `npm test`
7. **Commit**: `git commit -m "feat: agregar soporte para X"`
8. **Push**: `git push origin feat/mi-feature`
9. **Pull Request** 🎉

## 📐 Estructura de un adaptador de pasarela

Cada pasarela sigue esta estructura:

```
src/gateways/mi-pasarela/
├── mi-pasarela.gateway.ts    # Clase que extiende BaseGateway
├── mi-pasarela.types.ts      # DTOs de la API de la pasarela
├── mi-pasarela.mapper.ts     # Funciones de transformación DTO → tipos unificados
└── index.ts                  # Re-exports públicos
```

### Pasos para agregar una nueva pasarela:

1. **Crear la carpeta** `src/gateways/tu-pasarela/`
2. **Definir los tipos** (`.types.ts`) — Los DTOs de la API de la pasarela
3. **Crear el mapper** (`.mapper.ts`) — Transformar DTOs a tipos unificados
4. **Implementar el gateway** (`.gateway.ts`) — Extender `BaseGateway`
5. **Registrar en el factory** (`src/gateways/factory.ts`)
6. **Exportar desde el index** (`src/index.ts`)
7. **Escribir tests** para el mapper y el gateway
8. **Actualizar el README** con las capacidades de la nueva pasarela

### Principios de diseño:

- **No romper la interfaz**: `PaymentGateway` es el contrato. No lo modifiques sin consenso.
- **Mapper separado**: La lógica de transformación siempre va en el mapper, no en el gateway.
- **Tipos específicos**: Los DTOs de cada pasarela viven en su propio `.types.ts`.
- **Result pattern**: Nunca lanzar excepciones desde los métodos públicos del gateway. Usar `ok()` y `fail()`.
- **No soportado = BaseGateway**: Si la pasarela no soporta una operación, la hereda de `BaseGateway` que retorna `UnsupportedOperationError`.

## 📝 Convenciones

### Commits

Usamos [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` Nueva funcionalidad
- `fix:` Corrección de bug
- `docs:` Solo documentación
- `refactor:` Refactorización sin cambio de funcionalidad
- `test:` Solo tests
- `chore:` Mantenimiento (deps, config, etc.)

### Código

- TypeScript estricto (`strict: true`)
- No `any` — usa `unknown` y type guards
- Documentar interfaces públicas con JSDoc
- Nombrar en inglés (excepto documentación)
- Tests para todo mapper y lógica de negocio

## 🧪 Tests

```bash
# Todos los tests
npm test

# Solo un archivo
npx vitest run tests/unit/wompi-mapper.test.ts

# Coverage
npm run test:coverage
```

## ❓ ¿Dudas?

Abre un [issue](../../issues) o inicia una [discusión](../../discussions).
