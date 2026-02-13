(function () {
  'use strict';

  var billInput = document.getElementById('bill-amount');
  var tipCustomInput = document.getElementById('tip-custom');
  var numPeopleInput = document.getElementById('num-people');
  var tipButtons = document.querySelectorAll('.tip-btn');
  var tipAmountEl = document.getElementById('tip-amount');
  var totalAmountEl = document.getElementById('total-amount');
  var perPersonEl = document.getElementById('per-person');

  // Currently selected preset tip (null when custom is used)
  var selectedPresetTip = null;

  /**
   * Parse a numeric input value; returns null if empty, invalid, or negative.
   */
  function parsePositiveNumber(value) {
    if (value === '' || value === null || value === undefined) return null;
    var num = parseFloat(value, 10);
    if (Number.isNaN(num) || num < 0) return null;
    return num;
  }

  /**
   * Get effective tip percentage: from custom field if it has a value, else from selected preset.
   */
  function getTipPercentage() {
    var custom = parsePositiveNumber(tipCustomInput.value);
    if (custom !== null) return custom;
    return selectedPresetTip;
  }

  /**
   * Calculate tip amount, total, and per-person values. Returns null fields when inputs are invalid.
   */
  function calculateTip() {
    var bill = parsePositiveNumber(billInput.value);
    var tipPct = getTipPercentage();
    var numPeople = parsePositiveNumber(numPeopleInput.value);

    // Need valid bill and at least one person; tip can be 0
    if (bill === null || bill === 0 || numPeople === null || numPeople === 0) {
      return { tipAmount: null, totalAmount: null, perPerson: null };
    }

    // Treat missing tip as 0%
    var pct = tipPct !== null ? tipPct : 0;
    var tipAmount = (bill * pct) / 100;
    var totalAmount = bill + tipAmount;
    var perPerson = totalAmount / numPeople;

    return {
      tipAmount: Math.round(tipAmount * 100) / 100,
      totalAmount: Math.round(totalAmount * 100) / 100,
      perPerson: Math.round(perPerson * 100) / 100
    };
  }

  /**
   * Format a value for display: show dash when null, otherwise formatted number.
   */
  function formatOutput(value) {
    if (value === null || value === undefined || Number.isNaN(value)) return '—';
    return value.toFixed(2);
  }

  /**
   * Update all result elements and sync preset button active state.
   */
  function updateDisplay() {
    var result = calculateTip();

    tipAmountEl.textContent = formatOutput(result.tipAmount);
    totalAmountEl.textContent = formatOutput(result.totalAmount);
    perPersonEl.textContent = formatOutput(result.perPerson);

    // Preset active state: active only when that preset is selected and custom is empty
    var customVal = tipCustomInput.value.trim();
    tipButtons.forEach(function (btn) {
      var tipVal = parseInt(btn.getAttribute('data-tip'), 10);
      var isActive = customVal === '' && selectedPresetTip === tipVal;
      btn.classList.toggle('active', isActive);
    });
  }

  /**
   * Set tip from preset button and clear custom field so preset takes effect.
   */
  function selectPresetTip(pct) {
    selectedPresetTip = pct;
    tipCustomInput.value = '';
    updateDisplay();
  }

  /**
   * When user types in custom tip, clear preset selection so custom is used.
   */
  function onCustomTipInput() {
    selectedPresetTip = null;
    updateDisplay();
  }

  function onBillInput() {
    updateDisplay();
  }

  function onNumPeopleInput() {
    updateDisplay();
  }

  // Attach input listeners for real-time updates
  billInput.addEventListener('input', onBillInput);
  tipCustomInput.addEventListener('input', onCustomTipInput);
  numPeopleInput.addEventListener('input', onNumPeopleInput);

  tipButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var pct = parseInt(btn.getAttribute('data-tip'), 10);
      selectPresetTip(pct);
    });
  });

  // Initial display (all dashes)
  updateDisplay();
})();
