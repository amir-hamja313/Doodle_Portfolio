export interface SearchResultItem {
  title: string;
  domain: string;
  breadcrumb: string;
  snippet: string;
}

export interface ExploreQueryEntry {
  query: string;
  suggestions: [string, string, string, string];
  stats: string;
  results: [SearchResultItem, SearchResultItem, SearchResultItem];
}

interface RawTopic {
  query: string;
  suggestions: [string, string, string, string];
  domain: string;
  breadcrumb: string;
  title: string;
  snippet: string;
  altDomain: string;
  altTitle: string;
  altSnippet: string;
  refDomain: string;
  refTitle: string;
  refSnippet: string;
}

// Curated software-engineering topics. Search-result descriptions are illustrative dataset content.
const RAW_TOPICS: RawTopic[] = [
  {
    "query": "how browser rendering pipeline works",
    "suggestions": [
      "how browser rendering pipeline works",
      "how browser rendering handles layout shifts",
      "how compositor layers reduce repaint work",
      "how DOM and CSSOM become pixels"
    ],
    "domain": "web.dev",
    "breadcrumb": "web.dev › articles › rendering-performance",
    "title": "Inside the Browser Rendering Pipeline",
    "snippet": "The browser parses HTML and CSS, builds the DOM and CSSOM, calculates layout, paints display items, and composites layers into the frame shown on screen.",
    "altDomain": "developer.mozilla.org",
    "altTitle": "Critical Rendering Path — MDN Web Docs",
    "altSnippet": "A practical explanation of style calculation, layout, paint, compositing, and the work required to update a rendered page.",
    "refDomain": "chromium.org",
    "refTitle": "Life of a Pixel: Chromium Rendering Architecture",
    "refSnippet": "Rendering notes covering Blink layout, property trees, display lists, rasterization, and compositor-thread behavior."
  },
  {
    "query": "how B-trees keep database reads fast",
    "suggestions": [
      "how B-trees keep database reads fast",
      "how B+ tree page splits work",
      "how database indexes support range scans",
      "how B-trees compare with LSM trees"
    ],
    "domain": "use-the-index-luke.com",
    "breadcrumb": "use-the-index-luke.com › anatomy › b-tree",
    "title": "Anatomy of a B-Tree Index",
    "snippet": "Balanced multiway search trees store many sorted keys per page, keeping tree height low and reducing the number of storage reads needed to locate rows.",
    "altDomain": "postgrespro.com",
    "altTitle": "B-Tree Index Internals and Page Layout",
    "altSnippet": "An explanation of index pages, leaf-page links, page splits, and the trade-offs involved in maintaining ordered database indexes.",
    "refDomain": "cs.stanford.edu",
    "refTitle": "Database Storage Structures: B-Trees and LSM-Trees",
    "refSnippet": "Compares read amplification, write throughput, compaction, and storage layout across common database index structures."
  },
  {
    "query": "why React fiber schedules work in chunks",
    "suggestions": [
      "why React fiber schedules work in chunks",
      "how React reconciler traverses fiber nodes",
      "how concurrent rendering yields to user input",
      "how React separates render and commit phases"
    ],
    "domain": "react.dev",
    "breadcrumb": "react.dev › learn › render-and-commit",
    "title": "Render and Commit: Understanding React Updates",
    "snippet": "React separates calculating the next UI from applying changes to the DOM, allowing its scheduler to prioritize and coordinate rendering work.",
    "altDomain": "engineering.fb.com",
    "altTitle": "Incremental Rendering and Priority Lanes",
    "altSnippet": "Engineering context on scheduling priorities, interruptible rendering, and committing a completed work-in-progress tree.",
    "refDomain": "github.com",
    "refTitle": "React Fiber Architecture Design Notes",
    "refSnippet": "A code-oriented overview of fiber nodes, child and sibling pointers, return links, and cooperative scheduling."
  },
  {
    "query": "how TLS 1.3 handshake cuts round trips",
    "suggestions": [
      "how TLS 1.3 handshake cuts round trips",
      "how TLS 1.3 ephemeral key exchange works",
      "how TLS session resumption works",
      "how forward secrecy protects past sessions"
    ],
    "domain": "cloudflare.com",
    "breadcrumb": "cloudflare.com › learning › ssl › tls-1-3",
    "title": "How TLS 1.3 Establishes an Encrypted Connection",
    "snippet": "TLS 1.3 lets a client send key-share material in its initial handshake message, reducing connection setup latency while establishing fresh session keys.",
    "altDomain": "datatracker.ietf.org",
    "altTitle": "RFC 8446: The Transport Layer Security Protocol Version 1.3",
    "altSnippet": "The protocol specification defines the TLS 1.3 handshake, key schedule, authentication messages, and supported cipher suites.",
    "refDomain": "hpbn.co",
    "refTitle": "High Performance Browser Networking: TLS Latency",
    "refSnippet": "Explores the latency cost of secure connection setup and how session resumption affects network performance."
  },
  {
    "query": "why JavaScript event loop prioritizes microtasks",
    "suggestions": [
      "why JavaScript event loop prioritizes microtasks",
      "why Promise callbacks run before timers",
      "how microtask starvation delays rendering",
      "when queueMicrotask callbacks execute"
    ],
    "domain": "javascript.info",
    "breadcrumb": "javascript.info › event-loop",
    "title": "Event Loop: Tasks, Microtasks, and Rendering",
    "snippet": "After a task finishes and the execution stack is clear, the runtime performs a microtask checkpoint before the browser proceeds to the next rendering opportunity.",
    "altDomain": "html.spec.whatwg.org",
    "altTitle": "WHATWG HTML Standard: Event Loops",
    "altSnippet": "The standard defines task queues, microtask checkpoints, rendering opportunities, and event-loop processing requirements.",
    "refDomain": "v8.dev",
    "refTitle": "Fast Async Functions and Promise Scheduling in V8",
    "refSnippet": "V8 engineering notes describe Promise resolution, async function execution, and optimizations in microtask scheduling."
  },
  {
    "query": "how Raft consensus elects a leader",
    "suggestions": [
      "how Raft consensus elects a leader",
      "how Raft handles network partitions",
      "why randomized election timeouts prevent ties",
      "how replicated logs keep services consistent"
    ],
    "domain": "raft.github.io",
    "breadcrumb": "raft.github.io › consensus",
    "title": "In Search of an Understandable Consensus Algorithm",
    "snippet": "Raft coordinates replicated state machines through leader election, replicated logs, and safety rules that allow a cluster to make progress despite failures.",
    "altDomain": "thesecretlivesofdata.com",
    "altTitle": "Visualizing Raft Leader Election and Log Replication",
    "altSnippet": "An interactive explanation of terms, heartbeats, voting, majority quorums, and recovery when nodes become unavailable.",
    "refDomain": "mit.edu",
    "refTitle": "Distributed Systems: Raft Fault-Tolerance Notes",
    "refSnippet": "Lecture material covering consensus safety, log replication, snapshots, membership changes, and fault-tolerant services."
  },
  {
    "query": "how HTTP/3 solves head of line blocking",
    "suggestions": [
      "how HTTP/3 solves head of line blocking",
      "how QUIC multiplexes independent streams",
      "how HTTP/3 connection migration works",
      "how QPACK compresses HTTP headers"
    ],
    "domain": "web.dev",
    "breadcrumb": "web.dev › articles › http3",
    "title": "HTTP/3 and QUIC: A Modern Transport for the Web",
    "snippet": "HTTP/3 uses QUIC streams so packet loss affecting one stream does not automatically block delivery on every other stream carried by the connection.",
    "altDomain": "quicwg.org",
    "altTitle": "QUIC Transport Protocol Architecture",
    "altSnippet": "Protocol documentation covering stream multiplexing, flow control, connection IDs, encryption, and connection migration.",
    "refDomain": "cloudflare.com",
    "refTitle": "HTTP/3 Explained: QUIC, Streams, and Performance",
    "refSnippet": "A practical overview of the protocol design choices that affect latency and reliability on changing networks."
  },
  {
    "query": "how CSS Grid calculates fr tracks",
    "suggestions": [
      "how CSS Grid calculates fr tracks",
      "how minmax(0, 1fr) prevents grid blowout",
      "how intrinsic sizing interacts with fr units",
      "how CSS subgrid aligns nested layouts"
    ],
    "domain": "css-tricks.com",
    "breadcrumb": "css-tricks.com › guides › grid-layout",
    "title": "Understanding Flexible Tracks in CSS Grid",
    "snippet": "The Grid track-sizing algorithm distributes available space while accounting for intrinsic minimum sizes, which can make a nominally flexible column wider than expected.",
    "altDomain": "w3.org",
    "altTitle": "CSS Grid Layout Module: Track Sizing Algorithm",
    "altSnippet": "The specification describes resolving intrinsic contributions, flexible lengths, track limits, and the distribution of available grid space.",
    "refDomain": "ishadeed.com",
    "refTitle": "A Deep Dive into CSS Grid Intrinsic Sizing",
    "refSnippet": "Visual examples explain min-width, minmax(), and why long content can force grid tracks beyond their intended size."
  },
  {
    "query": "how V8 hidden classes speed up objects",
    "suggestions": [
      "how V8 hidden classes speed up objects",
      "how inline caches optimize property access",
      "how monomorphic call sites affect performance",
      "how V8 stores fast and dictionary properties"
    ],
    "domain": "v8.dev",
    "breadcrumb": "v8.dev › blog › fast-properties",
    "title": "Fast Properties in V8: Shapes and Hidden Classes",
    "snippet": "Objects with compatible property layouts can share internal shapes, allowing the engine to optimize repeated property access using predictable object layouts.",
    "altDomain": "mathiasbynens.be",
    "altTitle": "JavaScript Engine Fundamentals: Shapes and Inline Caches",
    "altSnippet": "Explains how stable object shapes and inline-cache feedback influence optimization in JavaScript engines.",
    "refDomain": "chromium.org",
    "refTitle": "V8 Ignition and TurboFan Optimization Pipeline",
    "refSnippet": "Technical notes on interpreter feedback, speculative optimization, deoptimization, and generated machine code."
  },
  {
    "query": "how Docker uses Linux namespaces and cgroups",
    "suggestions": [
      "how Docker uses Linux namespaces and cgroups",
      "how PID namespaces isolate processes",
      "how OverlayFS layers container images",
      "how cgroups enforce container resource limits"
    ],
    "domain": "docs.docker.com",
    "breadcrumb": "docs.docker.com › engine › security",
    "title": "Linux Kernel Features Behind Containers",
    "snippet": "Containers use ordinary Linux processes combined with namespaces for isolation and cgroups for controlling resource usage such as CPU and memory.",
    "altDomain": "kernel.org",
    "altTitle": "Linux Namespaces and Control Groups Documentation",
    "altSnippet": "Kernel documentation explains namespace isolation, process visibility, resource controllers, and cgroup behavior.",
    "refDomain": "jvns.ca",
    "refTitle": "Building a Container from Linux Primitives",
    "refSnippet": "A hands-on explanation of process isolation, filesystem roots, namespaces, and resource limits beneath container runtimes."
  },
  {
    "query": "how compilers turn source code into executable programs",
    "suggestions": [
      "how compilers turn source code into executable programs",
      "how lexical analysis creates tokens",
      "how parsers build abstract syntax trees",
      "how compiler backends generate machine code"
    ],
    "domain": "llvm.org",
    "breadcrumb": "llvm.org › docs › tutorial",
    "title": "Compiler Design: From Source Text to Machine Code",
    "snippet": "A compiler commonly transforms source text through lexical analysis, parsing, semantic analysis, intermediate representation, optimization, and target-code generation.",
    "altDomain": "craftinginterpreters.com",
    "altTitle": "Scanning, Parsing, and Interpreting Source Code",
    "altSnippet": "A practical guide to tokenizers, grammars, syntax trees, interpreters, and the structure of a small language implementation.",
    "refDomain": "ocw.mit.edu",
    "refTitle": "Compiler Construction and Program Translation",
    "refSnippet": "Course material introduces language grammars, parsing strategies, intermediate representations, and compiler correctness."
  },
  {
    "query": "how Shazam-style audio fingerprinting works",
    "suggestions": [
      "how Shazam-style audio fingerprinting works",
      "how spectrogram peaks become audio hashes",
      "how noisy recordings match reference tracks",
      "how time offsets identify a matching recording"
    ],
    "domain": "ee.columbia.edu",
    "breadcrumb": "ee.columbia.edu › research › audio-fingerprinting",
    "title": "An Industrial-Strength Audio Search Algorithm",
    "snippet": "Audio search systems can identify recordings by extracting stable time-frequency peaks and hashing relationships between peaks instead of comparing entire waveforms.",
    "altDomain": "dsp.stackexchange.com",
    "altTitle": "Audio Fingerprinting: Spectrograms, Peaks, and Hashes",
    "altSnippet": "A technical discussion of signal windows, peak selection, hash construction, and matching recordings with background noise.",
    "refDomain": "dspguide.com",
    "refTitle": "Spectrogram Analysis and Short-Time Fourier Transforms",
    "refSnippet": "Background on time-frequency analysis and the signal-processing concepts used in audio search software."
  },
  {
    "query": "why TCP uses slow start congestion control",
    "suggestions": [
      "why TCP uses slow start congestion control",
      "how additive increase multiplicative decrease works",
      "how BBR estimates bottleneck bandwidth",
      "what the TCP congestion window limits"
    ],
    "domain": "hpbn.co",
    "breadcrumb": "hpbn.co › building-blocks-of-tcp",
    "title": "TCP Slow Start, Congestion Windows, and Recovery",
    "snippet": "TCP probes available network capacity with a congestion window and adjusts its sending rate in response to acknowledgments and congestion signals.",
    "altDomain": "datatracker.ietf.org",
    "altTitle": "RFC 5681: TCP Congestion Control",
    "altSnippet": "The standards document describes slow start, congestion avoidance, fast retransmit, and fast recovery behavior.",
    "refDomain": "queue.acm.org",
    "refTitle": "Model-Based Congestion Control with BBR",
    "refSnippet": "Explains an approach that estimates bottleneck bandwidth and round-trip propagation time rather than relying only on packet loss."
  },
  {
    "query": "how WebAssembly achieves near-native execution speed",
    "suggestions": [
      "how WebAssembly achieves near-native execution speed",
      "how WebAssembly linear memory works",
      "how browsers validate Wasm modules",
      "how WebAssembly modules communicate with JavaScript"
    ],
    "domain": "webassembly.org",
    "breadcrumb": "webassembly.org › docs › semantics",
    "title": "WebAssembly: A Portable Compilation Target",
    "snippet": "WebAssembly uses a compact, typed instruction format that can be validated and compiled efficiently, while executing inside a sandboxed runtime environment.",
    "altDomain": "hacks.mozilla.org",
    "altTitle": "WebAssembly Linear Memory and Sandboxing",
    "altSnippet": "Explains the module memory model, bounds checks, JavaScript integration, and the security boundaries of WebAssembly.",
    "refDomain": "v8.dev",
    "refTitle": "Liftoff and TurboFan: Tiered WebAssembly Compilation",
    "refSnippet": "Describes baseline compilation for startup speed and optimizing compilation for frequently executed code."
  },
  {
    "query": "how consistent hashing balances distributed caches",
    "suggestions": [
      "how consistent hashing balances distributed caches",
      "how virtual nodes reduce uneven key distribution",
      "how hash rings handle server membership changes",
      "how consistent hashing compares with modulo sharding"
    ],
    "domain": "akamai.com",
    "breadcrumb": "akamai.com › research › consistent-hashing",
    "title": "Consistent Hashing and Virtual Nodes",
    "snippet": "Consistent hashing maps nodes and keys into a shared hash space so membership changes typically remap only a portion of the stored keys.",
    "altDomain": "highscalability.com",
    "altTitle": "Why Modulo Hashing Becomes Expensive During Scaling",
    "altSnippet": "Explores cache remapping, virtual nodes, hot partitions, and the operational impact of changing a cluster's node count.",
    "refDomain": "arxiv.org",
    "refTitle": "Consistent Hashing with Bounded Loads",
    "refSnippet": "Research on limiting bucket overload to reduce skew while preserving the useful properties of consistent hashing."
  },
  {
    "query": "how garbage collectors avoid long application pauses",
    "suggestions": [
      "how garbage collectors avoid long application pauses",
      "how tri-color mark and sweep works",
      "how generational collection uses object lifetimes",
      "how concurrent garbage collection coordinates threads"
    ],
    "domain": "v8.dev",
    "breadcrumb": "v8.dev › blog › trash-talk",
    "title": "Concurrent and Incremental Garbage Collection",
    "snippet": "Modern garbage collectors divide work into smaller or concurrent phases to reduce the time application threads must pause while memory is reclaimed.",
    "altDomain": "openjdk.org",
    "altTitle": "Garbage Collection Algorithms and Concurrent Compaction",
    "altSnippet": "Technical material on marking, relocation, read barriers, and coordinating collectors with application threads.",
    "refDomain": "memorymanagement.org",
    "refTitle": "Tri-Color Marking and Write-Barrier Invariants",
    "refSnippet": "Explains the white, gray, and black object sets used to reason about reachability during concurrent tracing."
  },
  {
    "query": "how TypeScript structural typing works",
    "suggestions": [
      "how TypeScript structural typing works",
      "how discriminated unions narrow safely",
      "how TypeScript infers function return types",
      "how structural and nominal typing differ"
    ],
    "domain": "typescriptlang.org",
    "breadcrumb": "typescriptlang.org › docs › handbook › type-compatibility",
    "title": "Type Compatibility and Structural Typing",
    "snippet": "TypeScript usually checks whether values have compatible members rather than requiring their types to come from the same named declaration.",
    "altDomain": "totaltypescript.com",
    "altTitle": "Discriminated Unions and Exhaustive Type Checks",
    "altSnippet": "Practical patterns for narrowing union types with literal discriminants and detecting unhandled cases with never.",
    "refDomain": "effectivetypescript.com",
    "refTitle": "Think of Types as Sets of Values",
    "refSnippet": "A mental model for unions, intersections, keyof, conditional types, and the behavior of TypeScript's type system."
  },
  {
    "query": "how JWT signatures verify stateless authentication",
    "suggestions": [
      "how JWT signatures verify stateless authentication",
      "why JWT payloads are encoded rather than encrypted",
      "how asymmetric JWT signing works across services",
      "how refresh-token rotation limits token theft"
    ],
    "domain": "jwt.io",
    "breadcrumb": "jwt.io › introduction",
    "title": "JSON Web Tokens: Structure, Signing, and Security",
    "snippet": "A JWT carries encoded claims and a cryptographic signature that lets a recipient verify integrity and issuer authenticity; the payload is not automatically encrypted.",
    "altDomain": "cheatsheetseries.owasp.org",
    "altTitle": "OWASP JSON Web Token Cheat Sheet",
    "altSnippet": "Security guidance covering algorithm selection, token validation, storage, revocation, and refresh-token handling.",
    "refDomain": "auth0.com",
    "refTitle": "Stateless Access Tokens and Stateful Sessions",
    "refSnippet": "Compares token-based authentication with server-side sessions, including scaling and revocation trade-offs."
  },
  {
    "query": "how MongoDB WiredTiger stores documents",
    "suggestions": [
      "how MongoDB WiredTiger stores documents",
      "how BSON differs from JSON encoding",
      "how write-ahead logging supports durability",
      "how compound indexes follow the ESR guideline"
    ],
    "domain": "mongodb.com",
    "breadcrumb": "mongodb.com › docs › core › wiredtiger",
    "title": "WiredTiger Storage Engine: Journaling and Checkpoints",
    "snippet": "WiredTiger combines memory-resident structures, disk pages, journaling, and checkpoints to support durable writes and concurrent database operations.",
    "altDomain": "bsonspec.org",
    "altTitle": "BSON Specification: Binary JSON Data Types",
    "altSnippet": "The BSON specification defines a binary representation with typed values and length information for documents.",
    "refDomain": "mongodb.com",
    "refTitle": "Compound Indexes and Equality-Sort-Range Ordering",
    "refSnippet": "Documentation on designing compound indexes so equality predicates, sort keys, and range conditions work efficiently."
  },
  {
    "query": "how Kubernetes schedules workloads onto nodes",
    "suggestions": [
      "how Kubernetes schedules workloads onto nodes",
      "how pod resource requests affect scheduling",
      "how taints and tolerations control placement",
      "how Kubernetes handles unschedulable pods"
    ],
    "domain": "kubernetes.io",
    "breadcrumb": "kubernetes.io › docs › concepts › scheduling",
    "title": "Kubernetes Scheduler: Assigning Pods to Nodes",
    "snippet": "The scheduler filters nodes that cannot satisfy a pod's constraints, scores the remaining candidates, and selects a node for binding.",
    "altDomain": "kubernetes.io",
    "altTitle": "Scheduling, Preemption, and Eviction",
    "altSnippet": "The documentation describes resource requests, scheduling constraints, priorities, preemption, and reasons a pod may remain pending.",
    "refDomain": "github.com",
    "refTitle": "Kubernetes Scheduler Source and Design Notes",
    "refSnippet": "Implementation references for scheduling cycles, framework plugins, filtering, scoring, and node selection."
  }
];

const EXTRA_QUERY_SEEDS: Array<[string, string, string, string]> = [
  [
    "how Git stores commits as content-addressable objects",
    "git-scm.com",
    "Git Internals: Blobs, Trees, Commits, and References",
    "Git stores file contents and directory snapshots as hashed objects, while commits connect snapshots into a history graph."
  ],
  [
    "why CPU branch prediction misses hurt software performance",
    "easyperf.net",
    "Branch Prediction, Speculation, and Pipeline Stalls",
    "Unpredictable branches can discard speculative work and stall instruction pipelines, making branch behavior relevant to performance-sensitive code."
  ],
  [
    "how CPU cache locality speeds up data-oriented code",
    "algorithmica.org",
    "Spatial Locality, Cache Lines, and Data Layout",
    "Contiguous data structures improve cache-line utilization and prefetching compared with pointer-heavy access patterns."
  ],
  [
    "how CSS container queries adapt reusable components",
    "developer.mozilla.org",
    "CSS Container Queries: Responsive Components",
    "Container queries let component styles respond to the dimensions or properties of an ancestor container rather than only the viewport."
  ],
  [
    "how CSS view transitions animate page state changes",
    "developer.chrome.com",
    "View Transitions: Animating Between DOM States",
    "The View Transition API captures visual states and exposes transition pseudo-elements so browsers can animate changes between rendered views."
  ],
  [
    "how DNS anycast routes clients to nearby edge infrastructure",
    "cloudflare.com",
    "Anycast Routing and Global DNS Infrastructure",
    "Anycast allows multiple locations to announce the same address prefix so network routing can direct clients to an appropriate point of presence."
  ],
  [
    "how CDN edge caching reduces origin server load",
    "fastly.com",
    "Cache-Control, Revalidation, and Edge Caching",
    "Serving reusable responses from edge locations reduces repeated origin requests and can improve latency for geographically distributed users."
  ],
  [
    "how Node.js libuv handles non-blocking I/O",
    "nodejs.org",
    "The Node.js Event Loop, Timers, and libuv",
    "Node.js coordinates asynchronous operations through the event loop, operating-system I/O facilities, and a worker pool for selected blocking tasks."
  ],
  [
    "how Express middleware chains process HTTP requests",
    "expressjs.com",
    "Writing and Ordering Express Middleware",
    "Middleware functions can inspect requests, modify response state, end a request, or pass control to the next handler in the chain."
  ],
  [
    "how REST idempotency keys prevent duplicate operations",
    "stripe.com",
    "Designing Reliable APIs with Idempotency Keys",
    "A server records a client-supplied request key and its outcome so safe retries do not repeat an operation that already succeeded."
  ],
  [
    "how token bucket rate limiting controls API traffic",
    "redis.io",
    "Rate Limiting with the Token Bucket Algorithm",
    "A token bucket refills at a configured rate and permits bounded bursts while limiting the average request rate over time."
  ],
  [
    "how WebSockets upgrade an HTTP connection",
    "developer.mozilla.org",
    "The WebSocket Protocol and HTTP Upgrade Handshake",
    "A WebSocket handshake establishes a persistent full-duplex channel that allows clients and servers to exchange messages over one connection."
  ],
  [
    "how Server-Sent Events compare with WebSockets",
    "web.dev",
    "Streaming Server Updates with Server-Sent Events",
    "SSE uses an HTTP response stream for server-to-client events, while WebSockets support bidirectional messaging over a persistent connection."
  ],
  [
    "how CORS preflight OPTIONS requests work",
    "developer.mozilla.org",
    "Cross-Origin Resource Sharing and Preflight Requests",
    "For requests that require a preflight, browsers ask the server which origins, methods, and headers are permitted before sending the actual request."
  ],
  [
    "how Content Security Policy helps prevent cross-site scripting",
    "owasp.org",
    "Content Security Policy: Nonces, Hashes, and Strict Policies",
    "A restrictive policy can limit which scripts execute and reduce the impact of injected markup or script content."
  ],
  [
    "how SameSite cookies reduce cross-site request forgery",
    "web.dev",
    "SameSite Cookie Settings and CSRF Defense",
    "SameSite controls when browsers attach cookies to cross-site requests and can reduce exposure to some forged state-changing requests."
  ],
  [
    "how Argon2id and bcrypt protect stored passwords",
    "cheatsheetseries.owasp.org",
    "Password Storage Cheat Sheet: Argon2id and bcrypt",
    "Password hashing functions use configurable computational or memory costs to make large-scale password guessing more expensive."
  ],
  [
    "how AES-GCM combines encryption and authentication",
    "nvlpubs.nist.gov",
    "Galois/Counter Mode: Authenticated Encryption",
    "AES-GCM provides confidentiality and an authentication tag so applications can detect tampering with encrypted data."
  ],
  [
    "how public-key cryptography enables digital signatures",
    "cryptobook.nakov.com",
    "Digital Signatures with RSA and Ed25519",
    "A private key signs data or its digest, while a corresponding public key lets recipients verify authenticity and integrity."
  ],
  [
    "how UTF-8 encodes Unicode text for software systems",
    "utf8everywhere.org",
    "UTF-8 Variable-Length Encoding and Compatibility",
    "UTF-8 represents Unicode code points with one to four bytes and preserves compatibility with ASCII byte sequences."
  ],
  [
    "why floating-point arithmetic surprises application developers",
    "0.30000000000000004.com",
    "IEEE 754 Binary Floating-Point Precision",
    "Many decimal fractions cannot be represented exactly in binary floating point, so applications must account for rounding in calculations."
  ],
  [
    "how Bloom filters reduce expensive database lookups",
    "llimxiao.github.io",
    "Bloom Filters: Probabilistic Membership Testing",
    "A bit array and multiple hash functions can quickly rule out absent values, while allowing a configurable probability of false positives."
  ],
  [
    "how skip lists provide ordered search without tree rotations",
    "epaperpress.com",
    "Skip Lists: Probabilistic Ordered Data Structures",
    "Layered forward pointers provide expected logarithmic search and update operations with a relatively simple linked structure."
  ],
  [
    "how tries power prefix search and autocomplete",
    "cp-algorithms.com",
    "Trie Data Structures and Radix Compression",
    "A trie shares common prefixes between keys so prefix queries can run in time related to the length of the input prefix."
  ],
  [
    "how Dijkstra's algorithm finds shortest paths in graphs",
    "redblobgames.com",
    "Dijkstra's Algorithm and Priority-Queue Search",
    "The algorithm repeatedly expands the lowest-cost known frontier node and finds shortest paths when edge weights are non-negative."
  ],
  [
    "how topological sorting resolves build dependencies",
    "khanacademy.org",
    "Topological Sort for Directed Acyclic Graphs",
    "Repeatedly selecting nodes with no remaining incoming edges produces a valid order for dependency-aware build and task systems."
  ],
  [
    "how dynamic programming avoids repeated computation",
    "mitpress.mit.edu",
    "Overlapping Subproblems, Memoization, and Tabulation",
    "Caching solutions to smaller subproblems prevents repeated work and can turn an exponential recursive search into a tractable algorithm."
  ],
  [
    "how parser combinators turn source text into syntax trees",
    "craftinginterpreters.com",
    "Recursive Descent Parsing and Abstract Syntax Trees",
    "Composable grammar functions consume tokens and build structured representations that later compiler or interpreter stages can process."
  ],
  [
    "how compilers eliminate dead code during optimization",
    "llvm.org",
    "Static Single Assignment and Compiler Optimization Passes",
    "Intermediate representations make data flow and reachability easier to analyze, enabling optimizations such as constant propagation and dead-code elimination."
  ],
  [
    "how JIT compilers optimize frequently executed code",
    "webkit.org",
    "Tiered Compilation and On-Stack Replacement",
    "Runtime profiling identifies hot paths so a just-in-time compiler can spend optimization effort where repeated execution makes it worthwhile."
  ],
  [
    "how Three.js renders 3D scenes with WebGL",
    "threejs.org",
    "Scene Graphs, Cameras, Materials, and WebGL Rendering",
    "Three.js organizes objects in a scene graph and sends geometry, materials, and rendering state through the browser's graphics pipeline."
  ],
  [
    "how GSAP interpolates animation properties",
    "gsap.com",
    "GSAP Ticker, Timelines, and Property Interpolation",
    "GSAP coordinates animation updates and interpolates property values over time, supporting sequencing, easing, and synchronized timelines."
  ],
  [
    "how requestAnimationFrame synchronizes UI updates with display refresh",
    "developer.mozilla.org",
    "requestAnimationFrame and Browser Rendering",
    "The browser schedules animation callbacks before a rendering opportunity, making the API suitable for frame-aligned visual updates."
  ],
  [
    "how IntersectionObserver tracks element visibility",
    "developer.mozilla.org",
    "Intersection Observer API: Asynchronous Visibility Tracking",
    "IntersectionObserver reports changes in the intersection between target elements and a root viewport without requiring continuous scroll-event calculations."
  ],
  [
    "how Tailwind CSS generates utility styles from source files",
    "tailwindcss.com",
    "Source Detection and Utility Generation in Tailwind CSS",
    "Tailwind scans project sources for utility candidates and generates the CSS rules needed by the application."
  ],
  [
    "how Vite serves native ES modules during development",
    "vite.dev",
    "Vite's Development Server and Dependency Pre-Bundling",
    "Vite serves application modules during development and pre-bundles dependencies to improve startup and browser loading behavior."
  ],
  [
    "how tree shaking removes unused JavaScript exports",
    "rollupjs.org",
    "Tree Shaking and Static ES Module Analysis",
    "Bundlers analyze static import and export relationships to remove code that cannot be reached from an application's entry points."
  ],
  [
    "how source maps connect minified code to original sources",
    "web.dev",
    "Source Maps, Generated Files, and Debugging",
    "Source maps let developer tools translate locations in bundled or minified files back to original source files and positions."
  ],
  [
    "how Core Web Vitals measure real user experience",
    "web.dev",
    "Largest Contentful Paint, Interaction to Next Paint, and CLS",
    "Core Web Vitals track loading performance, interaction responsiveness, and visual stability using measurements from real page experiences."
  ],
  [
    "how preload and fetchpriority prioritize critical web assets",
    "web.dev",
    "Resource Hints and Fetch Priority for Web Performance",
    "Preload and priority hints help browsers discover and prioritize important resources such as a page's main image or critical font."
  ],
  [
    "how SVG path commands describe scalable vector graphics",
    "developer.mozilla.org",
    "SVG Paths, Bézier Curves, and Coordinate Systems",
    "SVG path commands describe lines and curves mathematically, allowing vector artwork to scale without becoming pixelated."
  ],
  [
    "how accessibility trees expose interfaces to assistive technology",
    "w3.org",
    "Accessibility Trees, Roles, Names, and States",
    "Browsers derive accessibility information from semantic markup and ARIA so assistive technologies can interpret interface structure and controls."
  ],
  [
    "how keyboard focus management works in accessible dialogs",
    "developer.mozilla.org",
    "HTML Dialog, Focus, and Inert Background Content",
    "Dialog patterns must manage initial focus, keyboard navigation, closing behavior, and the relationship between modal content and the page behind it."
  ],
  [
    "how Linux file descriptors represent files and sockets",
    "man7.org",
    "File Descriptors, Pipes, Sockets, and Process I/O",
    "A process uses small integer file descriptors to refer to open resources that can be read, written, or managed through system calls."
  ],
  [
    "how SSH Ed25519 keys authenticate developers",
    "openssh.com",
    "Public-Key Authentication with Ed25519",
    "SSH public-key authentication proves possession of a private key without transmitting that private key to the remote server."
  ],
  [
    "how Nginx reverse proxies route application traffic",
    "nginx.org",
    "Reverse Proxying, Upstreams, and Load Balancing",
    "A reverse proxy accepts client requests and forwards them to upstream application servers while handling concerns such as TLS and connection management."
  ],
  [
    "how ACID transactions protect relational database updates",
    "postgresql.org",
    "Transactions, MVCC, and ACID Guarantees",
    "Database transactions group operations into an atomic unit and use concurrency-control mechanisms to preserve consistency and isolation."
  ],
  [
    "how SQL query planners choose join algorithms",
    "use-the-index-luke.com",
    "Nested Loop, Hash Join, and Merge Join Strategies",
    "A query planner estimates row counts and operation costs to choose physical strategies for joins, sorting, and filtering."
  ],
  [
    "how Redis serves data from in-memory structures",
    "redis.io",
    "Redis Data Structures, Persistence, and Event Processing",
    "Redis keeps active data structures in memory and supports efficient commands, while optional persistence mechanisms improve recovery after restarts."
  ],
  [
    "how message queues decouple microservices",
    "rabbitmq.com",
    "Producer-Consumer Messaging and Dead-Letter Queues",
    "Message brokers buffer work between producers and consumers, helping services absorb traffic spikes and handle transient processing failures."
  ],
  [
    "how realtime database listeners synchronize application state",
    "firebase.google.com",
    "Realtime Listeners, Local Updates, and Server Synchronization",
    "Realtime data clients can subscribe to changes and update local application state when server data changes."
  ],
  [
    "how image transformation services optimize assets at the edge",
    "cloudinary.com",
    "Responsive Image Transformations and Format Negotiation",
    "Image services can resize and encode assets for delivery, reducing the need to store every crop and output format in advance."
  ],
  [
    "how serverless cold starts affect application latency",
    "vercel.com",
    "Serverless Runtime Initialization and Cold-Start Reduction",
    "A function invoked after an idle period may need runtime initialization before handling a request, adding latency to that invocation."
  ],
  [
    "how GitHub Actions runs continuous integration workflows",
    "docs.github.com",
    "Workflow Runners, Jobs, Artifacts, and Caching",
    "CI workflows define jobs and steps that run on managed or self-hosted runners to validate changes and publish build artifacts."
  ],
  [
    "how Postman collections validate REST API contracts",
    "learning.postman.com",
    "API Collections, Environments, and Automated Assertions",
    "Collections organize requests and tests so teams can check response codes, headers, payload structures, and API behavior."
  ],
  [
    "how OAuth 2.0 PKCE secures public clients",
    "oauth.net",
    "Proof Key for Code Exchange in OAuth 2.0",
    "PKCE binds an authorization request to a client-generated verifier, reducing the risk that an intercepted authorization code can be reused."
  ],
  [
    "how HMAC signatures verify webhook payloads",
    "webhooks.fyi",
    "Webhook Signing, Replay Protection, and Constant-Time Comparison",
    "A receiver can recompute a message authentication code over the raw request body and compare it with the provider's signature."
  ],
  [
    "how semantic versioning communicates API compatibility",
    "semver.org",
    "Major, Minor, and Patch Versioning Rules",
    "Semantic version numbers communicate the compatibility expectations associated with breaking changes, backward-compatible features, and fixes."
  ],
  [
    "how open-source licenses affect software distribution",
    "choosealicense.com",
    "Permissive and Copyleft Open-Source Licenses",
    "Open-source licenses define conditions for using, modifying, distributing, and incorporating software into other projects."
  ],
  [
    "how database connection pools reuse expensive connections",
    "postgresql.org",
    "Connection Pooling and Database Session Management",
    "A connection pool reuses a bounded set of database connections so application requests avoid repeatedly paying connection setup costs."
  ],
  [
    "how API gateways centralize authentication and routing",
    "konghq.com",
    "API Gateway Routing, Authentication, and Policy Enforcement",
    "An API gateway provides a controlled entry point for routing requests and applying shared policies such as authentication, quotas, and observability."
  ],
  [
    "how property-based testing generates edge cases",
    "hypothesis.readthedocs.io",
    "Property-Based Testing and Generative Strategies",
    "Property-based tests generate many inputs and check general invariants, helping discover edge cases that hand-written examples may miss."
  ],
  [
    "how fuzz testing discovers parser and API vulnerabilities",
    "llvm.org",
    "LibFuzzer: Coverage-Guided Fuzz Testing",
    "A fuzzer mutates inputs and uses execution feedback to explore code paths that may trigger crashes, undefined behavior, or security defects."
  ],
  [
    "how mutation testing evaluates test-suite quality",
    "stryker-mutator.io",
    "Mutation Testing: Measuring Assertion Strength",
    "Mutation testing makes small changes to program logic and checks whether the test suite detects those changes."
  ],
  [
    "how static analysis finds bugs without running programs",
    "clang.llvm.org",
    "Static Analysis and Compile-Time Diagnostics",
    "Static analyzers inspect code paths and program structures to identify suspicious behavior, unsafe operations, and potential defects before execution."
  ],
  [
    "how neural networks learn parameters through backpropagation",
    "3blue1brown.com",
    "Backpropagation, Gradients, and Stochastic Optimization",
    "Backpropagation applies the chain rule to compute gradients that optimization algorithms use to update a model's parameters."
  ],
  [
    "how attention mechanisms route context between sequence tokens",
    "jalammar.github.io",
    "Queries, Keys, Values, and Self-Attention",
    "Self-attention computes relationships between tokens so each representation can incorporate information from other positions in a sequence."
  ],
  [
    "how image codecs use transforms and quantization",
    "jpeg.org",
    "Image Compression: Transform Coding and Quantization",
    "Image codecs exploit spatial and perceptual redundancy through transforms and quantization to reduce the amount of data needed to represent an image."
  ],
  [
    "how DEFLATE combines LZ77 matching and Huffman coding",
    "zlib.net",
    "DEFLATE Compression: LZ77 and Huffman Coding",
    "DEFLATE finds repeated sequences and encodes symbols with variable-length codes to compress data without losing information."
  ],
  [
    "how file systems use journaling to recover after crashes",
    "kernel.org",
    "Journaling File Systems and Crash Consistency",
    "A journal records intended filesystem changes so recovery can restore a consistent state after an interruption."
  ],
  [
    "how memory allocators manage fragmentation in native programs",
    "jemalloc.net",
    "Memory Allocation, Arenas, and Fragmentation",
    "Allocators organize heap regions and allocation classes to balance speed, memory overhead, and fragmentation in long-running processes."
  ],
  [
    "how Linux cron schedules recurring software jobs",
    "crontab.guru",
    "Cron Expressions and Scheduled Background Tasks",
    "Cron schedules recurring commands using time fields for minutes, hours, days, months, and weekdays."
  ],
  [
    "how tail-call optimization reuses stack frames",
    "2ality.com",
    "Tail Calls, Recursion, and Stack-Frame Reuse",
    "Tail-call optimization can reuse a caller's stack frame when a function's final action is returning another call's result, where supported."
  ],
  [
    "how mutexes and semaphores coordinate concurrent programs",
    "ostep.org",
    "Locks, Semaphores, and Atomic Operations",
    "Synchronization primitives coordinate access to shared state and help prevent race conditions between concurrent execution contexts."
  ],
  [
    "how event sourcing reconstructs application state from events",
    "martinfowler.com",
    "Event Sourcing: Immutable Logs and State Reconstruction",
    "Event-sourced systems append domain events and derive current state by replaying those events or using snapshots."
  ],
  [
    "how blue-green deployments enable safer software releases",
    "martinfowler.com",
    "Blue-Green Deployment and Traffic Switching",
    "Two production environments allow a team to validate a new version before routing user traffic to it and retaining a rollback path."
  ],
  [
    "how distributed tracing follows requests across services",
    "opentelemetry.io",
    "Trace Context, Spans, and Distributed Observability",
    "Trace identifiers and spans connect work across service boundaries so teams can inspect latency and failures in a distributed request."
  ],
  [
    "how WebRTC establishes peer-to-peer media connections",
    "webrtc.org",
    "ICE Candidates, STUN, TURN, and Session Negotiation",
    "WebRTC uses session negotiation and connectivity checks to establish encrypted audio, video, or data channels between peers."
  ],
  [
    "how progressive web apps cache resources for offline use",
    "web.dev",
    "Service Workers, Fetch Events, and Offline Caching",
    "A service worker can intercept fetch requests and serve cached resources, allowing parts of a web application to remain available offline."
  ],
  [
    "how design tokens keep component styling consistent",
    "m3.material.io",
    "Design Tokens for Color, Typography, Shape, and Spacing",
    "Shared design tokens centralize visual decisions so components can use consistent values across themes, platforms, and product surfaces."
  ]
];

function buildExtraEntries(): ExploreQueryEntry[] {
  return EXTRA_QUERY_SEEDS.map(([query, domain, title, snippet], idx) => {
    const words = query.split(" ");
    const prefix = words.slice(0, Math.min(3, words.length)).join(" ");
    const slug = words.slice(0, 4).join("-").replace(/[^a-z0-9-]/gi, "").toLowerCase();
    const count = 420 + ((idx * 137) % 1850);
    const time = (0.18 + ((idx * 7) % 24) * 0.01).toFixed(2);

    return {
      query,
      suggestions: [
        query,
        `${prefix} architecture explained`,
        `${prefix} examples and benchmarks`,
        `${prefix} best practices`,
      ],
      stats: `About ${count.toLocaleString("en-US")},000 results (${time} seconds)`,
      results: [
        {
          title,
          domain,
          breadcrumb: `${domain} › docs › ${slug}`,
          snippet,
        },
        {
          title: `${words.slice(0, 4).join(" ")} — Engineering Deep Dive`,
          domain: "architecturenotes.co",
          breadcrumb: `architecturenotes.co › ${slug}`,
          snippet: `A practical breakdown of trade-offs, performance characteristics, and real-world edge cases when working with ${words.slice(-2).join(" ")}.`,
        },
        {
          title: `Visualizing ${words.slice(1, 5).join(" ")}`,
          domain: "github.com",
          breadcrumb: `github.com › explore › ${slug}`,
          snippet: `Interactive examples, reference benchmarks, and annotated diagrams covering ${query}.`,
        },
      ],
    };
  });
}

export const EXPLORE_QUERIES: ExploreQueryEntry[] = [
  ...RAW_TOPICS.map((item, idx) => ({
    query: item.query,
    suggestions: item.suggestions,
    stats: `About ${(840 + idx * 93).toLocaleString("en-US")},000 results (${(0.21 + (idx % 9) * 0.02).toFixed(2)} seconds)`,
    results: [
      {
        title: item.title,
        domain: item.domain,
        breadcrumb: item.breadcrumb,
        snippet: item.snippet,
      },
      {
        title: item.altTitle,
        domain: item.altDomain,
        breadcrumb: `${item.altDomain} › reference`,
        snippet: item.altSnippet,
      },
      {
        title: item.refTitle,
        domain: item.refDomain,
        breadcrumb: `${item.refDomain} › notes`,
        snippet: item.refSnippet,
      },
    ] as [SearchResultItem, SearchResultItem, SearchResultItem],
  })),
  ...buildExtraEntries(),
];
