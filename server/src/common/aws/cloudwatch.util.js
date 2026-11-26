import { CloudWatchLogsClient, PutLogEventsCommand } from "@aws-sdk/client-cloudwatch-logs";

const client = new CloudWatchLogsClient({ region: process.env.AWS_REGION });

export const sendLogEvent = async (entry) => {
  await client.send(
    new PutLogEventsCommand({
      logGroupName: process.env.LOG_GROUP,
      logStreamName: process.env.LOG_STREAM,
      logEvents: [{ timestamp: Date.now(), message: JSON.stringify(entry) }],
    }),
  );
};
