import { useState } from 'react'

function Versions(): React.JSX.Element {
  const [versions] = useState(window.electron.process.versions)

  return (
    <ul className="bg-card text-muted-foreground border-border fixed bottom-8 left-1/2 z-20 flex -translate-x-1/2 overflow-hidden rounded-full border px-1 py-1 font-mono text-xs shadow-2xl backdrop-blur-xl">
      <li className="border-border border-r px-4 py-2 last:border-r-0">
        Electron v{versions.electron}
      </li>
      <li className="border-border border-r px-4 py-2 last:border-r-0">
        Chromium v{versions.chrome}
      </li>
      <li className="px-4 py-2">Node v{versions.node}</li>
    </ul>
  )
}

export default Versions
