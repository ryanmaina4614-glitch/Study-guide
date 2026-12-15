import { jsPDF } from 'jspdf';
import {
  ADDRESSING_MODES,
  ARCHITECTURE_COMPARISON,
  CACHE_MAPPING_POLICIES,
  IO_METHODS_COMPARISON,
  KEY_REGISTERS,
  LOGIC_GATES_SUMMARY,
  PIPELINE_HAZARDS,
  SYSTEM_BUSES,
} from '../data/coaGuideData';
import { UploadedStudyDoc } from './studyProfile';

interface PdfCursor {
  doc: jsPDF;
  y: number;
  pageWidth: number;
  pageHeight: number;
  marginX: number;
  contentWidth: number;
}

const COLORS = {
  ink: [15, 23, 42] as [number, number, number],
  body: [51, 65, 85] as [number, number, number],
  muted: [100, 116, 139] as [number, number, number],
  accent: [30, 58, 138] as [number, number, number],
  border: [203, 213, 225] as [number, number, number],
  surface: [241, 245, 249] as [number, number, number],
  codeBg: [248, 250, 252] as [number, number, number],
  amber: [180, 83, 9] as [number, number, number],
  amberBg: [255, 251, 235] as [number, number, number],
};

function addPageHeaderFooter(doc: jsPDF, pageNum: number, totalPages: number) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...COLORS.muted);
  doc.text('Computer Organization & Architecture - Exam Revision Sheet', 16, pageHeight - 10);
  doc.text(`Page ${pageNum} of ${totalPages}`, pageWidth - 16, pageHeight - 10, { align: 'right' });
}

function ensureSpace(ctx: PdfCursor, neededHeight: number) {
  if (ctx.y + neededHeight > ctx.pageHeight - 18) {
    ctx.doc.addPage();
    ctx.y = 18;
  }
}

function drawSectionHeader(ctx: PdfCursor, num: string, title: string) {
  ensureSpace(ctx, 18);
  ctx.y += 4;
  ctx.doc.setFont('helvetica', 'bold');
  ctx.doc.setFontSize(12.5);
  ctx.doc.setTextColor(...COLORS.accent);
  ctx.doc.text(`${num}. ${title}`, ctx.marginX, ctx.y);
  ctx.y += 2.5;
  ctx.doc.setDrawColor(...COLORS.border);
  ctx.doc.setLineWidth(0.35);
  ctx.doc.line(ctx.marginX, ctx.y, ctx.pageWidth - ctx.marginX, ctx.y);
  ctx.y += 5.5;
}

function drawBullet(ctx: PdfCursor, lead: string, text: string) {
  const lineH = 4.6;
  ctx.doc.setFont('helvetica', 'normal');
  ctx.doc.setFontSize(9.5);
  const fullText = lead ? `${lead}: ${text}` : text;
  const lines = ctx.doc.splitTextToSize(fullText, ctx.contentWidth - 5) as string[];
  ensureSpace(ctx, lines.length * lineH + 2);

  ctx.doc.setFillColor(...COLORS.accent);
  ctx.doc.circle(ctx.marginX + 1.4, ctx.y - 1.2, 0.7, 'F');

  if (lead) {
    // Render wrapped lines cleanly with bold lead-in on line 1 if it fits
    const leadText = `${lead}: `;
    ctx.doc.setFont('helvetica', 'bold');
    const leadWidth = ctx.doc.getTextWidth(leadText);
    if (leadWidth < ctx.contentWidth * 0.55) {
      ctx.doc.setTextColor(...COLORS.ink);
      ctx.doc.text(leadText, ctx.marginX + 4.5, ctx.y);

      const firstLineRemainingWidth = ctx.contentWidth - 4.5 - leadWidth;
      ctx.doc.setFont('helvetica', 'normal');
      ctx.doc.setTextColor(...COLORS.body);

      const words = text.split(' ');
      let firstLine = '';
      let idx = 0;
      while (idx < words.length) {
        const candidate = firstLine ? `${firstLine} ${words[idx]}` : words[idx];
        if (ctx.doc.getTextWidth(candidate) <= firstLineRemainingWidth) {
          firstLine = candidate;
          idx++;
        } else {
          break;
        }
      }
      ctx.doc.text(firstLine, ctx.marginX + 4.5 + leadWidth, ctx.y);
      ctx.y += lineH;

      const remaining = words.slice(idx).join(' ');
      if (remaining) {
        const restLines = ctx.doc.splitTextToSize(remaining, ctx.contentWidth - 4.5) as string[];
        for (const line of restLines) {
          ensureSpace(ctx, lineH + 2);
          ctx.doc.text(line, ctx.marginX + 4.5, ctx.y);
          ctx.y += lineH;
        }
      }
      ctx.y += 1.2;
      return;
    }
  }

  ctx.doc.setFont('helvetica', 'normal');
  ctx.doc.setTextColor(...COLORS.body);
  for (const line of lines) {
    ensureSpace(ctx, lineH + 2);
    ctx.doc.text(line, ctx.marginX + 4.5, ctx.y);
    ctx.y += lineH;
  }
  ctx.y += 1.2;
}

function drawParagraph(ctx: PdfCursor, text: string, bold = false) {
  const lineH = 4.6;
  ctx.doc.setFont('helvetica', bold ? 'bold' : 'normal');
  ctx.doc.setFontSize(9.5);
  ctx.doc.setTextColor(...(bold ? COLORS.ink : COLORS.body));
  const lines = ctx.doc.splitTextToSize(text, ctx.contentWidth) as string[];
  ensureSpace(ctx, lines.length * lineH + 2);
  for (const line of lines) {
    ctx.doc.text(line, ctx.marginX, ctx.y);
    ctx.y += lineH;
  }
  ctx.y += 1.5;
}

function drawCodeBlock(ctx: PdfCursor, lines: string[]) {
  const lineH = 4.4;
  const blockH = lines.length * lineH + 6;
  ensureSpace(ctx, blockH + 3);

  ctx.doc.setFillColor(...COLORS.codeBg);
  ctx.doc.setDrawColor(...COLORS.border);
  ctx.doc.setLineWidth(0.25);
  ctx.doc.roundedRect(ctx.marginX, ctx.y - 1.5, ctx.contentWidth, blockH, 1.5, 1.5, 'FD');

  ctx.doc.setFont('courier', 'normal');
  ctx.doc.setFontSize(8.7);
  ctx.doc.setTextColor(...COLORS.ink);

  let codeY = ctx.y + 3.2;
  for (const line of lines) {
    ctx.doc.text(line, ctx.marginX + 4, codeY);
    codeY += lineH;
  }
  ctx.y += blockH + 3;
}

function drawTable(
  ctx: PdfCursor,
  headers: string[],
  rows: string[][],
  colWidths: number[]
) {
  const lineH = 4.2;
  const padX = 2.5;
  const padY = 2.5;

  const drawHeaderRow = () => {
    const headerH = 7.5;
    ensureSpace(ctx, headerH + 8);
    ctx.doc.setFillColor(...COLORS.surface);
    ctx.doc.setDrawColor(...COLORS.border);
    ctx.doc.setLineWidth(0.25);
    ctx.doc.rect(ctx.marginX, ctx.y, ctx.contentWidth, headerH, 'FD');

    ctx.doc.setFont('helvetica', 'bold');
    ctx.doc.setFontSize(8.5);
    ctx.doc.setTextColor(...COLORS.ink);
    let x = ctx.marginX;
    headers.forEach((h, i) => {
      ctx.doc.text(h, x + padX, ctx.y + 5);
      x += colWidths[i];
    });
    ctx.y += headerH;
  };

  drawHeaderRow();

  for (const row of rows) {
    ctx.doc.setFont('helvetica', 'normal');
    ctx.doc.setFontSize(8.6);
    const wrappedCells = row.map((cell, i) =>
      ctx.doc.splitTextToSize(cell, colWidths[i] - padX * 2) as string[]
    );
    const maxLines = Math.max(...wrappedCells.map((c) => c.length));
    const rowH = maxLines * lineH + padY * 2;

    if (ctx.y + rowH > ctx.pageHeight - 18) {
      ctx.doc.addPage();
      ctx.y = 18;
      drawHeaderRow();
    }

    ctx.doc.setDrawColor(...COLORS.border);
    ctx.doc.setLineWidth(0.2);
    ctx.doc.rect(ctx.marginX, ctx.y, ctx.contentWidth, rowH, 'S');

    let x = ctx.marginX;
    wrappedCells.forEach((lines, colIdx) => {
      if (colIdx > 0) {
        ctx.doc.line(x, ctx.y, x, ctx.y + rowH);
      }
      ctx.doc.setFont('helvetica', colIdx === 0 ? 'bold' : 'normal');
      ctx.doc.setTextColor(...(colIdx === 0 ? COLORS.ink : COLORS.body));
      lines.forEach((line, lineIdx) => {
        ctx.doc.text(line, x + padX, ctx.y + padY + 3.2 + lineIdx * lineH);
      });
      x += colWidths[colIdx];
    });
    ctx.y += rowH;
  }
  ctx.y += 4;
}

export function generateCoaExamPdf(uploadedDocs: UploadedStudyDoc[] = []): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 16;
  const contentWidth = pageWidth - marginX * 2;

  const ctx: PdfCursor = {
    doc,
    y: 18,
    pageWidth,
    pageHeight,
    marginX,
    contentWidth,
  };

  // Document Masthead
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...COLORS.accent);
  doc.text('HIGH-YIELD EXAM REVISION GUIDE', marginX, ctx.y);
  ctx.y += 6.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(...COLORS.ink);
  doc.text('Computer Organization & Architecture', marginX, ctx.y);
  ctx.y += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...COLORS.muted);
  doc.text(
    'Aligned with Stallings Ch. 1, Bistriceanu Ch. 2, and First-Year IT CAT Revision Notes',
    marginX,
    ctx.y
  );
  ctx.y += 4;

  doc.setDrawColor(...COLORS.accent);
  doc.setLineWidth(0.7);
  doc.line(marginX, ctx.y, pageWidth - marginX, ctx.y);
  ctx.y += 6;

  // Section 1
  drawSectionHeader(ctx, '01', 'Architecture vs. Organization & Core Functions');
  drawBullet(
    ctx,
    'Computer Architecture',
    'Attributes visible to the programmer that directly affect logical execution (instruction set, bits per data type, I/O mechanisms, addressing modes). Enables backwards code compatibility across hardware generations (e.g., Intel x86, IBM System/370).'
  );
  drawBullet(
    ctx,
    'Computer Organization',
    'How hardware implements the architecture, transparent to the programmer (control signals, bus interfaces, memory technology, hardware multiply unit vs. repeated addition).'
  );
  drawBullet(
    ctx,
    'Basic Computer Functions',
    'Stallings view: Data processing, Data storage, Data movement, and Control. Notebook view: Input, Processing, Output, and Storage.'
  );

  // Section 2
  drawSectionHeader(ctx, '02', 'Stored-Program Concept & System Architectures');
  drawBullet(
    ctx,
    'Stored-Program Concept',
    'Both program instructions and data live in main memory, and the CPU fetches instructions to execute them. Advantage: change computer behavior via software rather than physically rewiring hardware.'
  );
  drawTable(
    ctx,
    ['Feature', 'Von Neumann Architecture', 'Harvard Architecture'],
    ARCHITECTURE_COMPARISON.map((r) => [r.feature, r.vonNeumann, r.harvard]),
    [34, 72, 72]
  );

  // Section 3
  drawSectionHeader(ctx, '03', 'Computer Structure, CPU Components & Registers');
  drawBullet(
    ctx,
    '4 Major Structural Components',
    'CPU, Main Memory, I/O Devices, and System Interconnection (System Bus).'
  );
  drawBullet(
    ctx,
    '4 CPU Components',
    'Control Unit (fetches/decodes instructions, issues control signals), ALU (arithmetic +,- and logic AND, OR, >), Registers (ultra-fast internal temporary storage), and Internal CPU Interconnections.'
  );
  drawTable(
    ctx,
    ['Register', 'Full Name', 'Exam Function & Key Notes'],
    KEY_REGISTERS.map((r) => [r.symbol, r.fullName, `${r.role} (${r.examTip})`]),
    [24, 44, 110]
  );
  drawBullet(
    ctx,
    'Classic IAS Model Specs',
    '40-bit memory word storing either one 40-bit data word or two 20-bit instructions (each = 8-bit opcode + 12-bit address).'
  );
  drawBullet(
    ctx,
    'Internal CPU Buses (Bistriceanu)',
    'Single-bus CPU relies heavily on the Accumulator (simple, low cost). Modern 3-bus CPU (Op1, Op2, Dest) feeds two operands into the ALU and writes results in parallel; also includes temp and IAR.'
  );

  // Section 4
  drawSectionHeader(ctx, '04', 'Instruction Cycle & Register-Transfer Notation (RTN)');
  drawParagraph(
    ctx,
    'Full Cycle: Fetch -> Decode -> Execute -> Store / Write-back -> Interrupt Check',
    true
  );
  drawCodeBlock(ctx, [
    'MAR <- PC                   (Place next instruction address into MAR)',
    'MBR <- M[MAR]               (Read instruction word from memory into MBR)',
    'IR  <- instruction opcode   (Load instruction/opcode into IR)',
    'PC  <- PC + 1               (Advance PC to the next instruction)',
  ]);
  drawBullet(
    ctx,
    'Stallings Hex Execution Trace',
    '1940: Opcode 1 loads AC from address 940. 5941: Opcode 5 adds contents of address 941 to AC. 2941: Opcode 2 stores AC back into address 941.'
  );
  drawBullet(
    ctx,
    'ALU Logic Tricks (Bistriceanu)',
    'Build XOR from AND/OR/NOT: (NOT A AND B) OR (A AND NOT B). Build NOT from SUB & XOR (with r0 = 0): SUB r2, r0, 1 (all 1s), then XOR r2, r2, r1 (since A XOR 1 = NOT A).'
  );

  // Section 5
  drawSectionHeader(ctx, '05', 'Interrupts & I/O Handling');
  drawBullet(
    ctx,
    'Polling vs. Interrupts',
    'Polling uses a CPU busy-wait loop repeatedly checking device status (wastes cycles). Interrupt-driven I/O lets the CPU execute other work until a device raises an IRQ.'
  );
  drawBullet(
    ctx,
    'Interrupt Categories',
    'By source: Hardware (keyboard, disk, timer), Software (trap/instruction), Program (overflow, divide by zero), Hardware failure (parity error). By control: Maskable (can be disabled) vs. Non-Maskable / NMI (cannot be ignored).'
  );
  drawParagraph(ctx, 'Interrupt Servicing Sequence (6 Steps in Order):', true);
  drawCodeBlock(ctx, [
    '1. Device or event raises an interrupt request (IRQ).',
    '2. CPU finishes the current instruction and checks for enabled interrupts.',
    '3. CPU saves current context/state (especially PC and Status/PSR flags).',
    '4. CPU loads the Interrupt Service Routine (ISR) start address into PC.',
    '5. ISR executes, handles the event, and clears/acknowledges the interrupt.',
    '6. CPU restores saved state (PC & PSR) and resumes the interrupted program.',
  ]);
  drawBullet(
    ctx,
    'Multiple Interrupts',
    'Handle either by disabling new interrupts during an ISR (sequential) or assigning priorities (higher-priority IRQ preempts a lower-priority ISR).'
  );

  // Section 6
  drawSectionHeader(ctx, '06', 'System Buses & Bus Hierarchies');
  drawTable(
    ctx,
    ['Bus Name', 'Carries', 'Direction', 'Performance / Capacity Impact'],
    SYSTEM_BUSES.map((b) => [b.name, b.carries, b.direction, b.impact]),
    [28, 48, 42, 60]
  );
  drawBullet(
    ctx,
    'Why Bus Hierarchies Exist',
    'Too many devices on one bus increase propagation delay and cause a bus bottleneck. Traditional hierarchy separates Local Bus (CPU-Cache), System Bus (Memory), and Expansion Bus (slow I/O). Mezzanine/High-Speed architecture (e.g., PCI) bridges fast I/O close to the CPU. Note: AGP is a point-to-point port, not a shared bus.'
  );
  drawBullet(
    ctx,
    'Bus Design Elements',
    'Dedicated vs. Multiplexed lines (shared lines save wires but add control complexity); Centralized vs. Distributed arbitration; Synchronous (clocked) vs. Asynchronous timing.'
  );

  // Section 7
  drawSectionHeader(ctx, '07', 'Clock, Timing & Performance');
  drawBullet(
    ctx,
    'Clock Cycle vs. Instruction Cycle',
    'A clock cycle is a single timing pulse (Hz / GHz; 1 GHz = 10^9 cycles/sec). One instruction cycle (fetch-decode-execute) often spans multiple clock cycles.'
  );
  drawBullet(
    ctx,
    'Why Higher GHz != Automatically Faster',
    'Real execution speed depends on Instruction Count (IC), Cycles Per Instruction (CPI), core count, cache hit rate, and memory bandwidth.'
  );
  drawBullet(
    ctx,
    'Speedup & Mismatch Fixes',
    'CPU speed outpaces DRAM transfer speed. Mitigate using Pipelining, on-chip L1/L2 Cache, Branch Prediction, Data Flow Analysis, Speculative Execution, and wider DRAM/data buses.'
  );

  // Section 8
  drawSectionHeader(ctx, '08', 'Instruction Set Architecture (ISA) & Addressing Modes');
  drawBullet(
    ctx,
    '5 Instruction Categories',
    'Data Transfer (LOAD, STORE, MOVE); Arithmetic (ADD, SUB, MUL, DIV); Logical/Bit (AND, OR, NOT, XOR, SHIFT); Control Transfer (JUMP, BRANCH, CALL, RETURN); I/O (IN, OUT).'
  );
  drawBullet(
    ctx,
    'RISC vs. CISC',
    'RISC uses fewer, fixed-length, pipelining-friendly instructions; CISC uses richer, variable-length instructions. Modern CPUs blend both approaches.'
  );
  drawTable(
    ctx,
    ['Addressing Mode', 'How Operand Is Located', 'Generic Example'],
    ADDRESSING_MODES.map((m) => [m.mode, m.mechanism, m.example]),
    [34, 110, 34]
  );

  // Section 9
  drawSectionHeader(ctx, '09', 'Memory Hierarchy, RAM/ROM, SRAM/DRAM & Cache');
  drawBullet(
    ctx,
    'Hierarchy (Fastest/Smallest/Costliest -> Slowest/Largest/Cheapest)',
    'CPU Registers -> Cache (L1, L2, L3) -> Main Memory (RAM) -> Secondary Storage (SSD/HDD) -> Offline/Tertiary Storage.'
  );
  drawBullet(
    ctx,
    'Volatile vs. Non-Volatile',
    'Volatile loses contents when power is off (RAM, Cache, Registers). Non-Volatile retains data without power (ROM, Flash, SSD, HDD).'
  );
  drawBullet(
    ctx,
    'SRAM vs. DRAM',
    'SRAM uses flip-flops, needs no refresh, is faster & costlier -> used for Cache. DRAM uses capacitors & transistors, requires periodic refresh, is denser & cheaper -> used for Main Memory.'
  );
  drawBullet(
    ctx,
    'Cache & Locality',
    'Cache Hit: data found in cache (fast). Cache Miss: fetch from RAM (slow). Temporal locality = recently used data reused soon. Spatial locality = nearby addresses accessed soon.'
  );

  // Section 10
  drawSectionHeader(ctx, '10', 'Quick Math & Common Exam Traps');
  drawCodeBlock(ctx, [
    'Addressable Memory Capacity = 2^n locations  (where n = address bus width in bits)',
    'Always check byte-addressable vs. word-addressable!',
    'Powers of 2:  2^10 = 1 KiB (1,024) | 2^16 = 64 KiB (65,536) | 2^20 = 1 MiB (1,048,576)',
  ]);

  const traps = [
    '1. Do NOT confuse MAR and PC: PC tracks the next instruction; MAR holds any active memory address (instruction or data).',
    '2. Do NOT treat fixed bus widths (e.g., 32 data / 16 control lines) as universal constants.',
    '3. Interrupts check at instruction boundaries in the standard cycle, NOT mid-instruction.',
    '4. Clock cycle != Instruction cycle (one instruction typically requires multiple clock cycles).',
    '5. Cache != Main RAM (Cache is fast SRAM holding copies of hot memory blocks).',
    '6. RISC != "always 1 cycle" and CISC != "always slow"—modern CPUs combine features of both.',
    '7. Follow question verbs: "State" = concise bullets; "Explain" = name + function/why; "Draw" = label boxes & arrow directions.',
  ];

  const trapLineH = 4.4;
  const trapWrapped = traps.flatMap((t) => doc.splitTextToSize(t, contentWidth - 8) as string[]);
  const trapBoxH = trapWrapped.length * trapLineH + 8;
  ensureSpace(ctx, trapBoxH + 4);

  doc.setFillColor(...COLORS.amberBg);
  doc.setDrawColor(...COLORS.amber);
  doc.setLineWidth(0.3);
  doc.roundedRect(marginX, ctx.y, contentWidth, trapBoxH, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.setTextColor(...COLORS.amber);
  doc.text('HIGH-PRIORITY EXAM TRAPS TO AVOID', marginX + 4, ctx.y + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.7);
  doc.setTextColor(...COLORS.ink);
  let ty = ctx.y + 9.5;
  for (const line of trapWrapped) {
    doc.text(line, marginX + 4, ty);
    ty += trapLineH;
  }
  ctx.y += trapBoxH + 4;

  // Section 11
  drawSectionHeader(ctx, '11', 'Digital Logic, Boolean Algebra & Sequential Circuits');
  drawTable(
    ctx,
    ['Gate / Circuit', 'Boolean Form', 'Exam Function'],
    LOGIC_GATES_SUMMARY.map((g) => [g.gate, g.expression, g.keyBehavior]),
    [34, 48, 96]
  );
  drawBullet(
    ctx,
    "De Morgan's Theorems & Simplification",
    "(A·B)' = A' + B' and (A+B)' = A'·B'. Multiplexers (2^n:1) select 1 of 2^n inputs using n select lines; Decoders (n:2^n) assert 1 of 2^n output lines."
  );
  drawBullet(
    ctx,
    'Combinational vs. Sequential Circuits',
    'Combinational outputs depend solely on current inputs (Adders, MUX, Decoders). Sequential circuits include memory/feedback (SR, D, JK flip-flops, registers, counters) synchronized by clock edges.'
  );

  // Section 12
  drawSectionHeader(ctx, '12', "Data Representation, Two's Complement & IEEE 754");
  drawBullet(
    ctx,
    "Two's Complement Integers",
    "Negate by inverting all bits and adding 1. Single representation for 0; n-bit range is -2^(n-1) to +2^(n-1)-1. Overflow occurs when adding two same-sign numbers produces the opposite sign (Cin != Cout into MSB)."
  );
  drawCodeBlock(ctx, [
    "IEEE 754 Single Precision (32-bit):  [ S (1 bit) | Exponent (8 bits, bias = 127) | Fraction (23 bits) ]",
    "Value = (-1)^S * 1.Fraction * 2^(E - 127)   |   Example: -6.5 = -1.101 * 2^2 -> S=1, E=129 (10000001)",
  ]);

  // Section 13
  drawSectionHeader(ctx, '13', 'Control Units & Instruction Pipelining');
  drawBullet(
    ctx,
    'Hardwired vs. Microprogrammed Control',
    'Hardwired CU uses fixed combinational logic & state counters (fast, favored in RISC). Microprogrammed CU reads microinstructions from Control Memory (flexible, easier to modify for complex CISC ISAs).'
  );
  drawParagraph(
    ctx,
    '5-Stage Classic Pipeline: IF (Fetch) -> ID (Decode) -> EX (Execute) -> MEM (Memory) -> WB (Write-Back)',
    true
  );
  drawTable(
    ctx,
    ['Hazard Class', 'Root Cause', 'Hardware / ISA Mitigation'],
    PIPELINE_HAZARDS.map((h) => [h.hazard, h.cause, h.mitigation]),
    [36, 72, 70]
  );

  // Section 14
  drawSectionHeader(ctx, '14', 'Cache Mapping, Replacement & Write Policies');
  drawTable(
    ctx,
    ['Mapping Scheme', 'Address Split', 'Placement & Trade-off'],
    CACHE_MAPPING_POLICIES.map((c) => [c.scheme, c.addressSplit, `${c.placementRule} ${c.tradeoff}`]),
    [34, 48, 96]
  );
  drawBullet(
    ctx,
    'Replacement & Write Policies',
    'Replacement: LRU (evict least recently used), FIFO, LFU, Random. Write-Through updates cache + RAM on every store (simple, higher bus traffic); Write-Back updates cache + Dirty Bit and writes to RAM only on eviction.'
  );
  drawCodeBlock(ctx, [
    'AMAT (Average Memory Access Time) = Hit Time + (Miss Rate * Miss Penalty)',
  ]);

  // Section 15
  drawSectionHeader(ctx, '15', 'Virtual Memory, Paging & Translation Lookaside Buffer (TLB)');
  drawBullet(
    ctx,
    'Virtual-to-Physical Address Translation',
    'Virtual Address = [Virtual Page Number (VPN) | Page Offset]. The Page Table translates VPN -> Physical Frame Number (PFN); Page Offset bits remain unchanged.'
  );
  drawBullet(
    ctx,
    'TLB & Page Faults',
    'TLB is a fast associative hardware cache storing recent VPN->PFN pairs to avoid extra RAM reads. A Page Fault occurs when a valid page is on disk/SSD, triggering an OS trap to load it into a frame.'
  );

  // Section 16
  drawSectionHeader(ctx, '16', 'DMA, I/O Channels & Parallel Architectures');
  drawTable(
    ctx,
    ['I/O Technique', 'CPU Role', 'Transfer & Best Use'],
    IO_METHODS_COMPARISON.map((m) => [m.method, m.cpuInvolvement, `${m.transferUnit}. ${m.bestUse}`]),
    [34, 72, 72]
  );
  drawBullet(
    ctx,
    "Flynn's Taxonomy & Amdahl's Law",
    "SISD (single scalar core), SIMD (vector/GPU lanes), MISD (rare fault-tolerant pipelines), MIMD (multicore CPUs / SMP clusters). Amdahl's Law: Speedup = 1 / ((1 - f) + f / S), bounded by sequential fraction (1 - f)."
  );

  if (uploadedDocs.length > 0) {
    drawSectionHeader(ctx, '17', 'Uploaded Course Notes (Custom Additions)');
    for (const udoc of uploadedDocs) {
      drawParagraph(ctx, `${udoc.title} (${udoc.fileName})`, true);
      for (const kt of udoc.keyTerms) {
        drawBullet(ctx, kt.term, kt.definition);
      }
      for (const pt of udoc.summaryPoints) {
        drawBullet(ctx, '', pt);
      }
    }
  }

  // Add page footers to all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    addPageHeaderFooter(doc, i, totalPages);
  }

  doc.save('COA-Exam-Revision-Sheet.pdf');
}
