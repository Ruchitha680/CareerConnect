import type { Logger } from "pino";
import nodemailer, { type Transporter } from "nodemailer";
import type { Env } from "../config/env";
import type { DeviceTokenRecord } from "../models/notification";

export interface DeliveryMessage {
  userId: string;
  email: string | null;
  title: string;
  body: string;
  data: Record<string, unknown>;
  devices: DeviceTokenRecord[];
}

export interface DeliveryAdapter {
  readonly name: string;
  send(message: DeliveryMessage): Promise<void>;
}

export class EmailDeliveryAdapter implements DeliveryAdapter {
  readonly name = "email";

  constructor(
    private readonly transporter: Transporter,
    private readonly from: string,
    private readonly logger: Logger,
  ) {}

  async send(message: DeliveryMessage): Promise<void> {
    if (!message.email) {
      return;
    }
    await this.transporter.sendMail({
      from: this.from,
      to: message.email,
      subject: message.title,
      text: message.body,
    });
    this.logger.debug({ userId: message.userId }, "notification email sent");
  }
}

export interface ExpoPushMessage {
  to: string;
  title: string;
  body: string;
  data: Record<string, unknown>;
}

export async function sendExpoPush(messages: ExpoPushMessage[]): Promise<void> {
  const response = await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(messages),
  });
  if (!response.ok) {
    throw new Error(`Expo push request failed with status ${response.status}`);
  }
}

export class ExpoPushDeliveryAdapter implements DeliveryAdapter {
  readonly name = "push";

  constructor(
    private readonly sender: (messages: ExpoPushMessage[]) => Promise<void> = sendExpoPush,
    private readonly logger?: Logger,
  ) {}

  async send(message: DeliveryMessage): Promise<void> {
    const recipients = message.devices
      .filter((device) => device.platform !== "WEB" && device.token.startsWith("ExpoPushToken"))
      .map((device) => device.token);
    if (recipients.length === 0) {
      return;
    }
    await this.sender(
      recipients.map((token) => ({
        to: token,
        title: message.title,
        body: message.body,
        data: message.data,
      })),
    );
    this.logger?.debug({ userId: message.userId, recipients: recipients.length }, "push sent");
  }
}

export function createDeliveryAdapters(env: Env, logger: Logger): DeliveryAdapter[] {
  const adapters: DeliveryAdapter[] = [];
  if (env.SMTP_ENABLED === "true") {
    const transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: false,
    });
    adapters.push(new EmailDeliveryAdapter(transporter, env.SMTP_FROM, logger));
  }
  if (env.PUSH_ENABLED === "true") {
    adapters.push(new ExpoPushDeliveryAdapter(sendExpoPush, logger));
  }
  return adapters;
}
