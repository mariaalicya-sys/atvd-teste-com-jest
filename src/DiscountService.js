    class DiscountService {
        calculate(valorCompra, perfil) {
            if (typeof valorCompra !=="number" || Number.isNaN(valorCompra)|| valorCompra < 0){
                throw new Error('Valor da compra inválido');
            }
            if (perfil === 'VIP') {
                return valorCompra >= 1000 ? valorCompra * 0.20 : valorCompra * 0.10;
            }   
            if (perfil === 'REGULAR') {
                return valorCompra >= 500 ? valorCompra * 0.05 : 0;
            }
            return 0;
        }
    }
module.exports = DiscountService;