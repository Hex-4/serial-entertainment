export const prerender = false;
import type { APIRoute } from "astro";
import { Resend } from "resend";

const resend = new Resend(import.meta.env.RESEND_API_KEY);

export const GET: APIRoute = async ({ url }) => {
	const email = url.searchParams.get("email");
	const key = url.searchParams.get("key");

	if (!email || !key) {
		return new Response("missing email or key", { status: 400 });
	}

	const { data: contact, error } = await resend.contacts.get({ email });

	if (error || !contact) {
		return new Response("contact not found", { status: 404 });
	}

	if (contact.properties?.unsubscribe_key?.value !== key) {
		return new Response("invalid key", { status: 403 });
	}

	await resend.contacts.update({
		email,
		unsubscribed: true,
	});

	return new Response("you've been unsubscribed. sorry to see you go :(", {
		status: 200,
		headers: { "Content-Type": "text/plain" },
	});
};
