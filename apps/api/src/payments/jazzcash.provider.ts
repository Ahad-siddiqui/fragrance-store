// JazzCash implementation of PaymentProvider — JazzCash's Mobile Wallet /
// Page Redirect API signs requests with an HMAC-SHA256 "secure hash" built
// from the sorted `pp_*` fields plus the merchant's integrity salt. Field
// names below follow JazzCash's documented Page Redirect integration.
import { createHmac } from 'crypto';
import { env } from '../config/env';
import type { PaymentProvider } from './provider.interface';

function secureHash(fields: Record<string, string>): string {
  const sorted = Object.keys(fields)
    .filter((key) => fields[key] !== undefined && fields[key] !== '')
    .sort()
    .map((key) => fields[key])
    .join('&');
  return createHmac('sha256', env.jazzcash.integritySalt).update(`${env.jazzcash.integritySalt}&${sorted}`).digest('hex');
}

export class JazzCashProvider implements PaymentProvider {
  async initiate(orderId: string, amount: number) {
    if (!env.jazzcash.merchantId) throw new Error('JazzCash is not configured');

    const now = new Date();
    const txnDateTime = now.toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
    const txnRefNo = `T${txnDateTime}${orderId.slice(-6)}`;

    const fields: Record<string, string> = {
      pp_Version: '1.1',
      pp_TxnType: 'MWALLET',
      pp_Language: 'EN',
      pp_MerchantID: env.jazzcash.merchantId,
      pp_Password: env.jazzcash.password,
      pp_TxnRefNo: txnRefNo,
      pp_Amount: String(Math.round(amount * 100)),
      pp_TxnCurrency: 'PKR',
      pp_TxnDateTime: txnDateTime,
      pp_BillReference: orderId,
      pp_Description: `Order ${orderId}`,
      pp_ReturnURL: `${env.apiBaseUrl}/api/v1/payments/webhook/jazzcash`,
    };
    const pp_SecureHash = secureHash(fields);

    return {
      reference: txnRefNo,
      redirectUrl: `${env.jazzcash.baseUrl}/CustomerPortal/transactionmanagement/merchantform?${new URLSearchParams({
        ...fields,
        pp_SecureHash,
      }).toString()}`,
    };
  }

  verifyWebhook(payload: unknown, signature: string) {
    if (!env.jazzcash.integritySalt || typeof payload !== 'object' || payload === null) return false;
    const fields = payload as Record<string, string>;
    const { pp_SecureHash: _ignored, ...rest } = fields;
    return secureHash(rest) === signature;
  }

  async refund() {
    throw new Error('JazzCash refunds must be initiated through the merchant portal');
  }
}
