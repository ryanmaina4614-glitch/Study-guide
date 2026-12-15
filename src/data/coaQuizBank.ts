export type QuizCategory = 'CPU Registers' | 'System Buses' | 'Extended Units' | 'Uploaded Notes';
export type QuizScope = 'core' | 'all';

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const QUIZ_QUESTION_POOL: QuizQuestion[] = [
  // CPU Registers (8 questions)
  {
    id: 'reg-pc-vs-mar',
    category: 'CPU Registers',
    question:
      'Which register holds the address of any memory location currently being accessed, whether for an instruction fetch or a data read/write?',
    options: [
      'Memory Address Register (MAR)',
      'Program Counter (PC)',
      'Instruction Register (IR)',
      'Memory Buffer Register (MBR)',
    ],
    correctIndex: 0,
    explanation:
      'MAR holds the target address of any active memory access (instruction or data). A common exam trap is confusing it with the PC, which specifically tracks the address of the next instruction to fetch.',
  },
  {
    id: 'reg-pc-role',
    category: 'CPU Registers',
    question:
      'What does the Program Counter (PC) hold during normal sequential program execution?',
    options: [
      'The address of the next instruction to be fetched from memory',
      'The opcode of the instruction currently being decoded',
      'The intermediate arithmetic result from the ALU',
      'The data word most recently read from main memory',
    ],
    correctIndex: 0,
    explanation:
      'The PC acts as a pointer to the next instruction to fetch and increments automatically unless changed by a branch, jump, call, return, or interrupt.',
  },
  {
    id: 'reg-ibr-ias',
    category: 'CPU Registers',
    question:
      'In the classic IAS stored-program architecture, why does the CPU include an Instruction Buffer Register (IBR)?',
    options: [
      'To temporarily hold the right-hand instruction when two 20-bit instructions share one 40-bit word',
      'To store condition flags such as Carry, Zero, and Overflow after an ALU operation',
      'To hold the multiplier and extra product bits during 40-bit multiplication',
      'To buffer incoming keyboard interrupts while an instruction finishes executing',
    ],
    correctIndex: 0,
    explanation:
      'Each 40-bit IAS memory word stores two 20-bit instructions. While the left-hand instruction moves to IR, the right-hand instruction waits in IBR, avoiding a second memory fetch.',
  },
  {
    id: 'reg-mq-role',
    category: 'CPU Registers',
    question:
      'In the IAS model, which register is specifically dedicated to multiplication and division alongside the Accumulator (AC)?',
    options: [
      'Multiplier-Quotient Register (MQ)',
      'Index Register (IX)',
      'Memory Data Register (MDR)',
      'Status / Flag Register (PSR)',
    ],
    correctIndex: 0,
    explanation:
      'MQ holds the multiplier or quotient and teams up with AC to store the double-width 80-bit result of a 40-bit multiplication.',
  },
  {
    id: 'reg-mbr-mdr',
    category: 'CPU Registers',
    question:
      'After the CPU places an address in MAR and asserts a memory Read signal, into which register does the retrieved word arrive first?',
    options: [
      'Memory Buffer Register (MBR / MDR)',
      'Index Register (IX)',
      'Program Status Register (PSR)',
      'Instruction Buffer Register (IBR)',
    ],
    correctIndex: 0,
    explanation:
      'MBR (also called MDR) acts as the two-way staging register holding the actual data or instruction word moving between memory and the CPU (MBR <- M[MAR]).',
  },
  {
    id: 'reg-status-flags',
    category: 'CPU Registers',
    question:
      'Which register stores condition codes like Zero, Carry, Sign, and Overflow so the CPU can decide whether to take a conditional branch?',
    options: [
      'Status / Flag Register (SR / PSR)',
      'Instruction Register (IR)',
      'Accumulator (AC)',
      'Memory Address Register (MAR)',
    ],
    correctIndex: 0,
    explanation:
      'The Status / Flag Register records ALU outcome flags (Zero, Carry, Sign, Overflow) and interrupt mask bits, which conditional branch instructions inspect.',
  },
  {
    id: 'reg-index',
    category: 'CPU Registers',
    question:
      'Which register holds a numeric offset added to a base address to step through consecutive array elements in memory?',
    options: [
      'Index Register',
      'Program Counter',
      'Instruction Buffer Register',
      'Multiplier-Quotient Register',
    ],
    correctIndex: 0,
    explanation:
      'In indexed addressing, the effective memory address is formed by adding the Index Register offset to a base address—ideal for iterating through arrays.',
  },
  {
    id: 'reg-ir-role',
    category: 'CPU Registers',
    question:
      'Which register holds the instruction (or opcode) currently being decoded and executed by the Control Unit?',
    options: [
      'Instruction Register (IR)',
      'Memory Buffer Register (MBR)',
      'Program Counter (PC)',
      'Accumulator (AC)',
    ],
    correctIndex: 0,
    explanation:
      'Once fetched from memory via MBR, the active instruction (or its 8-bit opcode in IAS) is loaded into IR so the Control Unit can decode it and issue control signals.',
  },

  // System Buses (8 questions)
  {
    id: 'bus-address-direction',
    category: 'System Buses',
    question:
      'In a standard CPU–Memory–I/O interconnection diagram, what is the direction of the Address Bus?',
    options: [
      'Unidirectional from the CPU to Main Memory and I/O modules',
      'Bidirectional between the CPU, Main Memory, and I/O modules',
      'Unidirectional from Main Memory back into the CPU',
      'Bidirectional only between Main Memory and secondary storage',
    ],
    correctIndex: 0,
    explanation:
      'The CPU places the target address onto the Address Bus to select a memory word or I/O port, so arrows point one-way out from the CPU toward Memory and I/O.',
  },
  {
    id: 'bus-address-capacity',
    category: 'System Buses',
    question:
      'A processor has a 16-bit Address Bus and byte-addressable memory. What is the maximum memory capacity it can address?',
    options: [
      '64 KiB (65,536 bytes)',
      '16 KiB (16,384 bytes)',
      '1 MiB (1,048,576 bytes)',
      '32 KiB (32,768 bytes)',
    ],
    correctIndex: 0,
    explanation:
      'With n address lines, the CPU can generate 2^n unique addresses. For n = 16, 2^16 = 65,536 locations = 64 KiB when byte-addressable.',
  },
  {
    id: 'bus-data-impact',
    category: 'System Buses',
    question:
      'How does widening the Data Bus (for example, from 16 bits to 32 bits or 64 bits) directly affect system operation?',
    options: [
      'It increases the number of bits transferred between CPU and memory in a single bus cycle',
      'It increases the maximum number of addressable memory locations',
      'It eliminates the need for a Control Bus during Read and Write operations',
      'It converts volatile DRAM main memory into non-volatile storage',
    ],
    correctIndex: 0,
    explanation:
      'Data Bus width determines how many bits move in parallel per transfer cycle, directly impacting throughput. Addressable capacity is governed by the Address Bus width instead.',
  },
  {
    id: 'bus-control-signals',
    category: 'System Buses',
    question:
      'Which system bus carries signals such as Memory Read, Memory Write, Interrupt Request (IRQ), Bus Grant, and System Clock?',
    options: [
      'Control Bus',
      'Address Bus',
      'Data Bus',
      'Instruction Buffer Bus',
    ],
    correctIndex: 0,
    explanation:
      'The Control Bus coordinates timing and command signals (Read, Write, ACK, IRQ, Clock, Reset) to govern how the Address and Data buses are used.',
  },
  {
    id: 'bus-hierarchy-why',
    category: 'System Buses',
    question:
      'Why do modern computers use multiple hierarchical buses (such as Local, High-Speed/PCI, and Expansion buses) instead of a single shared bus?',
    options: [
      'Putting too many devices on one bus increases propagation delay and creates a severe bus bottleneck',
      'A single shared bus cannot physically carry bidirectional data signals',
      'Hierarchical buses eliminate the need for any CPU registers like MAR and MBR',
      'Multiple buses allow the Control Unit to skip the decode stage of the instruction cycle',
    ],
    correctIndex: 0,
    explanation:
      'As more devices attach to one bus, electrical length grows (causing propagation delay) and devices compete for bandwidth. Bus hierarchies isolate fast CPU/memory traffic from slower I/O.',
  },
  {
    id: 'bus-agp-trap',
    category: 'System Buses',
    question:
      'According to Stallings, why is AGP (Accelerated Graphics Port) referred to as a "port" rather than a "bus"?',
    options: [
      'Because it provides a direct point-to-point connection between only two devices rather than sharing lines among many',
      'Because it carries only unidirectional control signals and no data',
      'Because it is strictly an external offline storage connector',
      'Because it uses multiplexed address lines that run at 1 Hz',
    ],
    correctIndex: 0,
    explanation:
      'A bus is a shared communication pathway connecting multiple devices; AGP connects only two devices directly, making it a point-to-point port.',
  },
  {
    id: 'bus-multiplexed',
    category: 'System Buses',
    question:
      'What is the main trade-off of using multiplexed address/data lines instead of dedicated bus lines?',
    options: [
      'Fewer physical wires are required, at the cost of more complex timing control and lower peak transfer speed',
      'Higher peak transfer speed, at the cost of doubling the number of physical wires',
      'Maximum addressable memory automatically doubles without changing register sizes',
      'Interrupts can be serviced mid-instruction without saving the Program Counter',
    ],
    correctIndex: 0,
    explanation:
      'Time-multiplexing shares the same physical wires for addresses and data at different times, saving pins/wires but adding control complexity and reducing simultaneous throughput.',
  },
  {
    id: 'bus-von-neumann-bottleneck',
    category: 'System Buses',
    question:
      'What causes the "Von Neumann bottleneck" in traditional single-memory systems?',
    options: [
      'Instructions and data share a single common bus path, forcing the CPU to wait as they contend for access',
      'The ALU cannot perform subtraction without an external expansion bus',
      'Harvard architectures store instructions inside the Status Register instead of RAM',
      'DRAM refreshes only once per hour, stalling the Program Counter',
    ],
    correctIndex: 0,
    explanation:
      'Because instructions and data share one memory space and one bus in Von Neumann machines, the CPU cannot fetch an instruction and read/write data simultaneously over that bus.',
  },

  // Extended Units (Units 11-16, 6 questions)
  {
    id: 'ext-logic-universal',
    category: 'Extended Units',
    question:
      'Which pair of logic gates are called "universal gates" because any Boolean function (AND, OR, NOT, XOR) can be constructed using only one of them?',
    options: [
      'NAND and NOR',
      'AND and OR',
      'XOR and XNOR',
      'Half Adder and Multiplexer',
    ],
    correctIndex: 0,
    explanation:
      'Both NAND and NOR are functionally complete (universal): tying inputs together yields NOT, and combining them builds AND, OR, and any combinational circuit.',
  },
  {
    id: 'ext-twos-comp-range',
    category: 'Extended Units',
    question:
      "In an 8-bit signed Two's Complement integer representation, what is the exact representable range of values?",
    options: [
      '-128 to +127',
      '-127 to +127',
      '0 to +255',
      '-256 to +255',
    ],
    correctIndex: 0,
    explanation:
      "Two's complement has a single representation for zero, giving an asymmetric n-bit range of -2^(n-1) to +2^(n-1)-1. For n = 8, that is -128 to +127.",
  },
  {
    id: 'ext-pipeline-raw',
    category: 'Extended Units',
    question:
      'Which hardware technique primarily resolves Read-After-Write (RAW) data hazards in an instruction pipeline without stalling for full write-back?',
    options: [
      'Operand Forwarding (Bypassing) from EX/MEM stages back to the ALU input',
      'Replacing SRAM L1 cache with magnetic HDD storage',
      'Switching from a 3-bus CPU datapath to a single shared bus',
      'Increasing DRAM capacitor refresh intervals',
    ],
    correctIndex: 0,
    explanation:
      'Forwarding routes the newly computed ALU result directly from pipeline registers (EX/MEM or MEM/WB) into the next instruction’s ALU input before register write-back completes.',
  },
  {
    id: 'ext-cache-writeback',
    category: 'Extended Units',
    question:
      'How does a Write-Back cache policy handle a CPU store hit compared to a Write-Through cache policy?',
    options: [
      'It updates the cache line and sets a Dirty Bit, writing to main memory only when that line is evicted',
      'It writes directly to main memory and bypasses the cache on every store',
      'It forces a full TLB flush before every arithmetic instruction',
      'It maps every memory block to Cache Line 0 using a single comparator',
    ],
    correctIndex: 0,
    explanation:
      'Write-Back minimizes slow RAM traffic by recording changes in cache first (flagged by a Dirty Bit) and flushing back to RAM only upon replacement.',
  },
  {
    id: 'ext-vm-offset',
    category: 'Extended Units',
    question:
      'When virtual memory translates a Virtual Address [VPN | Page Offset] into a Physical Address via the Page Table and TLB, what happens to the Page Offset bits?',
    options: [
      'They pass through unchanged to form the lower bits of the Physical Address',
      'They are inverted using Two’s Complement arithmetic',
      'They are replaced by the Interrupt Vector number from the Control Bus',
      'They are doubled in bit width to match the Physical Frame Number',
    ],
    correctIndex: 0,
    explanation:
      'Since pages and physical frames have identical byte sizes (e.g., 4 KiB = 12 offset bits), only the Virtual Page Number (VPN) translates to a Physical Frame Number (PFN); the offset stays identical.',
  },
  {
    id: 'ext-dma-transfer',
    category: 'Extended Units',
    question:
      'What is the key performance advantage of Direct Memory Access (DMA) over Interrupt-Driven I/O for large disk or network transfers?',
    options: [
      'The DMA controller moves entire blocks directly between I/O and RAM via cycle stealing, interrupting the CPU only once per block',
      'DMA runs without any address or data bus connections to RAM',
      'DMA forces the CPU to poll the peripheral status register on every single byte',
      'DMA stores all disk files permanently inside CPU general-purpose registers',
    ],
    correctIndex: 0,
    explanation:
      'In Interrupt-Driven I/O, the CPU still executes an ISR to move every word. DMA offloads block movement to the DMA controller and notifies the CPU once when the entire block finishes.',
  },
];

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function shuffleQuestionOptions(q: QuizQuestion): QuizQuestion {
  const tagged = q.options.map((text, idx) => ({
    text,
    isCorrect: idx === q.correctIndex,
  }));
  const shuffled = shuffleArray(tagged);
  return {
    ...q,
    options: shuffled.map((o) => o.text),
    correctIndex: shuffled.findIndex((o) => o.isCorrect),
  };
}

export function generateRegisterAndBusQuiz(
  customQuestions: QuizQuestion[] = [],
  topicStats: Record<string, { answered: number; correct: number }> = {},
  adaptiveMode = true,
  scope: QuizScope = 'all'
): QuizQuestion[] {
  const registerPool = shuffleArray(
    QUIZ_QUESTION_POOL.filter((q) => q.category === 'CPU Registers')
  );
  const busPool = shuffleArray(
    QUIZ_QUESTION_POOL.filter((q) => q.category === 'System Buses')
  );
  const extendedPool = shuffleArray(
    QUIZ_QUESTION_POOL.filter((q) => q.category === 'Extended Units')
  );
  const uploadedPool = shuffleArray(customQuestions);

  let uploadedCount = 0;
  if (adaptiveMode && uploadedPool.length > 0) {
    uploadedCount = Math.min(1, uploadedPool.length);
  }

  const remainingSlots = 5 - uploadedCount;

  if (scope === 'all') {
    const extCount = Math.min(2, remainingSlots, extendedPool.length);
    const coreSlots = remainingSlots - extCount;
    const regStats = topicStats['CPU Registers'];
    const busStats = topicStats['System Buses'];
    const regAcc = regStats && regStats.answered > 0 ? regStats.correct / regStats.answered : null;
    const busAcc = busStats && busStats.answered > 0 ? busStats.correct / busStats.answered : null;

    let registerCount = Math.ceil(coreSlots / 2);
    if (adaptiveMode && regAcc !== null && busAcc !== null && Math.abs(regAcc - busAcc) >= 0.15) {
      registerCount = regAcc < busAcc ? Math.min(coreSlots, 2) : Math.max(0, coreSlots - 2);
    }
    const busCount = coreSlots - registerCount;

    const selected = [
      ...registerPool.slice(0, registerCount),
      ...busPool.slice(0, busCount),
      ...extendedPool.slice(0, extCount),
      ...uploadedPool.slice(0, uploadedCount),
    ];

    return shuffleArray(selected).map(shuffleQuestionOptions);
  }

  let registerCount = Math.random() < 0.5 ? 3 : 2;
  let busCount = 5 - registerCount;

  if (adaptiveMode) {
    const regStats = topicStats['CPU Registers'];
    const busStats = topicStats['System Buses'];
    const regAcc = regStats && regStats.answered > 0 ? regStats.correct / regStats.answered : null;
    const busAcc = busStats && busStats.answered > 0 ? busStats.correct / busStats.answered : null;

    if (regAcc !== null && busAcc !== null && Math.abs(regAcc - busAcc) >= 0.15) {
      if (regAcc < busAcc) {
        registerCount = Math.min(registerPool.length, remainingSlots - 1);
        busCount = remainingSlots - registerCount;
      } else {
        busCount = Math.min(busPool.length, remainingSlots - 1);
        registerCount = remainingSlots - busCount;
      }
    } else {
      registerCount = Math.ceil(remainingSlots / 2);
      busCount = remainingSlots - registerCount;
    }
  }

  const selected = [
    ...registerPool.slice(0, registerCount),
    ...busPool.slice(0, busCount),
    ...uploadedPool.slice(0, uploadedCount),
  ];

  return shuffleArray(selected).map(shuffleQuestionOptions);
}
