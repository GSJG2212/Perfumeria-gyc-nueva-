import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildOrdersCsv,
  calculateCartTotals,
  computeOrderMetrics,
  computeTopPerfumes,
  filterOrders,
  generateOrderCode,
  generateSafeDocId,
  getNextOrderStatus,
  isOwnerEmail,
  isValidContactInfo,
  isValidEmailFormat,
  isValidPersonName,
  isValidPhoneFormat,
  mergeCustomerOrderHistory,
  validateAdminLoginForm,
  validateInquiryForm,
  validateOrderForm,
  validateStoreConfigInput,
  validateUserProfileForm,
  validateUserRegisterForm,
} from './commerce';
import { OrderRecord } from '../types/perfume';
import { PERFUMES } from '../data/perfumes';

test('strict email, phone, and person name format validators reject malformed inputs', () => {
  assert.equal(isValidEmailFormat('gabrieljiron22@gmail.com'), true);
  assert.equal(isValidEmailFormat('cliente.arab@dominio.co'), true);
  assert.equal(isValidEmailFormat('sin-arroba.com'), false);
  assert.equal(isValidEmailFormat('correo@incompleto'), false);
  assert.equal(isValidEmailFormat(''), false);

  assert.equal(isValidPhoneFormat('8398-0291'), true);
  assert.equal(isValidPhoneFormat('+505 8398 0291'), true);
  assert.equal(isValidPhoneFormat('12345'), false);
  assert.equal(isValidPhoneFormat('8398abc1'), false);

  assert.equal(isValidPersonName('Gabriel Jirón'), true);
  assert.equal(isValidPersonName('12345'), false);
  assert.equal(isValidPersonName('A'), false);

  assert.equal(isValidContactInfo('8398-0291'), true);
  assert.equal(isValidContactInfo('cliente@gyc.com'), true);
  assert.equal(isValidContactInfo('hola123'), false);
});

test('calculateCartTotals computes free shipping threshold and custom config accurately', () => {
  const empty = calculateCartTotals([]);
  assert.equal(empty.subtotal, 0);
  assert.equal(empty.shippingCost, 0);
  assert.equal(empty.total, 0);
  assert.equal(empty.itemCount, 0);

  const belowThreshold = calculateCartTotals([
    { perfumeId: 'gyc-oud-malaki', name: 'Oud Malaki', volume: '50 ml', unitPrice: 98, quantity: 1 },
  ]);
  assert.equal(belowThreshold.subtotal, 98);
  assert.equal(belowThreshold.shippingCost, 8);
  assert.equal(belowThreshold.total, 106);
  assert.equal(belowThreshold.freeShippingRemaining, 22);
  assert.equal(belowThreshold.itemCount, 1);

  const customFree = calculateCartTotals(
    [{ perfumeId: 'gyc-oud-malaki', name: 'Oud Malaki', volume: '50 ml', unitPrice: 98, quantity: 1 }],
    { freeShippingThreshold: 80, standardShippingCost: 12 }
  );
  assert.equal(customFree.shippingCost, 0);
  assert.equal(customFree.total, 98);
});

test('generateOrderCode and generateSafeDocId produce blueprint-compliant identifiers', () => {
  const code = generateOrderCode(() => 0.42);
  assert.match(code, /^GYC-[A-Z0-9]{4,10}$/);

  const docId = generateSafeDocId('ord', () => 0.77);
  assert.match(docId, /^[a-zA-Z0-9_-]+$/);
  assert.ok(docId.length <= 128);
});

test('validateOrderForm enforces strict phone, email, and name formats', () => {
  const invalid = validateOrderForm(
    {
      customerName: 'A1',
      customerPhone: '1234',
      customerEmail: 'not-an-email',
      shippingAddress: '123',
      city: '1',
      paymentMethod: 'contra_entrega',
      notes: '',
    },
    []
  );
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.items);
  assert.ok(invalid.errors.customerName);
  assert.ok(invalid.errors.customerPhone);
  assert.ok(invalid.errors.customerEmail);
  assert.ok(invalid.errors.shippingAddress);
  assert.ok(invalid.errors.city);

  const valid = validateOrderForm(
    {
      customerName: 'Sofía Mendoza',
      customerPhone: '8398-0291',
      customerEmail: 'SOFIA@example.com',
      shippingAddress: 'Residencial Los Robles, Casa 14',
      city: 'Managua',
      paymentMethod: 'transferencia',
      notes: 'Envolver para regalo',
    },
    [{ perfumeId: 'gyc-al-husn', name: 'Al-Husn Saffron', volume: '50 ml', unitPrice: 94, quantity: 1 }],
    'GYC-AB1234'
  );
  assert.equal(valid.valid, true);
  assert.equal(valid.payload?.orderCode, 'GYC-AB1234');
  assert.equal(valid.payload?.customerEmail, 'sofia@example.com');
  assert.equal(valid.payload?.status, 'pendiente');
  assert.equal(valid.payload?.total, 102);
});

test('validateInquiryForm, validateAdminLoginForm, validateUserProfileForm, and validateStoreConfigInput validate rigorously', () => {
  const badInquiry = validateInquiryForm({ name: 'X', contactInfo: 'abc', subject: 'A', message: 'Hi' });
  assert.equal(badInquiry.valid, false);
  assert.ok(badInquiry.errors.contactInfo);

  const goodInquiry = validateInquiryForm({
    name: 'Carlos Ruiz',
    contactInfo: '+505 8777 9900',
    subject: 'Consulta sobre Oud Malaki',
    message: 'Quisiera saber disponibilidad de envío para hoy.',
  });
  assert.equal(goodInquiry.valid, true);

  const badLogin = validateAdminLoginForm('correo-mal', '123');
  assert.equal(badLogin.valid, false);
  assert.ok(badLogin.errors.email);
  assert.ok(badLogin.errors.password);

  const goodLogin = validateAdminLoginForm('  Gabrieljiron22@gmail.com ', 'secret123');
  assert.equal(goodLogin.valid, true);
  assert.equal(goodLogin.normalizedEmail, 'gabrieljiron22@gmail.com');

  const badProfile = validateUserProfileForm({
    fullName: '1',
    phone: '999',
    email: 'invalid',
    shippingAddress: 'aa',
    city: '1',
    preferredFamily: 'Oud',
  });
  assert.equal(badProfile.valid, false);

  const goodProfile = validateUserProfileForm({
    fullName: 'Valeria Castro',
    phone: '8398-0291',
    email: 'valeria@correo.com',
    shippingAddress: 'Colonia Centroamérica, Casa 22',
    city: 'Managua',
    preferredFamily: 'Rosa de Taif',
  });
  assert.equal(goodProfile.valid, true);

  const badCfg = validateStoreConfigInput({
    freeShippingThreshold: -5,
    standardShippingCost: 600,
    deliveryNotice: 'OK',
  });
  assert.equal(badCfg.valid, false);
});

test('isOwnerEmail requires exact owner email and verified status', () => {
  assert.equal(isOwnerEmail('gabrieljiron22@gmail.com', true), true);
  assert.equal(isOwnerEmail('GABRIELJIRON22@GMAIL.COM', true), true);
  assert.equal(isOwnerEmail('gabrieljiron22@gmail.com', false), false);
  assert.equal(isOwnerEmail('cliente@gmail.com', true), false);
  assert.equal(isOwnerEmail(null, true), false);
});

test('filterOrders, computeOrderMetrics, computeTopPerfumes, getNextOrderStatus, and buildOrdersCsv work accurately', () => {
  const now = new Date('2026-12-10T12:00:00Z').getTime();
  const sampleOrders: OrderRecord[] = [
    {
      id: 'ord_1',
      orderCode: 'GYC-1001AA',
      customerName: 'Ana López',
      customerPhone: '8800-1122',
      customerEmail: 'ana@example.com',
      shippingAddress: 'Calle Real 45',
      city: 'Granada',
      paymentMethod: 'contra_entrega',
      notes: '',
      items: [{ perfumeId: 'gyc-oud-malaki', name: 'Oud Malaki', volume: '50 ml', quantity: 2, unitPrice: 98 }],
      subtotal: 196,
      shippingCost: 0,
      total: 196,
      status: 'pendiente',
      createdAtMs: now - 1000 * 60 * 60,
      updatedAtMs: now - 1000 * 60 * 60,
    },
    {
      id: 'ord_2',
      orderCode: 'GYC-2002BB',
      customerName: 'Luis Pérez',
      customerPhone: '8833-4455',
      customerEmail: '',
      shippingAddress: 'Avenida Central 12',
      city: 'León',
      paymentMethod: 'transferencia',
      notes: '',
      items: [{ perfumeId: 'gyc-adham-al-hind', name: 'Adham Al-Hind', volume: '100 ml', quantity: 1, unitPrice: 168 }],
      subtotal: 168,
      shippingCost: 0,
      total: 168,
      status: 'entregado',
      createdAtMs: now - 1000 * 60 * 60 * 24 * 12,
      updatedAtMs: now - 1000 * 60 * 60 * 24 * 12,
    },
    {
      id: 'ord_3',
      orderCode: 'GYC-3003CC',
      customerName: 'Marta Díaz',
      customerPhone: '8899-7766',
      customerEmail: '',
      shippingAddress: 'Barrio San Juan',
      city: 'Managua',
      paymentMethod: 'whatsapp',
      notes: '',
      items: [{ perfumeId: 'gyc-ward-al-taif', name: 'Al-Nour Ward Al-Taif', volume: '50 ml', quantity: 1, unitPrice: 89 }],
      subtotal: 89,
      shippingCost: 8,
      total: 97,
      status: 'cancelado',
      createdAtMs: now - 1000 * 60 * 60 * 24 * 2,
      updatedAtMs: now - 1000 * 60 * 60 * 24 * 2,
    },
  ];

  const metrics = computeOrderMetrics(sampleOrders);
  assert.equal(metrics.totalOrders, 3);
  assert.equal(metrics.pendingCount, 1);
  assert.equal(metrics.deliveredCount, 1);
  assert.equal(metrics.activeRevenue, 364);
  assert.equal(metrics.deliveredRevenue, 168);

  const byWeek = filterOrders(sampleOrders, {
    status: 'todos',
    search: '',
    dateRange: 'semana',
    nowMs: now,
  });
  assert.equal(byWeek.length, 2);

  const byTransfer = filterOrders(sampleOrders, {
    status: 'todos',
    search: '',
    paymentMethod: 'transferencia',
  });
  assert.equal(byTransfer.length, 1);
  assert.equal(byTransfer[0].orderCode, 'GYC-2002BB');

  const top = computeTopPerfumes(sampleOrders);
  assert.equal(top[0].name, 'Oud Malaki');
  assert.equal(top[0].unitsSold, 2);

  assert.equal(getNextOrderStatus('pendiente'), 'confirmado');
  assert.equal(getNextOrderStatus('confirmado'), 'enviado');
  assert.equal(getNextOrderStatus('enviado'), 'entregado');
  assert.equal(getNextOrderStatus('entregado'), null);

  const csv = buildOrdersCsv(sampleOrders);
  assert.ok(csv.includes('GYC-1001AA'));
  assert.ok(csv.includes('Oud Malaki (50 ml) x2'));
});

test('validateUserRegisterForm validates any email format and enforces phone, name, and matching password rules', () => {
  const invalidReg = validateUserRegisterForm({
    fullName: '1',
    phone: '123',
    email: 'no-valido',
    password: '123',
    confirmPassword: '456',
  });
  assert.equal(invalidReg.valid, false);
  assert.ok(invalidReg.errors.fullName);
  assert.ok(invalidReg.errors.phone);
  assert.ok(invalidReg.errors.email);
  assert.ok(invalidReg.errors.password);
  assert.ok(invalidReg.errors.confirmPassword);

  const validCustomerReg = validateUserRegisterForm({
    fullName: 'María Fernanda López',
    phone: '+505 8844-1122',
    email: '  Maria.Lopez@Yahoo.com ',
    password: 'MiClaveSegura2026',
    confirmPassword: 'MiClaveSegura2026',
  });
  assert.equal(validCustomerReg.valid, true);
  assert.equal(validCustomerReg.normalizedEmail, 'maria.lopez@yahoo.com');
  assert.equal(validCustomerReg.sanitizedFullName, 'María Fernanda López');
  assert.equal(validCustomerReg.sanitizedPhone, '+505 8844-1122');

  const merged = mergeCustomerOrderHistory(
    [
      {
        id: 'ord_cloud_1',
        orderCode: 'GYC-999111',
        userId: 'uid_abc',
        customerName: 'María López',
        customerPhone: '8844-1122',
        customerEmail: 'maria@yahoo.com',
        shippingAddress: 'Las Colinas',
        city: 'Managua',
        paymentMethod: 'transferencia',
        notes: '',
        items: [{ perfumeId: 'gyc-oud-malaki', name: 'Oud Malaki', volume: '50 ml', quantity: 1, unitPrice: 98 }],
        subtotal: 98,
        shippingCost: 8,
        total: 106,
        status: 'enviado',
        createdAtMs: 2000,
        updatedAtMs: 2500,
      },
    ],
    [
      {
        orderCode: 'GYC-999111',
        customerName: 'María López',
        customerPhone: '8844-1122',
        customerEmail: 'maria@yahoo.com',
        shippingAddress: 'Las Colinas',
        city: 'Managua',
        paymentMethod: 'transferencia',
        notes: '',
        items: [{ perfumeId: 'gyc-oud-malaki', name: 'Oud Malaki', volume: '50 ml', quantity: 1, unitPrice: 98 }],
        subtotal: 98,
        shippingCost: 8,
        total: 106,
        status: 'pendiente',
        createdAtMs: 2000,
      },
      {
        orderCode: 'GYC-888222',
        customerName: 'María López',
        customerPhone: '8844-1122',
        customerEmail: 'maria@yahoo.com',
        shippingAddress: 'Las Colinas',
        city: 'Managua',
        paymentMethod: 'contra_entrega',
        notes: '',
        items: [{ perfumeId: 'gyc-ambre-royal', name: 'Ambre Royal', volume: '50 ml', quantity: 1, unitPrice: 92 }],
        subtotal: 92,
        shippingCost: 8,
        total: 100,
        status: 'pendiente',
        createdAtMs: 1000,
      },
    ]
  );

  assert.equal(merged.length, 2);
  assert.equal(merged[0].orderCode, 'GYC-999111');
  assert.equal(merged[0].status, 'enviado');

  const fullInvalid = validateUserRegisterForm({
    fullName: 'María López',
    phone: '8844-1122',
    email: 'maria@correo.com',
    shippingAddress: '12',
    city: '123',
    password: 'sololetters',
    confirmPassword: 'sololetters',
    requireAddressFields: true,
    acceptedTerms: false,
  });
  assert.equal(fullInvalid.valid, false);
  assert.ok(fullInvalid.errors.shippingAddress);
  assert.ok(fullInvalid.errors.city);
  assert.ok(fullInvalid.errors.password);
  assert.ok(fullInvalid.errors.acceptedTerms);

  const fullValid = validateUserRegisterForm({
    fullName: 'María López',
    phone: '8844-1122',
    email: 'maria@correo.com',
    shippingAddress: 'Residencial Las Colinas, Casa 18',
    city: 'Managua',
    preferredFamily: 'Ámbar y Especias',
    password: 'MiClave2026',
    confirmPassword: 'MiClave2026',
    requireAddressFields: true,
    acceptedTerms: true,
  });
  assert.equal(fullValid.valid, true);
  assert.equal(fullValid.sanitizedCity, 'Managua');
  assert.equal(fullValid.preferredFamily, 'Ámbar y Especias');
});

test('catalog includes at least 30 Arabian perfumes across Club de Nuit, Hawas, and Lattafa within Firestore limits', () => {
  assert.ok(PERFUMES.length >= 30, `Expected >= 30 perfumes, got ${PERFUMES.length}`);

  const brands = new Set(PERFUMES.map((p) => p.brand));
  assert.equal(brands.has('Club de Nuit'), true);
  assert.equal(brands.has('Hawas'), true);
  assert.equal(brands.has('Lattafa'), true);

  for (const p of PERFUMES) {
    assert.ok(p.id.length >= 1 && p.id.length <= 60, `Invalid id length: ${p.id}`);
    assert.ok(p.name.length >= 1 && p.name.length <= 80, `Invalid name length: ${p.name}`);
    assert.ok(p.sizes.length >= 1, `Missing sizes for ${p.id}`);
    for (const sz of p.sizes) {
      assert.ok(sz.volume.length >= 1 && sz.volume.length <= 20, `Invalid volume: ${sz.volume}`);
      assert.ok(sz.price > 0 && sz.price <= 10000, `Invalid price: ${sz.price}`);
    }
  }
});
