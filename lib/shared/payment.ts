import { PAYMENT_METHODS } from "@/lib/shared/constants";
import { formatIDR, formatMonthLabel } from "@/lib/shared/format";

type MonthlyPayment = { month: string; amount: number };

function formatPaymentLine({ month, amount }: MonthlyPayment) {
  return `${formatMonthLabel(month, { timeZone: "UTC" })} — ${formatIDR(amount)}`;
}

export function getPaymentMethod(paymentMethodId: string) {
  return PAYMENT_METHODS.find((method) => method.id === paymentMethodId) ?? null;
}

export function buildWhatsAppPaymentText({
  memberName,
  paymentMethodId,
  totalKas,
  totalWifi,
  totalPayment,
  kasPayments,
  wifiPayments,
}: {
  memberName: string;
  paymentMethodId: string;
  totalKas: number;
  totalWifi: number;
  totalPayment: number;
  kasPayments: MonthlyPayment[];
  wifiPayments: MonthlyPayment[];
}) {
  const methodLabel = getPaymentMethod(paymentMethodId)?.label ?? "";
  const hasWifi = wifiPayments.length > 0;

  if (kasPayments.length === 0) {
    const wifiMonths = wifiPayments.map(({ month }) => month).join(", ");
    const wifiSummary = hasWifi ? `wifi bulan ${wifiMonths} (${formatIDR(totalWifi)})` : "";
    return encodeURIComponent(
      `Halo mas, saya ${memberName} mau bayar ${wifiSummary} total ${formatIDR(totalPayment)} via ${methodLabel} ini ya buktinya.`,
    );
  }

  const paymentType = hasWifi ? "kas dan WiFi" : "kas";
  const lines = [
    `Halo mas, saya ${memberName} mau bayar ${paymentType} via ${methodLabel}. Ini ya buktinya.`,
    "",
    "*Rincian Kas*",
    ...kasPayments.map(formatPaymentLine),
  ];

  if (hasWifi) {
    lines.push(
      `*Subtotal Kas — ${formatIDR(totalKas)}*`,
      "",
      "",
      "*Rincian WiFi*",
      ...wifiPayments.map(formatPaymentLine),
      `*Subtotal WiFi — ${formatIDR(totalWifi)}*`,
      "",
    );
  }

  lines.push("", `*Total Pembayaran — ${formatIDR(totalPayment)}*`);
  return encodeURIComponent(lines.join("\n"));
}
