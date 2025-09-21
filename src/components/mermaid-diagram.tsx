'use client';

import { useEffect, useRef, useState } from 'react';

interface MermaidDiagramProps {
  code: string;
  className?: string;
  id?: string;
}

export function MermaidDiagram({ code, className = '', id }: MermaidDiagramProps) {
  const elementRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!code) {
      console.log('Mermaid: No code provided');
      setIsLoading(false);
      return;
    }

    console.log('Mermaid: Rendering diagram with code:', code);
    setIsLoading(true);
    setError(null);

    const renderDiagram = async () => {
      try {
        // Dynamically import mermaid to ensure it loads properly
        const mermaid = (await import('mermaid')).default;

        // Initialize mermaid with simple configuration
        mermaid.initialize({
          startOnLoad: false,
          theme: 'default',
          securityLevel: 'loose',
          flowchart: {
            useMaxWidth: true,
            htmlLabels: true
          }
        });

        const elementId = id || `mermaid-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
        console.log('Mermaid: Using element ID:', elementId);

        // Clear previous content
        if (elementRef.current) {
          elementRef.current.innerHTML = '';
        }

        // Render the diagram
        console.log('Mermaid: Starting render...');
        const { svg } = await mermaid.render(elementId, code);
        console.log('Mermaid: Render successful, SVG length:', svg.length);

        if (elementRef.current) {
          elementRef.current.innerHTML = svg;
          console.log('Mermaid: SVG inserted into DOM');
          setIsLoading(false);
        }
      } catch (error) {
        console.error('Error rendering Mermaid diagram:', error);
        setError(error instanceof Error ? error.message : String(error));
        setIsLoading(false);

        if (elementRef.current) {
          elementRef.current.innerHTML = `
            <div class="text-red-500 p-4 border border-red-200 rounded-md bg-red-50 dark:bg-red-900/20 dark:border-red-700">
              <h3 class="font-semibold">Error rendering diagram</h3>
              <p class="text-sm mt-1">Failed to parse Mermaid syntax. Please check the diagram code.</p>
              <details class="mt-2">
                <summary class="cursor-pointer text-xs">Show error details</summary>
                <pre class="text-xs mt-1 whitespace-pre-wrap">${error}</pre>
              </details>
              <details class="mt-2">
                <summary class="cursor-pointer text-xs">Show diagram code</summary>
                <pre class="text-xs mt-1 whitespace-pre-wrap bg-gray-100 dark:bg-gray-800 p-2 rounded">${code}</pre>
              </details>
            </div>
          `;
        }
      }
    };

    // Add a small delay to ensure DOM is ready
    const timer = setTimeout(renderDiagram, 100);
    return () => clearTimeout(timer);
  }, [code, id]);

  return (
    <div className={`mermaid-container ${className}`}>
      {isLoading && (
        <div className="flex items-center justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          <span className="ml-2 text-sm text-muted-foreground">Rendering diagram...</span>
        </div>
      )}
      {error && (
        <div className="text-red-500 p-4 border border-red-200 rounded-md bg-red-50 dark:bg-red-900/20 dark:border-red-700">
          <h3 className="font-semibold">Error rendering diagram</h3>
          <p className="text-sm mt-1">Failed to render Mermaid diagram: {error}</p>
        </div>
      )}
      <div
        ref={elementRef}
        className="mermaid-output"
        style={{ textAlign: 'center', minHeight: error || isLoading ? '0' : '200px' }}
      />
    </div>
  );
}

export default MermaidDiagram;