import { Injectable } from '@nestjs/common';
import { Configuration, OpenAIApi } from "openai";

@Injectable()
export class OpenaiService {
	private openai: OpenAIApi;

	constructor() {
		const configuration = new Configuration({
			apiKey: process.env.OPENAI_API_KEY,
			basePath: 'https://api.openai.com/v1'
		});
		this.openai = new OpenAIApi(configuration);
	}

	async getAnswer(query: string, kbContent: string): Promise<any> {
		const prompt = `Using the following knowledge base content:\n\n${kbContent}\n\nAnswer the question:\n${query}\n`;
		const completion = await this.openai.createChatCompletion({
			model: "gpt-4o",
			messages: [
				{
					role: "user",
					content: prompt,
				},
			],
			max_tokens: 200,
			temperature: 0.7,
		});
		return completion?.data?.choices[0]?.message?.content.trim();
	}
}