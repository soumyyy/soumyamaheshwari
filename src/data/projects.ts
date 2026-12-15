export interface Project {
  id: string;
  name: string; // display name
  who: string; // subtitle. who it was for, or the question it answered.
  summary: string; // one or two lines, always visible
  problem: string[]; // 3 paragraphs, revealed on hover or tap
  stack: string; // mono, dot separated, already formatted
  note?: string; // "on testflight", "live at shitsort.com", "fully local"
  video?: string;
  videoOrientation?: "portrait" | "landscape";
  poster?: string;
  github?: string;
  link?: string;
  xPost?: string;
  action?: { label: string; url?: string };
  section: "core" | "one" | "someone" | "hackathon" | "client" | "question";
  shots?: { src: string; alt: string; w: number; h: number; caption: string }[];
  writing?: { title: string; excerpt: string; handle: string; date: string; url: string }[];
  lineage?: { v: string; t: string; d: string }[]; // core only
  pins?: string[]; // core only
}

export const projects: Project[] = [
  // --- Core ---
  {
    id: "eclipse",
    name: "eclipse",
    who: "me. every day, for years.",
    summary: "",
    problem: [
      "a personal agent that runs continuously on a server and is reachable wherever i already am, over whatsapp or telegram. it holds memory across every conversation rather than starting fresh each time, which is the single thing that decides whether an assistant becomes useful or gets abandoned.",
      "it reads my mail, my recovery and sleep from whoop, my activity from strava, and my orders, so it has the context without being told it. a separate orchestrating agent decides what to actually do with a request, and codex handles the work that is really code.",
      "these days it even controls my room, from the lights to the ac. i have rebuilt it five times over several years. each rewrite kept the same question and threw away the answer.",
    ],
    stack: "",
    section: "core",
    writing: [
      {
        title: "the agent is not the product: a guide to tinkering your way into hermes",
        excerpt: "most people install hermes or openclaw for the same reason they install any cool new developer tool. it looks interesting. it feels fresh. you want to poke around and see what happens. i did the same.",
        handle: "@soumymaheshwri",
        date: "16 june 2026",
        url: "https://x.com/Soumymaheshwri/status/2066821397624873257"
      }
    ],
    lineage: [
      {
        v: "01",
        t: "jarvis v0",
        d: "the first attempt. scripted commands, no memory, and it forgot everything the moment it closed. it taught me the problem was never the interface.",
      },
      {
        v: "02",
        t: "eclipse",
        d: "enhanced cognitive linguistic interactive personal support engine. python, nlp and mysql. the first version with a real store behind it, and the first that could answer a question about last week.",
      },
      {
        v: "03",
        t: "eclipse obsidian",
        d: "moved onto a vps behind a custom pwa, running on cerebras at roughly three thousand tokens a second. a github hook ingested my obsidian journal every night at 2am, so my second brain and the agent were finally the same thing.",
      },
      {
        v: "04",
        t: "eclipsn",
        d: "rebuilt around a knowledge graph instead of a flat store, with gmail and whoop feeding it. the graph made connections between things i had never explicitly linked.",
      },
      {
        v: "05",
        t: "eclipse",
        d: "the current one. always on, reachable over whatsapp and telegram, with an orchestrating agent above it and a memory layer underneath.",
      },
    ],
    pins: [
      "whatsapp",
      "telegram",
      "whoop",
      "strava",
      "gmail",
      "room controls",
      "memory layer",
      "codex",
      "orchestrating agent",
      "backed by open source hermes",
    ],
  },
  // --- an audience of one ---
  {
    id: "buildbabybuild",
    name: "build baby build",
    who: "anyone trying to make sense of mumbai’s construction.",
    summary: "an interactive 3d map of infrastructure projects across mumbai.",
    problem: [
      "it’s hard to picture how a new metro line, a coastal road and a tunnel fit together when each one has its own map.",
      "i put metro lines, sea links and tunnels on one map, from colaba to vadhvan port. you can follow a route in 3d or switch to a flat view to see where it meets the rest of the network.",
      "pick a year to see what’s expected to open by then, or hide everything above ground to follow the tunnels.",
    ],
    stack: "maplibre gl js",
    action: { label: "open map" },
    xPost: "https://x.com/Soumymaheshwri/status/2132824959470731565",
    link: "https://buildbabybuild.soumyamaheshwari.com/",
    section: "someone",
  },
  {
    id: "vital",
    name: "vital",
    who: "anyone wondering what is slowing down their mac.",
    summary: "a lightweight menu bar monitor for apple silicon macs.",
    problem: [
      "when a mac slows down, finding the app responsible can take more work than stopping it.",
      "vital brings cpu, memory, storage and heat into one view, with an app breakdown and the option to quit a process from there.",
      "it keeps a day of history locally and has a command line for people and agents. no account, analytics or telemetry.",
    ],
    stack: "swift · swiftui · macos",
    action: { label: "get for mac", url: "https://soumyyy.github.io/vital/#install" },
    link: "https://soumyyy.github.io/vital/",
    github: "https://github.com/soumyyy/vital",
    section: "someone",
  },
  {
    id: "glai",
    name: "glai",
    who: "my mother.",
    summary:
      "photo based meal logging with nutrition analysis, built for her diabetes management.",
    problem: [
      "every diabetes app assumes you will weigh your food and look up each ingredient. she was never going to do that, and neither would i.",
      "so it takes a photograph. one pass identifies the dishes, a second estimates weights and nutrition ranges. ranges rather than fake precision, because a photograph cannot tell you grams.",
      "everything stays on the device. sync is optional and off by default. a health record for one person did not need a backend.",
    ],
    writing: [
      {
        title: "people who say calorie and macro tracking takes too much time probably have a point.",
        excerpt: "that is why i built my mom an app to track her calories and carbs, specifically to help her estimate her insulin dosage more accurately.",
        handle: "@soumymaheshwri",
        date: "28 april 2026",
        url: "https://x.com/Soumymaheshwri/status/2049099940304204066"
      }
    ],
    stack: "react native · expo · openai · sqlite",
    note: "on testflight",
    github: "https://github.com/soumyyy/glai",
    section: "one",
  },
  {
    id: "splice",
    name: "splice",
    who: "me, after my whoop subscription ran out.",
    summary: "turns a whoop 5.0 band into a standard bluetooth heart rate strap, so strava records heart rate and zones again.",
    problem: [
      "the subscription expired and the band kept working. it still reads heart rate perfectly well. it just had nowhere to send it.",
      "splice tells the band to broadcast standard bluetooth heart rate, the same signal a chest strap sends, so strava pairs with it as a sensor and my runs get heart rate and zones again. no whoop app and no subscription.",
      "it is one switch. it finds the band, reconnects after drops or a relaunch, and restarts the stream if it stalls. live heart rate and the current zone also sit on the lock screen and in the dynamic island.",
    ],
    shots: [
      {
        src: "/projects/splice/banner.jpg", alt: "Splice on an iPhone: the WHOOP 5 streaming to Strava at 85 percent battery, 103 bpm in the recovery zone, a live trace and the last hour's history",
        w: 1600, h: 900, caption: "live heart rate, zones and a week of history."
      },
    ],
    writing: [
      {
        title: "built a lil app behind my whoop since the subscription expired.",
        excerpt: "it turns the band into a regular heart-rate strap: live hr on my phone and as live activity, and connects it to strava as a sensor, so my runs get heart rate and zones again.",
        handle: "@soumymaheshwri",
        date: "23 november 2026",
        url: "https://x.com/Soumymaheshwri/status/2124936997840265631"
      }
    ],
    stack: "swift · swiftui · core bluetooth · activitykit",
    github: "https://github.com/soumyyy/splice",
    section: "one",
  },
  {
    id: "photocortex",
    name: "photocortex",
    who: "me, and eleven years of photographs.",
    summary: "face, object, scene and text detection across a personal photo library.",
    problem: [
      "google photos is genuinely excellent and the price is handing over every photograph you have ever taken.",
      "this runs the same class of analysis locally, so the library becomes searchable by what is in it rather than only by when it was taken.",
      "it is slower than the cloud version and always will be. that is the trade, stated plainly.",
    ],
    stack: "computer vision · python",
    note: "fully local",
    video: "/demo/PhotoCortexDemo.mp4",
    poster: "/demo/posters/photocortex.jpg",
    section: "one",
  },
  {
    id: "room",
    name: "room",
    who: "an app to control my entire room.",
    summary:
      "one native ios interface for my whole room. lights, the ac, and everything behind the ir blaster.",
    problem: [
      "three apps, two remotes, and a four second cold start to switch off a light or drop the ac two degrees. the hardware was fine. the software between me and the hardware was the problem.",
      "wiz bulbs speak a simple protocol on the local network, so talking to them directly skips the round trip to a cloud service entirely. the ir blaster covers the ac and everything else older than wifi, so one interface reaches the whole room.",
      "one screen, one tap, no account. the smallest useful thing i have built, and the one i use most.",
    ],
    shots: [
      {
        src: "/projects/room/widget.jpg", alt: "Room home screen widget with enter and leave, the ac at 26 degrees, the fan on, lights at 100 percent and the tube light",
        w: 1000, h: 468, caption: "the widget. two taps for the whole room."
      },
      {
        src: "/projects/room/app.jpg", alt: "Room app screen with a power button, temperature at 26 degrees, ice, day and night presets, mode and airflow, fan and tube tiles, lights at 100 percent and a leave room button",
        w: 537, h: 1100, caption: "presets, mode, airflow, the fan, the tube and the lights on one screen."
      }
    ],
    stack: "typescript · expo · ios · wiz api · ir",
    github: "https://github.com/soumyyy/Room",
    section: "one",
  },
  {
    id: "stockportfolio",
    name: "stock portfolio tracker",
    who: "me, and the family portfolio i keep getting asked about.",
    summary: "a real time tracker pulling several kite accounts into one view, so nobody has to ask me for a screenshot.",
    problem: [
      "i have been the unofficial family portfolio manager for a while, which meant screenshots and p&l summaries on request, all day, forever.",
      "this fetches all of them and shows one position list with live prices. no advice, no charts, no engagement mechanics.",
      "it is deliberately boring. that is why it still gets opened.",
    ],
    writing: [
      {
        title: "i have been the unofficial family portfolio manager for a while now, and i have to send them screenshots and p&l summaries all day long.",
        excerpt: "been procrastinating a real fix, but last night i sat and did it. built a real time portfolio tracker from scratch, the ui, the apis, mobile and web.",
        handle: "@soumymaheshwri",
        date: "19 march 2025",
        url: "https://x.com/Soumymaheshwri/status/1902344908591280550"
      }
    ],
    stack: "next.js · typescript · yahoo finance api",
    action: { label: "view code" },
    github: "https://github.com/soumyyy/StockPortfolio",
    section: "one",
  },
  // --- an audience of someone else ---
  {
    id: "shit",
    name: "SHIT",
    who: "every student who has lost track of their attendance.",
    summary: "timetable management and attendance tracking, entirely on device.",
    problem: [
      "the college portal tells you your attendance percentage but not the thing everyone actually wants to know, which is how many more classes you can afford to miss.",
      "so it computes that directly, per subject and combined, and lets you correct a wrong record with a long press instead of an email to an administrator.",
      "nothing leaves the phone. an attendance record is not worth a server, an account system, or a privacy policy, and a student should not have to trust one.",
    ],
    writing: [
      {
        title: "30 days ago i started building an app i thought only i would use. today it is on the app store.",
        excerpt: "the problem was stupidly specific: my college enforces 80% attendance, and i was tired of waking up panic-calculating whether i could skip the day.",
        handle: "@soumymaheshwri",
        date: "11 february 2026",
        url: "https://x.com/Soumymaheshwri/status/2021612334368931994"
      }
    ],
    stack: "react native · expo · typescript · mmkv",
    note: "live at shitsort.com",
    action: { label: "app store", url: "https://apps.apple.com/us/app/shit-student-helper-tool/id6757696037" },
    link: "https://shitsort.com",
    video: "/demo/SHITdemo.mp4",
    videoOrientation: "portrait",
    poster: "/demo/posters/shit.jpg",
    section: "someone",
  },
  {
    id: "billinsight",
    name: "billinsight",
    who: "every invoice, receipt and bill, found and filed for you.",
    summary: "an ai invoice and expense pipeline with a durable server behind it.",
    problem: [
      "uploading an entire camera roll to find the receipts in it is expensive, slow, and a privacy problem you then have to explain to a client.",
      "so a mobilenetv3 classifier runs on the device and filters first. only likely receipts are sent up, which cuts the bill and means holiday photos never leave the phone.",
      "behind it sits the unglamorous half: idempotent uploads, job claims, backoff retries, background reconciliation, and observability with the personal data scrubbed out. that is what makes it survive real users.",
    ],
    stack: "expo · fastapi · neon postgres · tflite",
    note: "private repositories",
    action: { label: "visit site" },
    link: "https://soumyyy.github.io/billinsight/",
    section: "client",
  },
  {
    id: "coverage",
    name: "coverage",
    who: "families renewing health insurance.",
    summary: "an agent that compares policies, calls you for approval and checks the fine print again before paying.",
    problem: [
      "say you approve a health insurance renewal. at checkout, the premium drops. good news, until you notice the insurer also slipped in a cap on room rent.",
      "coverage checks the final policy against the one you approved over the phone. if the terms change, even when the price goes down, it pauses payment and asks you again.",
      "built for the ken’s great rewiring competition.",
    ],
    stack: "next.js · fastapi · gnani · pine labs",
    video: "/demo/coverage.mp4",
    poster: "/demo/posters/coverage.jpg",
    github: "https://github.com/soumyyy/coverageos",
    action: { label: "watch demo", url: "/demo/coverage" },
    section: "hackathon",
  },
  {
    id: "sih-bel",
    name: "sih-bel chatbot",
    who: "a technician holding an unfamiliar part.",
    summary:
      "detection and language together, identifying a component and finding its documentation.",
    problem: [
      "you have to identify a component before you can look anything up, and the identifying marks are often worn away or facing the wrong direction.",
      "yolov8 handles recognition, llama 3.1 handles the conversation, and the answer is grounded in bharat electronics own manuals rather than invented.",
      "the constraint that shaped it: a confident wrong answer about a defence component is far worse than admitting uncertainty.",
    ],
    stack: "yolov8 · llama 3.1 · python · flask",
    github: "https://github.com/soumyyy/SIH-BEL",
    section: "hackathon",
  },
  {
    id: "kin",
    name: "kin",
    who: "every guest at an event, and the photographer who shot it.",
    summary: "one link or qr code for a whole shoot. each guest takes a selfie and sees only the photos they are in.",
    problem: [
      "after any large event there is a shared drive with two thousand photographs in it, and finding the eleven you appear in means scrolling all two thousand. the photographer spends the week after answering requests for them.",
      "with kin the photographer uploads the shoot and shares one link or qr code. a guest opens it in any browser, signs in with an email code, takes a selfie, and sees only the photos they are in, under the studio's name. photos added later find them on their own.",
      "the selfie becomes a face signature that is only compared against the events that person joined. a guest can say that is not me, or delete the face data from settings, at any time.",
    ],
    shots: [
      {
        src: "/projects/kin/guest-selfie.jpg", alt: "Kin asking a guest for a selfie before showing their photos from Diwali Night, with a take a selfie button and a choose a photo button",
        w: 692, h: 1352, caption: "one selfie finds a guest in every event they join."
      },
      {
        src: "/projects/kin/photographer-qr.jpg", alt: "Kin's share sheet for Diwali Night with a QR code, the event link, copy, share, save QR card and invite by email",
        w: 692, h: 1352, caption: "the whole shoot behind one link and one qr code."
      },
      {
        src: "/projects/kin/guest-albums.jpg", alt: "A guest's photos in Kin: Diwali Night, Riya and Arjun's Sangeet, Holi in the Park and Rooftop Dinner, each with its studio, date, city and photo count",
        w: 692, h: 1352, caption: "every event a guest is in, in one place."
      },
      {
        src: "/projects/kin/studio-events.jpg", alt: "A studio's events in Kin: Diwali Night, Riya and Arjun's Sangeet, Haldi Morning and Family Puja, with a button to add an event",
        w: 692, h: 1352, caption: "a studio's shoots, under its own name."
      },
      {
        src: "/projects/kin/invitations.jpg", alt: "Kin's studio profile with the latest event, two events that have people in their photos but no guests yet, and the year's photos, guests and events",
        w: 692, h: 1352, caption: "which events have faces in them and no guests yet."
      },
      {
        src: "/projects/kin/selfie-controls.jpg", alt: "Kin settings with the guest's selfie and a retake button, notifications, brand and contact, storage and appearance",
        w: 692, h: 1352, caption: "the selfie can be retaken or removed from settings."
      },
    ],
    stack: "expo · react native · fastapi · pgvector · cloudflare r2",
    note: "live at kinforphotos.com",
    action: { label: "open kin" },
    link: "https://kinforphotos.com",
    section: "someone",
  },
  // --- sometimes the question was enough ---
  {
    id: "hft",
    name: "HFT back testing engine",
    who: "how much of the latency story is real?",
    summary: "a high frequency backtester for gold against the dollar, written in rust.",
    problem: [
      "backtesting at tick resolution is where a personal project usually dies. the naive version takes hours per run, so you stop iterating, so you stop learning anything.",
      "rust turned it into something i could run between edits. the point was never a profitable strategy.",
      "scoped to one instrument on purpose. gold against the dollar is volatile enough to be interesting and liquid enough that the fills are not fiction.",
    ],
    stack: "rust · backtesting",
    note: "runs on a macbook",
    github: "https://github.com/soumyyy/hft-backtest-engine",
    section: "question",
  },
  {
    id: "fulcrum",
    name: "fulcrum",
    who: "a credit risk tool to understand willful defaulters.",
    summary: "annual report in, structured credit risk memo out, streamed as it is written.",
    problem: [
      "indian credit underwriting still runs on an analyst reading a pdf and typing ratios into a spreadsheet. it is slow, inconsistent, and the reasoning evaporates the moment it is finished.",
      "this pulls around 25 financial fields from any annual report, computes tier 1a ratios, then runs two models trained on a cohort of wilful defaulters against matched controls.",
      "the output is a memo, not a score. a number nobody can interrogate is worse than no number.",
    ],
    stack: "next.js · fastapi · gemini · ml",
    github: "https://github.com/soumyyy/fulcrum",
    section: "question",
  },
  {
    id: "kochimetro",
    name: "kochi metro sih",
    who: "where should a fleet sleep?",
    summary: "depot stabling and turnout order, balancing four competing objectives.",
    problem: [
      "every night a metro depot decides where each train parks and in what order they leave. get it wrong and you are shunting trains at four in the morning.",
      "certificates and maintenance windows constrain what can run at all. branding contracts want particular trains on particular lines. mileage wants to stay even so nothing wears out first.",
      "real constraints and no clean optimum, which is exactly why it was worth doing.",
    ],
    stack: "python · operations research",
    github: "https://github.com/soumyyy/kochimetro-sih",
    section: "hackathon",
  },
  {
    id: "alphafold-nano",
    name: "alphafold nano",
    who: "what is the pipeline actually doing?",
    summary:
      "a compact reimplementation of alphafold's data preparation, plus reinforcement learning.",
    problem: [
      "reading the alphafold paper and understanding it turned out to be different activities, and the gap between them was code.",
      "so this rebuilds the data preparation pipeline at a scale that fits on one machine, with a dashboard comparing its toy inferences against real traces.",
      "it does not fold proteins competitively and never intended to. it answers a narrower question.",
    ],
    stack: "python · pytorch · streamlit",
    github: "https://github.com/soumyyy/alphafold-nano",
    section: "question",
  },
  {
    id: "ace-rl",
    name: "ace + rl agent",
    who: "can an agent notice its own bad habits?",
    summary: "a terminal first agent that plans, executes, validates, reflects, then adjusts.",
    problem: [
      "most agent frameworks fix the strategy at design time. when it fails it fails the same way forever, and you are the one who has to notice.",
      "this keeps a lightweight reinforcement learning bandit over its own approaches, so tactics that keep working get chosen more often.",
      "a small idea tested honestly rather than a framework. the interesting result was how fast it learned to stop doing the thing that never worked.",
    ],
    stack: "python · reinforcement learning",
    github: "https://github.com/soumyyy/ace-rl",
    section: "question",
  },
  {
    id: "vanshita",
    name: "vanshita's portfolio",
    who: "vanshita, and the work she wanted seen.",
    summary: "a minimal, fast portfolio site built to put her work in front of people.",
    problem: [
      "a portfolio is a strange brief. the work is the point, so anything the site does to draw attention to itself is working against the person paying for it.",
      "so this is deliberately quiet. fast to load, easy to read, and structured so the work is the first thing you see rather than an intro animation.",
      "built in next.js with the motion kept to almost nothing. the only thing it needs to do well is get out of the way."
    ],
    stack: "next.js · tailwindcss · framer motion",
    link: "https://vanshitakalra.com",
    github: "https://github.com/soumyyy/vanshita-portfolio",
    section: "client"
  },
  {
    id: "bykritika",
    name: "kritika's portfolio",
    who: "kritika, and a brand that needed a front door.",
    summary: "a digital presence built around brand identity rather than a project list.",
    problem: [
      "this one was not a portfolio in the usual sense. the brief was a brand, so a list of projects would have been the wrong shape entirely.",
      "the site is built around identity first: the tone, the palette and the way it reads matter more here than any feature.",
      "kept simple on purpose, because a brand site that needs explaining has already failed."
    ],
    stack: "react · tailwindcss",
    link: "https://bykritika.com",
    github: "https://github.com/soumyyy/bykritika.com",
    section: "client"
  },
];
