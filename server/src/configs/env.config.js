
const REQUIRED = [
  "DATABASE_URL",
  "JWT_ACCESS_SECRET",
  "JWT_ACCESS_EXP",
  "JWT_REFRESH_SECRET",
  "JWT_REFRESH_EXP",
  "CSRF_SECRET",
  "AWS_REGION",
  "EVIDENCE_BUCKET",
  "LOG_GROUP",
  "LOG_STREAM",
  "CORS_ORIGIN",
  "BREVO_API_KEY",
  "MAIL_FROM",
  "MAIL_FROM_NAME",
];

export const validateEnv = () => {
  const missing = REQUIRED.filter((name) => !process.env[name]);
  if (missing.length > 0) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  }
};
