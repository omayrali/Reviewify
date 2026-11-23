import { InvokeCommand, LambdaClient } from "@aws-sdk/client-lambda";

const lambda = new LambdaClient({ region: process.env.AWS_REGION });

export const callModule = async (moduleName, action, payload) => {
  if (process.env.MODULE_TRANSPORT === "lambda") {
    const res = await lambda.send(
      new InvokeCommand({
        FunctionName: `reviewify-${moduleName}`,
        Payload: JSON.stringify({ action, payload }),
      }),
    );
    const result = JSON.parse(Buffer.from(res.Payload).toString());
    if (res.FunctionError) throw new Error(result.errorMessage);
    return result;
  }

  const { actions } = await import(`../../modules/${moduleName}/${moduleName}.internal.js`);
  return actions[action](payload);
};
