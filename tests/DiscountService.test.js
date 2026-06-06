const DiscountService = require('../src/DiscountService');

describe('DiscountService', () => {
  let service;

  beforeEach(() => {
    service = new DiscountService();
  });

  describe('Validação de Entradas', () => {

    test('deve dar erro quando o valor for null', () => {
      expect(() => service.calculate(null, 'VIP'))
        .toThrow('Valor da compra inválido');
    });

    test('deve dar erro para o valor undefined', () => {
      expect(() => service.calculate(undefined, 'VIP'))
        .toThrow('Valor da compra inválido');
    });


    test('deve dar erro quando o valor for NaN', () => {
      expect(() => service.calculate(NaN, 'VIP'))
        .toThrow('Valor da compra inválido');
    });

    test('deve dar erro quando for string', () => {
      expect(() => service.calculate('100', 'VIP'))
        .toThrow('Valor da compra inválido');
    });


    test('deve dar erro quando o valor for negativo', () => {
      expect(() => service.calculate(-10, 'VIP'))
        .toThrow('Valor da compra inválido');

    });
  });

  describe('usuário não reconhecido', () => {
    test('deve retornar 0 para tipo desconhecido', () => {
      const desconto = service.calculate(1000, 'NOVO');

      expect(desconto).toBe(0);
    });
  });

  describe('Limite compra zerada', () => {
    test('deve processar compra de R$0 sem erro', () => {
      expect(() => service.calculate(0, 'REGULAR'))
       .not.toThrow();

      expect(service.calculate(0, 'REGULAR'))
      .toBe(0);
    });
  });

  describe('tabela de valores limite', () => {
    test.each([
      ['VIP', 999.99, 99.999],
      ['VIP', 1000.00, 200.00],
      ['REGULAR', 499.99, 0],
      ['REGULAR', 500.00, 25.00],
    ])(
      'Perfil %s | Compra R$ %f | Desconto R$ %f',
      (perfil, valorCompra, descontoEsperado) => {
        const resultado = service.calculate(valorCompra, perfil);

        expect(resultado).toBeCloseTo(descontoEsperado, 3);
      }
    );
    
  });
});