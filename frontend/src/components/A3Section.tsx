interface A3SectionProps {
  title: string;
  children: React.ReactNode;
}

export default function A3Section({ title, children }: A3SectionProps) {
  return (
    <div className="border-2 border-slate-800 p-4 h-full flex flex-col">
      <h2 className="text-lg font-extrabold uppercase bg-slate-800 text-white px-2 py-1 mb-3">
        {title}
      </h2>
      <div className="flex-grow overflow-auto">
        {children}
      </div>
    </div>
  );
}
