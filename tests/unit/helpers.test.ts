import { describe, it, expect } from 'vitest';
import { ok, fail, generateId, formatCurrency, deepMerge } from '../../src/utils/helpers';

describe('Helpers', () => {
  describe('ok / fail', () => {
    it('ok() debe retornar success: true con data', () => {
      const result = ok({ id: '123' });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.id).toBe('123');
      }
    });

    it('fail() debe retornar success: false con error', () => {
      const result = fail({
        code: 'VALIDATION_ERROR',
        message: 'Test error',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.code).toBe('VALIDATION_ERROR');
      }
    });
  });

  describe('generateId', () => {
    it('debe generar IDs únicos con prefijo', () => {
      const id1 = generateId('tx');
      const id2 = generateId('tx');
      expect(id1).toMatch(/^tx_/);
      expect(id1).not.toBe(id2);
    });

    it('debe usar prefijo por defecto "sdk"', () => {
      const id = generateId();
      expect(id).toMatch(/^sdk_/);
    });
  });

  describe('formatCurrency', () => {
    it('debe formatear COP correctamente', () => {
      const formatted = formatCurrency(5000000, 'COP');
      expect(formatted).toContain('50.000');
    });

    it('debe formatear USD correctamente', () => {
      const formatted = formatCurrency(1050, 'USD');
      expect(formatted).toContain('10');
    });
  });

  describe('deepMerge', () => {
    it('debe hacer merge profundo de objetos', () => {
      const target = { a: 1, b: { c: 2, d: 3 } };
      const source = { b: { c: 99 } };
      const result = deepMerge(target, source as any);

      expect(result.a).toBe(1);
      expect(result.b.c).toBe(99);
      expect(result.b.d).toBe(3);
    });

    it('no debe mutar el objeto original', () => {
      const target = { a: 1 };
      const source = { a: 2 };
      const result = deepMerge(target, source);

      expect(target.a).toBe(1);
      expect(result.a).toBe(2);
    });
  });
});
