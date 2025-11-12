"use client";

import { useState } from "react";
import { useMutation } from "react-query";
import { Loader2, Copy } from "lucide-react";
import toast from "react-hot-toast";

export default function PlaygroundPage() {
  const [provider, setProvider] = useState<"openai" | "anthropic">("openai");
  const [model, setModel] = useState("gpt-4o-mini");
  const [system, setSystem] = useState("You are a helpful assistant.");
  const [user, setUser] = useState("");
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(512);

  const complete = useMutation(async () => {
    const res = await fetch("/api/playground/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        provider,
        model,
        messages: [
          ...(system ? [{ role: "system", content: system }] : []),
          { role: "user", content: user },
        ],
        temperature,
        maxTokens,
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Request failed");
    }
    return res.json();
  }, {
    onError: (e: any) => { toast.error(e.message) }
  });

  const response = complete.data?.content || "";

  const curl = `curl -X POST "$APP_URL/api/playground/complete" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {{API_KEY}}" \
  -d '{
    "provider": "${provider}",
    "model": "${model}",
    "messages": [
      ${system ? `{ "role": "system", "content": ${JSON.stringify(system)} },` : ""}
      { "role": "user", "content": ${JSON.stringify(user)} }
    ],
    "temperature": ${temperature},
    "maxTokens": ${maxTokens}
  }'`;

  const node = `import fetch from 'node-fetch';

const res = await fetch(process.env.APP_URL + '/api/playground/complete', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + process.env.API_KEY,
  },
  body: JSON.stringify({
    provider: '${provider}',
    model: '${model}',
    messages: [
      ${system ? `{ role: 'system', content: ${JSON.stringify(system)} },` : ""}
      { role: 'user', content: ${JSON.stringify(user)} }
    ],
    temperature: ${temperature},
    maxTokens: ${maxTokens}
  })
});
const data = await res.json();
console.log(data.content);`;

  const copy = (text: string) => { navigator.clipboard.writeText(text); toast.success('Copied'); };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">API Playground</h1>
        <p className="text-gray-600">Experiment with models and copy code snippets</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Provider</label>
              <select className="input" value={provider} onChange={(e) => setProvider(e.target.value as any)}>
                <option value="openai">OpenAI</option>
                <option value="anthropic">Anthropic</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Model</label>
              <input className="input" value={model} onChange={(e) => setModel(e.target.value)} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">System</label>
            <textarea className="input" rows={3} value={system} onChange={(e) => setSystem(e.target.value)} />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">User Prompt</label>
            <textarea className="input" rows={6} value={user} onChange={(e) => setUser(e.target.value)} placeholder="Ask something..." />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Temperature</label>
              <input className="input" type="number" step="0.1" min="0" max="2" value={temperature} onChange={(e) => setTemperature(parseFloat(e.target.value))} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Max Tokens</label>
              <input className="input" type="number" min="1" max="4096" value={maxTokens} onChange={(e) => setMaxTokens(parseInt(e.target.value))} />
            </div>
          </div>

          <button className="btn btn-primary" onClick={() => complete.mutate()} disabled={complete.isLoading}>
            {complete.isLoading ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Running...</>) : 'Run'}
          </button>

          {response && (
            <div className="mt-4 p-3 bg-gray-50 rounded">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold">Response</h3>
              </div>
              <pre className="text-sm whitespace-pre-wrap">{response}</pre>
            </div>
          )}
        </div>

        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">cURL</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => copy(curl)}><Copy className="w-4 h-4" /></button>
          </div>
          <pre className="text-xs whitespace-pre-wrap">{curl}</pre>

          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Node.js</h3>
            <button className="btn btn-secondary btn-sm" onClick={() => copy(node)}><Copy className="w-4 h-4" /></button>
          </div>
          <pre className="text-xs whitespace-pre-wrap">{node}</pre>
        </div>
      </div>
    </div>
  );
}
