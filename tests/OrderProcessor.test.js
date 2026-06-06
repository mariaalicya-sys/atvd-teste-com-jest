const OrderProcessor = require('../src/OrderProcessor');

describe('OrderProcessor', () => {
  let paymentGateway;
  let emailService;
  let orderProcessor;

  beforeEach(() => {

    paymentGateway = {
      charge: jest.fn()
    };

    emailService = {
      sendReceipt: jest.fn(),
      sendFailureNotification: jest.fn()
    };

    jest.clearAllMocks();
    orderProcessor = new OrderProcessor(
      paymentGateway,
      emailService
    );
  });

  describe('Guard Clauses', () => {
    test('deve rejeitar usuário nulo', async () => {
      await expect(
        orderProcessor.processOrder(null, 100)
      ).rejects.toThrow('Usuário inválido');

      expect(paymentGateway.charge).not.toHaveBeenCalled();
    });

    test('deve rejeitar usuário sem email', async () => {

      await expect(
        orderProcessor.processOrder({ id: 1 }, 100)
      ).rejects.toThrow('Usuário inválido');

      expect(paymentGateway.charge).not.toHaveBeenCalled();
    });
  });

  describe('Caminho Feliz', () => {
    test('deve processar pedido com sucesso', async () => {
      paymentGateway.charge.mockResolvedValue(true);
      const user = {
        id: 1,
        email: 'cliente@email.com'
      };

      const result = await orderProcessor.processOrder(
        user,
        500
      );

      expect(result).toEqual({
        status: 'SUCCESS'
      });

      expect(paymentGateway.charge)
        .toHaveBeenCalledWith(1, 500);
      expect(emailService.sendReceipt)
        .toHaveBeenCalledWith(
          'cliente@email.com',
          500
        );

      expect(emailService.sendFailureNotification)
        .not.toHaveBeenCalled();
    });
  });

  describe('Pagamento Recusado', () => {
    test('deve enviar notificação de falha', async () => {
      paymentGateway.charge.mockResolvedValue(false);

      const user = {
        id: 1,
        email: 'cliente@email.com'
      };

      await expect(
        orderProcessor.processOrder(user, 500)
      ).rejects.toThrow('Pagamento recusado');

      expect(emailService.sendFailureNotification)
        .toHaveBeenCalledWith('cliente@email.com');
      expect(emailService.sendReceipt)
        .not.toHaveBeenCalled();
    });

  });

  describe('Falha de Infraestrutura', () => {
    test('deve propagar erro de timeout do gateway', async () => {
      paymentGateway.charge.mockRejectedValue(
        new Error('Timeout')
      );

      const user = {
        id: 1,
        email: 'cliente@email.com'
      };

      await expect(
        orderProcessor.processOrder(user, 500)
      ).rejects.toThrow('Timeout');

      expect(emailService.sendReceipt)
        .not.toHaveBeenCalled();
      expect(emailService.sendFailureNotification)
        .not.toHaveBeenCalled();
    });

  });

});