import { useState } from 'react'
import { ArrowDown, ArrowUpRight, Check, Copy, Zap } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Versions from './components/Versions'
import appInfo from '../../shared/app-info.json'

const stack = [
	{
		number: '01',
		name: 'Electron',
		detail: 'Native window. Web possibilities.',
		href: 'https://www.electronjs.org/docs/latest/'
	},
	{
		number: '02',
		name: 'React + TypeScript',
		detail: 'Your ideas, with a little type safety.',
		href: 'https://electron-vite.org/guide/'
	},
	{
		number: '03',
		name: 'Tailwind + shadcn',
		detail: 'Make every last detail yours.',
		href: 'https://ui.shadcn.com/'
	}
]

const App = (): React.JSX.Element => {
	const [copyStatus, setCopyStatus] = useState('Copy command')
	const handleCopy = async (): Promise<void> => {
		try {
			if (window.electrovite) await window.electrovite.copyDevelopmentCommand()
			else await navigator.clipboard.writeText('bun run dev')
			setCopyStatus('Copied!')
		} catch {
			setCopyStatus('Select and copy the command below')
		}
	}
	return (
		<div className="relative isolate min-h-screen overflow-hidden bg-[#09090b] font-sans text-[#eeeef3] antialiased">
			<div
				aria-hidden="true"
				className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-120 bg-[radial-gradient(ellipse_at_top,#a69aff14,transparent_65%)]"
			/>
			<header className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 px-6 pt-7 sm:flex-row sm:px-12">
				<a
					href="#home"
					className="flex items-center gap-2 font-semibold tracking-tight outline-offset-8"
					aria-label={`${appInfo.name} home`}
				>
					<Zap className="size-5 fill-[#b4a6ff] text-[#b4a6ff]" aria-hidden="true" />
					{appInfo.name}
				</a>
				<nav
					aria-label="Main navigation"
					className="flex items-center gap-1 rounded-full border border-white/8 bg-white/4 p-1 text-xs text-zinc-400 sm:text-sm"
				>
					<a href="#home" className="rounded-full bg-white/8 px-4 py-2 text-white outline-offset-4">
						Home
					</a>
					<a
						href="#stack"
						className="rounded-full px-4 py-2 transition-colors hover:text-white focus-visible:text-white"
					>
						The stack
					</a>
					<a
						href="https://github.com/ardzero/electrovite"
						target="_blank"
						rel="noreferrer"
						className="hidden rounded-full px-4 py-2 transition-colors hover:text-white sm:block"
					>
						GitHub ↗
					</a>
				</nav>
			</header>
			<main id="home" className="mx-auto max-w-6xl px-6 sm:px-12">
				<section
					className="relative flex flex-col items-center pt-20 pb-18 text-center sm:pt-24 sm:pb-22"
					aria-labelledby="hero-title"
				>
					<Badge
						variant="outline"
						className="gap-2 rounded-full border-white/10 px-3 py-1.5 text-[10px] font-normal tracking-[0.16em] text-zinc-400 uppercase"
					>
						<span className="size-1.5 rounded-full bg-[#b4a6ff]" /> A little spark. A new beginning.
					</Badge>
					<h1
						id="hero-title"
						className="mt-7 text-[clamp(2.7rem,6.5vw,5rem)] leading-[1.06] font-semibold tracking-[-0.055em]"
					>
						Your next idea,
						<br />
						<span className="font-serif font-normal tracking-[-0.045em] text-[#b4a6ff] italic">
							at home on desktop.
						</span>
					</h1>
					<p className="mt-6 max-w-md text-sm leading-6 text-zinc-400 sm:text-base">
						Meet Electrovite. A thoughtfully wired starting point for building desktop apps that
						feel like you.
					</p>
					<div className="mt-8 flex flex-wrap justify-center gap-3">
						<Button
							asChild
							className="h-11 rounded-full bg-[#b4a6ff] px-6 text-[#171321] hover:bg-[#c5baff]"
						>
							<a href="https://electron-vite.org/guide/" target="_blank" rel="noreferrer">
								Start building <ArrowUpRight aria-hidden="true" />
							</a>
						</Button>
						<Button
							asChild
							variant="outline"
							className="h-11 rounded-full border-white/15 bg-transparent px-6 hover:bg-white/5"
						>
							<a href="#stack">
								Explore the stack <ArrowDown aria-hidden="true" />
							</a>
						</Button>
					</div>
					<div className="mt-10 flex items-center gap-4 rounded-xl border border-white/8 bg-[#121214] py-3 pr-3 pl-5 text-sm">
						<span aria-hidden="true" className="font-mono text-zinc-600">
							$
						</span>
						<code className="font-mono text-zinc-300">bun run dev</code>
						<Button
							onClick={handleCopy}
							variant="ghost"
							size="icon"
							aria-label="Copy development command"
							className="size-8 text-zinc-400"
						>
							{copyStatus === 'Copied!' ? (
								<Check aria-hidden="true" />
							) : (
								<Copy aria-hidden="true" />
							)}
						</Button>
					</div>
					<p role="status" className="mt-2 min-h-4 text-xs text-zinc-500">
						{copyStatus === 'Copy command'
							? 'Your workspace is ready. Make something good.'
							: copyStatus}
					</p>
				</section>
				<section
					id="stack"
					aria-labelledby="stack-title"
					className="scroll-mt-8 border-t border-white/10 pt-8 pb-12"
				>
					<div className="mb-7 flex flex-wrap items-end justify-between gap-4">
						<div>
							<p className="text-[10px] tracking-[0.2em] text-[#b4a6ff] uppercase">
								The foundations
							</p>
							<h2 id="stack-title" className="mt-2 text-2xl font-medium tracking-tight">
								Good tools. Great beginnings.
							</h2>
						</div>
						<p className="text-xs text-zinc-500">Familiar by design. Yours to change.</p>
					</div>
					<div className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-3">
						{stack.map((item) => (
							<a
								key={item.number}
								href={item.href}
								target="_blank"
								rel="noreferrer"
								className="group bg-[#101012] p-6 transition-colors hover:bg-[#17151d] focus-visible:bg-[#17151d] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#b4a6ff]"
							>
								<div className="flex items-center justify-between text-zinc-600">
									<span className="font-mono text-xs">/{item.number}</span>
									<ArrowUpRight
										aria-hidden="true"
										className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
									/>
								</div>
								<h3 className="mt-7 text-base font-medium">{item.name}</h3>
								<p className="mt-2 text-xs leading-5 text-zinc-500">{item.detail}</p>
							</a>
						))}
					</div>
					<p className="mt-5 text-xs leading-5 text-zinc-500">
						Make it yours in <code className="text-zinc-300">src/renderer/src/App.tsx</code>. Save
						to see your changes.
					</p>
				</section>
			</main>
			<footer className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 border-t border-white/8 px-6 py-6 sm:px-12">
				<Versions />
				<p className="text-xs text-zinc-500">
					Electrovite by{' '}
					<a
						href="https://ardastroid.com"
						target="_blank"
						rel="noreferrer"
						className="text-zinc-300 underline-offset-4 hover:underline"
					>
						ardzero
					</a>
					<span className="mx-2 text-zinc-700">/</span>Made to be made your own.
					<span className="mx-2 text-zinc-700">/</span>MIT
				</p>
			</footer>
		</div>
	)
}
export default App
