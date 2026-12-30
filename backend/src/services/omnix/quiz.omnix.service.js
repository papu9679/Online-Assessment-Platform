import OpenAI from 'openai';

const client = new OpenAI({
	baseURL: 'https://omnix.acciojob.com/api/agents/v1',
	apiKey: process.env.OMNIX_API_KEY,
});

const quizSchema = {
	type: 'object',
	properties: {
		title: {
			type: 'string',
		},
		tags: {
			type: 'array',
			items: {
				type: 'string',
			},
		},
		questions: {
			type: 'array',
			items: {
				type: 'object',
				properties: {
					question: {
						type: 'string',
					},
					options: {
						type: 'array',
						items: {
							type: 'string',
						},
						minItems: 4,
						maxItems: 4,
					},
					correctOption: {
						type: 'integer',
						minimum: 0,
						maximum: 3,
					},
				},
				required: ['question', 'options', 'correctOption'],
			},
		},
	},
	required: ['title', 'tags', 'questions'],
};

const generateQuizWithOmnix = async (quizConfig, signal) => {
	const { topic, difficulty, numberOfQuestions } = quizConfig;

	const prompt = `
        Generate a multiple-choice quiz.

        Topic: ${topic}
        Difficulty: ${difficulty}
        Number of Questions: ${numberOfQuestions}

        Requirements:

        - Generate exactly ${numberOfQuestions} questions.
        - Every question must have exactly 4 options.
        - correctOption must be the index of the correct option.
        - correctOption must be between 0 and 3.
        - Generate a suitable title for the quiz.
        - Generate 3 to 5 relevant tags.
        - Questions should match the requested difficulty.
        - Avoid duplicate questions.
        - Return only valid JSON.
    `;

	try {
		const model = 'agent_fcy1ETtw1h6tr1fqTdtrr';
		const response = await client.chat.completions.create(
			{
				model, // GPT-6 Luna

				messages: [
					{
						role: 'system',
						content: `You are a quiz generator.
                    Return a valid JSON object matching this schema:
                    ${JSON.stringify(quizSchema)}`,
					},
					{
						role: 'user',
						content: prompt,
					},
				],

				// Request JSON output
				response_format: {
					type: 'json_object',
				},
			},
			{ signal, maxRetries: 0 },
		);

		const content = response.choices[0]?.message?.content;

		if (!content) {
			throw new Error('Empty response from AI model');
		}

		const quiz = JSON.parse(content);

		return {
			quiz,
			modelName:
				response.model && !response.model.startsWith('agent_')
					? response.model
					: 'GPT-6 Luna (Omnix)',
		};
	} catch (error) {
		console.error('Omnix Quiz Generation Error:', error.message);

		throw new Error('Failed to generate quiz using Omnix', {
			cause: error,
		});
	}
};

export default generateQuizWithOmnix;
