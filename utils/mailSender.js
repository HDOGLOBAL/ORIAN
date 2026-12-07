import { Resend } from "resend";

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const getFromAddress = () => process.env.EMAIL_FROM || "sales@hdotrade.com";
const getAdminAddress = () => {
  const admin = process.env.ADMIN_EMAIL;
  if (admin) return admin;
  const from = process.env.EMAIL_FROM;
  if (from && !from.includes("resend.dev")) return from;
  return "sales@hdotrade.com";
};

const buildOrderRows = (cartItems = []) =>
  cartItems
    .map(
      (item) => `
        <tr>
          <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">${escapeHtml(item.name || "Product")}</td>
          <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.qty || 0}</td>
          <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb; text-align: right;">€${Number(item.price || 0).toFixed(2)}</td>
        </tr>`
    )
    .join("");

const buildVatLines = (order) => {
  const vat = order?.vat;
  if (!vat) return "";
  const rate =
    vat.ratePercent === 0 || vat.ratePercent
      ? `${vat.ratePercent}%`
      : "";
  return `
      <p style="margin: 0 0 4px;"><strong>VAT rate:</strong> ${escapeHtml(rate)}</p>
      <p style="margin: 0 0 4px;"><strong>VAT treatment:</strong> ${escapeHtml(vat.exemptionReason || vat.scheme || "")}</p>`;
};

const buildOrderSummaryHtml = (order) => {
  const totals = order?.totals || {};
  const cartItems = order?.cartItems || [];

  return `
    <div style="font-family: Arial, sans-serif; color: #111827; line-height: 1.6;">
      <h2 style="margin-bottom: 8px;">New order received</h2>
      <p style="margin: 0 0 16px;">A new order has been placed on your store.</p>
      <p style="margin: 0 0 8px;"><strong>Customer:</strong> ${escapeHtml(order?.firstName || "") + " " + escapeHtml(order?.lastName || "")}</p>
      <p style="margin: 0 0 8px;"><strong>Email:</strong> ${escapeHtml(order?.email || "")}</p>
      <p style="margin: 0 0 8px;"><strong>Tracking ID:</strong> ${escapeHtml(order?.trackingId || "")}</p>
      <p style="margin: 0 0 8px;"><strong>Payment status:</strong> ${order?.paid ? "Paid" : "Pending"}</p>
      <p style="margin: 0 0 16px;"><strong>Order Link:</strong> <a href="${process.env.NEXT_PUBLIC_SITE_URL || 'https://hdotrade.eu'}/auth/dashboard/orders/${order?._id?.toString() || order?.id || ''}" style="color: #4f46e5; text-decoration: underline;">${process.env.NEXT_PUBLIC_SITE_URL || 'https://hdotrade.eu'}/auth/dashboard/orders/${order?._id?.toString() || order?.id || ''}</a></p>

      <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
        <thead>
          <tr style="background: #f3f4f6; text-align: left;">
            <th style="padding: 8px 0;">Item</th>
            <th style="padding: 8px 0;">Qty</th>
            <th style="padding: 8px 0; text-align: right;">Price</th>
          </tr>
        </thead>
        <tbody>${buildOrderRows(cartItems)}</tbody>
      </table>

      <p style="margin: 0 0 4px;"><strong>Subtotal:</strong> €${Number(totals.subtotal || 0).toFixed(2)}</p>
      <p style="margin: 0 0 4px;"><strong>Discount:</strong> €${Number(totals.discount || 0).toFixed(2)}</p>
      <p style="margin: 0 0 4px;"><strong>Shipping:</strong> €${Number(totals.shipping || 0).toFixed(2)}</p>
      <p style="margin: 0 0 4px;"><strong>Tax:</strong> €${Number(totals.tax || 0).toFixed(2)}</p>
      ${buildVatLines(order)}
      <p style="margin: 0 0 8px;"><strong>Grand total:</strong> €${Number(totals.grandTotal || 0).toFixed(2)}</p>
      <p style="margin: 0;">Please review the order in the admin dashboard.</p>
    </div>`;
};

const buildCustomerConfirmationHtml = (order) => {
  const totals = order?.totals || {};
  const cartItems = order?.cartItems || [];

  return `
    <div style="font-family: Arial, sans-serif; color: #111827; line-height: 1.6;">
      <h2 style="margin-bottom: 8px;">Thank you for your order</h2>
      <p style="margin: 0 0 16px;">We have received your order and it is currently being processed.</p>
      <p style="margin: 0 0 8px;"><strong>Order ID:</strong> ${escapeHtml(order?.trackingId || "")}</p>
      <p style="margin: 0 0 16px;"><strong>Delivery address:</strong> ${escapeHtml(order?.streetAddress || "")}, ${escapeHtml(order?.city || "")}, ${escapeHtml(order?.zip || "")}</p>

      <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
        <thead>
          <tr style="background: #f3f4f6; text-align: left;">
            <th style="padding: 8px 0;">Item</th>
            <th style="padding: 8px 0;">Qty</th>
            <th style="padding: 8px 0; text-align: right;">Price</th>
          </tr>
        </thead>
        <tbody>${buildOrderRows(cartItems)}</tbody>
      </table>

      <p style="margin: 0 0 4px;"><strong>Subtotal:</strong> €${Number(totals.subtotal || 0).toFixed(2)}</p>
      <p style="margin: 0 0 4px;"><strong>Discount:</strong> €${Number(totals.discount || 0).toFixed(2)}</p>
      <p style="margin: 0 0 4px;"><strong>Shipping:</strong> €${Number(totals.shipping || 0).toFixed(2)}</p>
      <p style="margin: 0 0 4px;"><strong>Tax:</strong> €${Number(totals.tax || 0).toFixed(2)}</p>
      ${buildVatLines(order)}
      <p style="margin: 0 0 8px;"><strong>Grand total:</strong> €${Number(totals.grandTotal || 0).toFixed(2)}</p>
      <p style="margin: 0;">We will contact you if we need any additional information.</p>
    </div>`;
};

export const sendEmailWithPDF = async (customerEmail, pdfBytes) => {
  const resend = new Resend(process.env.RESEND_API_KEY);

  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
    console.warn("Email notifications skipped: missing Resend configuration.");
    return;
  }

  const attachments = [
    {
      filename: "order-confirmation.pdf",
      content: Buffer.isBuffer(pdfBytes) ? pdfBytes.toString("base64") : pdfBytes,
      contentType: "application/pdf",
      disposition: "attachment",
    },
  ];

  const response = await resend.emails.send({
    from: getFromAddress(),
    to: customerEmail,
    subject: "Your Order Confirmation",
    text: "Thank you for your order! Please find the attached order confirmation PDF.",
    html: "<p>Thank you for your order! Please find the attached order confirmation PDF.</p>",
    attachments,
  });

  if (response.error) {
    throw new Error(response.error.message || "Failed to send email");
  }
};

export const sendNewOrderNotifications = async (order) => {
  if (!order?.email) {
    return;
  }

  const resend = new Resend(process.env.RESEND_API_KEY);

  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
    console.warn("Email notifications skipped: missing Resend configuration.");
    return;
  }

  const adminEmail = getAdminAddress();
  let customerEmail = order.email;

  // If using Resend sandbox (onboarding@resend.dev), redirect customer email to admin
  // since Resend sandbox only allows sending to the account owner's email address
  if (process.env.EMAIL_FROM && process.env.EMAIL_FROM.includes("resend.dev")) {
    console.warn(`Resend sandbox mode active. Redirecting customer notification (${customerEmail}) to admin email (${adminEmail}) to avoid delivery block.`);
    customerEmail = adminEmail;
  }

  const adminPayload = {
    from: getFromAddress(),
    to: adminEmail,
    subject: `New order received - ${order.trackingId || "N/A"}`,
    text: `A new order has been placed by ${order.firstName || ""} ${order.lastName || ""}. Tracking ID: ${order.trackingId || "N/A"}`,
    html: buildOrderSummaryHtml(order),
  };

  const customerPayload = {
    from: getFromAddress(),
    to: customerEmail,
    subject: "Your order has been received",
    text: `Thank you for your order ${order.firstName || ""}. Your order ID is ${order.trackingId || "N/A"}.`,
    html: buildCustomerConfirmationHtml(order),
  };

  const results = await Promise.allSettled([
    resend.emails.send(adminPayload),
    resend.emails.send(customerPayload),
  ]);

  results.forEach((result, index) => {
    const target = index === 0 ? "admin" : "customer";
    if (result.status === "rejected") {
      console.error(`Order email notification to ${target} failed (promise rejected):`, result.reason);
    } else {
      const response = result.value;
      if (response && response.error) {
        console.error(`Order email notification to ${target} failed:`, response.error.message || response.error);
      } else {
        console.log(`Order email notification to ${target} succeeded:`, response?.data);
      }
    }
  });
};

export const mailSender = {
  sendEmailWithPDF,
  sendNewOrderNotifications,
};
