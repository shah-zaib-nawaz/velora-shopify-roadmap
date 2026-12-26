import OpenAI from 'openai';
import { zodTextFormat } from 'openai/helpers/zod';
import { z } from 'zod';

const ProductSearchFilter = z.object({
  query: z.string(),
  maxPrice: z.number().nullable(),
  size: z.string().nullable(),
});

export async function parseSearchIntent(userMessage: string) {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const response = await client.responses.parse({
    model: 'gpt-4o',
    input: [
      { role: 'system', content: 'Extract structured fashion search filters from the user query.' },
      { role: 'user', content: userMessage },
    ],
    text: {
      format: zodTextFormat(ProductSearchFilter, 'product_search_filter'),
    },
  });
  return response.output_parsed;
}
