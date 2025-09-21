import { RepositoryAnalyzer } from "@/components/repository-analyzer";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Main content */}
      <main className="container mx-auto px-4 py-8">
        <RepositoryAnalyzer />
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-sm text-muted-foreground">
            <p>
              Built with Next.js, TypeScript, and Mermaid.js.{" "}
              <a
                href="https://github.com/anthropics/claude-code-sdk-python"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Powered by Claude Code SDK
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}