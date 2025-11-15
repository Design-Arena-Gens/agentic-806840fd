import { NextResponse } from 'next/server';
import { AgentRunRequest } from '@/lib/types';
import { runAgenticDiscovery } from '@/lib/agents/aggregator';
import { z } from 'zod';

const requestSchema = z.object({
  startDate: z.string().refine((value) => !Number.isNaN(new Date(value).valueOf()), {
    message: 'Invalid date'
  }),
  sources: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        description: z.string().optional(),
        type: z.literal('rss'),
        config: z.object({
          url: z.string().url(),
          language: z.string().optional(),
          country: z.string().optional()
        })
      })
    )
    .min(1),
  keywords: z.array(z.string()).optional()
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const data = requestSchema.parse(json) as AgentRunRequest;
    const response = await runAgenticDiscovery(data);
    return NextResponse.json(response);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.flatten() }, { status: 400 });
    }
    console.error(error);
    return NextResponse.json({ error: 'Unexpected error' }, { status: 500 });
  }
}
