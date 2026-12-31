// Question bank. Text in `backticks` is shown as code.
//
// Multiple choice: { topic, q, code?, options, why }
//   The FIRST option is the correct one. The page shuffles them.
// Written:         { topic, q, code?, answer?, answerCode?, points }
//   You answer in your own words, then grade yourself against `points`.

const QUESTIONS = [
  // ---------- C language ----------
  {
    topic: "C language",
    q: "What does `volatile` tell the compiler?",
    options: [
      "Every read and write in the source must actually be performed, because the value can change outside the program's normal flow",
      "Accesses to the variable are atomic, so it can be shared safely between an ISR and the main loop",
      "The variable must be placed in uncached RAM so that the CPU and DMA always see the same value",
      "The variable must be kept in a CPU register so that it can be accessed as quickly as possible",
    ],
    why: "`volatile` stops the compiler from caching, removing or merging accesses. It does not provide atomicity, control the hardware cache, or act as a memory barrier. Typical uses are memory-mapped registers and flags set in an ISR.",
  },
  {
    topic: "C language",
    q: "When would you declare a pointer like this?",
    code: "const volatile uint32_t *reg;",
    options: [
      "For a hardware status register that software only reads but hardware can change",
      "For a register whose address may change while the program is running",
      "Never: `const` and `volatile` contradict each other and will not compile",
      "For a lookup table in flash that should be copied to RAM at startup",
    ],
    why: "`const` means this code may not write through the pointer. `volatile` means the value can still change by itself. The pointer variable itself is neither const nor volatile here.",
  },
  {
    topic: "C language",
    q: "Which statement sets bit 5 and clears bit 2 of `reg`, leaving the other bits alone?",
    options: [
      "`reg = (reg | (1u << 5)) & ~(1u << 2);`",
      "`reg = (reg & (1u << 5)) | ~(1u << 2);`",
      "`reg = (reg ^ (1u << 5)) & ~(1u << 2);`",
      "`reg = (reg | (1u << 5)) & !(1u << 2);`",
    ],
    why: "OR with a mask sets bits; AND with an inverted mask clears them. XOR toggles, so it would clear bit 5 if it was already set. `!` is logical NOT and gives 0, which would wipe the whole register.",
  },
  {
    topic: "C language",
    q: "On a typical 32-bit MCU with default alignment, what is `sizeof(struct s)`?",
    code: "struct s {\n    uint8_t  a;\n    uint32_t b;\n    uint16_t c;\n};",
    options: ["12", "7", "8", "16"],
    why: "`a` takes 1 byte plus 3 of padding so `b` is 4-byte aligned. `b` takes 4. `c` takes 2 plus 2 of tail padding so arrays of the struct stay aligned. Ordering the members largest first reduces it to 8.",
  },
  {
    topic: "C language",
    q: "`int` is 32 bits. What does this print?",
    code: "uint8_t a = 0x0F;\nif (~a == 0xF0)\n    puts(\"equal\");\nelse\n    puts(\"not equal\");",
    options: [
      "`not equal`, because `a` is promoted to `int` before `~` is applied",
      "`equal`, because inverting `0x0F` in 8 bits gives `0xF0`",
      "`not equal`, because `~` cannot be applied to an unsigned type",
      "It is undefined behaviour, so either result is possible",
    ],
    why: "Integer promotion turns `a` into the int `0x0000000F`, so `~a` is `0xFFFFFFF0`. Cast the result to get the expected answer: `(uint8_t)~a == 0xF0`.",
  },
  {
    topic: "C language",
    q: "What is the value of `y`?",
    code: "#define SQUARE(x) x * x\nint y = SQUARE(3 + 1);",
    options: ["7", "16", "10", "It does not compile"],
    why: "Macros substitute text: `3 + 1 * 3 + 1` is 7. Parenthesise as `((x) * (x))`, or better, use a `static inline` function, which also avoids evaluating the argument twice.",
  },
  {
    topic: "C language",
    q: "What is wrong with this loop?",
    code: "for (uint8_t i = 10; i >= 0; i--) {\n    buf[i] = 0;\n}",
    options: [
      "It never ends, because an unsigned value is always `>= 0`",
      "It stops one step early and never clears `buf[0]`",
      "It does not compile, because a `uint8_t` cannot be decremented",
      "Nothing, as long as `buf` has at least 11 elements",
    ],
    why: "After 0, `i` wraps to 255, so the loop continues and writes far past the end of the buffer. Use a signed index or `for (uint8_t i = 11; i-- > 0; )`.",
  },

  // ---------- Memory & architecture ----------
  {
    topic: "Memory & architecture",
    q: "In firmware that runs from flash, where does this variable live?",
    code: "static int count = 5;",
    options: [
      "In `.data`: it occupies RAM, and its initial value is stored in flash and copied at startup",
      "In `.bss`: it occupies RAM, and startup code fills it in before `main()` runs",
      "On the stack of the function that declares it, and it is recreated on each call",
      "In `.rodata`: it stays in flash, because `static` makes the value fixed",
    ],
    why: "Initialised, writable statics go in `.data` and cost both flash and RAM. Zero-initialised ones go in `.bss` and cost only RAM. This holds whether the variable is declared at file scope or inside a function.",
  },
  {
    topic: "Memory & architecture",
    q: "`0x12345678` is stored at address `0x20000000` on a little-endian CPU. Which byte is at `0x20000000`?",
    options: ["`0x78`", "`0x12`", "`0x87`", "`0x21`"],
    why: "Little-endian puts the least significant byte at the lowest address. Network byte order is big-endian, which is why `htonl()` and friends exist.",
  },
  {
    topic: "Memory & architecture",
    q: "Why do many embedded projects avoid `malloc()` after initialisation?",
    options: [
      "Fragmentation can make allocations fail after long uptime, and timing is often unpredictable",
      "Heap memory is much slower to read and write than stack memory on microcontrollers",
      "Microcontrollers without an MMU have no way to provide a working heap",
      "Memory returned by `malloc()` cannot be used for DMA transfers or shared with an ISR",
    ],
    why: "Failure and worst-case timing are hard to bound. Common alternatives are static allocation, fixed-size block pools, or allocating only once at startup.",
  },
  {
    topic: "Memory & architecture",
    q: "A Cortex-M7 has its data cache enabled. DMA fills a RAM buffer, but the CPU reads old data. What is the usual fix?",
    options: [
      "Invalidate the cache lines covering the buffer before the CPU reads it",
      "Clean (flush) the cache lines covering the buffer after the DMA finishes",
      "Declare the buffer `volatile` so that every read goes out to RAM",
      "Raise the DMA channel's priority so that it finishes before the CPU reads",
    ],
    why: "The CPU is hitting stale cache lines. Invalidate for DMA-to-memory; clean before memory-to-DMA. Cleaning here could overwrite the new data with old. Buffers should be aligned and padded to cache lines (32 bytes on the M7), or placed in a non-cacheable region.",
  },
  {
    topic: "Memory & architecture",
    q: "Which job must bare-metal startup code do before calling `main()`?",
    options: [
      "Copy `.data` from flash to RAM and zero `.bss`",
      "Copy `.text` from flash to RAM and zero the heap",
      "Erase unused flash pages and verify the vector table",
      "Create the idle task and start the system tick timer",
    ],
    why: "C guarantees that statics hold their initial values when `main()` starts, and with no OS the startup code has to make that true. It also often sets up clocks, and in C++ runs static constructors.",
  },

  // ---------- Interrupts ----------
  {
    topic: "Interrupts",
    q: "What is the best design for an ISR that receives a UART byte?",
    options: [
      "Read the byte, put it in a buffer, signal the main code, and return",
      "Read the byte, parse the whole message if complete, then send the reply",
      "Set a flag only, and let the main loop read the data register later",
      "Disable the interrupt, then poll inside the ISR until the message ends",
    ],
    why: "Keep ISRs short so that other interrupts are not delayed, and defer the processing. Only setting a flag risks an overrun: the next byte may arrive before the main loop reads the register.",
  },
  {
    topic: "Interrupts",
    q: "`count` is a `volatile uint32_t`. The main loop and an ISR both run `count++`. Is this safe?",
    options: [
      "No: `count++` is a read-modify-write, so an increment can be lost",
      "Yes: `volatile` makes sure that both sides always see the latest value",
      "Yes: aligned 32-bit accesses are atomic on a 32-bit processor",
      "No: an ISR is not allowed to write to a variable declared `volatile`",
    ],
    why: "The ISR can fire between the main loop's load and store, and its increment is then overwritten. Each individual 32-bit load or store is atomic, but the sequence is not. Use a short critical section or atomic operations.",
  },
  {
    topic: "Interrupts",
    q: "On a Cortex-M, interrupt A has priority 1 and interrupt B has priority 5. B's handler is running when A fires. What happens?",
    options: [
      "A preempts B, because a lower number means higher urgency",
      "A waits for B to finish, because a higher number means higher urgency",
      "A waits for B to finish, because Cortex-M handlers cannot nest",
      "A and B alternate, because the NVIC shares time between active handlers",
    ],
    why: "On Cortex-M a numerically lower priority is more urgent, and the NVIC supports nesting. (This assumes the two values differ in the preemption part of the priority grouping.) Note that FreeRTOS task priorities go the other way.",
  },
  {
    topic: "Interrupts",
    q: "Flags in `SR` are cleared by writing 1 to them. What is the problem with this line?",
    code: "SR |= (1u << 3);   // clear flag 3",
    options: [
      "It also clears any other flag that is set, so events can be missed",
      "It has no effect, because flag 3 already reads as 1",
      "It clears flag 3, but then sets it again on the write-back",
      "It only works if interrupts are disabled around the line",
    ],
    why: "`|=` reads back every pending flag as 1 and writes those 1s, clearing them all. For a write-1-to-clear register, write only the mask: `SR = (1u << 3);`.",
  },

  // ---------- RTOS ----------
  {
    topic: "RTOS",
    q: "A low-priority task holds a mutex that a high-priority task needs, while a medium-priority task keeps running. What is this, and what is the usual fix?",
    options: [
      "Priority inversion; use a mutex with priority inheritance",
      "Deadlock; make both tasks take the mutex with a timeout",
      "Starvation; enable time slicing between the three tasks",
      "A race condition; replace the mutex with a binary semaphore",
    ],
    why: "The medium task indirectly blocks the high one. Priority inheritance temporarily raises the lock holder so it can finish and release. This famously affected the Mars Pathfinder lander.",
  },
  {
    topic: "RTOS",
    q: "What is the key difference between a mutex and a binary semaphore?",
    options: [
      "A mutex has an owner that must release it; a semaphore can be given by any task or ISR",
      "A mutex can be used from an ISR; a semaphore can only be used from a task",
      "A mutex can count above one; a binary semaphore is limited to zero or one",
      "A mutex makes waiting tasks spin; a semaphore puts waiting tasks to sleep",
    ],
    why: "Use a mutex to protect a shared resource and a semaphore to signal an event. Ownership is what makes priority inheritance possible.",
  },
  {
    topic: "RTOS",
    q: "Task 1 locks A then B. Task 2 locks B then A. What is the most robust way to prevent deadlock?",
    options: [
      "Make every task acquire the locks in the same order",
      "Give the two tasks different priorities",
      "Use mutexes with priority inheritance for A and B",
      "Make both of the mutexes recursive",
    ],
    why: "A fixed lock order removes the circular wait that deadlock requires. Priority inheritance fixes inversion, not deadlock, and recursive mutexes only help when one task re-locks its own mutex.",
  },
  {
    topic: "RTOS",
    q: "Why does FreeRTOS have separate `...FromISR()` functions, such as `xQueueSendFromISR()`?",
    options: [
      "An ISR must not block, and it needs to request a context switch explicitly on exit",
      "An ISR has its own memory space, so data must be copied across to the task",
      "An ISR runs with the scheduler stopped, so queues have to be locked by hand",
      "An ISR runs at a fixed priority, so the call has to pass the task's priority",
    ],
    why: "The FromISR variants never wait. They report through `pxHigherPriorityTaskWoken` whether a more urgent task became ready, and you pass that to `portYIELD_FROM_ISR()`.",
  },
  {
    topic: "RTOS",
    q: "Under rate-monotonic scheduling, how are task priorities assigned?",
    options: [
      "The task with the shortest period gets the highest priority",
      "The task with the longest execution time gets the highest priority",
      "The task with the nearest deadline gets the highest priority at each moment",
      "The task that is most important to the user gets the highest priority",
    ],
    why: "RMS uses fixed priorities based on period. Choosing the nearest deadline at run time is earliest-deadline-first (EDF), a dynamic scheme.",
  },

  // ---------- Protocols ----------
  {
    topic: "Protocols",
    q: "Why does an I2C bus need pull-up resistors?",
    options: [
      "Devices can only pull the lines low, so something else must bring them high",
      "They limit the current when two devices drive opposite levels at once",
      "They match the impedance of the traces so that edges do not reflect",
      "They set the default address of devices that have not been configured",
    ],
    why: "SDA and SCL are open-drain. This allows clock stretching and multi-controller arbitration without shorts. Too large a resistor gives slow rising edges; too small and devices cannot pull the line low enough.",
  },
  {
    topic: "Protocols",
    q: "A controller talks to three SPI peripherals, each with its own chip select, in full duplex. How many signal lines are needed, not counting ground?",
    options: ["6", "4", "5", "12"],
    why: "SCLK, MOSI and MISO are shared (3), plus one chip select per device (3).",
  },
  {
    topic: "Protocols",
    q: "What is the maximum payload rate of a UART at 115200 baud, 8N1?",
    options: [
      "11,520 bytes per second",
      "14,400 bytes per second",
      "12,800 bytes per second",
      "115,200 bytes per second",
    ],
    why: "8N1 sends 10 bits per byte: 1 start, 8 data and 1 stop. 115200 / 10 = 11,520, or about 87 µs per byte.",
  },
  {
    topic: "Protocols",
    q: "Two CAN nodes start transmitting at the same moment, with IDs `0x100` and `0x200`. What happens?",
    options: [
      "`0x100` continues undisturbed, and `0x200` backs off and retries later",
      "`0x200` continues undisturbed, and `0x100` backs off and retries later",
      "Both frames are corrupted, and each node retries after a random delay",
      "Both nodes send an error frame, and the bus controller picks one to go first",
    ],
    why: "A dominant bit (0) overrides a recessive bit (1), so the lowest ID wins arbitration without losing any time. Random back-off is how classic shared Ethernet worked, and CAN has no central bus controller.",
  },
  {
    topic: "Protocols",
    q: "In SPI mode 0 (CPOL = 0, CPHA = 0), what does the clock do?",
    options: [
      "Idles low; data is sampled on the rising edge",
      "Idles low; data is sampled on the falling edge",
      "Idles high; data is sampled on the falling edge",
      "Idles high; data is sampled on the rising edge",
    ],
    why: "CPOL sets the idle level, and CPHA = 0 means sample on the first edge. Mode 1 idles low and samples on the falling edge, mode 2 idles high and samples on the falling edge, and mode 3 idles high and samples on the rising edge. A wrong mode often shows up as data shifted by one bit.",
  },

  // ---------- Peripherals & hardware ----------
  {
    topic: "Peripherals & hardware",
    q: "What voltage does one step of a 12-bit ADC with a 3.3 V reference represent?",
    options: ["About 0.8 mV", "About 3.2 mV", "About 0.4 mV", "About 12.9 mV"],
    why: "3.3 V / 4096 ≈ 0.806 mV. Real accuracy is worse because of noise, reference error and non-linearity.",
  },
  {
    topic: "Peripherals & hardware",
    q: "An STM32-style up-counting timer has a 72 MHz clock, prescaler register = 71 and auto-reload = 999. What is the PWM frequency?",
    options: ["1 kHz", "72 kHz", "1 MHz", "10 kHz"],
    why: "Both registers hold N − 1. 72 MHz / (71 + 1) = 1 MHz counter clock, and 1 MHz / (999 + 1) = 1 kHz.",
  },
  {
    topic: "Peripherals & hardware",
    q: "Where should a watchdog be refreshed in a multi-task system?",
    options: [
      "In one place, only after every critical task has reported that it is alive",
      "In a hardware timer interrupt, so that refreshes are never late",
      "In every task, so that the watchdog is refreshed as often as possible",
      "In the idle task, so that refreshing never delays important work",
    ],
    why: "A timer ISR can keep firing while every task is hung, which hides the fault. Refreshing from every task lets one healthy task mask a dead one. The idle task shows that the CPU has spare time, but not that blocked tasks are healthy.",
  },
  {
    topic: "Peripherals & hardware",
    q: "A signal contains frequencies up to 4 kHz. What must be true to sample it without aliasing?",
    options: [
      "The sample rate is above 8 kHz, and anything above half the rate is filtered out before the ADC",
      "The sample rate is above 4 kHz, and anything above that rate is filtered out before the ADC",
      "The sample rate is above 8 kHz, and a digital low-pass filter is applied after the ADC",
      "The sample rate is exactly 4 kHz, and it is synchronised to the phase of the signal",
    ],
    why: "Nyquist requires more than twice the highest frequency. Once noise has aliased into the band it cannot be separated out, so the anti-aliasing filter must be analog and come before the ADC.",
  },

  // ---------- Written ----------
  {
    topic: "Written & coding",
    q: "Write a function that counts the set bits in a `uint32_t`. Can you do better than checking all 32 bits?",
    answerCode: "unsigned count_bits(uint32_t x)\n{\n    unsigned n = 0;\n    while (x) {\n        x &= x - 1;   // clears the lowest set bit\n        n++;\n    }\n    return n;\n}",
    points: [
      "Works for 0 and `0xFFFFFFFF`",
      "Explains that `x & (x - 1)` clears the lowest set bit, so it loops once per set bit",
      "Mentions alternatives: a lookup table, or `__builtin_popcount`",
    ],
  },
  {
    topic: "Written & coding",
    q: "Implement a byte ring buffer with one producer (an ISR) and one consumer (the main loop), without disabling interrupts. Assume a single-core MCU.",
    answerCode: "#define SIZE 64u               // power of two\nstatic volatile uint8_t  buf[SIZE];\nstatic volatile uint32_t head;  // written only by producer\nstatic volatile uint32_t tail;  // written only by consumer\n\nbool rb_put(uint8_t b)\n{\n    uint32_t h = head;\n    if (h - tail == SIZE) return false;   // full\n    buf[h & (SIZE - 1u)] = b;\n    head = h + 1u;                        // publish last\n    return true;\n}\n\nbool rb_get(uint8_t *b)\n{\n    uint32_t t = tail;\n    if (head == t) return false;          // empty\n    *b = buf[t & (SIZE - 1u)];\n    tail = t + 1u;                        // free slot last\n    return true;\n}",
    points: [
      "Tells full and empty apart (free-running counters, or one slot left unused)",
      "Each index is written by only one side, and index accesses are atomic",
      "Data is written before the index is published",
      "Says that multi-core would need memory barriers or C11 atomics",
      "States what happens on overflow: drop, overwrite or count errors",
    ],
  },
  {
    topic: "Written & coding",
    q: "Implement `memmove()`. How does it differ from `memcpy()`?",
    answerCode: "void *my_memmove(void *dst, const void *src, size_t n)\n{\n    uint8_t *d = dst;\n    const uint8_t *s = src;\n\n    if ((uintptr_t)d < (uintptr_t)s) {\n        while (n--) *d++ = *s++;\n    } else {\n        d += n;\n        s += n;\n        while (n--) *--d = *--s;\n    }\n    return dst;\n}",
    points: [
      "`memmove` supports overlapping regions; with `memcpy` overlap is undefined behaviour",
      "Copies backwards when the destination is above the source",
      "Handles `n == 0` and returns the destination",
      "Mentions word-sized copies as an optimisation, with care for alignment",
    ],
  },
  {
    topic: "Written & coding",
    q: "How would you debounce a push button in firmware?",
    answer: "Sample the pin from a periodic timer, for example every 5 ms. Accept a new state only after it has been stable for several samples in a row (about 20 ms), and report an event only when the accepted state changes. This does not block, and noise cannot cause a storm of interrupts.",
    points: [
      "Explains that contacts bounce for milliseconds, giving multiple edges",
      "Uses a timer or timestamps, not a blocking delay, and never a delay in an ISR",
      "Requires a stable period before accepting the change",
      "Mentions the hardware option: an RC filter with a Schmitt trigger",
    ],
  },
  {
    topic: "Written & coding",
    q: "Your Cortex-M firmware occasionally hits a HardFault in the field. How do you find the cause?",
    answer: "Write a fault handler that captures the stacked registers and fault status registers, saves them somewhere that survives a reset, and then resets the device. Use the stacked PC and LR with the map file or `addr2line` to find the code. Then match the fault type to likely causes.",
    points: [
      "Recovers the stacked PC and LR from MSP or PSP, and maps them to source",
      "Reads CFSR and HFSR, plus MMFAR or BFAR when marked valid",
      "Stores the crash record in no-init RAM or flash and reports it after reboot",
      "Lists likely causes: stack overflow, bad pointer, unaligned access, peripheral clock off",
      "Checks stack high-water marks and tries to reproduce under stress",
    ],
  },
  {
    topic: "Written & coding",
    q: "A new board arrives from manufacturing and has never been powered. Walk through how you bring it up.",
    answer: "Start with the lowest-level things and only move on once each works: visual check, power, clock and reset, debugger, a blinking LED, UART output, then one peripheral at a time.",
    points: [
      "Inspects the board and checks for shorts on the rails before applying power",
      "Uses a current-limited supply and measures every rail",
      "Checks reset, boot pins and clock, then connects over SWD or JTAG",
      "Starts with minimal firmware: LED, then UART",
      "Tests peripherals one at a time with a scope or logic analyser, and records errata",
    ],
  },
  {
    topic: "Written & coding",
    q: "An I2C sensor works most of the time, but sometimes the bus hangs until a power cycle. What do you investigate?",
    answer: "A likely cause is a peripheral holding SDA low because the controller was reset or interrupted in the middle of a read. Confirm it on a logic analyser. To recover, switch the pins to GPIO, pulse SCL up to nine times until SDA is released, then send a STOP and re-initialise the I2C peripheral.",
    points: [
      "Captures the failure with a scope or logic analyser before guessing",
      "Identifies SDA held low, and recovers with up to nine SCL pulses and a STOP",
      "Checks rise time, pull-up values, bus capacitance and noise",
      "Adds timeouts to the driver so that a hang cannot block the system",
      "Considers clock stretching and unprotected access from several tasks",
    ],
  },
  {
    topic: "Written & coding",
    q: "Design a firmware update process that cannot brick the device, even if power fails halfway through.",
    answer: "Keep two application slots and a small bootloader that is never updated in the field. Download to the inactive slot, verify it, then switch with a single atomic flag write. The new image must confirm that it is healthy, or the bootloader returns to the old one.",
    points: [
      "Never overwrites the only working image (A/B slots or a recovery image)",
      "Checks integrity and a cryptographic signature before booting the image",
      "Makes the switch atomic, so that power loss at any point is safe",
      "Rolls back automatically, using a watchdog or boot counter with confirmation",
      "Prevents downgrades to vulnerable versions",
    ],
  },
  {
    topic: "Written & coding",
    q: "A battery-powered sensor must last two years but lasts three months. How do you reduce its power use?",
    answer: "Work out the current budget first: battery capacity divided by the target life gives the allowed average current. Measure the real current profile over a full cycle, then attack the largest contributor, which is often sleep current or radio time.",
    points: [
      "Calculates a budget, for example 1000 mAh over 2 years ≈ 57 µA average",
      "Measures sleep and active current separately instead of guessing",
      "Sleeps in the deepest usable mode and wakes on interrupts instead of polling",
      "Turns off unused clocks and sensors, and avoids floating inputs",
      "Batches radio transmissions, and checks regulator quiescent current",
    ],
  },
];
