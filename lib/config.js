// Shipping rules: change here, they apply to the cart, the checkout and the server.
export const SHIPPING_FEE = 60;
export const FREE_SHIPPING_FROM = 2500;
export const shippingFor = (subtotal) =>
  subtotal <= 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
export const egp = (n) => 'EGP ' + Number(n).toLocaleString('en-US');
