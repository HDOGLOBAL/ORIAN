import {
  getEuCountryByName,
  getEuCountryByViesCode,
  normalizeViesCountryCode,
} from "../database/euVatRates.js";

export function roundMoney(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return 0;
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

function otherEuCountry(code) {
  const country = getEuCountryByViesCode(code);
  return country && country.code !== "PT" ? country : null;
}

function blankVies(decision) {
  return {
    checkedAt: null,
    requestedNumber: "",
    countryCode: "",
    valid: null,
    unavailable: false,
    name: null,
    address: null,
    requestDate: null,
    decision,
  };
}

/**
 * Single VAT decision for website checkout.
 * Prices are VAT-exclusive euros. Taxable base is goods after discount plus shipping.
 * vies is the server VIES result, or null when the customer did not enter a number.
 */
export function calculateVat({
  destinationName = "",
  goodsNet = 0,
  discount = 0,
  shipping = 0,
  vies = null,
} = {}) {
  const goods = roundMoney(Math.max(0, Number(goodsNet) || 0));
  const discountAmount = roundMoney(Math.max(0, Number(discount) || 0));
  const shippingNet = roundMoney(Math.max(0, Number(shipping) || 0));
  const goodsAfterDiscount = roundMoney(Math.max(0, goods - discountAmount));
  const taxableBase = roundMoney(goodsAfterDiscount + shippingNet);

  const requestedNumber = String(vies?.requestedNumber || "").replace(/\s+/g, "");
  const prefix = normalizeViesCountryCode(
    vies?.countryCode || requestedNumber.slice(0, 2)
  );
  const numberWasEntered = requestedNumber.length >= 3;
  const viesValid = vies?.valid === true && vies?.unavailable !== true;
  const viesUnavailable = numberWasEntered && vies?.unavailable === true;
  const exempt =
    numberWasEntered && viesValid && Boolean(otherEuCountry(prefix));

  const destination = getEuCountryByName(destinationName);
  let scheme = "export";
  let ratePercent = 0;
  let exemptionReason = "export_outside_eu";

  if (!String(destinationName || "").trim()) {
    scheme = "incomplete";
    ratePercent = 0;
    exemptionReason = "country_required";
  } else if (destination?.code === "PT") {
    scheme = "domestic";
    ratePercent = destination.ratePercent;
    exemptionReason = "destination_portugal";
  } else if (destination && exempt) {
    scheme = "intra_community_exempt";
    ratePercent = 0;
    exemptionReason = "vies_valid_intra_community";
  } else if (destination) {
    scheme = "oss";
    ratePercent = destination.ratePercent;
    if (!numberWasEntered) exemptionReason = "oss_b2c";
    else if (viesUnavailable) exemptionReason = "vies_unavailable";
    else if (!viesValid) exemptionReason = "vies_invalid";
    else if (prefix === "PT") exemptionReason = "portuguese_vat";
    else exemptionReason = "vies_invalid";
  }

  const taxAmount = roundMoney((taxableBase * ratePercent) / 100);
  const grandTotal = roundMoney(taxableBase + taxAmount);
  const decision = scheme === "intra_community_exempt" ? "exempt" : "not_exempt";

  const viesRecord = numberWasEntered
    ? {
        checkedAt: vies?.checkedAt || null,
        requestedNumber,
        countryCode: prefix,
        valid: viesUnavailable ? null : viesValid,
        unavailable: viesUnavailable,
        formatError: vies?.formatError === true,
        name: vies?.name || null,
        address: vies?.address || null,
        requestDate: vies?.requestDate || null,
        decision,
      }
    : blankVies(decision);

  return {
    scheme,
    rate: ratePercent / 100,
    ratePercent,
    destinationCountryCode: destination?.code || null,
    destinationCountryName: String(destinationName || "").trim(),
    customerType: numberWasEntered ? "business" : "private",
    exemptionReason,
    goodsNet: goods,
    discount: discountAmount,
    shippingNet,
    taxableBase,
    taxAmount,
    grandTotal,
    vies: viesRecord,
  };
}
