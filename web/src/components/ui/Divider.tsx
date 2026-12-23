const Line = () => <div className="w-full h-0 border border-white/10 m-3 inline-block"></div>;

export default function Divider({ text }: { text: string }) {
    return (
        <div className="mt-6 mb-2 flex flex-row">
            <Line />
            <h2 className="text-xl text-center inline-block w-full">{text}</h2>
            <Line />
        </div>
    );
}