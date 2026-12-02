import React from "react";
import { createRoot } from "react-dom/client";
import { AnalyticsTracker } from "../../src/components/analytics-tracker";
createRoot(document.getElementById("root")!).render(
  <AnalyticsTracker enabled />,
);
