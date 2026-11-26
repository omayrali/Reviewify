import { CircleAlert, RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { STATE_MESSAGES } from "@/constants";
import { getErrorMessage } from "@/utils/api.util";

import StateMessage from "./StateMessage";

const ErrorState = ({ error, onRetry }) => {
  return (
    <div role="alert">
      <StateMessage
        tone="error"
        icon={CircleAlert}
        title={STATE_MESSAGES.ERROR_TITLE}
        description={getErrorMessage(error)}
        action={
          onRetry && (
            <Button variant="outline" onClick={onRetry} className="rounded-band">
              <RotateCw aria-hidden="true" />
              {STATE_MESSAGES.RETRY}
            </Button>
          )
        }
      />
    </div>
  );
};

export default ErrorState;
