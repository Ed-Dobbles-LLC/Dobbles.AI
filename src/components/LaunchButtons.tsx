import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Mail,
  MessageCircle,
  Video,
  FileSpreadsheet,
  HardDrive,
  FileText,
  Presentation,
  Code2,
  Workflow,
  Bot,
  MessageSquare,
  Briefcase,
  Calendar,
  Brain,
  Sparkles,
  Hand,
  Play,
  Cloud,
  Layers,
  Factory,
  Linkedin,
  DollarSign,
  BarChart3,
  Slack,
  Globe,
  Martini,
} from "lucide-react";

type Tier = "primary" | "secondary";
type Family = "google" | "ai-tech" | "work" | "custom";
// Primary tier only: which account the button opens. One row and one colour per identity,
// so a Hoodie button is never mistaken for its Dobbles.AI twin.
type Identity = "dobbles" | "hoodie" | "personal";

interface LaunchButton {
  name: string;
  url: string;
  icon: React.ReactNode;
  tier: Tier;
  family?: Family;
  identity?: Identity;
}

const launchButtons: LaunchButton[] = [
  // Zone A row 1 — Dobbles.AI (ed@dobbles.ai)
  { name: "Gmail",              url: "https://mail.google.com/a/dobbles.ai",              icon: <Mail size={20} />,             tier: "primary", identity: "dobbles" },
  { name: "Google Calendar",    url: "https://calendar.google.com/a/dobbles.ai",          icon: <Calendar size={20} />,         tier: "primary", identity: "dobbles" },
  { name: "Google Drive",       url: "https://drive.google.com/a/dobbles.ai",             icon: <HardDrive size={20} />,        tier: "primary", identity: "dobbles" },
  { name: "Claude Team Dobbles",url: "https://claude.ai",                                 icon: <Bot size={20} />,              tier: "primary", identity: "dobbles" },
  { name: "Win the Menu",       url: "https://winthemenu.ai",                             icon: <Martini size={20} />,          tier: "primary", identity: "dobbles" },

  // Zone A row 2 — Hoodie (ed@hoodieanalytics.com; Google Workspace, same /a/<domain> routing as row 1)
  // Slack: the team workspace is "Unifyd" (unifyd.slack.com). hoodieanalytics.slack.com exists but has no
  // account for ed@hoodieanalytics.com — do not point the button there.
  { name: "Hoodie Email",       url: "https://mail.google.com/a/hoodieanalytics.com",     icon: <Mail size={20} />,             tier: "primary", identity: "hoodie" },
  { name: "Hoodie Calendar",    url: "https://calendar.google.com/a/hoodieanalytics.com", icon: <Calendar size={20} />,         tier: "primary", identity: "hoodie" },
  { name: "Hoodie Slack",       url: "https://unifyd.slack.com",                          icon: <Slack size={20} />,            tier: "primary", identity: "hoodie" },
  { name: "Claude Hoodie",      url: "https://claude.ai",                                 icon: <Bot size={20} />,              tier: "primary", identity: "hoodie" },
  { name: "Hoodie Website",     url: "https://hoodieanalytics.com",                       icon: <Globe size={20} />,            tier: "primary", identity: "hoodie" },

  // Zone A row 3 — Personal / general
  // Claude Ed / Ed Ultra / Ed2 use the edclaude:// protocol, handled on Ed's PC by
  // tools/edclaude-launcher (launch.ps1). Each opens claude.ai in its own Chrome profile
  // (Claude-Ed, Claude-EdUltra, Claude-Ed2), so each stays signed into its own account.
  // Without the launcher installed these buttons do nothing. The Team Dobbles and Hoodie
  // buttons still open plain claude.ai in the current browser session.
  { name: "Claude Ed",          url: "edclaude://ed",                                     icon: <Bot size={20} />,              tier: "primary", identity: "personal" },
  { name: "Claude Ed Ultra",    url: "edclaude://edultra",                                icon: <Bot size={20} />,              tier: "primary", identity: "personal" },
  { name: "Claude Ed2",         url: "edclaude://ed2",                                    icon: <Bot size={20} />,              tier: "primary", identity: "personal" },
  { name: "ChatGPT",            url: "https://chat.openai.com",                           icon: <MessageSquare size={20} />,    tier: "primary", identity: "personal" },
  { name: "LinkedIn",           url: "https://www.linkedin.com/in/ed-dobbles/",           icon: <Linkedin size={20} />,         tier: "primary", identity: "personal" },

  // Zone B Family 1 — Google Workspace
  { name: "Google Chat",          url: "https://chat.google.com/u/?authuser=ed@dobbles.ai",                                                                                                                                                                                                                                                                                                                                                          icon: <MessageCircle size={20} />,    tier: "secondary", family: "google" },
  { name: "Google Meet",          url: "https://meet.google.com/u/?authuser=ed@dobbles.ai",                                                                                                                                                                                                                                                                                                                                                          icon: <Video size={20} />,            tier: "secondary", family: "google" },
  { name: "Google Docs",          url: "https://docs.google.com/document/u/?authuser=ed@dobbles.ai",                                                                                                                                                                                                                                                                                                                                                  icon: <FileText size={20} />,         tier: "secondary", family: "google" },
  { name: "Google Sheets",        url: "https://docs.google.com/spreadsheets/u/?authuser=ed@dobbles.ai",                                                                                                                                                                                                                                                                                                                                              icon: <FileSpreadsheet size={20} />,  tier: "secondary", family: "google" },
  { name: "Google Slides",        url: "https://docs.google.com/presentation/u/?authuser=ed@dobbles.ai",                                                                                                                                                                                                                                                                                                                                              icon: <Presentation size={20} />,     tier: "secondary", family: "google" },
  { name: "Google Cloud Console", url: "https://console.cloud.google.com/welcome/new?_gl=1*1qa0vav*_up*MQ..&gclid=Cj0KCQiAnJHMBhDAARIsABr7b86Kz6LeS_urkTlGDxsY1xenpLJgdgWf9NIK4hy7Em9vQ1RBeWTgh9gaAoq0EALw_wcB&gclsrc=aw.ds&rapt=AEjHL4OqASXmfrkx42UUzxcFTeoSEbXL9CMHTM2gEU9gkb8bPBGqA44Xr5iAufHHcBeWYu9uO5qAQY4cJt4mdVgqaLerrSuKST1PchOUR31CgeV8tvRH_Ww&project=gen-lang-client-0993049784",                                                          icon: <Cloud size={20} />,            tier: "secondary", family: "google" },

  // Zone B Family 2 — AI / Tech / Build
  { name: "Google Gemini", url: "https://gemini.google.com",         icon: <Sparkles size={20} />, tier: "secondary", family: "ai-tech" },
  { name: "Lovable",       url: "https://lovable.dev",               icon: <Code2 size={20} />,    tier: "secondary", family: "ai-tech" },
  { name: "n8n",           url: "https://n8n.io",                    icon: <Workflow size={20} />, tier: "secondary", family: "ai-tech" },
  { name: "Factory",       url: "https://app.factory.ai/sessions",   icon: <Factory size={20} />, tier: "secondary", family: "ai-tech" },
  { name: "Gamma",         url: "https://gamma.app/create",          icon: <Layers size={20} />,   tier: "secondary", family: "ai-tech" },

  // Zone B Family 3 — Work / Business
  { name: "Upwork",          url: "https://upwork.com",            icon: <Briefcase size={20} />, tier: "secondary", family: "work" },
  { name: "Overproof Agent", url: "https://overproof-agent.ai",    icon: <Hand size={20} />,      tier: "secondary", family: "work" },
  { name: "HeyGen",          url: "https://app.heygen.com/home",   icon: <Play size={20} />,      tier: "secondary", family: "work" },

  // Zone B Family 4 — Custom Dobbles tools
  { name: "AnswerRocket", url: "https://overproof.prod.answerrocket.com",          icon: <Brain size={20} />,      tier: "secondary", family: "custom" },
  { name: "Cost Tracker", url: "https://web-production-ed8e5.up.railway.app",      icon: <DollarSign size={20} />, tier: "secondary", family: "custom" },
  { name: "AR Intel",     url: "https://ar-intelligence-dashboard-production.up.railway.app", icon: <BarChart3 size={20} />, tier: "secondary", family: "custom" },
];

const baseClasses =
  "min-h-[80px] h-auto p-3 flex flex-col items-center justify-center gap-2 border-0 rounded-md transition-all duration-200 hover:scale-[1.02] [&_svg]:size-5";

// Signal System v2.0 palette (see the header of index.css).
// Primary rows: navy = Dobbles.AI, green = Hoodie, slate = personal.
const identityClasses: Record<Identity, string> = {
  dobbles: "bg-[#1C3563] hover:bg-[#274A85] text-white",
  hoodie: "bg-[#00704A] hover:brightness-110 text-white",
  personal: "bg-[#334155] hover:bg-[#475569] text-white",
};

const primaryRows: { identity: Identity; cols: string }[] = [
  { identity: "dobbles", cols: "grid-cols-5" },
  { identity: "hoodie", cols: "grid-cols-5" },
  { identity: "personal", cols: "grid-cols-5" },
];

const tileClasses = "text-[#334155] border border-[#D0D7DF] hover:border-[#008F5E]";

const familyClasses: Record<Family, { button: string; icon: string }> = {
  google: {
    button: `bg-white hover:bg-[#F1F4F8] ${tileClasses}`,
    icon: "text-[#1C3563]",
  },
  "ai-tech": {
    button: `bg-white hover:bg-[#F1F4F8] ${tileClasses}`,
    icon: "text-[#008F5E]",
  },
  work: {
    button: `bg-[#E9ECF0] hover:bg-[#DDE2E8] ${tileClasses}`,
    icon: "text-[#475569]",
  },
  custom: {
    button: `bg-[#EAF1FA] hover:bg-[#DCE7F6] ${tileClasses}`,
    icon: "text-[#1C3563]",
  },
};

const labelClasses =
  "text-xs font-semibold leading-tight text-center whitespace-normal break-words";

const renderButton = (button: LaunchButton) => {
  const tone =
    button.tier === "primary"
      ? { button: identityClasses[button.identity ?? "dobbles"], icon: "" }
      : familyClasses[button.family ?? "google"];

  return (
    <Button
      key={button.name}
      data-tier={button.tier}
      data-family={button.family ?? ""}
      data-identity={button.identity ?? ""}
      variant="default"
      className={`${baseClasses} ${tone.button}`}
      onClick={() =>
        // Custom protocols (edclaude://) go through the OS handler; a new tab would stay blank.
        button.url.startsWith("http")
          ? window.open(button.url, "_blank")
          : (window.location.href = button.url)
      }
    >
      <span className={tone.icon}>{button.icon}</span>
      <span className={labelClasses}>{button.name}</span>
    </Button>
  );
};

export const LaunchButtons = () => {
  const primary = launchButtons.filter((b) => b.tier === "primary");
  const secondary = launchButtons.filter((b) => b.tier === "secondary");

  return (
    <Card className="p-6 shadow-soft border-border/50">
      <h2 className="text-2xl font-semibold mb-6 text-foreground">Quick Launch</h2>

      {primaryRows.map((row, i) => (
        <div
          key={row.identity}
          className={`grid ${row.cols} gap-3 ${i === primaryRows.length - 1 ? "mb-4" : "mb-3"}`}
        >
          {primary.filter((b) => b.identity === row.identity).map(renderButton)}
        </div>
      ))}

      <div className="grid grid-cols-4 gap-3">
        {secondary.map(renderButton)}
      </div>
    </Card>
  );
};
