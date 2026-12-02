import type { ComponentType } from "react";
import Link from "next/link";
import {
  IconArrowUpRight,
  IconBrandGithub,
  IconBrain,
  IconBrowserCheck,
  IconBuildingStore,
  IconCalendarEvent,
  IconCpu,
  IconCube,
  IconFileDescription,
  IconGitPullRequest,
  IconNotebook,
  IconPalette,
  IconPlugConnected,
  IconRobot,
  IconScale,
  IconScissors,
  IconShieldLock,
  IconUsersGroup,
  IconWand,
} from "@tabler/icons-react";
import { MediaFigure, OledDemo } from "@/app/free/BreakdownMedia";
import { JarvisDemo } from "@/app/free/jarvis/JarvisDemos";
import { KreaDemo } from "@/app/free/krea/KreaDemos";
import { SuncatcherDemo } from "@/app/free/suncatcher/SuncatcherDemos";
import { SubvocalDemo } from "@/app/free/subvocal/SubvocalDemos";
import { HackerTubeDemo } from "@/app/free/hackertube/HackerTubeDemos";
import { StudioDemo } from "@/app/free/studio/StudioDemos";
import { FindSkillsDemo } from "@/app/free/findskills/FindSkillsDemos";
import { LiftersDemo } from "@/app/free/lifters/LiftersDemos";
import { FiveSkillsDemo } from "@/app/free/fiveskills/FiveSkillsDemos";
import { FreeLlmApiDemo } from "@/app/free/freellmapi/FreeLlmApiDemos";
import { AgentsDemo } from "@/app/free/agents/AgentsDemos";
import { FableDemo } from "@/app/free/fable/FableDemos";
import { TeardownDemo } from "@/app/free/teardown/TeardownDemos";
import { FounderDemo } from "@/app/free/founder/FounderDemos";
import { McpDemo } from "@/app/free/mcp/McpDemos";
import { OssDemo } from "@/app/free/oss/OssDemos";
import { ReposDemo } from "@/app/free/repos/ReposDemos";
import { YoutubeDemo } from "@/app/free/youtube/YoutubeDemos";
import { PluginsDemo } from "@/app/free/plugins/PluginsDemos";
import { GeoDemo } from "@/app/free/geo/GeoDemos";
import { CloseDemo } from "@/app/free/close/CloseDemos";
import { GtaDemo } from "@/app/free/gta/GtaDemos";
import { SpaceDemo } from "@/app/free/space/SpaceDemos";
import { TvDemo } from "@/app/free/tv/TvDemos";
import { TraderDemo } from "@/app/free/trader/TraderDemos";
import { LinkedinDemo } from "@/app/free/linkedin/LinkedinDemos";
import { InstagramDemo } from "@/app/free/instagram/InstagramDemos";
import { OrbsDemo } from "@/app/free/orbs/OrbsDemos";
import { VibeDemo } from "@/app/free/vibe/VibeDemos";
import { CodesDemo } from "@/app/free/codes/CodesDemos";
import { LearnDemo } from "@/app/free/learn/LearnDemos";
import { ConnectDemo } from "@/app/free/connect/ConnectDemos";
import { DuelDemo } from "@/app/free/duel/DuelDemos";
import { CraftDemo } from "@/app/free/craft/CraftDemos";
import { ModsDemo } from "@/app/free/mods/ModsDemos";
import { CodingDemo } from "@/app/free/coding/CodingDemos";
import { CodeBlock, CommandCopy } from "@/app/free/CodeCopy";
import { GridPattern } from "@/app/components/ui/grid-pattern-dub";
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  dropKind,
  pad,
  type DropAbout,
  type DropBreakdown,
  type FreeDrop,
  type FreeTool,
  type RichText,
  type ToolIcon,
} from "@/lib/free";
import { cn } from "@/lib/utils";

const icons: Record<ToolIcon, ComponentType<{ className?: string }>> = {
  palette: IconPalette,
  wand: IconWand,
  browser: IconBrowserCheck,
  file: IconFileDescription,
  cube: IconCube,
  plug: IconPlugConnected,
  cpu: IconCpu,
  scissors: IconScissors,
  review: IconGitPullRequest,
  brain: IconBrain,
  notebook: IconNotebook,
  store: IconBuildingStore,
  council: IconUsersGroup,
  legal: IconScale,
  shield: IconShieldLock,
  event: IconCalendarEvent,
  robot: IconRobot,
};

// Same tile as the blog covers: white, 22% radius, hairline border, soft drop shadow.
export function ToolTile({ icon, className }: { icon: ToolIcon; className?: string }) {
  const Icon = icons[icon];
  return (
    <span
      className={cn(
        "flex aspect-square shrink-0 items-center justify-center rounded-[22%] border border-neutral-200 bg-white shadow-[0_12px_32px_-12px_rgba(0,0,0,0.18)]",
        className,
      )}
    >
      <Icon className="size-1/2 text-neutral-800" />
    </span>
  );
}

// Cover for a drop card: the blog's colour mesh + 60px grid, with the drop's tool tiles in a row.
export function DropCover({ drop }: { drop: FreeDrop }) {
  return (
    <div
      aria-hidden
      className="relative isolate flex aspect-[1200/630] w-full flex-col items-center justify-center overflow-hidden bg-neutral-50"
    >
      <div className="absolute -left-[10%] top-[35%] h-[90%] w-[55%] rounded-full bg-[#855AFC]/20 blur-3xl" />
      <div className="absolute left-[30%] -top-[30%] h-[80%] w-[45%] rounded-full bg-[#72FE7D]/15 blur-3xl" />
      <div className="absolute -right-[10%] top-[30%] h-[90%] w-[50%] rounded-full bg-[#3A8BFD]/20 blur-3xl" />
      <GridPattern
        cellSize={60}
        strokeWidth={1}
        className="text-black/[0.06] [mask-image:radial-gradient(75%_75%_at_50%_50%,black,transparent)]"
      />
      {drop.kit ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={drop.kit.cover} alt="" className="relative h-[62%] w-auto rounded-md border border-neutral-200 shadow-[0_16px_40px_-16px_rgba(0,0,0,0.45)]" />
      ) : drop.guide ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={drop.guide.cover} alt="" className="relative h-[62%] w-auto rounded-md border border-neutral-200 shadow-[0_16px_40px_-16px_rgba(0,0,0,0.45)]" />
      ) : (
        <div className="relative flex items-center gap-[2.5%] px-[8%]">
          {drop.tools.map((tool) => (
            <ToolTile key={tool.name} icon={tool.icon} className="w-[13%] min-w-10" />
          ))}
          {!drop.tools.length && drop.icon ? <ToolTile icon={drop.icon} className="w-[13%] min-w-10" /> : null}
        </div>
      )}
      <span className="relative mt-[4%] rounded-full border border-neutral-200 bg-white/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-neutral-600 backdrop-blur-sm">
        Reel {pad(drop.number)} · {dropKind(drop)}
      </span>
    </div>
  );
}

// One tool: number, tile, name, one line, and a button to the repo (or the site, for non-GitHub tools). Stacks on phones (most visitors come from Instagram).
// Without install commands the whole row is the link; with them, only the button is (copy buttons can't sit inside a link).
export function ToolRow({ tool, index }: { tool: FreeTool; index: number }) {
  const onGitHub = /^https?:\/\/(www\.)?github\.com\//.test(tool.href);
  const shown = tool.href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  const grid =
    "grid grid-cols-[auto_1fr] items-start gap-x-4 gap-y-4 px-5 py-7 sm:grid-cols-[3rem_auto_1fr_auto] sm:items-center sm:gap-x-6 sm:px-10 sm:py-8";
  const button =
    "col-span-2 inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-5 text-sm font-medium text-neutral-900 transition-all sm:col-span-1";
  const body = (
    <>
      <span className="hidden font-mono text-[13px] text-neutral-400 sm:block">{pad(index + 1)}</span>
      <ToolTile icon={tool.icon} className="w-12 sm:w-14" />
      <span className="min-w-0">
        <span className="flex items-baseline gap-2">
          <span className="font-mono text-[11px] text-neutral-400 sm:hidden">{pad(index + 1)}</span>
          <span className="text-lg font-semibold tracking-[-0.015em] text-neutral-900">{tool.name}</span>
        </span>
        <span className="mt-1.5 block text-[15px] leading-relaxed tracking-[-0.01em] text-neutral-500">{tool.what}</span>
        <span className="mt-2 block truncate font-mono text-[11px] text-neutral-400">{shown}</span>
      </span>
    </>
  );
  const buttonInner = (
    <>
      {onGitHub ? <IconBrandGithub className="size-4" /> : null}
      {tool.cta ?? (onGitHub ? "Open on GitHub" : "Open the site")}
      <IconArrowUpRight className="size-4 text-neutral-400 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </>
  );

  return (
    <li
      className="animate-slide-up-fade [--offset:12px]"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {tool.install?.length ? (
        <div className={grid}>
          {body}
          <a
            href={tool.href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(button, "group hover:bg-neutral-50 hover:ring-4 hover:ring-black/5 sm:col-start-4 sm:row-start-1")}
          >
            {buttonInner}
          </a>
          <div className="col-span-2 sm:col-span-2 sm:col-start-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-neutral-400">
              Install · paste into Claude Code
            </p>
            <div className="mt-2 space-y-2">
              {tool.install.map((command) => (
                <CommandCopy key={command} command={command} />
              ))}
            </div>
            {tool.note ? <p className="mt-3 text-sm leading-relaxed text-neutral-500">{tool.note}</p> : null}
          </div>
        </div>
      ) : (
        <a
          href={tool.href}
          target="_blank"
          rel="noopener noreferrer"
          className={cn("group transition-colors duration-200 hover:bg-neutral-50", grid)}
        >
          {body}
          <span className={cn(button, "group-hover:bg-neutral-50 group-hover:ring-4 group-hover:ring-black/5")}>
            {buttonInner}
          </span>
        </a>
      )}
    </li>
  );
}

// One-line tip under a drop's tool list, with the command to copy.
export function DropTip({ tip }: { tip: NonNullable<FreeDrop["tip"]> }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-2 border-t border-neutral-200 px-5 py-6 text-[15px] text-neutral-500 sm:px-10">
      <span className="font-mono text-[13px] text-warm">TIP</span>
      <span>{tip.before}</span>
      <CommandCopy command={tip.command} className="w-auto" />
      <span>{tip.after}</span>
    </div>
  );
}

const richLink =
  "text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-neutral-900";

function Rich({ parts }: { parts: RichText }) {
  return (
    <>
      {parts.map((part, i) =>
        typeof part === "string" ? (
          part
        ) : "code" in part ? (
          <code
            key={i}
            className="rounded bg-neutral-100 px-1 py-0.5 font-mono text-[0.85em] text-neutral-900 [overflow-wrap:anywhere]"
          >
            {part.code}
          </code>
        ) : part.href.startsWith("/") ? (
          <Link key={i} href={part.href} className={richLink}>
            {part.text}
          </Link>
        ) : (
          <a key={i} href={part.href} target="_blank" rel="noopener noreferrer" className={richLink}>
            {part.text}
          </a>
        ),
      )}
    </>
  );
}

const aboutLabel = "font-mono text-[11px] uppercase tracking-[0.12em] text-neutral-400";

// Longer write-up under a drop: an intro line, a checklist with a "run the whole thing" box,
// how it works, a second install path, a real run, caveats, and why.
export function DropAboutBlock({ about }: { about: DropAbout }) {
  return (
    <div className="divide-y divide-neutral-200 border-t border-neutral-200">
      {about.intro?.length ? (
        <section className="px-5 py-8 sm:px-10">
          <p className="max-w-2xl text-lg leading-relaxed tracking-[-0.015em] text-neutral-900">
            <Rich parts={about.intro} />
          </p>
        </section>
      ) : null}
      {about.chapters?.length ? (
        <section className="px-5 py-8 sm:px-10">
          <p className={aboutLabel}>{about.chaptersLabel ?? "The guide"} · {about.chapters.length} parts</p>
          <ol className="mt-4 divide-y divide-neutral-200">
            {about.chapters.map((chapter, index) => (
              <li key={chapter.title} className="grid grid-cols-[1.75rem_1fr] gap-x-2 py-7 first:pt-2 last:pb-0">
                <span className="font-mono text-[13px] leading-7 text-neutral-400">{pad(index + 1)}</span>
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold tracking-[-0.015em] text-neutral-900">{chapter.title}</h3>
                  {chapter.text?.map((para, i) => (
                    <p key={i} className="mt-2 max-w-2xl text-[15px] leading-relaxed text-neutral-500">
                      {typeof para === "string" ? para : <Rich parts={para} />}
                    </p>
                  ))}
                  {chapter.bullets?.length ? (
                    <ul className="mt-3 max-w-2xl space-y-2">
                      {chapter.bullets.map((bullet, i) => (
                        <li key={i} className="flex items-start gap-3 text-[15px] leading-relaxed text-neutral-500">
                          <span className="mt-2.5 size-1 shrink-0 rounded-full bg-neutral-400" />
                          <span>{typeof bullet === "string" ? bullet : <Rich parts={bullet} />}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {chapter.table ? (
                    <div className="mt-4 max-w-2xl overflow-x-auto rounded-lg border border-neutral-200">
                      <table className="w-full text-left text-[14px] leading-relaxed">
                        <thead className="bg-neutral-50 font-mono text-[11px] uppercase tracking-[0.08em] text-neutral-400">
                          <tr>{chapter.table.head.map((h) => <th key={h} className="px-3 py-2 font-normal">{h}</th>)}</tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-200">
                          {chapter.table.rows.map((row, i) => (
                            <tr key={i} className="align-top">
                              {row.map((cell, j) => (
                                <td key={j} className={j === 0 ? "whitespace-nowrap px-3 py-2 font-mono text-[12px] text-neutral-400" : j === 1 ? "whitespace-nowrap px-3 py-2 font-medium text-neutral-900" : "px-3 py-2 text-neutral-500"}>{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : null}
                  {chapter.figures?.length ? (
                    <div className={chapter.figures.every((fig) => fig.tall) ? "mt-4 grid max-w-2xl grid-cols-3 gap-2 sm:grid-cols-4" : "mt-4 max-w-2xl space-y-4"}>
                      {chapter.figures.map((fig) => (
                        <figure key={fig.src} className="min-w-0">
                          {/* static screenshots of known size; plain <img> like the other drop images */}
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={fig.src} alt={fig.alt} loading="lazy" className="w-full rounded-lg border border-neutral-200 bg-neutral-950" />
                          {fig.caption ? <figcaption className="mt-1.5 text-[12px] leading-snug text-neutral-400">{fig.caption}</figcaption> : null}
                        </figure>
                      ))}
                    </div>
                  ) : null}
                  {chapter.demo ? <JarvisDemo kind={chapter.demo} /> : null}
                  {chapter.krea ? <KreaDemo kind={chapter.krea} /> : null}
                  {chapter.suncatcher ? <SuncatcherDemo kind={chapter.suncatcher} /> : null}
                  {chapter.subvocal ? <SubvocalDemo kind={chapter.subvocal} /> : null}
                  {chapter.hackertube ? <HackerTubeDemo kind={chapter.hackertube} /> : null}
                  {chapter.studio ? <StudioDemo kind={chapter.studio} /> : null}
                  {chapter.findskills ? <FindSkillsDemo kind={chapter.findskills} /> : null}
                  {chapter.lifters ? <LiftersDemo kind={chapter.lifters} /> : null}
                  {chapter.fiveskills ? <FiveSkillsDemo kind={chapter.fiveskills} /> : null}
                  {chapter.freellmapi ? <FreeLlmApiDemo kind={chapter.freellmapi} /> : null}
                  {chapter.agents ? <AgentsDemo kind={chapter.agents} /> : null}
                  {chapter.fable ? <FableDemo kind={chapter.fable} /> : null}
                  {chapter.teardown ? <TeardownDemo kind={chapter.teardown} /> : null}
                  {chapter.founder ? <FounderDemo kind={chapter.founder} /> : null}
                  {chapter.mcp ? <McpDemo kind={chapter.mcp} /> : null}
                  {chapter.oss ? <OssDemo kind={chapter.oss} /> : null}
                  {chapter.repos ? <ReposDemo kind={chapter.repos} /> : null}
                  {chapter.youtube ? <YoutubeDemo kind={chapter.youtube} /> : null}
                  {chapter.plugins ? <PluginsDemo kind={chapter.plugins} /> : null}
                  {chapter.geo ? <GeoDemo kind={chapter.geo} /> : null}
                  {chapter.close ? <CloseDemo kind={chapter.close} /> : null}
                  {chapter.gta ? <GtaDemo kind={chapter.gta} /> : null}
                  {chapter.space ? <SpaceDemo kind={chapter.space} /> : null}
                  {chapter.tv ? <TvDemo kind={chapter.tv} /> : null}
                  {chapter.trader ? <TraderDemo kind={chapter.trader} /> : null}
                  {chapter.linkedin ? <LinkedinDemo kind={chapter.linkedin} /> : null}
                  {chapter.instagram ? <InstagramDemo kind={chapter.instagram} /> : null}
                  {chapter.orbs ? <OrbsDemo kind={chapter.orbs} /> : null}
                  {chapter.vibe ? <VibeDemo kind={chapter.vibe} /> : null}
                  {chapter.codes ? <CodesDemo kind={chapter.codes} /> : null}
                  {chapter.learn ? <LearnDemo kind={chapter.learn} /> : null}
                  {chapter.connect ? <ConnectDemo kind={chapter.connect} /> : null}
                  {chapter.duel ? <DuelDemo kind={chapter.duel} /> : null}
                  {chapter.craft ? <CraftDemo kind={chapter.craft} /> : null}
                  {chapter.mods ? <ModsDemo kind={chapter.mods} /> : null}
                  {chapter.coding ? <CodingDemo kind={chapter.coding} /> : null}
                  {chapter.commands?.length ? (
                    <div className="mt-3 space-y-2">
                      {chapter.commands.map((command) => (
                        <CommandCopy key={command} command={command} />
                      ))}
                    </div>
                  ) : null}
                  {chapter.code?.length ? (
                    <div className="mt-4 space-y-3">
                      {chapter.code.map((block) => (
                        <CodeBlock key={block.label} label={block.label} code={block.body} />
                      ))}
                    </div>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      {about.checks?.length ? (
        <section className="px-5 py-8 sm:px-10">
          <p className={aboutLabel}>The {about.checks.length} checks</p>
          <ol className="mt-4 divide-y divide-neutral-200">
            {about.checks.map((check, index) => (
              <li key={check.title} className="grid grid-cols-[1.75rem_1fr] gap-x-2 py-6 first:pt-2 last:pb-0">
                <span className="font-mono text-[13px] leading-7 text-neutral-400">{pad(index + 1)}</span>
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold tracking-[-0.015em] text-neutral-900">{check.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-neutral-500">
                    <span className="font-medium text-neutral-700">Why: </span>
                    <Rich parts={check.why} />
                  </p>
                  <p className="mt-2 text-[15px] leading-relaxed text-neutral-500">
                    <span className="font-medium text-neutral-700">Check it: </span>
                    <Rich parts={check.how} />
                  </p>
                  {check.commands?.length ? (
                    <div className="mt-3 space-y-2">
                      {check.commands.map((command) => (
                        <CommandCopy key={command} command={command} />
                      ))}
                    </div>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      {about.runAll ? (
        <section className="px-5 py-8 sm:px-10">
          <div className="rounded-lg border border-neutral-300 bg-neutral-50 p-5 sm:p-6">
            <p className="font-mono text-[13px] text-warm">{about.runAll.title.toUpperCase()}</p>
            <ul className="mt-4 space-y-5">
              {about.runAll.items.map((item, index) => (
                <li key={index}>
                  <p className="text-[15px] leading-relaxed text-neutral-600">
                    <Rich parts={item.text} />
                  </p>
                  {item.command ? <CommandCopy command={item.command} className="mt-2 w-full sm:w-auto" /> : null}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
      {about.steps?.length ? (
        <section className="px-5 py-8 sm:px-10">
          <p className={aboutLabel}>How it works</p>
          <ol className="mt-4 space-y-4">
            {about.steps.map((step, index) => (
              <li key={step.title} className="grid grid-cols-[1.75rem_1fr] gap-x-2">
                <span className="font-mono text-[13px] leading-relaxed text-neutral-400">{index + 1}</span>
                <span className="text-[15px] leading-relaxed text-neutral-500">
                  <span className="font-semibold text-neutral-900">{step.title}.</span> {step.text}
                </span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      {about.altInstall ? (
        <section className="px-5 py-8 sm:px-10">
          <p className={aboutLabel}>{about.altInstall.label}</p>
          <div className="mt-2 space-y-2">
            {about.altInstall.commands.map((command) => (
              <CommandCopy key={command} command={command} />
            ))}
          </div>
        </section>
      ) : null}
      {about.example ? (
        <section className="px-5 py-8 sm:px-10">
          <p className={aboutLabel}>Example</p>
          <p className="mt-3 font-mono text-[13px] leading-relaxed text-neutral-900 [overflow-wrap:anywhere]">
            {about.example.question}
          </p>
          <pre className="mt-3 overflow-x-auto rounded-md border border-neutral-200 bg-neutral-50 px-4 py-3 font-mono text-[12px] leading-relaxed text-neutral-800">
            {about.example.output}
          </pre>
          <p className="mt-2 text-xs text-neutral-400">{about.example.source}</p>
        </section>
      ) : null}
      {about.notes?.length ? (
        <section className="px-5 py-8 sm:px-10">
          <p className={aboutLabel}>Good to know</p>
          <ul className="mt-3 space-y-2">
            {about.notes.map((note, index) => (
              <li key={index} className="flex items-start gap-3 text-[15px] leading-relaxed text-neutral-500">
                <span className="mt-2.5 size-1 shrink-0 rounded-full bg-neutral-400" />
                <span>{typeof note === "string" ? note : <Rich parts={note} />}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {about.why?.length ? (
        <section className="px-5 py-8 sm:px-10">
          <p className={aboutLabel}>Why</p>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-neutral-500">
            <Rich parts={about.why} />
          </p>
        </section>
      ) : null}
    </div>
  );
}

const sectionId = (title: string) =>
  title.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// News explainer: the 60-second version, a jump list, each announcement as
// what it is / who gets it / why it matters, then caveats and sources.
export function DropBreakdownBlock({ breakdown }: { breakdown: DropBreakdown }) {
  return (
    <div className="divide-y divide-neutral-200">
      <section className="px-5 py-8 sm:px-10">
        {breakdown.hero ? <MediaFigure media={breakdown.hero} className="mb-6" /> : null}
        <div className="rounded-lg border border-neutral-300 bg-neutral-50 p-5 sm:p-6">
          <p className="font-mono text-[13px] text-warm">THE 60-SECOND VERSION</p>
          <ul className="mt-4 space-y-3">
            {breakdown.tldr.map((line, index) => (
              <li key={index} className="flex items-start gap-3 text-[15px] leading-relaxed text-neutral-700">
                <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-neutral-900" />
                <span className="min-w-0">
                  <Rich parts={line} />
                </span>
              </li>
            ))}
          </ul>
        </div>
        <nav aria-label="Sections" className="mt-6 flex flex-wrap gap-2">
          {breakdown.sections.map((section, index) => (
            <a
              key={section.title}
              href={`#${sectionId(section.title)}`}
              className="inline-flex h-8 items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 text-[13px] text-neutral-600 transition-colors hover:border-neutral-300 hover:text-neutral-900"
            >
              <span className="font-mono text-[11px] text-neutral-400">{pad(index + 1)}</span>
              {section.title}
            </a>
          ))}
        </nav>
      </section>
      {breakdown.sections.map((section, sectionIndex) => (
        <section key={section.title} id={sectionId(section.title)} className="scroll-mt-20 px-5 py-8 sm:px-10">
          <p className={aboutLabel}>
            {pad(sectionIndex + 1)} · {section.items.length}{" "}
            {section.items.length === 1 ? (section.unit?.one ?? "launch") : (section.unit?.many ?? "launches")}
          </p>
          <h2 className="mt-2 text-2xl font-medium tracking-[-0.03em] text-neutral-900 sm:text-3xl">{section.title}</h2>
          <ol className="mt-4 divide-y divide-neutral-200">
            {section.items.map((item) => (
              <li
                key={item.name}
                className={cn(
                  "py-6 last:pb-0",
                  (item.media?.length || item.demo) && "lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-10",
                )}
              >
                <div>
                  <h3 className="text-lg font-semibold tracking-[-0.015em] text-neutral-900 [overflow-wrap:anywhere]">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-neutral-600">
                    <Rich parts={item.what} />
                  </p>
                  {item.who?.length ? (
                    <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-neutral-500">
                      <span className="font-medium text-neutral-700">{item.whoLabel ?? "Who gets it"}: </span>
                      <Rich parts={item.who} />
                    </p>
                  ) : null}
                  {item.more ? (
                    <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-neutral-500">
                      <span className="font-medium text-neutral-700">{item.more.label}: </span>
                      <Rich parts={item.more.text} />
                    </p>
                  ) : null}
                  {item.details?.map((detail) => (
                    <p key={detail.label} className="mt-2 max-w-2xl text-[15px] leading-relaxed text-neutral-500">
                      <span className="font-medium text-neutral-700">{detail.label}: </span>
                      <Rich parts={detail.text} />
                    </p>
                  ))}
                  {item.why?.length ? (
                    <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-neutral-500">
                      <span className="font-medium text-warm">{item.whyLabel ?? "Why it matters"}: </span>
                      <Rich parts={item.why} />
                    </p>
                  ) : null}
                </div>
                {item.media?.length || item.demo ? (
                  <div className="lg:mt-1">
                    {item.media?.length ? (
                      <div className="mt-5 grid max-w-2xl grid-cols-2 gap-x-3 gap-y-4 lg:mt-0">
                        {item.media.map((media, index) => (
                          <MediaFigure
                            key={media.src}
                            media={media}
                            className={item.media!.length % 2 === 1 && index === 0 ? "col-span-2" : undefined}
                          />
                        ))}
                      </div>
                    ) : null}
                    {item.demo === "oled" ? <OledDemo /> : null}
                  </div>
                ) : null}
              </li>
            ))}
          </ol>
        </section>
      ))}
      {breakdown.notes?.length ? (
        <section className="px-5 py-8 sm:px-10">
          <p className={aboutLabel}>Good to know</p>
          <ul className="mt-3 space-y-2">
            {breakdown.notes.map((note, index) => (
              <li key={index} className="flex items-start gap-3 text-[15px] leading-relaxed text-neutral-500">
                <span className="mt-2.5 size-1 shrink-0 rounded-full bg-neutral-400" />
                <span>{typeof note === "string" ? note : <Rich parts={note} />}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <section className="px-5 py-8 sm:px-10">
        <p className={aboutLabel}>Sources</p>
        <ul className="mt-3 space-y-2">
          {breakdown.sources.map((source) => (
            <li key={source.text} className="text-[15px] leading-relaxed text-neutral-500 [overflow-wrap:anywhere]">
              {source.href ? (
                <a href={source.href} target="_blank" rel="noopener noreferrer" className={richLink}>
                  {source.text}
                </a>
              ) : (
                source.text
              )}
              {source.note ? <span> · {source.note}</span> : null}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

// Closing block: where these come from, and the way back to the full list.
export function FollowBlock({ showAllLink = true }: { showAllLink?: boolean }) {
  return (
    <div className="flex flex-col items-center px-5 py-16 text-center sm:py-20">
      <p className="font-mono text-[13px] text-warm">MORE LIKE THIS</p>
      <h2 className="mt-4 max-w-md text-balance text-2xl font-medium tracking-[-0.03em] text-neutral-900 sm:text-3xl">
        I break down one AI tool you can actually use in every reel.
      </h2>
      <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center rounded-lg bg-neutral-900 px-5 text-sm font-medium text-white transition-all hover:ring-4 hover:ring-black/10"
        >
          @{INSTAGRAM_HANDLE} on Instagram ↗
        </a>
        {showAllLink ? (
          <Link
            href="/free"
            className="inline-flex h-10 items-center rounded-lg border border-neutral-300 bg-white px-5 text-sm font-medium text-neutral-900 transition-all hover:bg-neutral-50 hover:ring-4 hover:ring-black/5"
          >
            Everything from the reels
          </Link>
        ) : null}
      </div>
    </div>
  );
}
