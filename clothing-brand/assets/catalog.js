// PLACEHOLDER catalog: names, prices and photos to be supplied by JP.
// Shared by the browser (cart) and the Stripe checkout function (prices are
// always taken from here on the server, never from the browser).
var PRODUCTS = [
  { id: 'p1', name: 'Product 1', price: 40 },
  { id: 'p2', name: 'Product 2', price: 40 },
  { id: 'p3', name: 'Product 3', price: 40 },
  { id: 'p4', name: 'Product 4', price: 40 },
  { id: 'p5', name: 'Product 5', price: 40 },
  { id: 'p6', name: 'Product 6', price: 40 },
  { id: 'p7', name: 'Product 7', price: 40 },
  { id: 'p8', name: 'Product 8', price: 40 },
];
if (typeof module !== 'undefined') module.exports = PRODUCTS;
