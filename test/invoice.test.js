const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

const orders = [
  {
    id: 1001,
    coupon: '',
    items: [
      { id: 8, name: 'Assam CTC Masala Chai 250g', sku: 'BEV-001', hsn: '0902', price: 140, qty: 2 },
      { id: 2, name: 'Unpolished Toor Dal 1kg', sku: 'GRN-002', hsn: '0713', price: 165, qty: 2 }
    ]
  },
  {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { id: 1, name: 'Indrayani Basmati Rice 5kg', sku: 'GRN-001', hsn: '1006', price: 640, qty: 1 },
      { id: 4, name: 'Cold-Pressed Sunflower Oil 1L', sku: 'OIL-001', hsn: '1512', price: 190, qty: 2 }
    ]
  },
  {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { id: 5, name: 'Cold-Pressed Groundnut Oil 5L', sku: 'OIL-002', hsn: '1508', price: 1120, qty: 2 }
    ]
  },
  {
    id: 1008,
    coupon: '',
    items: [
      { id: 8, name: 'Assam CTC Masala Chai 250g', sku: 'BEV-001', hsn: '0902', price: 140, qty: 1 },
      { id: 12, name: 'Kokum Sherbet Concentrate 750ml', sku: 'BEV-003', hsn: '2106', price: 180, qty: 2 }
    ]
  }
];

function calculate(order) {
  return {
    invoice: invoice.computeInvoiceFigures(order),
    checkout: pricing.computeTotals(order.items, order.coupon)
  };
}

test('FIXED BEHAVIOUR: order #1001 invoice uses the item HSN GST slabs', function () {
  const result = calculate(orders[0]);
  assert.equal(result.invoice.subtotal, result.checkout.subtotal);
  assert.equal(result.invoice.tax, result.checkout.tax);
  assert.equal(result.invoice.total, result.checkout.total);
  assert.deepEqual(result.invoice.rows.map(function (row) { return row.gstPercent; }), [18, 5]);
});

test('FIXED BEHAVIOUR: order #1002 invoice applies SAVE10 before GST', function () {
  const result = calculate(orders[1]);
  assert.equal(result.invoice.discount, result.checkout.discount);
  assert.equal(result.invoice.tax, result.checkout.tax);
  assert.equal(result.invoice.total, result.checkout.total);
  assert.deepEqual(result.invoice.rows.map(function (row) { return row.gstPercent; }), [5, 5]);
});

test('FIXED BEHAVIOUR: order #1004 invoice applies SAVE10 cap and HSN GST slab', function () {
  const result = calculate(orders[2]);
  assert.equal(result.invoice.discount, 150);
  assert.equal(result.invoice.discount, result.checkout.discount);
  assert.equal(result.invoice.tax, result.checkout.tax);
  assert.equal(result.invoice.total, result.checkout.total);
  assert.equal(result.invoice.rows[0].gstPercent, 5);
});

test('FIXED BEHAVIOUR: order #1008 totals agree for 18% items', function () {
  const result = calculate(orders[3]);
  assert.equal(result.checkout.subtotal, 500);
  assert.equal(result.checkout.tax, 90);
  assert.equal(result.checkout.total, 590);
  assert.equal(result.invoice.subtotal, 500);
  assert.equal(result.invoice.discount, 0);
  assert.equal(result.invoice.tax, 90);
  assert.equal(result.invoice.total, 590);
});

test('invoice shows checkout subtotal, capped discount, HSN GST, and total for every sample order', function () {
  const expected = [
    { subtotal: 610, discount: 0, tax: 66.9, total: 676.9, rates: [18, 5] },
    { subtotal: 1020, discount: 102, tax: 45.9, total: 963.9, rates: [5, 5] },
    { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5, rates: [5] },
    { subtotal: 500, discount: 0, tax: 90, total: 590, rates: [18, 18] }
  ];

  orders.forEach(function (order, index) {
    const result = calculate(order);
    const want = expected[index];
    assert.deepEqual(
      { subtotal: result.invoice.subtotal, discount: result.invoice.discount, tax: result.invoice.tax, total: result.invoice.total },
      { subtotal: want.subtotal, discount: want.discount, tax: want.tax, total: want.total },
      'order #' + order.id
    );
    assert.deepEqual(result.invoice.rows.map(function (row) { return row.gstPercent; }), want.rates, 'order #' + order.id + ' line GST');
  });
});
