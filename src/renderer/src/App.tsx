import Versions from './components/Versions'
import electronLogo from './assets/electron.svg'

function App(): React.JSX.Element {
  const ipcHandle = (): void => window.electron.ipcRenderer.send('ping')

  return (
    <div className="relative isolate flex min-h-screen flex-col bg-gradient-to-br from-zinc-950 via-slate-900 to-cyan-950 px-6 py-10 font-sans text-zinc-100 antialiased">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(34,211,238,0.12),transparent)]"
      />
      <main className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center gap-10">
        <div className="flex flex-col items-center gap-4 text-center">
          <img
            alt="Electron"
            className="h-24 w-24 drop-shadow-[0_0_24px_rgba(34,211,238,0.35)] [-webkit-user-drag:none]"
            src={electronLogo}
          />
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-medium tracking-wide text-cyan-200 uppercase">
              Tailwind v4
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium tracking-wide text-zinc-300 uppercase">
              electron-vite
            </span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Stack is wired up
          </h1>
          <p className="max-w-lg text-base text-pretty text-zinc-400">
            Utilities + Prettier class sorting. Open devtools with{' '}
            <code className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono text-sm text-cyan-200">
              F12
            </code>{' '}
            and try IPC below.
          </p>
        </div>

        <div className="grid w-full gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-xl backdrop-blur-md transition hover:border-cyan-400/25">
            <p className="text-xs font-semibold tracking-wide text-cyan-300 uppercase">Scan</p>
            <p className="mt-2 text-sm text-zinc-400">
              Renderer TSX is included in Tailwind&apos;s content pipeline via the Vite plugin.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-xl backdrop-blur-md transition hover:border-cyan-400/25">
            <p className="text-xs font-semibold tracking-wide text-cyan-300 uppercase">HMR</p>
            <p className="mt-2 text-sm text-zinc-400">
              Edit classes and save — electron-vite hot-reloads the renderer like a normal Vite app.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-xl backdrop-blur-md transition hover:border-cyan-400/25 sm:col-span-1">
            <p className="text-xs font-semibold tracking-wide text-cyan-300 uppercase">Sort</p>
            <p className="mt-2 text-sm text-zinc-400">
              Run <span className="font-mono text-zinc-300">bun run format</span> — Tailwind classes
              reorder automatically.
            </p>
          </div>
        </div>

        <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
          <a
            className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/10 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-white/15"
            href="https://electron-vite.org/"
            rel="noreferrer"
            target="_blank"
          >
            electron-vite docs
          </a>
          <button
            className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-6 py-3 text-sm font-semibold text-cyan-100 shadow-[0_0_24px_-4px_rgba(34,211,238,0.5)] transition hover:bg-cyan-500/25"
            type="button"
            onClick={ipcHandle}
          >
            Send IPC ping
          </button>
        </div>
      </main>
      <Versions />
    </div>
  )
}

export default App
