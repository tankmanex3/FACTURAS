const invoiceNumberEl = document.getElementById('invoice-number');
const invoiceDateEl = document.getElementById('invoice-date');
const invoiceTimeEl = document.getElementById('invoice-time');
const qualityRows = document.getElementById('quality-rows');
const totalWeightEl = document.getElementById('total-weight');
const oroSelect = document.getElementById('oro-select');
const oroRow = document.getElementById('oro-row');
const oroSelectRow = document.getElementById('oro-select-row');
const newInvoiceButton = document.getElementById('new-invoice');
const resetInvoiceButton = document.getElementById('reset-invoice');
const printButton = document.getElementById('print-button');
const INVOICE_KEY = 'factura_contador';
const MAX_ORO_SUBROWS = 4;
let selectedOroOptions = [];

function getSavedInvoiceNumber() {
  const saved = localStorage.getItem(INVOICE_KEY);
  const number = parseInt(saved, 10);
  return Number.isInteger(number) && number > 0 ? number : 0;
}

function saveInvoiceNumber(value) {
  localStorage.setItem(INVOICE_KEY, String(value));
}

function formatDate(date) {
  const options = { year: 'numeric', month: '2-digit', day: '2-digit' };
  return date.toLocaleDateString('es-ES', options);
}

function formatTime(date) {
  const options = { hour: '2-digit', minute: '2-digit', second: '2-digit' };
  return date.toLocaleTimeString('es-ES', options);
}

function updateDateTime() {
  const now = new Date();
  invoiceDateEl.textContent = formatDate(now);
  invoiceTimeEl.textContent = formatTime(now);
}

function updateInvoiceNumberDisplay(value) {
  invoiceNumberEl.textContent = value;
}

function getWeightInputs() {
  return document.querySelectorAll('.weight-input');
}

function calculateTotals() {
  const weightInputs = getWeightInputs();
  const weights = Array.from(weightInputs).map((input) => parseFloat(input.value) || 0);

  const total = weights.reduce((sum, weight) => sum + weight, 0);
  totalWeightEl.textContent = total.toFixed(2);

  Array.from(weightInputs).forEach((input) => {
    const percentEl = input.closest('tr').querySelector('.percent-value');
    const weight = parseFloat(input.value) || 0;
    const percent = total > 0 ? (weight / total) * 100 : 0;
    percentEl.textContent = `${percent.toFixed(2)}%`;
  });
}

function sanitizeDecimalInput(value) {
  if (!value) return '';
  let cleaned = value.replace(/,/g, '.');
  cleaned = cleaned.replace(/[^0-9.]/g, '');
  const parts = cleaned.split('.');
  let integerPart = parts[0].replace(/^0+(?=\d)/, '');
  if (integerPart === '') {
    integerPart = '0';
  }
  if (parts.length === 1) {
    return integerPart;
  }
  const decimalPart = parts[1].slice(0, 2);
  return `${integerPart}.${decimalPart}`;
}

function handleDecimalInput(event) {
  const input = event.target;
  const sanitized = sanitizeDecimalInput(input.value);
  if (sanitized !== input.value) {
    input.value = sanitized;
  }
  calculateTotals();
}

function attachDecimalInput(input) {
  input.addEventListener('input', handleDecimalInput);
}

function initializeWeights() {
  document.querySelectorAll('.decimal-input').forEach((input) => {
    attachDecimalInput(input);
  });
}

function createNewInvoice() {
  const current = getSavedInvoiceNumber() + 1;
  saveInvoiceNumber(current);
  updateInvoiceNumberDisplay(current);
  updateDateTime();
  resetTopFields();
  resetWeights();
  calculateTotals();
}

function resetInvoiceCounter() {
  saveInvoiceNumber(0);
  const displayNumber = 1;
  saveInvoiceNumber(displayNumber);
  updateInvoiceNumberDisplay(displayNumber);
}

function resetTopFields() {
  document.getElementById('ingreso-no').value = '';
  document.getElementById('peso-superior').value = '';
  document.getElementById('densidad').value = '';
}

function resetWeights() {
  document.querySelectorAll('.oro-subrow').forEach((row) => row.remove());
  selectedOroOptions = [];
  oroSelect.value = '';
  Array.from(oroSelect.options).forEach((option) => {
    option.disabled = false;
  });
  document.querySelectorAll('.weight-input').forEach((input) => {
    input.value = '';
  });
}

function createOroSubrow(name) {
  const tr = document.createElement('tr');
  tr.className = 'oro-subrow';

  const labelCell = document.createElement('td');
  labelCell.className = 'subrow-label';
  labelCell.textContent = name;

  const inputCell = document.createElement('td');
  const input = document.createElement('input');
  input.type = 'number';
  input.className = 'weight-input decimal-input';
  input.dataset.quality = `Oro-${name}`;
  input.min = '0';
  input.step = '0.01';
  input.placeholder = '0.00';
  attachDecimalInput(input);
  inputCell.appendChild(input);

  const percentCell = document.createElement('td');
  const percentSpan = document.createElement('span');
  percentSpan.className = 'percent-value';
  percentSpan.textContent = '0.00%';
  percentCell.appendChild(percentSpan);

  tr.appendChild(labelCell);
  tr.appendChild(inputCell);
  tr.appendChild(percentCell);

  return tr;
}

function insertOroSubrow(name) {
  if (!name || selectedOroOptions.includes(name)) {
    return;
  }
  if (selectedOroOptions.length >= MAX_ORO_SUBROWS) {
    alert('Ya se crearon los 4 apartados de Oro.');
    return;
  }

  selectedOroOptions.push(name);
  const option = oroSelect.querySelector(`option[value="${name}"]`);
  if (option) {
    option.disabled = true;
  }

  const subrow = createOroSubrow(name);
  const existing = document.querySelectorAll('.oro-subrow');
  if (existing.length > 0) {
    existing[existing.length - 1].insertAdjacentElement('afterend', subrow);
  } else {
    oroSelectRow.insertAdjacentElement('afterend', subrow);
  }
}

function setup() {
  const savedInvoice = getSavedInvoiceNumber();
  const nextInvoice = savedInvoice + 1;
  saveInvoiceNumber(nextInvoice);
  updateInvoiceNumberDisplay(nextInvoice);
  updateDateTime();
  initializeWeights();
  calculateTotals();
}

newInvoiceButton.addEventListener('click', () => {
  createNewInvoice();
});

resetInvoiceButton.addEventListener('click', () => {
  resetInvoiceCounter();
});

oroSelect.addEventListener('change', () => {
  insertOroSubrow(oroSelect.value);
  oroSelect.value = '';
});

printButton.addEventListener('click', () => {
  window.print();
});

window.addEventListener('DOMContentLoaded', setup);
