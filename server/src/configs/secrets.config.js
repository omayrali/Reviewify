import { GetSecretValueCommand, SecretsManagerClient } from "@aws-sdk/client-secrets-manager";

export const loadSecrets = async () => {
  const secretName = process.env.SECRET_NAME;

  if (!secretName) {
    return;
  }

  const client = new SecretsManagerClient({ region: process.env.AWS_REGION });
  const result = await client.send(new GetSecretValueCommand({ SecretId: secretName }));
  const secrets = JSON.parse(result.SecretString);

  Object.assign(process.env, secrets);
};
