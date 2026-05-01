import Versions from './components/Versions'
import electronLogo from './assets/electron.svg'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

function App(): React.JSX.Element {
  const ipcHandle = (): void => window.electron.ipcRenderer.send('ping')

  return (
    <div className="bg-background text-foreground relative isolate flex min-h-screen flex-col px-6 py-10 font-sans antialiased">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,oklch(0.488_0.243_264.376_/_0.12),transparent)]"
      />
      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-10">
        <div className="flex flex-col items-center gap-4 text-center">
          <img
            alt="Electron"
            className="h-24 w-24 opacity-90 [-webkit-user-drag:none]"
            src={electronLogo}
          />
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Badge variant="secondary">shadcn/ui</Badge>
            <Badge variant="outline">Tailwind v4</Badge>
            <Badge variant="outline">electron-vite</Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Stack is wired up
          </h1>
          <p className="text-muted-foreground max-w-lg text-base text-pretty">
            Theme tokens + <span className="text-foreground font-mono text-sm">cn()</span>. Open
            devtools with{' '}
            <code className="bg-muted text-foreground rounded-md px-1.5 py-0.5 font-mono text-sm">
              F12
            </code>{' '}
            and try IPC below.
          </p>
        </div>

        <div className="grid w-full gap-4 sm:grid-cols-3">
          <div className="bg-card text-card-foreground border-border hover:border-ring/40 rounded-2xl border p-5 shadow-sm transition-colors">
            <p className="text-primary text-xs font-semibold tracking-wide uppercase">Scan</p>
            <p className="text-muted-foreground mt-2 text-sm">
              Renderer TSX is picked up by Tailwind&apos;s Vite pipeline.
            </p>
          </div>
          <div className="bg-card text-card-foreground border-border hover:border-ring/40 rounded-2xl border p-5 shadow-sm transition-colors">
            <p className="text-primary text-xs font-semibold tracking-wide uppercase">HMR</p>
            <p className="text-muted-foreground mt-2 text-sm">
              Edit components — electron-vite hot-reloads like plain Vite.
            </p>
          </div>
          <div className="bg-card text-card-foreground border-border hover:border-ring/40 rounded-2xl border p-5 shadow-sm transition-colors sm:col-span-1">
            <p className="text-primary text-xs font-semibold tracking-wide uppercase">CLI</p>
            <p className="text-muted-foreground mt-2 text-sm">
              Run <span className="text-foreground font-mono">bunx shadcn@latest add …</span> —
              files go under <span className="text-foreground font-mono">src/renderer/src</span>.
            </p>
          </div>
        </div>

        <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
          <Button variant="outline" asChild>
            <a href="https://electron-vite.org/" rel="noreferrer" target="_blank">
              electron-vite docs
            </a>
          </Button>
          <Button type="button" onClick={ipcHandle}>
            Send IPC ping
          </Button>
        </div>
      </main>
      <Versions />
    </div>
  )
}

export default App
