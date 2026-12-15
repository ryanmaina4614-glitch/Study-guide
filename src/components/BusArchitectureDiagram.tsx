export function BusArchitectureDiagram() {
  return (
    <div className="my-5 rounded-lg border border-slate-200 bg-slate-50/70 p-4 sm:p-5 print-break-inside-avoid">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-xs font-semibold tracking-wide text-slate-700">
          Figure 1. System Bus Interconnection Diagram (Exam Drawing Reference)
        </p>
        <p className="text-xs text-slate-500">
          Label all 3 component blocks, all 3 buses, and directional arrows
        </p>
      </div>

      <svg
        viewBox="0 0 760 250"
        role="img"
        aria-label="System bus interconnection diagram showing CPU, Main Memory, and I/O Modules connected via Address, Data, and Control buses"
        className="w-full h-auto"
      >
        <defs>
          <marker
            id="arrow-end"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#1e3a8a" />
          </marker>
          <marker
            id="arrow-end-slate"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
          </marker>
        </defs>

        {/* Component Blocks */}
        <rect x="40" y="20" width="180" height="72" rx="6" fill="#ffffff" stroke="#1e3a8a" strokeWidth="1.75" />
        <text x="130" y="49" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">
          CPU
        </text>
        <text x="130" y="69" textAnchor="middle" fontSize="11" fill="#475569">
          CU · ALU · Registers
        </text>

        <rect x="290" y="20" width="180" height="72" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="380" y="49" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">
          Main Memory
        </text>
        <text x="380" y="69" textAnchor="middle" fontSize="11" fill="#475569">
          Words 0 ... N - 1
        </text>

        <rect x="540" y="20" width="180" height="72" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <text x="630" y="49" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">
          I/O Modules
        </text>
        <text x="630" y="69" textAnchor="middle" fontSize="11" fill="#475569">
          Keyboard · Disk · Display
        </text>

        {/* Horizontal Bus Lines */}
        {/* Control Bus */}
        <line x1="80" y1="142" x2="680" y2="142" stroke="#475569" strokeWidth="2" />
        <text x="20" y="146" fontSize="11" fontWeight="600" fill="#334155">
          Control
        </text>

        {/* Address Bus */}
        <line x1="80" y1="180" x2="680" y2="180" stroke="#1e3a8a" strokeWidth="2.2" />
        <text x="20" y="184" fontSize="11" fontWeight="600" fill="#1e3a8a">
          Address
        </text>

        {/* Data Bus */}
        <line x1="80" y1="218" x2="680" y2="218" stroke="#0f172a" strokeWidth="2.2" />
        <text x="20" y="222" fontSize="11" fontWeight="600" fill="#0f172a">
          Data
        </text>

        {/* Vertical taps: CPU (x=105, 130, 155) */}
        <line x1="105" y1="92" x2="105" y2="142" stroke="#475569" strokeWidth="1.5" markerStart="url(#arrow-end-slate)" markerEnd="url(#arrow-end-slate)" />
        <line x1="130" y1="92" x2="130" y2="178" stroke="#1e3a8a" strokeWidth="1.7" markerEnd="url(#arrow-end)" />
        <line x1="155" y1="95" x2="155" y2="215" stroke="#0f172a" strokeWidth="1.7" markerStart="url(#arrow-end-slate)" markerEnd="url(#arrow-end-slate)" />

        {/* Vertical taps: Main Memory (x=355, 380, 405) */}
        <line x1="355" y1="95" x2="355" y2="142" stroke="#475569" strokeWidth="1.5" markerStart="url(#arrow-end-slate)" />
        <line x1="380" y1="180" x2="380" y2="96" stroke="#1e3a8a" strokeWidth="1.7" markerEnd="url(#arrow-end)" />
        <line x1="405" y1="95" x2="405" y2="215" stroke="#0f172a" strokeWidth="1.7" markerStart="url(#arrow-end-slate)" markerEnd="url(#arrow-end-slate)" />

        {/* Vertical taps: I/O (x=605, 630, 655) */}
        <line x1="605" y1="95" x2="605" y2="142" stroke="#475569" strokeWidth="1.5" markerStart="url(#arrow-end-slate)" markerEnd="url(#arrow-end-slate)" />
        <line x1="630" y1="180" x2="630" y2="96" stroke="#1e3a8a" strokeWidth="1.7" markerEnd="url(#arrow-end)" />
        <line x1="655" y1="95" x2="655" y2="215" stroke="#0f172a" strokeWidth="1.7" markerStart="url(#arrow-end-slate)" markerEnd="url(#arrow-end-slate)" />

        {/* Right annotations */}
        <text x="692" y="146" fontSize="10" fill="#64748b">
          Read/Write/IRQ
        </text>
        <text x="692" y="184" fontSize="10" fill="#1e3a8a">
          1-way from CPU
        </text>
        <text x="692" y="222" fontSize="10" fill="#334155">
          2-way data
        </text>
      </svg>
    </div>
  );
}
