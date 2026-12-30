export default function paymentEmail(payment) {
	const { status, amount, credits, reason } = payment;
	const safe = reason
		?.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;');
	const detail = {
		PENDING:
			'We received your reference. Your credits will appear after manual bank verification.',
		APPROVED:
			'Your payment was verified and the credits were added to your wallet.',
		REJECTED: 'We could not verify the transfer. Reason: ' + safe,
	}[status];
	return (
		'<h2>Assessly · ' +
		status +
		'</h2><p>₹' +
		amount +
		' · ' +
		credits +
		' quiz credits</p><p>' +
		detail +
		'</p><p>See Dashboard → Credits for your payment history.</p>'
	);
}
