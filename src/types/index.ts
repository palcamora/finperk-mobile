export interface PushDeviceRegistration {
  token: string;
  platform: "ios" | "android";
}

export function formatCentsToEUR(amountCents: number): string {
  return `${(amountCents / 100).toFixed(2)} EUR`;
}
