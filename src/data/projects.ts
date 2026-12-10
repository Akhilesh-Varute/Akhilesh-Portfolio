// Every project fact on the site lives here, once: the home index and the case pages both read it.
// Only facts the owner has given; nothing here is estimated.

export interface Fact { value: string; label: string }
export interface Link { label: string; href: string }
export interface Chapter { label: string; body: string[] }
export interface Media {
  kind: 'image' | 'video' | 'terminal';
  src?: string;
  poster?: string;
  alt: string;
  ratio?: string;
}

export interface Project {
  slug: string;
  name: string;
  kind: string;
  line: string;
  role: string;
  stack: string[];
  preview: string;
  previewAlt: string;
  links: Link[];
  facts: Fact[];
  chapters: Chapter[];
  media: Media[];
}

export const projects: Project[] = [
  {
    slug: 'ai-cloud-insights',
    name: 'AI Cloud Insights',
    kind: 'Product, at work',
    line: 'A multi-tenant GenAI platform for cloud costs and resource health across AWS, Azure and GCP.',
    role: 'Sole engineer from the first commit, then lead of 3',
    stack: ['AWS Bedrock', 'Lambda', 'EventBridge', 'ECS Fargate', 'Node.js', 'Python'],
    preview: '/work/aci/home-desktop.webp',
    previewAlt: 'The AI Cloud Insights home page',
    links: [{ label: 'aicloudinsights.ai', href: 'https://aicloudinsights.ai' }],
    // only my own role and what the public site shows; no company figures (users, customers, savings)
    facts: [
      { value: '1', label: 'engineer from the first commit to the public launch' },
      { value: '3', label: 'clouds in one dashboard: AWS, Azure and GCP' },
      { value: '3', label: 'developers I onboarded and led after launch' },
    ],
    chapters: [
      {
        label: 'The product',
        body: [
          'AI Cloud Insights puts AWS, Azure and GCP costs and resource health in one dashboard. AWS Bedrock answers questions about them in plain language.',
        ],
      },
      {
        label: 'What I built',
        body: [
          'I built it on AWS Bedrock as the only engineer from day one, and took it to a public launch.',
          'Its GenAI assistants answer questions about security, cost and account activity by calling cloud APIs through function calling.',
          'The services are multi-tenant Node.js and Python on Lambda, EventBridge and ECS Fargate.',
        ],
      },
      {
        label: 'My role',
        body: [
          'I was the only engineer from the first commit to the public launch: the backend, the LLM features and the AWS setup they run on. Once it was live I onboarded three more developers and led the work.',
        ],
      },
    ],
    media: [
      { kind: 'image', src: '/work/aci/home-desktop.webp', alt: 'The AI Cloud Insights home page: AI-powered cloud intelligence for AWS, Azure and GCP', ratio: '62.5%' },
      { kind: 'image', src: '/work/aci/features.webp', alt: 'AI Cloud Insights features: security and compliance, operational visibility, AI cost optimization, recommendations and AI consumption tracking', ratio: '68.3%' },
    ],
  },
  {
    slug: 'agentic-gate',
    name: 'Agentic-Gate',
    kind: 'Open source',
    line: 'Checks the arguments of an LLM tool call with Zod or Pydantic before the tool runs.',
    role: 'Author and maintainer',
    stack: ['TypeScript', 'Zod', 'Python', 'Pydantic'],
    preview: '/videos/agentic-gate-poster.jpg',
    previewAlt: 'Agentic-Gate catching a tool call with the wrong arguments',
    links: [
      { label: 'GitHub', href: 'https://github.com/Akhilesh-Varute/agentic-gate' },
      { label: 'npm', href: 'https://www.npmjs.com/package/agentic-gate' },
      { label: 'PyPI', href: 'https://pypi.org/project/agentic-gate/' },
    ],
    facts: [
      { value: 'v1.5.0', label: 'on npm, also on PyPI' },
      { value: '2', label: 'languages: TypeScript with Zod, Python with Pydantic' },
    ],
    chapters: [
      {
        label: 'The problem',
        body: [
          'An agent decides which tool to call and with what arguments. Without a check in between, a wrong argument goes straight into a real system: a refund of minus 500, an order id that does not exist.',
        ],
      },
      {
        label: 'What it does',
        body: [
          'Agentic-Gate sits between the model and the tool. Each call is validated against the tool’s schema, with Zod in TypeScript or Pydantic in Python, before the tool runs. A bad call never reaches the tool.',
        ],
      },
      {
        label: 'Why I wrote it',
        body: [
          'I build backends around LLMs at work, and I kept seeing tool calls reach real systems with no checks in between.',
        ],
      },
    ],
    media: [
      { kind: 'terminal', alt: 'Agentic-Gate in a terminal: four tool calls from a support agent are checked, three are allowed and a refund of minus 500 is blocked' },
      { kind: 'video', src: '/videos/agentic-gate-promo.mp4', poster: '/videos/agentic-gate-poster.jpg', alt: 'Agentic-Gate in about a minute: the problem, the fix and a benchmark', ratio: '56.25%' },
    ],
  },
  {
    slug: 'nock',
    name: 'Nock',
    kind: 'Open source',
    line: 'A native Rust top bar for Windows in 1 MB, with media, Wi-Fi and a focus timer.',
    role: 'Author',
    stack: ['Rust', 'Windows'],
    preview: '/videos/nock-poster.jpg',
    previewAlt: 'Nock’s focus timer and to-do panel on Windows',
    links: [
      { label: 'nock.akhileshvarute.me', href: 'https://nock.akhileshvarute.me/' },
      { label: 'GitHub', href: 'https://github.com/Akhilesh-Varute/Nock' },
    ],
    // usage figures from GitHub, December 2026: release-asset download counts and the repo's stars and forks
    facts: [
      { value: '4,000+', label: 'installer downloads from GitHub releases' },
      { value: '120+', label: 'stars on GitHub, and 18 forks' },
      { value: '1 MB', label: 'the whole app' },
      { value: '32 MB', label: 'of memory at idle' },
    ],
    chapters: [
      {
        label: 'What it is',
        body: [
          'Nock is a top bar for Windows 11, written as a native Rust app. It holds media controls, a focus timer, Wi-Fi and Bluetooth, and the clipboard.',
        ],
      },
      {
        label: 'Why it is small',
        body: ['It idles near 0% CPU and 32 MB of memory, and the whole app is about 1 MB.'],
      },
      {
        label: 'Who uses it',
        body: [
          'Its installers have been downloaded more than 4,000 times. Thirteen people outside the project have opened issues and pull requests: an internet radio tab, more languages, a clipboard privacy setting and a security review.',
        ],
      },
    ],
    media: [
      { kind: 'video', src: '/videos/nock-demo.mp4', poster: '/videos/nock-poster.jpg', alt: 'Nock on Windows 11: media, focus timer, Wi-Fi and Bluetooth, clipboard', ratio: '56.25%' },
    ],
  },
  {
    slug: 'ecoscheduler',
    name: 'EcoScheduler',
    kind: 'Tool',
    line: 'Turns off idle non-production EC2 in client AWS accounts on a schedule, and logs every change.',
    role: 'Author',
    stack: ['Python', 'Lambda', 'EventBridge', 'STS', 'DynamoDB', 'Next.js'],
    preview: '/videos/ecoscheduler-poster.jpg',
    previewAlt: 'EcoScheduler’s schedule form: Monday to Friday, 08:00 to 19:00, with dry run on',
    links: [{ label: 'GitHub', href: 'https://github.com/Akhilesh-Varute/ecoscheduler' }],
    facts: [
      { value: '0', label: 'stored keys: STS AssumeRole per account' },
      { value: '3', label: 'roles: admin, developer and finance' },
    ],
    chapters: [
      {
        label: 'What it does',
        body: [
          'A serverless Python scheduler with a Next.js dashboard. Non-production instances in client AWS accounts stop and start on a schedule, and every change is logged.',
        ],
      },
      {
        label: 'How it is safe',
        body: [
          'It stores no keys: it assumes a role in each account with STS, and an account is onboarded with one CloudFormation template.',
          'Admin, developer and finance roles sit behind a JWT Lambda authorizer, and each schedule can run dry first, without touching an instance.',
        ],
      },
    ],
    media: [
      { kind: 'video', src: '/videos/ecoscheduler-explainer.mp4', poster: '/videos/ecoscheduler-poster.jpg', alt: 'EcoScheduler explained in 40 seconds: idle dev servers, the schedule form, the hours saved each week, and how a scheduled run stops EC2 across accounts with STS AssumeRole', ratio: '56.25%' },
    ],
  },
];

export const bySlug = (slug: string) => projects.find((p) => p.slug === slug);
