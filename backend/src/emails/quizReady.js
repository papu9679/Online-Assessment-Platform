const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => entities[char]);

export default function quizReadyEmail(name, quiz, modelName, link) {
	const details = [
		['Topic', quiz.topic],
		['Difficulty', quiz.difficulty],
		['Questions', quiz.questions.length],
		['Time per question', quiz.questionTimer + ' seconds'],
		['AI model', modelName],
	];
	const rows = details.map(([label, value]) => `
		<tr>
			<th align="left" style="padding:10px;color:#acbad0;font-weight:400">${label}</th>
			<td align="right" style="padding:10px;color:#f2f5ff;overflow-wrap:anywhere">${escapeHtml(value)}</td>
		</tr>`).join('');

	return `<!doctype html>
	<html lang="en"><head><meta charset="utf-8"></head><body style="margin:0;background:#090e1b;padding:24px 12px;font:16px/1.5 Arial,sans-serif;color:#f2f5ff">
		<div style="max-width:520px;margin:auto;padding:28px;background:#141e32;border:1px solid #31405a;border-radius:20px">
			<strong style="color:#abaeff;font-size:20px">Assessly</strong>
			<h1 style="font-size:26px">Your quiz is ready!</h1>
			<p>Hi ${escapeHtml(name)}, we generated and saved your quiz.</p>
			<h2 style="font-size:20px;overflow-wrap:anywhere">${escapeHtml(quiz.title)}</h2>
			<table width="100%" style="background:#10192b;font-size:14px">${rows}</table>
			<p style="margin:28px 0"><a href="${escapeHtml(link)}" style="display:inline-block;background:#4f46e5;color:white;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold">Continue</a></p>
			<p style="color:#acbad0;font-size:13px">Continue to start or resume your quiz, or view your results after you finish.</p>
		</div>
	</body></html>`;
}
