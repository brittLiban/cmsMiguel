import Stripe from "stripe";

export type CreateCheckoutSessionInput = {
  orderId: string;
  amountCents: number;
  currency: string;
  customerEmail: string;
  lineItems: Array<{
    title: string;
    quantity: number;
    unitAmountCents: number;
  }>;
  successUrl: string;
  cancelUrl: string;
};

export type CheckoutSessionResult = {
  provider: string;
  providerPaymentId: string;
  status: "paid" | "pending";
  checkoutUrl: string;
  rawResponse: Record<string, unknown>;
};

export type PaymentWebhookResult = {
  provider: string;
  orderId: string | null;
  providerPaymentId: string | null;
  status: "paid" | "ignored";
  rawResponse: Record<string, unknown>;
};

export interface PaymentGateway {
  provider: string;
  createCheckoutSession(input: CreateCheckoutSessionInput): Promise<CheckoutSessionResult>;
  handleWebhook?(payload: Buffer | string, signature?: string): Promise<PaymentWebhookResult>;
}

export class StubPaymentGateway implements PaymentGateway {
  provider = "stub";

  async createCheckoutSession(input: CreateCheckoutSessionInput): Promise<CheckoutSessionResult> {
    return {
      provider: this.provider,
      providerPaymentId: `stub_${input.orderId}`,
      status: "paid",
      checkoutUrl: "/checkout/success",
      rawResponse: {
        mode: "test",
        paid: true,
      },
    };
  }
}

export class StripePaymentGateway implements PaymentGateway {
  provider = "stripe";
  private readonly client: Stripe;

  constructor(secretKey: string, private readonly webhookSecret: string) {
    this.client = new Stripe(secretKey);
  }

  async createCheckoutSession(input: CreateCheckoutSessionInput): Promise<CheckoutSessionResult> {
    const session = await this.client.checkout.sessions.create({
      mode: "payment",
      customer_email: input.customerEmail,
      success_url: input.successUrl,
      cancel_url: input.cancelUrl,
      metadata: {
        orderId: input.orderId,
      },
      line_items: input.lineItems.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: input.currency.toLowerCase(),
          product_data: {
            name: item.title,
          },
          unit_amount: item.unitAmountCents,
        },
      })),
    });

    return {
      provider: this.provider,
      providerPaymentId: session.id,
      status: "pending",
      checkoutUrl: session.url ?? input.successUrl,
      rawResponse: {
        id: session.id,
        paymentStatus: session.payment_status,
      },
    };
  }

  async handleWebhook(payload: Buffer | string, signature?: string): Promise<PaymentWebhookResult> {
    if (!signature) {
      throw new Error("Missing Stripe signature");
    }

    const event = this.client.webhooks.constructEvent(payload, signature, this.webhookSecret);

    if (event.type !== "checkout.session.completed") {
      return {
        provider: this.provider,
        orderId: null,
        providerPaymentId: null,
        status: "ignored",
        rawResponse: {
          eventType: event.type,
        },
      };
    }

    const session = event.data.object as Stripe.Checkout.Session;

    return {
      provider: this.provider,
      orderId: session.metadata?.orderId ?? null,
      providerPaymentId: session.id,
      status: "paid",
      rawResponse: {
        id: session.id,
        paymentStatus: session.payment_status,
      },
    };
  }
}
