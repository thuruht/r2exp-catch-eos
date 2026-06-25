import { R2Explorer } from "r2-explorer";
import { EmailMessage } from "cloudflare:email";

type Env = {
	ASSETS: Fetcher;
	bucket: R2Bucket;
	boxmail: SendEmail;
};

const explorer = R2Explorer({
	readonly: false,
	cfAccessTeamName: "distwer",
	emailRouting: {
		targetBucket: "bucket",
	},
});

async function handleEmailMeta(request: Request, env: Env): Promise<Response> {
	const url = new URL(request.url);
	const key = url.searchParams.get("key");
	if (!key) return Response.json({ error: "Missing key" }, { status: 400 });

	const obj = await env.bucket.get(key);
	if (!obj) return Response.json({ error: "Not found" }, { status: 404 });

	let email: any;
	try {
		email = await obj.json();
	} catch {
		return Response.json({ error: "Invalid email format" }, { status: 422 });
	}

	return Response.json({
		from: email.from?.address ?? "",
		fromName: email.from?.name ?? "",
		to: email.to?.[0]?.address ?? "",
		subject: email.subject ?? "",
		date: email.date ?? "",
		messageId: email.messageId ?? "",
		text: (email.text ?? "").slice(0, 4000),
	});
}

async function handleSend(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
	let body: {
		from: string;
		to: string;
		cc?: string;
		subject: string;
		text: string;
		inReplyTo?: string;
		references?: string;
	};
	try {
		body = await request.json();
	} catch {
		return Response.json({ error: "Invalid JSON body" }, { status: 400 });
	}

	const { from, to, cc, subject, text, inReplyTo, references } = body;

	if (!from || !to || !subject || !text) {
		return Response.json({ error: "Required fields: from, to, subject, text" }, { status: 400 });
	}

	const msgId = `<${Date.now()}.${Math.random().toString(36).slice(2)}@eos-lab.org>`;
	const sentDate = new Date();

	const mimeHeaders: string[] = [
		`MIME-Version: 1.0`,
		`Date: ${sentDate.toUTCString()}`,
		`Message-ID: ${msgId}`,
		`From: ${from}`,
		`To: ${to}`,
	];
	if (cc) mimeHeaders.push(`Cc: ${cc}`);
	mimeHeaders.push(`Subject: ${subject}`);
	if (inReplyTo) mimeHeaders.push(`In-Reply-To: ${inReplyTo}`);
	if (references) mimeHeaders.push(`References: ${references}`);
	mimeHeaders.push(`Content-Type: text/plain; charset=utf-8`);

	const raw = `${mimeHeaders.join("\r\n")}\r\n\r\n${text}`;
	const message = new EmailMessage(from, to, raw);

	try {
		await env.boxmail.send(message);

		// Store in R2 so the sent folder surfaces in R2 Explorer
		const sentKey = `.r2-explorer/emails/sent/${sentDate.getTime()}-${crypto.randomUUID()}.json`;
		const sentPayload = {
			messageId: msgId,
			from: { address: from, name: "" },
			to: [{ address: to, name: "" }],
			cc: cc ? cc.split(",").map((a: string) => ({ address: a.trim(), name: "" })) : [],
			subject,
			date: sentDate.toISOString(),
			text,
			html: null,
			attachments: [],
		};
		ctx.waitUntil(
			env.bucket.put(sentKey, JSON.stringify(sentPayload), {
				customMetadata: {
					subject,
					from_address: from,
					from_name: "",
					to_address: to,
					to_name: "",
					has_attachments: "false",
					read: "true",
					timestamp: String(sentDate.getTime()),
				},
			})
		);

		return Response.json({ success: true, messageId: msgId });
	} catch (err: unknown) {
		const msg = err instanceof Error ? err.message : String(err);
		return Response.json({ error: msg }, { status: 500 });
	}
}

export default {
	async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		const url = new URL(request.url);

		if (request.method === "GET" && url.pathname === "/api/email-meta") {
			return handleEmailMeta(request, env);
		}
		if (request.method === "POST" && url.pathname === "/api/send") {
			return handleSend(request, env, ctx);
		}

		return explorer.fetch(request, env as any, ctx);
	},

	async email(event: { raw: unknown; rawSize: unknown }, env: Env, ctx: ExecutionContext): Promise<void> {
		return explorer.email(event, env as any, ctx);
	},
};
