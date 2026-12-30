// File to create quiz from OpenAI

import OpenAI from 'openai';

const client = new OpenAI({
	baseURL: 'https://freemodel.in/v1',
	apiKey: process.env.FREEMODEL_API_KEY,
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

const generateQuizWithOpenAI = async (quizConfig, signal) => {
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
		const model = 'deepseek-v4.1-flash-1017';
		const response = await client.chat.completions.create(
			{
				model,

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

		return { quiz, modelName: response.model || model };
	} catch (error) {
		console.error('OpenAI Quiz Generation Error:', error.message);

		throw new Error('Failed to generate quiz using OpenAI', {
			cause: error,
		});
	}
};

export default generateQuizWithOpenAI;
