export type ApiHandlerResult =
  | { handled: false }
  | { handled: true; status?: number; body: unknown }

export type GatewayOkContext = {
  ok: (data: unknown, extra?: Record<string, unknown>) => unknown
}
