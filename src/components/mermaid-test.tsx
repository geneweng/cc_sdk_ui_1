'use client';

import { MermaidDiagram } from './mermaid-diagram';

export function MermaidTest() {
  const testCode = `graph TD
    A[Start] --> B{Is it working?}
    B -->|Yes| C[Great!]
    B -->|No| D[Debug]
    D --> B

    style A fill:#e1f5fe
    style C fill:#e8f5e8`;

  return (
    <div className="p-4 border rounded-lg">
      <h3 className="text-lg font-semibold mb-4">Mermaid Test</h3>
      <MermaidDiagram code={testCode} />
    </div>
  );
}