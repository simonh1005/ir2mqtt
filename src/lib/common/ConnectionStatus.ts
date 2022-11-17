export enum ConnectionStatus {
  healthy = "healthy",
  debugOnly = "debug mode",
  error = "error",
  startup = "startup",
}

export interface StatusSummary {
  irConnectionStatus: ConnectionStatus;
  mqttConnectionStatus: ConnectionStatus;
}
