import { Card, CardTitle } from '../components/ui/Card.tsx';
import { Badge } from '../components/ui/Badge.tsx';

export default function Home({ appName }: { appName: string }) {
  return (
    <div className="flex flex-col gap-4 py-8">
      <div className="flex items-center gap-2">
        <h1 className="font-display text-display text-fg">Welcome to {appName}</h1>
        <Badge tone="accent">new</Badge>
      </div>
      <p className="text-sm text-muted">
        Scaffolded with Vite + React + Tailwind v4. Edit <code>src/pages/Home.tsx</code> to begin.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardTitle>Design system</CardTitle>
          <p className="mt-1 text-sm text-muted">
            Buttons, inputs, dialogs, and more live in <code>src/components/ui/</code> — theme tokens only, no hard-coded colors.
          </p>
        </Card>
        <Card>
          <CardTitle>Routing</CardTitle>
          <p className="mt-1 text-sm text-muted">
            Routes live in <code>src/pages/</code> and mount in <code>src/App.tsx</code>. Add e2e coverage in <code>e2e/</code>.
          </p>
        </Card>
      </div>
    </div>
  );
}
