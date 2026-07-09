// Plain, on-brand HTML email templates. Kept dependency-free (no MJML/React
// Email) to minimize build complexity at this stage — swap in a templating
// engine later without changing call sites in auth.service.ts.
const wrapper = (title: string, body: string) => `
<!doctype html>
<html>
  <body style="font-family: Georgia, serif; background:#f7f5f2; padding:32px; color:#1a1a1a;">
    <table style="max-width:480px; margin:0 auto; background:#ffffff; border-radius:8px; padding:32px;">
      <tr><td>
        <h1 style="font-size:20px; letter-spacing:0.05em; text-transform:uppercase; margin-bottom:24px;">Maison</h1>
        <h2 style="font-size:16px; margin-bottom:16px;">${title}</h2>
        ${body}
        <p style="margin-top:32px; font-size:12px; color:#888;">If you didn't request this, you can safely ignore this email.</p>
      </td></tr>
    </table>
  </body>
</html>`;

export function verificationEmailTemplate(name: string, verifyUrl: string, otp: string) {
  return wrapper(
    'Verify your email',
    `<p>Hi ${name},</p>
     <p>Welcome to Maison. Confirm your email address using either option below:</p>
     <p><a href="${verifyUrl}" style="display:inline-block; background:#1a1a1a; color:#fff; padding:12px 24px; text-decoration:none; border-radius:4px;">Verify email</a></p>
     <p>Or enter this code in the app: <strong style="font-size:20px; letter-spacing:0.1em;">${otp}</strong></p>
     <p>This code expires shortly, so use it soon.</p>`,
  );
}

export function otpEmailTemplate(name: string, otp: string) {
  return wrapper(
    'Your verification code',
    `<p>Hi ${name},</p>
     <p>Your one-time verification code is:</p>
     <p style="font-size:24px; letter-spacing:0.15em; font-weight:bold;">${otp}</p>`,
  );
}

export function passwordResetEmailTemplate(name: string, resetUrl: string) {
  return wrapper(
    'Reset your password',
    `<p>Hi ${name},</p>
     <p>We received a request to reset your password. This link expires shortly.</p>
     <p><a href="${resetUrl}" style="display:inline-block; background:#1a1a1a; color:#fff; padding:12px 24px; text-decoration:none; border-radius:4px;">Reset password</a></p>`,
  );
}

export function welcomeEmailTemplate(name: string) {
  return wrapper('Welcome to Maison', `<p>Hi ${name},</p><p>Your account is now verified. Enjoy the collection.</p>`);
}

export function orderConfirmationEmailTemplate(
  name: string,
  orderNumber: string,
  total: number,
  items: { name: string; size: string; quantity: number; price: number }[],
) {
  const rows = items
    .map(
      (item) => `
    <tr>
      <td style="padding:8px 0; border-bottom:1px solid #eee;">${item.name} (${item.size}) × ${item.quantity}</td>
      <td style="padding:8px 0; border-bottom:1px solid #eee; text-align:right;">$${(item.price * item.quantity).toFixed(2)}</td>
    </tr>`,
    )
    .join('');

  return wrapper(
    'Order confirmed',
    `<p>Hi ${name},</p>
     <p>Thank you for your order <strong>${orderNumber}</strong>. Here's a summary:</p>
     <table style="width:100%; border-collapse:collapse; margin:16px 0;">${rows}</table>
     <p style="text-align:right; font-weight:bold;">Total: $${total.toFixed(2)}</p>
     <p>We'll email you again once your order ships.</p>`,
  );
}
