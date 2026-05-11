export const DRIVER_ORDER_STATUS_TRANSITIONS: Record<string, string[]> = {
  assigned: ["in_progress", "on_route"],
  in_progress: ["on_route", "arrived", "completed"],
  on_route: ["arrived", "completed"],
  arrived: ["completed"],
};

export const ACTIVE_DRIVER_ORDER_STATUSES = [
  "assigned",
  "in_progress",
  "on_route",
  "arrived",
] as const;
