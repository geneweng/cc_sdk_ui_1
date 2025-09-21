"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import type { DiagramData } from "@/types/diagram"

interface DiagramViewerProps {
  diagramData: DiagramData
  onReset?: () => void
  className?: string
}

export function DiagramViewer({ diagramData, onReset, className = "" }: DiagramViewerProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [mermaid, setMermaid] = React.useState<typeof import("mermaid").default | null>(null)

  // Load Mermaid.js dynamically
  React.useEffect(() => {
    const loadMermaid = async () => {
      try {
        const mermaidModule = await import("mermaid")
        const mermaidInstance = mermaidModule.default

        // Configure Mermaid with dark theme
        mermaidInstance.initialize({
          startOnLoad: false,
          theme: "dark",
          themeVariables: {
            primaryColor: diagramData.renderOptions?.theme?.primary || "#3b82f6",
            primaryTextColor: diagramData.renderOptions?.theme?.text || "#f8fafc",
            primaryBorderColor: diagramData.renderOptions?.theme?.accent || "#06b6d4",
            lineColor: diagramData.renderOptions?.theme?.accent || "#06b6d4",
            secondaryColor: diagramData.renderOptions?.theme?.secondary || "#8b5cf6",
            tertiaryColor: diagramData.renderOptions?.theme?.background || "#0f172a",
            background: diagramData.renderOptions?.theme?.background || "#0f172a",
            mainBkg: diagramData.renderOptions?.theme?.background || "#0f172a",
            secondBkg: "#1e293b",
            tertiaryBkg: "#334155",
          },
          flowchart: {
            useMaxWidth: true,
            htmlLabels: true,
            curve: "basis",
          },
          fontFamily: "Inter, system-ui, sans-serif",
          fontSize: diagramData.renderOptions?.styling?.fontSize || 14,
        })

        setMermaid(mermaidInstance)
      } catch (err) {
        console.error("Failed to load Mermaid:", err)
        setError(`Failed to load diagram renderer: ${err instanceof Error ? err.message : "Unknown error"}`)
      }
    }

    loadMermaid()
  }, [diagramData.renderOptions])

  // Render diagram when Mermaid is loaded
  React.useEffect(() => {
    if (!mermaid || !containerRef.current) return

    const renderDiagram = async () => {
      try {
        setIsLoading(true)
        setError(null)

        const containerId = `mermaid-${Date.now()}`
        const { svg } = await mermaid.render(containerId, diagramData.mermaidSyntax)

        if (containerRef.current) {
          containerRef.current.innerHTML = svg

          // Add interactive features
          const svgElement = containerRef.current.querySelector("svg")
          if (svgElement && diagramData.renderOptions?.interactions) {
            // Enable zoom and pan if configured
            if (diagramData.renderOptions.interactions.zoom) {
              svgElement.style.cursor = "grab"
            }

            // Add click handlers for nodes if configured
            if (diagramData.renderOptions.interactions.clickable) {
              const nodes = svgElement.querySelectorAll(".node")
              nodes.forEach((node, index) => {
                node.addEventListener("click", () => {
                  const nodeData = diagramData.nodes[index]
                  if (nodeData) {
                    console.log("Node clicked:", nodeData)
                    // Dispatch custom event for node interaction
                    window.dispatchEvent(
                      new CustomEvent("nodeClick", { detail: nodeData })
                    )
                  }
                })
              })
            }
          }
        }

        setIsLoading(false)
      } catch (err) {
        console.error("Failed to render diagram:", err)
        console.error("Mermaid syntax:", diagramData.mermaidSyntax)
        setError(`Failed to render diagram: ${err instanceof Error ? err.message : "Unknown error"}`)
        setIsLoading(false)
      }
    }

    renderDiagram()
  }, [mermaid, diagramData])

  const handleDownloadSVG = () => {
    const svgElement = containerRef.current?.querySelector("svg")
    if (!svgElement) return

    const svgData = new XMLSerializer().serializeToString(svgElement)
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" })
    const url = URL.createObjectURL(svgBlob)

    const link = document.createElement("a")
    link.href = url
    link.download = `${diagramData.metadata?.stats?.totalNodes || "diagram"}-architecture.svg`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const handleCopyMermaid = async () => {
    try {
      await navigator.clipboard.writeText(diagramData.mermaidSyntax)
      // Visual feedback could be added here
    } catch (err) {
      console.error("Failed to copy to clipboard:", err)
    }
  }

  if (error) {
    return (
      <div className={`space-y-4 ${className}`}>
        <div className="text-center space-y-2">
          <p className="text-destructive">Error: {error}</p>
          <Button onClick={() => window.location.reload()} variant="outline">
            Refresh Page
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Diagram header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-foreground">
            Architecture Diagram
          </h2>
          {diagramData.metadata?.stats && (
            <p className="text-sm text-muted-foreground">
              {diagramData.metadata.stats.totalNodes} components, {" "}
              {diagramData.metadata.stats.totalRelationships} relationships
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button onClick={handleDownloadSVG} variant="outline" size="sm">
            Download SVG
          </Button>
          <Button onClick={handleCopyMermaid} variant="outline" size="sm">
            Copy Mermaid
          </Button>
          {onReset && (
            <Button onClick={onReset} variant="outline" size="sm">
              Analyze Another
            </Button>
          )}
        </div>
      </div>

      {/* Diagram container */}
      <div className="relative">
        {isLoading && (
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-10">
            <div className="flex items-center space-x-2 text-muted-foreground">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              <span>Rendering diagram...</span>
            </div>
          </div>
        )}

        <div
          ref={containerRef}
          className="border border-border rounded-lg bg-background p-4 min-h-[400px] overflow-auto"
          style={{
            backgroundColor: diagramData.renderOptions?.theme?.background || "#0f172a",
          }}
        />
      </div>

      {/* Diagram metadata */}
      {diagramData.metadata && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          {/* Statistics */}
          {diagramData.metadata.stats && (
            <div className="space-y-2">
              <h3 className="font-medium text-foreground">Statistics</h3>
              <dl className="space-y-1 text-muted-foreground">
                <div className="flex justify-between">
                  <dt>Components:</dt>
                  <dd>{diagramData.metadata.stats.totalNodes}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Relationships:</dt>
                  <dd>{diagramData.metadata.stats.totalRelationships}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Complexity:</dt>
                  <dd>{diagramData.metadata.stats.complexity}/10</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Max Depth:</dt>
                  <dd>{diagramData.metadata.stats.depth}</dd>
                </div>
                {diagramData.metadata.stats.circularDependencies > 0 && (
                  <div className="flex justify-between text-orange-500">
                    <dt>Circular Dependencies:</dt>
                    <dd>{diagramData.metadata.stats.circularDependencies}</dd>
                  </div>
                )}
              </dl>
            </div>
          )}

          {/* Warnings and recommendations */}
          <div className="space-y-2">
            <h3 className="font-medium text-foreground">Analysis</h3>
            <div className="space-y-2">
              {diagramData.metadata.warnings && diagramData.metadata.warnings.length > 0 && (
                <div className="space-y-1">
                  <p className="text-xs font-medium text-orange-500">Warnings:</p>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    {diagramData.metadata.warnings.map((warning, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <span className="text-orange-500 mt-0.5">•</span>
                        <span>{warning}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {diagramData.metadata.recommendations && diagramData.metadata.recommendations.length > 0 && (
                <div className="space-y-1">
                  <p className="text-xs font-medium text-blue-500">Recommendations:</p>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    {diagramData.metadata.recommendations.map((rec, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <span className="text-blue-500 mt-0.5">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Generated timestamp */}
      <div className="text-xs text-muted-foreground text-center">
        Generated at {diagramData.metadata?.generatedAt?.toLocaleString()}
      </div>
    </div>
  )
}