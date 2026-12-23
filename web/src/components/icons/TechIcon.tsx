export function TechIcon({
    name,
    className,
}: {
    name: string;
    className?: string;
}) {
    return (
        <img
            src={`https://raw.githubusercontent.com/catppuccin/vscode-icons/refs/heads/main/icons/mocha/${name}.svg`}
            alt={name}
            className={className}
        />
    );
}