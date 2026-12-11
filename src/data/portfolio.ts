import {
  Activity,
  ArrowLeftRight,
  Boxes,
  Cable,
  Cloud,
  Code2,
  Combine,
  Earth,
  EthernetPort,
  Facebook,
  FileCode2,
  FileSearch,
  Fingerprint,
  FolderGit2,
  Gauge,
  GitFork,
  Github,
  Globe,
  GraduationCap,
  KeyRound,
  Layers,
  Layers2,
  Linkedin,
  ListChecks,
  Lock,
  Mail,
  Monitor,
  MonitorDot,
  MonitorPlay,
  Network,
  Power,
  Radar,
  Radio,
  Repeat,
  Route,
  Ruler,
  ScanSearch,
  ScrollText,
  Search,
  Server,
  Share2,
  Shield,
  Slash,
  Sliders,
  Spline,
  SquareTerminal,
  Terminal,
  Timer,
  User,
  UserCheck,
  Wallet,
  Waypoints,
  Webhook,
  Workflow,
  Wrench,
  type LucideIcon,
} from "lucide-react";

import { RedditIcon, XIcon, type IconComponent } from "@/components/icons/BrandIcons";
import type { SkillBrand, SkillIcon } from "@/components/icons/SkillGlyph";

export type SocialLink = {
  label: string;
  handle: string;
  href: string;
  icon: IconComponent;
  /** Tailwind block-colour class for the icon-button variant. */
  background: string;
};

export type SkillItem = {
  name: string;
  icon: SkillIcon;
};

export type SkillSubGroup = {
  title: string;
  items: SkillItem[];
};

export type SkillGroup = {
  title: string;
  icon: LucideIcon;
  accent: string;
  subGroups: SkillSubGroup[];
};

export type Project = {
  id: string;
  name: string;
  title: string;
  category: string;
  description: string;
  url: string;
  tech: string[];
  icon: LucideIcon;
  image?: string;
  imageAlt?: string;
  /** contain keeps tall phone screenshots readable; cover fills the frame */
  imageFit?: "cover" | "contain";
  status?: string;
};

export type LabWork = {
  title: string;
  description: string;
  tech: string[];
};

/* Profile facts below are taken from the existing portfolio content or from the
   repositories listed in `projects`. Nothing here is invented. */
export const profile = {
  name: "Le Thanh Phong",
  role: "Network Engineer",
  avatarUrl: "/avatar.jpg",
  avatarFallback: "LP",
  tagline: "Network engineer passionate about building secure, scalable, and automated infrastructures.",
  bio: "Self-taught network engineer with hands-on experience in Cisco devices, network automation using Python, and cloud networking. Passionate about designing scalable infrastructure and building tools to simplify operations.",
  focusAreas: ["Network Automation", "Python Scripting", "Cloud Networking", "Cisco Devices"],
  education:
    "Currently studying at VKU – majoring in Network and Information Security, aiming to become a professional system & network engineer.",
  location: "Vietnam",
  email: "phonglt.23ns@vku.udn.vn",
};

export const socials: SocialLink[] = [
  { label: "GitHub", handle: "@88kbleirad", href: "https://github.com/88kbleirad", icon: Github, background: "bg-ctp-lavender" },
  {
    label: "Reddit",
    handle: "u/Dariel_205",
    href: "https://www.reddit.com/user/Dariel_205/",
    icon: RedditIcon,
    background: "bg-ctp-peach",
  },
  {
    label: "Facebook",
    handle: "le.phong.664850",
    href: "https://www.facebook.com/le.phong.664850/",
    icon: Facebook,
    background: "bg-ctp-blue",
  },
  {
    label: "LinkedIn",
    handle: "lephongchillguy",
    href: "https://www.linkedin.com/in/lephongchillguy/",
    icon: Linkedin,
    background: "bg-ctp-sapphire",
  },
  { label: "X", handle: "@D4r1elBiKhung", href: "https://x.com/D4r1elBiKhung", icon: XIcon, background: "bg-ctp-mauve" },
];

/* A tool has a brand glyph (`logo`) or, with no trustworthy logo, a semantic
   Lucide icon (`tool`); either way the name stays the exact product name. */
const logo = (brand: SkillBrand): SkillIcon => ({ brand });
const tool = (lucide: LucideIcon): SkillIcon => ({ lucide });

export const skillGroups: SkillGroup[] = [
  {
    title: "Network Devices",
    icon: Server,
    accent: "text-ctp-blue",
    subGroups: [
      {
        title: "Operating Systems",
        items: [
          { name: "Cisco IOS", icon: logo("cisco") },
          { name: "Cisco IOS-XE", icon: logo("cisco") },
        ],
      },
      { title: "Switches", items: [{ name: "Cisco Catalyst", icon: logo("cisco") }] },
      { title: "Routers", items: [{ name: "Cisco ISR", icon: logo("cisco") }] },
      { title: "Firewalls", items: [{ name: "Cisco ASA", icon: logo("cisco") }] },
    ],
  },
  {
    title: "Security & Protocols",
    icon: Shield,
    accent: "text-ctp-mauve",
    subGroups: [
      {
        title: "Firewalls",
        items: [
          // Cisco ASA is listed in both groups on purpose: device and security role.
          { name: "Cisco ASA", icon: logo("cisco") },
          { name: "pfSense", icon: logo("pfsense") },
          { name: "FortiGate", icon: logo("fortinet") },
        ],
      },
      {
        title: "VPN",
        items: [
          { name: "IPsec", icon: tool(Lock) },
          { name: "OpenVPN", icon: logo("openvpn") },
          { name: "WireGuard", icon: logo("wireguard") },
        ],
      },
      { title: "Tunneling", items: [{ name: "GRE", icon: tool(Cable) }] },
      {
        title: "Network Security",
        items: [
          { name: "ACL", icon: tool(ListChecks) },
          { name: "Port Security", icon: tool(EthernetPort) },
          { name: "AAA (RADIUS/TACACS+)", icon: tool(UserCheck) },
          { name: "DHCP Snooping", icon: tool(Search) },
          { name: "IEEE 802.1X", icon: tool(Fingerprint) },
        ],
      },
    ],
  },
  {
    title: "Network Design",
    icon: Network,
    accent: "text-ctp-blue",
    subGroups: [
      {
        title: "VLANs",
        items: [
          { name: "IEEE 802.1Q", icon: tool(Layers) },
          { name: "Inter-VLAN Routing", icon: tool(ArrowLeftRight) },
          { name: "VTP", icon: tool(Repeat) },
        ],
      },
      {
        title: "Subnetting & Addressing",
        items: [
          { name: "VLSM", icon: tool(Ruler) },
          { name: "CIDR", icon: tool(Slash) },
          { name: "IPv4", icon: tool(Globe) },
          { name: "IPv6", icon: tool(Earth) },
        ],
      },
      {
        title: "Routing & Switching",
        items: [
          { name: "OSPF", icon: tool(Route) },
          { name: "EIGRP", icon: tool(Waypoints) },
          { name: "BGP", icon: tool(Share2) },
          { name: "STP/RSTP", icon: tool(GitFork) },
          { name: "EtherChannel", icon: tool(Layers2) },
          { name: "HSRP", icon: tool(Combine) },
        ],
      },
    ],
  },
  {
    title: "Automation & Programming",
    icon: Code2,
    accent: "text-ctp-mauve",
    subGroups: [
      {
        title: "Python & Libraries",
        items: [
          { name: "Python", icon: logo("python") },
          { name: "Netmiko", icon: tool(Terminal) },
          { name: "NAPALM", icon: tool(Boxes) },
          { name: "Paramiko", icon: tool(KeyRound) },
          { name: "Nornir", icon: tool(Workflow) },
        ],
      },
      {
        title: "Network Automation",
        items: [
          { name: "Ansible", icon: logo("ansible") },
          { name: "Jinja2", icon: logo("jinja") },
          { name: "REST API", icon: tool(Webhook) },
          { name: "NETCONF/YANG", icon: tool(FileCode2) },
        ],
      },
      {
        title: "Scripting",
        items: [
          { name: "Bash", icon: logo("gnubash") },
          { name: "PowerShell", icon: tool(SquareTerminal) },
        ],
      },
      {
        title: "Version Control",
        items: [
          { name: "Git", icon: logo("git") },
          { name: "GitHub", icon: logo("github") },
        ],
      },
    ],
  },
  {
    title: "Monitoring & Analysis",
    icon: Monitor,
    accent: "text-ctp-blue",
    subGroups: [
      {
        title: "Packet Analysis",
        items: [
          { name: "Wireshark", icon: logo("wireshark") },
          { name: "tcpdump", icon: tool(FileSearch) },
        ],
      },
      {
        title: "Network Monitoring",
        items: [
          { name: "Zabbix", icon: tool(Radar) },
          { name: "PRTG", icon: tool(Gauge) },
          { name: "LibreNMS", icon: tool(Activity) },
          { name: "Pandora FMS", icon: tool(MonitorDot) },
        ],
      },
      {
        title: "Metrics & Dashboards",
        items: [
          { name: "Prometheus", icon: logo("prometheus") },
          { name: "Grafana", icon: logo("grafana") },
        ],
      },
      {
        title: "Logging",
        items: [
          { name: "Graylog", icon: logo("graylog") },
          { name: "Elasticsearch", icon: logo("elasticsearch") },
          { name: "Syslog", icon: tool(ScrollText) },
        ],
      },
      { title: "Monitoring Protocols", items: [{ name: "SNMP", icon: tool(Radio) }] },
      {
        title: "Scanning & Testing",
        items: [
          { name: "Nmap", icon: tool(ScanSearch) },
          { name: "iperf3", icon: tool(Timer) },
        ],
      },
    ],
  },
  {
    title: "Virtualization & Tools",
    icon: Cloud,
    accent: "text-ctp-mauve",
    subGroups: [
      {
        title: "Network Simulation",
        items: [
          { name: "GNS3", icon: tool(Spline) },
          { name: "Cisco Packet Tracer", icon: tool(MonitorPlay) },
        ],
      },
      {
        title: "Virtualization",
        items: [
          // VMware's own mark, not a Workstation product logo: there is none.
          { name: "VMware Workstation", icon: logo("vmware") },
          { name: "VirtualBox", icon: logo("virtualbox") },
          { name: "KVM/QEMU", icon: logo("qemu") },
        ],
      },
      { title: "Containers", items: [{ name: "Docker", icon: logo("docker") }] },
      {
        title: "Linux Distributions",
        items: [
          { name: "Ubuntu", icon: logo("ubuntu") },
          { name: "Debian", icon: logo("debian") },
          { name: "Fedora", icon: logo("fedora") },
          { name: "CachyOS", icon: logo("cachyos") },
          { name: "Kali Linux", icon: logo("kalilinux") },
          { name: "Alpine Linux", icon: logo("alpinelinux") },
        ],
      },
    ],
  },
];

const repoImage = (repo: string, file: string, branch = "HEAD") =>
  `https://raw.githubusercontent.com/88kbleirad/${repo}/${branch}/${file}`;

export const projects: Project[] = [
  {
    id: "expense-mgmt",
    name: "ExpenseMgmt",
    title: "ExpenseMgmt",
    category: "Android app",
    description:
      "Personal expense manager for Android: multiple wallets, several currencies, categorized transactions, and weekly/monthly spending reports. Account login and backend sync are still in development.",
    url: "https://github.com/88kbleirad/ExpenseMgmt",
    tech: ["Kotlin", "Android", "Jetpack", "Material Design", "Gradle (Kotlin DSL)", "Laravel backend"],
    icon: Wallet,
    image: repoImage("ExpenseMgmt", "demo/01-tong-quan.png"),
    imageAlt: "ExpenseMgmt overview screen running on an Android emulator",
    imageFit: "contain",
    status: "In development",
  },
  {
    id: "dotfiles-awesomewm-stable",
    name: "dotfiles_awesomewm_stable",
    title: "awesomewm-dotfiles-stable",
    category: "Linux dotfiles",
    description:
      "Personal Linux configuration files (~/.config and related home dotfiles) for a CachyOS/Arch setup running AwesomeWM: window manager, terminal, launcher, compositor, file manager, theming, and system fetch tools.",
    url: "https://github.com/88kbleirad/dotfiles_awesomewm_stable",
    tech: ["AwesomeWM", "Lua", "Alacritty", "Picom", "Rofi", "Thunar", "Nitrogen", "Zsh", "GTK3 CSS"],
    icon: Terminal,
    image: repoImage("dotfiles_awesomewm_stable", "demo/awesome_stable_1.jpg"),
    imageAlt: "Desktop wallpaper and AwesomeWM top bar",
  },
  {
    id: "my-awesomewm-dotfiles",
    name: "my-awesomewm-dotfiles",
    title: "my-awesomewm-dotfiles",
    category: "AwesomeWM configuration",
    description:
      "Personal AwesomeWM configuration built around a Catppuccin Mocha theme: a custom wibar, left and right dashboards (CPU, memory, disk, battery, brightness, volume, calendar, time), smooth slide animations, and a blurred lock screen.",
    url: "https://github.com/88kbleirad/my-awesomewm-dotfiles",
    tech: ["Lua", "AwesomeWM", "Rubato", "betterlockscreen", "Bash"],
    icon: Terminal,
    image: repoImage("my-awesomewm-dotfiles", "demo/dashboard.png"),
    imageAlt: "AwesomeWM dashboard widgets with Catppuccin Mocha theme",
  },
  {
    id: "goshisen-enforce",
    name: "GoShiSen-Enforce",
    title: "GoShiSen-Enforce",
    category: "Network security tool",
    description:
      "Stateful firewall engine written in Go: connection state tracking (NEW, ESTABLISHED, RELATED), YAML policy-as-code, rule changes over a REST API, NAT (MASQUERADE/DNAT), Prometheus metrics, and an optional web UI. MIT licensed.",
    url: "https://github.com/88kbleirad/GoShiSen-Enforce",
    tech: ["Go", "YAML", "REST API", "Prometheus", "Docker", "Kubernetes-ready"],
    icon: Shield,
  },
  {
    id: "topology-network-gns3",
    name: "Topology-Network-GNS3",
    title: "Topology-Network-GNS3",
    category: "Network topology",
    description:
      "Enterprise network topology designed and tested in GNS3: access and core layers with VyOS routers, two firewalls, redundant edge routers toward the internet, a DMZ hosting web/mail/FTP services, internal DHCP/DNS, and a dedicated monitoring zone.",
    url: "https://github.com/88kbleirad/Topology-Network-GNS3",
    tech: ["GNS3", "VyOS", "802.1Q", "OSPF", "Static routing", "DHCP/DNS", "Firewall & NAT"],
    icon: Network,
    image: repoImage("Topology-Network-GNS3", "demo-topology.webp"),
    imageAlt: "GNS3 enterprise network topology diagram",
  },
  {
    id: "grub-ciel-theme-custom",
    name: "grub-ciel-theme-custom",
    title: "grub-ciel-theme-custom",
    category: "Linux Customization",
    description:
      "Custom GRUB2 boot theme featuring Ciel artwork, a HUD-inspired interface, Catppuccin Mocha colors, and BigBlueTerm437 Nerd Font.",
    url: "https://github.com/88kbleirad/grub-ciel-theme-custom",
    tech: ["GRUB2", "Linux", "Catppuccin Mocha"],
    icon: Power,
    image: repoImage("grub-ciel-theme-custom", "assets/grub-ciel-vm-6rows-icons.png"),
    imageAlt: "GRUB boot screen with the Ciel HUD theme and 6 rows of OS icons",
  },
  {
    id: "windows-tweaker",
    name: "WindowsTweaker",
    title: "WindowsTweaker",
    category: "Windows System Utility",
    description:
      "PowerShell-based Windows customization utility with preview, per-operation rollback, terminal controls, and an optional WinUI 3 interface.",
    url: "https://github.com/88kbleirad/WindowsTweaker",
    tech: ["PowerShell", "WinUI 3", "C#", "Windows"],
    icon: Sliders,
    status: "Windows integration untested",
  },
];

/* Lab exercises kept from the previous portfolio content. No public repository
   links exist for these, so they are listed without a source link. */
export const labWork: LabWork[] = [
  {
    title: "Campus Network Design",
    description:
      "Complete network topology design for a multi-building campus environment using Cisco Packet Tracer, covering core, distribution, and access layers with redundancy and load balancing.",
    tech: ["Cisco Packet Tracer", "OSPF", "VLANs", "STP", "HSRP"],
  },
  {
    title: "Automated IP Scanner",
    description:
      "Python-based network monitoring tool that scans for active hosts, performs port scanning, and generates network reports with real-time status updates.",
    tech: ["Python", "Socket programming", "Threading"],
  },
];

export const learningFocus = [
  "Network automation with Python",
  "Routing, switching and VLAN design",
  "Firewalls, VPN and network security",
  "Cloud networking and Linux tooling",
];

export type TabId = "about" | "skills" | "projects" | "learning" | "contact";

export const tabs: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: "about", label: "About", icon: User },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "learning", label: "Learning", icon: GraduationCap },
  { id: "contact", label: "Contact", icon: Mail },
];

export const tabIds = tabs.map((tab) => tab.id);

export const featuredProjectIds = ["goshisen-enforce", "my-awesomewm-dotfiles", "topology-network-gns3"];
