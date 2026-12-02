const Versions = (): React.JSX.Element => {
	const versions = window.electrovite?.versions
	if (!versions) return <p className="font-mono text-xs text-muted-foreground">Browser preview</p>
	return (
		<ul
			aria-label="Runtime versions"
			className="flex flex-wrap justify-center gap-x-6 gap-y-2 font-mono text-xs text-muted-foreground"
		>
			<li>Electron {versions.electron}</li>
			<li>Chromium {versions.chrome}</li>
			<li>Node {versions.node}</li>
		</ul>
	)
}
export default Versions
