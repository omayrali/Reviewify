export const EMAIL_LOGO_CID = "reviewify-logo";

export const emailLogoAttachment = {
  filename: "reviewify-logo.png",
  path: "src/common/assets/reviewify-logo.png",
  cid: EMAIL_LOGO_CID,
};

export const wrapEmail = (content) => `
  <div style="background:#f4f4f7;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:8px;">
      <tr>
        <td style="padding:24px 32px;border-bottom:1px solid #e5e7eb;">
          <img src="cid:${EMAIL_LOGO_CID}" alt="Reviewify" width="152" height="48" style="display:block;" />
        </td>
      </tr>
      <tr>
        <td style="padding:24px 32px;color:#1f2937;font-size:15px;line-height:1.6;">
          ${content}
        </td>
      </tr>
      <tr>
        <td style="padding:16px 32px;border-top:1px solid #e5e7eb;color:#6b7280;font-size:12px;">
          This is an automated message from Reviewify. Please do not reply.
        </td>
      </tr>
    </table>
  </div>
`;
