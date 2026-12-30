function mailError(code, responseCode) {
	return Object.assign(new Error('Email delivery request failed'), {
		code,
		responseCode,
	});
}

export async function sendEmail(to, subject, html) {
	const key = process.env.BREVO_API_KEY?.trim();
	const from = process.env.EMAIL_FROM?.trim();
	const name = process.env.EMAIL_FROM_NAME?.trim() || 'Assessly';
	if (!key) throw mailError('MISSING_BREVO_API_KEY');
	if (!from) throw mailError('MISSING_EMAIL_FROM');
	if (!/^[^\s,;<>@]+@[^\s,;<>@]+$/.test(from))
		throw mailError('INVALID_EMAIL_FROM');
	if (typeof to !== 'string' || !/^[^\s,;<>@]+@[^\s,;<>@]+$/.test(to)) {
		throw mailError('INVALID_RECIPIENT');
	}

	let response;
	let result;
	try {
		response = await fetch('https://api.brevo.com/v3/smtp/email', {
			method: 'POST',
			headers: {
				'api-key': key,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				sender: { name, email: from },
				to: [{ email: to }],
				subject,
				htmlContent: html,
			}),
			signal: AbortSignal.timeout(10000),
			redirect: 'error',
		});
		result = await response.json();
	} catch (error) {
		if (error.name === 'TimeoutError') throw mailError('BREVO_TIMEOUT');
		throw mailError(
			response ? 'BREVO_INVALID_RESPONSE' : 'BREVO_NETWORK',
			response?.status,
		);
	}

	if (
		!response.ok ||
		typeof result?.messageId !== 'string' ||
		!result.messageId
	) {
		// Never log the request body, API key, recipient or password reset link.
		const code = /^[a-z_]{2,60}$/.test(result?.code ?? '')
			? result.code
			: 'BREVO_ERROR';
		throw mailError(code, response.status);
	}
	return { id: result.messageId };
}
