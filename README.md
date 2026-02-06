# 🇨🇴 SDK Pagos Colombia

> SDK unificado para pasarelas de pago en Colombia — Una sola API, múltiples pasarelas.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.3+-blue.svg)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933.svg)](https://nodejs.org/)

---

## 🎯 ¿Qué es esto?

`sdk-pagos-colombia` es un SDK open-source que **unifica la integración con las principales pasarelas de pago en Colombia** bajo una sola interfaz. En lugar de aprender 5 APIs diferentes, aprendes una sola.

### Pasarelas soportadas

| Pasarela | Tarjeta | PSE | Nequi | Efectivo | Suscripciones | Links de Pago |
|----------|---------|-----|-------|----------|---------------|---------------|
| **Wompi** | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ |
| **ePayco** | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| **PayU** | ✅ | ✅ | ❌ | ✅ | ✅ | ❌ |
| **MercadoPago** | ✅ | ✅ | ❌ | ✅ | ✅ | ✅ |
| **Bold** | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ |

## 📦 Instalación

```bash
npm install sdk-pagos-colombia
```

```bash
pnpm add sdk-pagos-colombia
```

```bash
yarn add sdk-pagos-colombia
```

## 🚀 Inicio rápido

### 1. Crear un gateway

```typescript
import { createGateway } from 'sdk-pagos-colombia';

const gateway = createGateway('wompi', {
  publicKey: 'pub_test_...',
  privateKey: 'prv_test_...',
  environment: 'sandbox', // 'sandbox' | 'production'
});
```

### 2. Crear un pago con tarjeta

```typescript
const result = await gateway.createPayment({
  amount: { amount: 50000_00, currency: 'COP' }, // $50.000 COP (en centavos)
  paymentMethod: {
    type: 'CARD',
    card: {
      token: 'tok_abc123', // Token previamente generado
      holderName: 'Juan Pérez',
      expirationMonth: '12',
      expirationYear: '2028',
      installments: 1,
    },
  },
  reference: 'order-001',
  description: 'Compra en Mi Tienda',
  customer: {
    email: 'juan@example.com',
    fullName: 'Juan Pérez',
    documentType: 'CC',
    documentNumber: '1234567890',
  },
});

if (result.success) {
  console.log('Pago exitoso:', result.data.id);
  console.log('Estado:', result.data.status); // 'APPROVED'
} else {
  console.error('Error:', result.error.message);
  console.error('Código:', result.error.code);
}
```

### 3. Pago con PSE

```typescript
const result = await gateway.createPayment({
  amount: { amount: 100000_00, currency: 'COP' },
  paymentMethod: {
    type: 'PSE',
    pse: {
      bankCode: '1007', // Bancolombia
      personType: 'natural',
      returnUrl: 'https://mitienda.com/pago/resultado',
    },
  },
  reference: 'order-002',
  customer: {
    email: 'maria@example.com',
    fullName: 'María García',
    documentType: 'CC',
    documentNumber: '9876543210',
  },
});
```

### 4. Listar bancos PSE

```typescript
const banks = await gateway.listBanks();

if (banks.success) {
  banks.data.forEach((bank) => {
    console.log(`${bank.code} - ${bank.name}`);
  });
}
```

### 5. Tokenizar tarjeta

```typescript
const token = await gateway.tokenizeCard({
  card: {
    number: '4242424242424242',
    holderName: 'Juan Pérez',
    expirationMonth: '12',
    expirationYear: '2028',
    cvv: '123',
  },
  customer: {
    email: 'juan@example.com',
    fullName: 'Juan Pérez',
  },
});

if (token.success) {
  console.log('Token:', token.data.token);
  // Guardar token.data.token para cobros futuros
}
```

### 6. Cambiar de pasarela (¡sin cambiar tu código!)

```typescript
// Solo cambia el nombre de la pasarela y las credenciales.
// El resto del código es EXACTAMENTE igual.

const gateway = createGateway('epayco', {
  publicKey: 'tu_public_key_epayco',
  privateKey: 'tu_private_key_epayco',
  environment: 'production',
});

// ¡Mismo código de antes! 🎉
const result = await gateway.createPayment({ ... });
```

## 🏗️ Arquitectura

```
src/
├── core/                      # 🎯 Contratos e interfaces del SDK
│   ├── types.ts               #    Tipos unificados (Transaction, Customer, etc.)
│   ├── gateway.interface.ts   #    Interfaz PaymentGateway (contrato principal)
│   └── index.ts               #    Re-exports
│
├── gateways/                  # 🔌 Adaptadores de pasarelas
│   ├── base.gateway.ts        #    Clase abstracta base
│   ├── factory.ts             #    Factory para crear instancias
│   │
│   ├── wompi/                 #    📦 Adaptador Wompi
│   │   ├── wompi.gateway.ts   #       Implementación del gateway
│   │   ├── wompi.types.ts     #       DTOs de la API de Wompi
│   │   ├── wompi.mapper.ts    #       Transformación Wompi → SDK
│   │   └── index.ts
│   │
│   ├── epayco/                #    📦 Adaptador ePayco
│   │   ├── epayco.gateway.ts
│   │   ├── epayco.types.ts
│   │   ├── epayco.mapper.ts
│   │   └── index.ts
│   │
│   ├── payu/                  #    📦 Adaptador PayU
│   │   └── ...
│   ├── mercadopago/           #    📦 Adaptador MercadoPago
│   │   └── ...
│   └── bold/                  #    📦 Adaptador Bold
│       └── ...
│
├── errors/                    # ❌ Errores unificados del SDK
│   └── index.ts
│
├── utils/                     # 🛠️ Utilidades compartidas
│   ├── http-client.ts         #    Cliente HTTP con reintentos
│   ├── logger.ts              #    Logger configurable
│   ├── validators.ts          #    Validación de datos
│   ├── helpers.ts             #    Funciones auxiliares (ok, fail, etc.)
│   └── index.ts
│
└── index.ts                   # 🚪 Punto de entrada principal

tests/
├── setup.ts                   # Configuración global
└── unit/
    ├── factory.test.ts
    ├── validators.test.ts
    ├── helpers.test.ts
    └── wompi-mapper.test.ts
```

### Patrones de diseño

| Patrón | Uso |
|--------|-----|
| **Adapter** | Cada gateway adapta su API al contrato unificado `PaymentGateway` |
| **Factory** | `createGateway()` instancia el gateway correcto según el nombre |
| **Strategy** | Se puede intercambiar el gateway en runtime sin cambiar el código |
| **Result Pattern** | Todas las operaciones retornan `Result<T>` (sin excepciones) |
| **Template Method** | `BaseGateway` define el esqueleto, las subclases implementan los detalles |

## 🔍 Verificar capacidades

No todas las pasarelas soportan las mismas features. Puedes verificar antes de usarlas:

```typescript
const capabilities = gateway.getCapabilities();

if (capabilities.nequi) {
  // ✅ Puedes usar Nequi con esta pasarela
  await gateway.createPayment({
    paymentMethod: { type: 'NEQUI', nequi: { phoneNumber: '3001234567' } },
    // ...
  });
} else {
  console.log('Esta pasarela no soporta Nequi');
}
```

## 🔌 Webhooks

Parsea webhooks de cualquier pasarela al formato unificado:

```typescript
// Express.js example
app.post('/webhook/:gateway', async (req, res) => {
  const gateway = createGateway(req.params.gateway, config);

  const event = await gateway.parseWebhook(
    req.body,
    req.headers,
    req.headers['x-signature'],
  );

  if (event.success) {
    switch (event.data.type) {
      case 'payment.approved':
        // Procesar pago aprobado
        break;
      case 'payment.declined':
        // Procesar pago rechazado
        break;
    }
  }

  res.sendStatus(200);
});
```

## 🛠️ Crear tu propio gateway

```typescript
import { BaseGateway, type GatewayConfig, type GatewayCapabilities } from 'sdk-pagos-colombia';
import { registerGateway } from 'sdk-pagos-colombia';

class MiPasarelaGateway extends BaseGateway {
  readonly name = 'mi-pasarela';

  protected getBaseUrl(): string {
    return this.isSandbox()
      ? 'https://sandbox.mi-pasarela.com/api'
      : 'https://api.mi-pasarela.com/api';
  }

  protected getDefaultHeaders(): Record<string, string> {
    return { Authorization: `Bearer ${this.config.privateKey}` };
  }

  getCapabilities(): GatewayCapabilities {
    return {
      cardPayments: true,
      pse: false,
      nequi: false,
      cashPayments: false,
      bankTransfers: false,
      tokenization: true,
      subscriptions: false,
      refunds: true,
      partialRefunds: false,
      paymentLinks: false,
      webhooks: true,
      voidPayments: false,
    };
  }

  // Implementar los métodos que tu pasarela soporta...
  // override async createPayment(input) { ... }
}

// Registrarla en el SDK
registerGateway('mi-pasarela', MiPasarelaGateway);

// ¡Usarla como cualquier otra!
const gateway = createGateway('mi-pasarela', config);
```

## 🧪 Desarrollo

```bash
# Instalar dependencias
npm install

# Ejecutar tests
npm test

# Tests en modo watch
npm run test:watch

# Build
npm run build

# Lint
npm run lint

# Type check
npm run typecheck
```

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Lee [CONTRIBUTING.md](CONTRIBUTING.md) para más información.

## 📄 Licencia

[MIT](LICENSE) — Hecho con ❤️ para la comunidad de desarrolladores en Colombia.
