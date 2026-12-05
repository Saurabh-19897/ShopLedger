var test = require('node:test');
var assert = require('node:assert/strict');
var orders = require('../lib/orders');
var dates = require('../lib/dates');
var ledger = require('../lib/ledger');

function settlementDb() {
  return {
    customers: [{
      id: 1,
      name: 'Meera',
      openingBalance: 0,
      totalBilled: 2432.01,
      totalSettled: 1200
    }],
    settlements: [],
    nextSettlementId: 1
  };
}

test('FIXED BEHAVIOUR: orders.list sorts DD/MM/YYYY dates chronologically, newest first', function () {
  var db = { orders: [
    { id: 1, date: '15/03/2022' },
    { id: 2, date: '30/01/2022' },
    { id: 3, date: '28/12/2021' }
  ] };

  assert.deepEqual(orders.list(db).map(function (order) { return order.id; }), [1, 2, 3]);
});

test('FIXED BEHAVIOUR: orders.list applies YYYY-MM-DD date-picker filters to DD/MM/YYYY data', function () {
  var db = { orders: [
    { id: 1, date: '15/03/2022' },
    { id: 2, date: '30/01/2022' },
    { id: 3, date: '28/12/2021' }
  ] };

  assert.deepEqual(orders.list(db, { from: '2022-01-01' }).map(function (order) { return order.id; }), [1, 2]);
  assert.deepEqual(orders.list(db, { to: '2022-03-01' }).map(function (order) { return order.id; }), [2, 3]);
});

test('FIXED BEHAVIOUR: dates.normalizeDateKey returns a sortable YYYY-MM-DD key for both formats', function () {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '2022-03-15');
  assert.equal(dates.normalizeDateKey(' 15/03/2022 '), '2022-03-15');
  assert.equal(dates.normalizeDateKey(''), '');
});

test('CURRENT BEHAVIOUR: numeric settlement amount subtracts from Meera balance correctly', function () {
  var db = settlementDb();
  var result = ledger.recordSettlement(db, 1, 500, 'cash');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('FIXED BEHAVIOUR: string settlement amount is converted before updating customer totals', function () {
  var db = settlementDb();
  var result = ledger.recordSettlement(db, 1, '500', 'cash');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('FIXED BEHAVIOUR: zero, negative, and non-numeric settlement amounts are rejected', function () {
  var zeroDb = settlementDb();
  var negativeDb = settlementDb();
  var invalidDb = settlementDb();

  assert.deepEqual(ledger.recordSettlement(zeroDb, 1, 0), {
    ok: false,
    error: 'Settlement amount must be greater than zero'
  });
  assert.deepEqual(ledger.recordSettlement(negativeDb, 1, -5), {
    ok: false,
    error: 'Settlement amount must be greater than zero'
  });

  var invalidResult = ledger.recordSettlement(invalidDb, 1, 'nope');
  assert.equal(invalidResult.ok, false);
  assert.equal(invalidDb.settlements.length, 0);
});

test('EXPECTED BEHAVIOUR: orders sort by real date and YYYY-MM-DD range includes matching DD/MM/YYYY dates', function () {
  var db = { orders: [
    { id: 1, date: '15/03/2022' },
    { id: 2, date: '30/01/2022' },
    { id: 3, date: '28/12/2021' }
  ] };

  assert.deepEqual(orders.list(db).map(function (order) { return order.id; }), [1, 2, 3]);
  assert.deepEqual(orders.list(db, { from: '2022-01-01', to: '2022-03-01' }).map(function (order) { return order.id; }), [2]);
});

test('EXPECTED BEHAVIOUR: string settlement amount is numeric and invalid amounts are rejected', function () {
  var db = settlementDb();
  var result = ledger.recordSettlement(db, 1, '500', 'cash');

  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(ledger.recordSettlement(settlementDb(), 1, 'nope').ok, false);
  assert.equal(ledger.recordSettlement(settlementDb(), 1, 0).ok, false);
  assert.equal(ledger.recordSettlement(settlementDb(), 1, -5).ok, false);
});
