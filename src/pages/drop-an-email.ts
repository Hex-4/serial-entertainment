export const prerender = false;
import type { APIRoute } from "astro";
import { Resend } from "resend";

const resend = new Resend(import.meta.env.RESEND_API_KEY);

const rateLimit = new Map<string, number[]>();
const RATE_WINDOW = 60_000;
const RATE_MAX = 3;

function isRateLimited(ip: string): boolean {
	const now = Date.now();
	const hits = (rateLimit.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW);
	if (hits.length >= RATE_MAX) return true;
	hits.push(now);
	rateLimit.set(ip, hits);
	return false;
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
	if (isRateLimited(clientAddress)) {
		return new Response("slow down there!", { status: 429 });
	}

	// This does two things: first, add the user to our Contacts in Resend, and then send a confirmation email with the waitlist-welcome template
	let body: { email?: string };
	try {
		body = await request.json();
	} catch {
		return new Response("invalid json", { status: 400 });
	}

	const { email } = body;
	if (!email) {
		return new Response("missing email", { status: 400 });
	}

	const { data: existing } = await resend.contacts.get({ email });
	if (existing) {
		if (existing.unsubscribed) {
			await resend.contacts.update({ email, unsubscribed: false });
			return new Response("you've been re-subscribed", { status: 200 });
		}
		return new Response("you're already in, silly!", { status: 409 });
	}

	const unsubscribe_key = crypto.randomUUID();

	const { error: createError } = await resend.contacts.create({
		email,
		properties: {
			unsubscribe_key: unsubscribe_key,
		},
	});

	if (createError) {
		return new Response("failed to create contact", { status: 500 });
	}

	const { error: sendError } = await resend.emails.send({
		from: "SERIAL ENTERTAINMENT <yo@serial.quest>",
		to: email,
		template: {
			id: "waitlist-welcome",
			variables: {
				unsubscribe_key: unsubscribe_key,
				email: email,
			},
		},
	});

	if (sendError) {
		return new Response("failed to send email", { status: 500 });
	}

	return new Response(null, { status: 200 });
};
