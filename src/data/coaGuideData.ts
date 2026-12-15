export interface RegisterItem {
  symbol: string;
  fullName: string;
  role: string;
  examTip: string;
}

export interface AddressingModeItem {
  mode: string;
  mechanism: string;
  example: string;
}

export interface BusItem {
  name: string;
  carries: string;
  direction: string;
  impact: string;
}

export interface ArchitectureComparisonRow {
  feature: string;
  vonNeumann: string;
  harvard: string;
}

export interface LogicGateItem {
  gate: string;
  expression: string;
  keyBehavior: string;
}

export interface PipelineHazardItem {
  hazard: string;
  cause: string;
  mitigation: string;
}

export interface CacheMappingItem {
  scheme: string;
  addressSplit: string;
  placementRule: string;
  tradeoff: string;
}

export interface IoTransferItem {
  method: string;
  cpuInvolvement: string;
  transferUnit: string;
  bestUse: string;
}

export interface RecallCard {
  id: string;
  topic: string;
  prompt: string;
  answer: string;
  marksHint: string;
}

export const SECTION_INDEX = [
  { id: 'sec-1', number: '01', title: 'Architecture vs. Organization', group: 'core' },
  { id: 'sec-2', number: '02', title: 'Stored-Program & Architectures', group: 'core' },
  { id: 'sec-3', number: '03', title: 'CPU Components & Registers', group: 'core' },
  { id: 'sec-4', number: '04', title: 'Instruction Cycle & RTN', group: 'core' },
  { id: 'sec-5', number: '05', title: 'Interrupts & I/O Handling', group: 'buses' },
  { id: 'sec-6', number: '06', title: 'System Buses & Hierarchies', group: 'buses' },
  { id: 'sec-7', number: '07', title: 'Clock, Timing & Performance', group: 'memory' },
  { id: 'sec-8', number: '08', title: 'Instruction Set & Addressing', group: 'memory' },
  { id: 'sec-9', number: '09', title: 'Memory Hierarchy & Cache', group: 'memory' },
  { id: 'sec-10', number: '10', title: 'Quick Math & Exam Traps', group: 'traps' },
  { id: 'sec-11', number: '11', title: 'Digital Logic & Sequential Circuits', group: 'core' },
  { id: 'sec-12', number: '12', title: 'Data Representation & IEEE 754', group: 'traps' },
  { id: 'sec-13', number: '13', title: 'Control Units & Pipelining', group: 'core' },
  { id: 'sec-14', number: '14', title: 'Cache Mapping & Write Policies', group: 'memory' },
  { id: 'sec-15', number: '15', title: 'Virtual Memory, Paging & TLB', group: 'memory' },
  { id: 'sec-16', number: '16', title: 'DMA, I/O Channels & Parallelism', group: 'buses' },
  { id: 'sec-quiz', number: '17', title: 'Practice Quiz: Core & New Units', group: 'traps' },
  { id: 'sec-uploads', number: '18', title: 'Your Uploaded Course Notes', group: 'traps' },
] as const;

export const ARCHITECTURE_COMPARISON: ArchitectureComparisonRow[] = [
  {
    feature: 'Memory Space',
    vonNeumann: 'Instructions and data share a single unified memory space.',
    harvard: 'Instructions and data reside in physically separate memory spaces.',
  },
  {
    feature: 'Data Path / Buses',
    vonNeumann: 'Single common bus shared between instruction fetches and data transfers.',
    harvard: 'Separate buses allowing simultaneous instruction fetch and data access.',
  },
  {
    feature: 'Key Bottleneck / Use',
    vonNeumann: 'Von Neumann bottleneck: CPU stalls while instructions and data contend for one bus.',
    harvard: 'Higher parallel throughput; widely used in microcontrollers and DSPs.',
  },
];

export const KEY_REGISTERS: RegisterItem[] = [
  {
    symbol: 'PC',
    fullName: 'Program Counter',
    role: 'Holds the address of the next instruction to be fetched from memory (updated sequentially unless altered by a branch, jump, call, return, or interrupt).',
    examTip: 'Always tracks the next instruction, not the one currently running.',
  },
  {
    symbol: 'MAR',
    fullName: 'Memory Address Register',
    role: 'Holds the address of any memory location currently being accessed—whether for an instruction fetch or a data read/write.',
    examTip: 'Common trap: do not restrict MAR to instructions only; it addresses both instructions and data.',
  },
  {
    symbol: 'MBR / MDR',
    fullName: 'Memory Buffer / Data Register',
    role: 'Holds the actual data or instruction word being transferred to or from main memory.',
    examTip: 'Acts as the two-way staging buffer between the CPU and the data bus.',
  },
  {
    symbol: 'IR',
    fullName: 'Instruction Register',
    role: 'Holds the instruction currently being decoded or executed by the Control Unit (or its 8-bit opcode in the classic IAS model).',
    examTip: 'Decoded by the Control Unit to generate timing and control signals.',
  },
  {
    symbol: 'IBR',
    fullName: 'Instruction Buffer Register',
    role: 'Used in the classic IAS model to temporarily hold the right-hand (second) 20-bit instruction when two instructions share one 40-bit memory word.',
    examTip: 'Saves an extra memory fetch on the next instruction cycle.',
  },
  {
    symbol: 'AC',
    fullName: 'Accumulator',
    role: 'Holds operands and intermediate arithmetic or logic results during ALU calculations.',
    examTip: 'Central to single-bus accumulator CPU architectures.',
  },
  {
    symbol: 'MQ',
    fullName: 'Multiplier-Quotient Register',
    role: 'Dedicated to multiplication and division in the IAS model; holds the multiplier or quotient and pairs with AC for double-width 80-bit products.',
    examTip: 'Specifically for MUL/DIV arithmetic, not general overflow.',
  },
  {
    symbol: 'SR / PSR',
    fullName: 'Status / Flag Register',
    role: 'Stores condition flags updated by the previous ALU operation (Zero, Carry, Sign, Overflow) and interrupt mask bits for conditional branching.',
    examTip: 'Checked by conditional branch instructions.',
  },
  {
    symbol: 'IX',
    fullName: 'Index Register',
    role: 'Holds a numeric offset added to a base address to step through sequential memory items such as array elements.',
    examTip: 'Used for reading, writing, and updating array elements via indexed addressing.',
  },
];

export const SYSTEM_BUSES: BusItem[] = [
  {
    name: 'Address Bus',
    carries: 'Target memory or I/O port addresses',
    direction: 'Unidirectional (CPU -> Memory / I/O)',
    impact: 'Bus width n determines maximum addressable space: 2^n locations.',
  },
  {
    name: 'Data Bus',
    carries: 'Actual data values and instruction words',
    direction: 'Bidirectional (CPU <-> Memory / I/O)',
    impact: 'Width (8, 16, 32, 64 bits) sets how many bits transfer per bus cycle.',
  },
  {
    name: 'Control Bus',
    carries: 'Timing & command signals (Read, Write, ACK, IRQ, Clock, Reset)',
    direction: 'Mixed (signal-dependent)',
    impact: 'Coordinates when and how address and data transfers occur.',
  },
];

export const ADDRESSING_MODES: AddressingModeItem[] = [
  {
    mode: 'Immediate',
    mechanism: 'The constant operand value is encoded directly inside the instruction.',
    example: 'LOAD #5',
  },
  {
    mode: 'Direct',
    mechanism: 'The instruction specifies the exact memory address where the operand lives.',
    example: 'LOAD 500',
  },
  {
    mode: 'Indirect',
    mechanism: 'The instruction points to a memory location or register holding the address of the operand.',
    example: 'LOAD (500)',
  },
  {
    mode: 'Register',
    mechanism: 'The operand sits inside a named CPU register rather than main memory.',
    example: 'ADD R1',
  },
  {
    mode: 'Indexed',
    mechanism: 'Effective address is computed by adding an Index Register offset to a base address.',
    example: 'LOAD 100(R2)',
  },
];

export const LOGIC_GATES_SUMMARY: LogicGateItem[] = [
  {
    gate: 'AND / OR / NOT',
    expression: 'A·B  |  A+B  |  A\'',
    keyBehavior: 'Basic combinational building blocks; output depends purely on current inputs.',
  },
  {
    gate: 'NAND / NOR',
    expression: '(A·B)\'  |  (A+B)\'',
    keyBehavior: 'Universal gates: any Boolean function (AND, OR, NOT, XOR) can be built solely from NANDs or solely from NORs.',
  },
  {
    gate: 'XOR',
    expression: 'A ⊕ B = A\'B + AB\'',
    keyBehavior: 'Outputs 1 when inputs differ; forms the Sum bit of a Half Adder and checks parity.',
  },
  {
    gate: 'Half / Full Adder',
    expression: 'S = A⊕B⊕Cin, Cout = AB + Cin(A⊕B)',
    keyBehavior: 'Half Adder adds 2 bits (no Cin); Full Adder adds 3 bits and chains into n-bit ripple-carry adders.',
  },
];

export const PIPELINE_HAZARDS: PipelineHazardItem[] = [
  {
    hazard: 'Structural Hazard',
    cause: 'Two instructions in different stages attempt to use the same hardware unit simultaneously (e.g., single memory port for IF and MEM).',
    mitigation: 'Separate L1 Instruction & Data caches (Harvard L1) or add extra functional ports.',
  },
  {
    hazard: 'Data Hazard (RAW / WAR / WAW)',
    cause: 'An instruction depends on a register value still being computed or written by an earlier in-flight instruction.',
    mitigation: 'Operand Forwarding (Bypassing) from EX/MEM back to ALU; 1-cycle bubble stall for load-use delays.',
  },
  {
    hazard: 'Control Hazard (Branch)',
    cause: 'The CPU does not yet know whether a conditional branch is taken or its target address when fetching the next instruction.',
    mitigation: 'Hardware branch prediction, resolving branches earlier in ID, branch delay slots, or flushing wrong-path instructions.',
  },
];

export const CACHE_MAPPING_POLICIES: CacheMappingItem[] = [
  {
    scheme: 'Direct-Mapped',
    addressSplit: 'Tag | Line Index | Block Offset',
    placementRule: 'Block j maps strictly to Cache Line (j mod m).',
    tradeoff: 'Fastest lookup (1 comparator), lowest hardware cost, highest conflict misses.',
  },
  {
    scheme: 'Fully Associative',
    addressSplit: 'Tag | Block Offset',
    placementRule: 'Block j can sit in any available cache line.',
    tradeoff: 'Zero conflict misses, but requires parallel tag comparators across every line (costly).',
  },
  {
    scheme: 'k-Way Set-Associative',
    addressSplit: 'Tag | Set Index | Block Offset',
    placementRule: 'Block j maps to Set (j mod s), and fits in any of the k ways inside that set.',
    tradeoff: 'Practical balance: k comparators keep hardware affordable while slashing conflict misses.',
  },
];

export const IO_METHODS_COMPARISON: IoTransferItem[] = [
  {
    method: 'Programmed I/O',
    cpuInvolvement: 'CPU polls device status continuously in a busy-wait loop.',
    transferUnit: 'Word-by-word via CPU registers',
    bestUse: 'Simple microcontrollers or low-cost debug ports where idle CPU time is acceptable.',
  },
  {
    method: 'Interrupt-Driven I/O',
    cpuInvolvement: 'CPU runs other tasks and services an ISR only when the device raises IRQ.',
    transferUnit: 'Word-by-word via CPU registers',
    bestUse: 'Interactive peripherals (keyboard, mouse, UART) with moderate data rates.',
  },
  {
    method: 'DMA (Direct Memory Access)',
    cpuInvolvement: 'CPU initializes transfer once; DMA controller moves data directly via cycle stealing and sends 1 IRQ at completion.',
    transferUnit: 'Entire contiguous blocks directly to/from RAM',
    bestUse: 'High-throughput disk, SSD, NVMe, GPU, and network transfers.',
  },
];

export const RECALL_CARDS: RecallCard[] = [
  {
    id: 'rc-1',
    topic: 'CPU Components',
    prompt: 'Explain the roles of the Control Unit, ALU, and Registers inside the CPU.',
    answer:
      'Control Unit (CU) fetches and decodes instructions and issues control signals to direct data flow. ALU performs arithmetic (+, -) and logic/comparison operations (AND, OR, >). Registers provide ultra-fast internal storage for active instructions, addresses, operands, and intermediate results.',
    marksHint: '6 marks · ~2 marks per component',
  },
  {
    id: 'rc-2',
    topic: 'MAR vs. PC',
    prompt: 'What is the critical difference between the Program Counter (PC) and Memory Address Register (MAR)?',
    answer:
      'PC specifically holds the address of the next instruction to fetch. MAR holds the address of whichever memory location is currently being accessed—whether for an instruction fetch OR a data read/write.',
    marksHint: 'High-frequency exam trap',
  },
  {
    id: 'rc-3',
    topic: 'Interrupt Sequence',
    prompt: 'List the 6 steps a CPU follows when servicing a hardware interrupt.',
    answer:
      '1) Device raises IRQ. 2) CPU finishes current instruction and checks enabled interrupts. 3) CPU saves context (PC and Status/PSR). 4) CPU loads ISR start address into PC and runs it. 5) ISR handles and clears/acknowledges the interrupt. 6) CPU restores saved state and resumes.',
    marksHint: 'Order matters · 6 marks',
  },
  {
    id: 'rc-4',
    topic: 'Address Capacity Math',
    prompt: 'A CPU has a 16-bit address bus and byte-addressable memory. How much memory can it address?',
    answer:
      'With n = 16 address lines, total unique addresses = 2^16 = 65,536 bytes = 64 KiB. Always verify whether the question specifies byte-addressable or word-addressable memory.',
    marksHint: 'Formula: 2^n locations',
  },
  {
    id: 'rc-5',
    topic: "Two's Complement & IEEE 754",
    prompt: "How do you negate a number in Two's Complement, and what are the 3 fields of IEEE 754 single precision?",
    answer:
      "Two's Complement negation: invert all bits (one's complement) and add 1; n-bit range is -2^(n-1) to +2^(n-1)-1 with a single zero. IEEE 754 32-bit float: 1 Sign bit + 8 Biased Exponent bits (bias = 127) + 23 Fraction/Mantissa bits.",
    marksHint: 'Unit 12 · Bit manipulation',
  },
  {
    id: 'rc-6',
    topic: 'Pipeline Hazards',
    prompt: 'Name the three classes of pipeline hazards and the primary hardware fix for a RAW data hazard.',
    answer:
      'The three classes are Structural (resource conflict), Data (RAW/WAR/WAW dependency), and Control (branch direction/target unknown). A Read-After-Write (RAW) data hazard is primarily mitigated by Operand Forwarding (Bypassing) from EX/MEM stages back to the ALU, plus a 1-cycle stall for load-use cases.',
    marksHint: 'Unit 13 · Pipelining',
  },
  {
    id: 'rc-7',
    topic: 'Cache Mapping Split',
    prompt: 'How does a Direct-Mapped cache split a physical memory address, and how does Write-Back differ from Write-Through?',
    answer:
      'Direct-Mapped splits the address into [Tag | Line Index | Block Offset]. Write-Through updates both cache and main memory immediately (simple, slower writes); Write-Back updates cache only and marks a Dirty Bit, writing to RAM only on eviction.',
    marksHint: 'Unit 14 · Cache calculation',
  },
  {
    id: 'rc-8',
    topic: 'Virtual Memory & DMA',
    prompt: 'Which virtual address bits stay unchanged during paging translation, and how does DMA transfer data without stalling the CPU?',
    answer:
      'In paging, the Page Offset bits stay identical when translating VPN -> PFN via the Page Table (accelerated by the TLB). In DMA, a DMA controller uses Cycle Stealing to move whole blocks directly between I/O and RAM, interrupting the CPU only once when finished.',
    marksHint: 'Units 15–16 · Memory & I/O',
  },
];
