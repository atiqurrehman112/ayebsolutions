import type { CSSProperties } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Blocks,
  Bot,
  Braces,
  ExternalLink,
  Facebook,
  Github,
  HeartHandshake,
  Instagram,
  Lightbulb,
  Linkedin,
  Mail,
  MapPin,
  MoveUpRight,
  Phone,
  ShieldCheck,
  Sparkles,
  Target,
  Twitter,
  Users,
  type LucideIcon,
} from "lucide-react";

import { Container, Eyebrow } from "@/components/layout/primitives";
import { CTALayout } from "@/components/layout/templates";
import { CmsMedia } from "@/components/media/cms-media";
import { StructuredData } from "@/components/seo/structured-data";
import { SiteBreadcrumbs } from "@/components/shell/breadcrumbs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/status";
import type { SiteConfigurationRow } from "@/types/database";
import type { PublicTeamMember } from "@/lib/team/public-team";
import type { PublicFounderProfile } from "@/lib/founder/public-founder";
import { cn } from "@/lib/utils";

import styles from "./team-page.module.css";

interface TeamPageProps {
  readonly founder: PublicFounderProfile | null;
  readonly members: readonly PublicTeamMember[];
  readonly settings: SiteConfigurationRow | null;
}

interface Principle {
  readonly description: string;
  readonly icon: LucideIcon;
  readonly title: string;
}

const culturePrinciples: readonly Principle[] = [
  {
    title: "Engineering excellence",
    description:
      "We treat architecture, accessibility, performance, and maintainability as one connected quality system.",
    icon: Braces,
  },
  {
    title: "Continuous learning",
    description:
      "We question assumptions, study emerging tools, and adopt them only when they improve the work responsibly.",
    icon: Lightbulb,
  },
  {
    title: "Ownership",
    description:
      "Clear responsibilities and visible decisions help ideas move from discovery to dependable delivery.",
    icon: Target,
  },
  {
    title: "Quality",
    description:
      "Thoughtful review, testing, documentation, and refinement are built into the process rather than saved for the end.",
    icon: BadgeCheck,
  },
  {
    title: "Innovation",
    description:
      "We combine product thinking and modern engineering to find useful, grounded ways through complex problems.",
    icon: Sparkles,
  },
  {
    title: "Client-first mindset",
    description:
      "Technology decisions stay connected to business goals, real users, operating constraints, and long-term ownership.",
    icon: Users,
  },
  {
    title: "Long-term partnerships",
    description:
      "Transparent communication and maintainable systems preserve context beyond a single release.",
    icon: HeartHandshake,
  },
] as const;

const coreValues: readonly Principle[] = [
  {
    title: "Ownership",
    description: "Take responsibility for decisions, details, and outcomes.",
    icon: Target,
  },
  {
    title: "Transparency",
    description:
      "Make progress, uncertainty, tradeoffs, and constraints clear.",
    icon: Blocks,
  },
  {
    title: "Security",
    description:
      "Consider access, validation, privacy, and operational risk early.",
    icon: ShieldCheck,
  },
  {
    title: "Innovation",
    description:
      "Use new capabilities with purpose, evidence, and human judgment.",
    icon: Bot,
  },
  {
    title: "Quality",
    description:
      "Build experiences that are coherent, resilient, and maintainable.",
    icon: Sparkles,
  },
  {
    title: "Partnership",
    description:
      "Work openly across business, product, design, and engineering.",
    icon: HeartHandshake,
  },
] as const;

function SectionHeading({
  description,
  eyebrow,
  id,
  title,
}: {
  readonly description: string;
  readonly eyebrow: string;
  readonly id: string;
  readonly title: string;
}) {
  return (
    <div className="max-w-3xl">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 id={id} className="mt-4 text-balance text-headline font-bold">
        {title}
      </h2>
      <p className="mt-5 text-lg leading-8 text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

function FounderSpotlight({
  founder,
}: {
  readonly founder: PublicFounderProfile | null;
}) {
  if (!founder) {
    return (
      <section
        id="founder"
        aria-labelledby="founder-heading"
        className="border-b py-20 sm:py-24 lg:py-30"
      >
        <Container className="max-w-[100rem]">
          <div className={styles.emptyState} role="status">
            <Users className="size-7" aria-hidden="true" />
            <div>
              <Eyebrow>Founder spotlight</Eyebrow>
              <h1 id="founder-heading" className="mt-3 text-2xl font-bold">
                Founder profile coming soon.
              </h1>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                The founder profile has not been published yet. Team and culture
                information remain available below.
              </p>
            </div>
          </div>
        </Container>
      </section>
    );
  }
  const founderLinks = [
    { label: "LinkedIn", href: founder.linkedin_url, icon: Linkedin },
    { label: "GitHub", href: founder.github_url, icon: Github },
    { label: "X", href: founder.twitter_url, icon: Twitter },
    { label: "Facebook", href: founder.facebook_url, icon: Facebook },
    { label: "Instagram", href: founder.instagram_url, icon: Instagram },
    {
      label: "Email",
      href: founder.email ? `mailto:${founder.email}` : null,
      icon: Mail,
    },
    {
      label: "Phone",
      href: founder.phone ? `tel:${founder.phone}` : null,
      icon: Phone,
    },
    { label: "Website", href: founder.portfolio_url, icon: ExternalLink },
    { label: "Resume", href: founder.resume_url, icon: ExternalLink },
  ].filter((item): item is { href: string; label: string; icon: LucideIcon } =>
    Boolean(item.href),
  );
  const expertise = [...new Set([...founder.skills, ...founder.technologies])];
  const expertiseGroups = groupFounderExpertise(expertise);
  const founderFacts = [
    { label: "Years of experience", value: founder.years_experience },
    { label: "Projects completed", value: founder.projects_completed },
    { label: "Happy clients", value: founder.happy_clients },
  ].filter(
    (item): item is { label: string; value: number } => item.value !== null,
  );

  const badgeLabel =
    founder.featured_badge ||
    founder.availability_status?.replaceAll("_", " ") ||
    "Founder";

  return (
    <section
      id="founder"
      aria-labelledby="founder-heading"
      className={styles.founderSection}
    >
      <Container className="max-w-[100rem]">
        <SiteBreadcrumbs
          className={styles.founderBreadcrumbs}
          items={[
            { label: "Home", href: "/" },
            { label: "Team", href: "/team" },
          ]}
        />
        <div className={styles.founderEditorial}>
          <header className={styles.founderIdentity}>
            <div className={styles.founderIdentityCopy}>
              <span className={styles.founderEyebrow}>Founder spotlight</span>
              <h1 id="founder-heading">{founder.full_name}</h1>
              <p className={styles.founderRole}>{founder.role_title}</p>
              {founder.location ? (
                <p className={styles.founderLocation}>
                  <MapPin className="size-4" aria-hidden="true" />
                  {founder.location}
                </p>
              ) : null}
              <p className={styles.founderIntroduction}>
                {founder.short_introduction}
              </p>
            </div>
            <div className={styles.founderPortrait}>
              {founder.coverImage ? (
                <CmsMedia
                  media={founder.coverImage}
                  decorative
                  fill
                  className={styles.founderCover}
                />
              ) : null}
              {founder.profilePhoto ? (
                <CmsMedia
                  media={founder.profilePhoto}
                  alt={
                    founder.profilePhoto.alt ??
                    `Portrait of ${founder.full_name}`
                  }
                  sizes="(min-width: 1280px) 42rem, (min-width: 768px) 52vw, 92vw"
                  className={styles.founderPhoto}
                />
              ) : (
                <div
                  className={styles.founderPhotoFallback}
                  role="img"
                  aria-label={`No portrait is available for ${founder.full_name}`}
                >
                  <span className={styles.founderMonogram}>
                    {founder.full_name
                      .split(/\s+/)
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()}
                  </span>
                  <small>Portrait not published</small>
                </div>
              )}
              <span className={styles.portraitLabel}>{badgeLabel}</span>
            </div>
          </header>

          <div className={styles.founderAbout}>
            <div className={styles.founderSectionLabel}>About me</div>
            <div>
              <FounderBiography content={founder.biography} />
              {founder.personal_quote ? (
                <blockquote className={styles.founderQuote}>
                  <span aria-hidden="true">“</span>
                  {founder.personal_quote}
                </blockquote>
              ) : null}
            </div>
          </div>

          {expertiseGroups.length ? (
            <section
              className={styles.founderExpertise}
              aria-labelledby="founder-expertise-heading"
            >
              <div className={styles.founderSectionLabel}>
                <h3 id="founder-expertise-heading">Core expertise</h3>
                <p>Capabilities and technologies from the Founder profile.</p>
              </div>
              <div className={styles.expertiseGrid}>
                {expertiseGroups.map((group) => (
                  <article key={group.label}>
                    <h4>{group.label}</h4>
                    <ul>
                      {group.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </section>
          ) : null}

          {founderFacts.length ? (
            <dl
              className={styles.founderMetrics}
              aria-label="Founder experience"
            >
              {founderFacts.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}+</dd>
                </div>
              ))}
            </dl>
          ) : null}

          {founder.vision_statement || founder.mission_statement ? (
            <section
              className={styles.directionGrid}
              aria-label="Founder direction"
            >
              {founder.vision_statement ? (
                <article>
                  <Target aria-hidden="true" />
                  <span>Vision</span>
                  <h3>{founder.vision_statement}</h3>
                </article>
              ) : null}
              {founder.mission_statement ? (
                <article>
                  <Sparkles aria-hidden="true" />
                  <span>Mission</span>
                  <h3>{founder.mission_statement}</h3>
                </article>
              ) : null}
            </section>
          ) : null}

          {founder.certifications.length ? (
            <section
              className={styles.founderCertifications}
              aria-labelledby="founder-certifications-heading"
            >
              <h3 id="founder-certifications-heading">Certifications</h3>
              <ul>
                {founder.certifications.map((item) => (
                  <li key={item}>
                    <BadgeCheck aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {founderLinks.length ? (
            <section
              className={styles.founderConnect}
              aria-labelledby="founder-connect-heading"
            >
              <div>
                <span>Connect with me</span>
                <h3 id="founder-connect-heading">
                  Let’s start a conversation.
                </h3>
              </div>
              <div className={styles.founderSocials}>
                {founderLinks.map(({ label, href, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel={href.startsWith("http") ? "noreferrer" : undefined}
                    aria-label={`${label} for ${founder.full_name}`}
                  >
                    <Icon aria-hidden="true" />
                    <span>{label}</span>
                  </a>
                ))}
              </div>
            </section>
          ) : null}

          <section
            className={styles.founderCta}
            aria-labelledby="founder-cta-heading"
          >
            <div>
              <span>Work together</span>
              <h3 id="founder-cta-heading">
                Let’s build something amazing together.
              </h3>
              <p>
                Have a project in mind or want to work together? I’d love to
                hear from you.
              </p>
            </div>
            <Button asChild size="lg" variant="secondary">
              <a
                href={founder.cta_url || "/contact#contact-form"}
                target={
                  founder.cta_url?.startsWith("http") ? "_blank" : undefined
                }
                rel={
                  founder.cta_url?.startsWith("http") ? "noreferrer" : undefined
                }
              >
                {founder.cta_label || "Book a Consultation"}
                <MoveUpRight aria-hidden="true" />
              </a>
            </Button>
          </section>
        </div>
      </Container>
    </section>
  );
}

function FounderBiography({ content }: { readonly content: string }) {
  const blocks = content.trim().split(/\n{2,}/);
  return (
    <div className={styles.founderBiography}>
      {blocks.map((block, index) => {
        const lines = block.split("\n");
        if (block.startsWith("## "))
          return (
            <h3 key={`${index}-${block}`} className="text-xl font-semibold">
              {block.slice(3)}
            </h3>
          );
        if (block.startsWith("> "))
          return (
            <blockquote
              key={`${index}-${block}`}
              className="border-l-2 pl-5 italic"
            >
              {block.slice(2)}
            </blockquote>
          );
        if (lines.every((line) => line.startsWith("- ")))
          return (
            <ul key={`${index}-${block}`} className="list-disc space-y-2 pl-5">
              {lines.map((line, lineIndex) => (
                <li key={`${lineIndex}-${line}`}>{line.slice(2)}</li>
              ))}
            </ul>
          );
        return (
          <p key={`${index}-${block}`} className="whitespace-pre-line">
            {block}
          </p>
        );
      })}
    </div>
  );
}

function groupFounderExpertise(items: readonly string[]) {
  const groups = [
    {
      label: "Engineering",
      match: /develop|engineer|architect|api|full.?stack|web/i,
      items: [] as string[],
    },
    {
      label: "Product",
      match: /product|saas|design|ui|ux|strategy|consult/i,
      items: [] as string[],
    },
    {
      label: "AI & automation",
      match: /\bai\b|automat|agent|machine|llm/i,
      items: [] as string[],
    },
    { label: "Technology", match: /.*/, items: [] as string[] },
  ];
  for (const item of items) {
    const group = groups.find((candidate) => candidate.match.test(item));
    group?.items.push(item);
  }
  return groups.filter((group) => group.items.length);
}

function MemberLinks({ member }: { readonly member: PublicTeamMember }) {
  const links = [
    { href: member.linkedin_url, label: "LinkedIn", icon: Linkedin },
    { href: member.github_url, label: "GitHub", icon: Github },
    { href: member.portfolio_url, label: "Website", icon: ExternalLink },
    {
      href: member.email ? `mailto:${member.email}` : null,
      label: "Email",
      icon: Mail,
    },
  ].filter((item): item is { href: string; label: string; icon: LucideIcon } =>
    Boolean(item.href),
  );

  if (!links.length) return null;
  return (
    <div
      className="mt-6 flex flex-wrap gap-2 border-t pt-5"
      aria-label={`${member.name} links`}
    >
      {links.map(({ href, label, icon: Icon }) => (
        <a
          key={label}
          href={href}
          target={href.startsWith("http") ? "_blank" : undefined}
          rel={href.startsWith("http") ? "noreferrer" : undefined}
          className="focus-ring inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label={`${label} for ${member.name}`}
        >
          <Icon className="size-4" aria-hidden="true" />
          {label}
        </a>
      ))}
    </div>
  );
}

function TeamMemberCard({
  member,
  index,
}: {
  readonly index: number;
  readonly member: PublicTeamMember;
}) {
  return (
    <article
      id={`member-${member.slug}`}
      className={cn(
        styles.memberCard,
        member.featured && styles.featuredMember,
      )}
      style={{ "--member-index": index } as CSSProperties}
    >
      <div className={styles.memberPortrait}>
        {member.profileMedia ? (
          <CmsMedia
            media={member.profileMedia}
            alt={member.profileMedia.alt ?? `Portrait of ${member.name}`}
            sizes="(min-width: 1280px) 28vw, (min-width: 768px) 44vw, 92vw"
            className="size-full object-cover"
          />
        ) : (
          <div
            className={styles.memberFallback}
            role="img"
            aria-label={`Portrait placeholder for ${member.name}`}
          >
            <span>
              {member.name
                .split(/\s+/)
                .map((part) => part[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}
            </span>
          </div>
        )}
        {member.featured ? (
          <Badge className="absolute left-5 top-5">Featured</Badge>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        {member.department ? (
          <Eyebrow className="text-[.68rem]">{member.department}</Eyebrow>
        ) : null}
        <h3 className="mt-3 text-2xl font-bold tracking-tight">
          {member.name}
        </h3>
        <p className="mt-1 text-sm font-semibold text-muted-foreground">
          {member.role}
        </p>
        <p className="mt-5 flex-1 text-sm leading-7 text-muted-foreground">
          {member.short_bio}
        </p>
        {member.skills.length ? (
          <ul
            className="mt-6 flex flex-wrap gap-2"
            aria-label={`${member.name} skills`}
          >
            {member.skills.map((skill) => (
              <li
                key={skill}
                className="rounded-full border bg-muted/30 px-2.5 py-1 text-xs font-medium"
              >
                {skill}
              </li>
            ))}
          </ul>
        ) : null}
        <MemberLinks member={member} />
      </div>
    </article>
  );
}

function TeamGrid({ members }: Pick<TeamPageProps, "members">) {
  return (
    <section
      id="team-members"
      aria-labelledby="team-members-heading"
      className="border-b bg-muted/[0.12] py-20 sm:py-24 lg:py-30"
    >
      <Container className="max-w-[100rem]">
        <SectionHeading
          eyebrow="Meet our team"
          id="team-members-heading"
          title="Different disciplines. One shared standard."
          description="Published team profiles appear directly from the Team CMS. Featured members lead the sequence, followed by the deliberate display order maintained by the team."
        />
        {members.length ? (
          <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {members.map((member, index) => (
              <TeamMemberCard key={member.id} member={member} index={index} />
            ))}
          </div>
        ) : (
          <div className={styles.emptyState} role="status">
            <Users className="size-7" aria-hidden="true" />
            <div>
              <h3 className="text-lg font-semibold">
                No team members have been published yet.
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                The founder spotlight remains available while additional
                profiles move through the publishing workflow.
              </p>
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}

function CultureSection() {
  return (
    <section
      aria-labelledby="culture-heading"
      className="border-b py-20 sm:py-24 lg:py-30"
    >
      <Container className="max-w-[100rem]">
        <div className="grid gap-12 lg:grid-cols-[.7fr_1.3fr] lg:gap-16">
          <SectionHeading
            eyebrow="Company culture"
            id="culture-heading"
            title="The environment shapes the quality of the work."
            description="Our culture is designed around curiosity, responsibility, and collaboration—not ceremony for its own sake."
          />
          <ul className={styles.cultureGrid}>
            {culturePrinciples.map(
              ({ title, description, icon: Icon }, index) => (
                <li key={title} className={styles.cultureCard}>
                  <div className="flex items-center justify-between gap-4">
                    <span className="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[.62rem] tracking-[.14em] text-muted-foreground">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-7 text-lg font-semibold">{title}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {description}
                  </p>
                </li>
              ),
            )}
          </ul>
        </div>
      </Container>
    </section>
  );
}

function ValuesSection() {
  return (
    <section
      aria-labelledby="values-heading"
      className="border-b bg-primary py-20 text-primary-foreground sm:py-24 lg:py-30"
    >
      <Container className="max-w-[100rem]">
        <SectionHeading
          eyebrow="Core values"
          id="values-heading"
          title="Principles that survive changing tools."
          description="These values guide how we communicate, make tradeoffs, and protect the long-term quality of each engagement."
        />
        <ul className="mt-12 grid gap-px overflow-hidden rounded-3xl border border-primary-foreground/15 bg-primary-foreground/15 sm:grid-cols-2 xl:grid-cols-3">
          {coreValues.map(({ title, description, icon: Icon }) => (
            <li key={title} className={styles.valueCard}>
              <Icon className="size-6" aria-hidden="true" />
              <h3 className="mt-8 text-xl font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-primary-foreground/65">
                {description}
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export function TeamPage({ founder, members, settings }: TeamPageProps) {
  const siteUrl =
    settings?.canonical_base_url ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    "http://localhost:3000";
  const siteName = settings?.site_name ?? "Digital product studio";
  const pageUrl = new URL("/team", siteUrl).toString();
  return (
    <>
      <FounderSpotlight founder={founder} />
      <TeamGrid members={members} />
      <CultureSection />
      <ValuesSection />
      <CTALayout
        className={styles.finalCta}
        eyebrow={
          <Eyebrow className="mb-3 text-primary-foreground/60">
            Join the journey
          </Eyebrow>
        }
        title="Want to Build Amazing Products With Us?"
        description={
          <p className="max-w-2xl leading-7 text-primary-foreground/70">
            Bring us a meaningful problem to solve—or introduce yourself for
            future opportunities as the team grows.
          </p>
        }
        actions={
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" variant="secondary">
              <Link href="/contact">
                Contact Us
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button
              type="button"
              size="lg"
              variant="outline"
              disabled
              className="border-primary-foreground/25 bg-transparent text-primary-foreground"
            >
              View Careers{" "}
              <span className="text-xs opacity-65">Coming Soon</span>
            </Button>
          </div>
        }
      />
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Meet the Team at Ayeb Solutions",
          description: "The people, culture, and values behind Ayeb Solutions.",
          url: pageUrl,
          isPartOf: {
            "@type": "WebSite",
            name: siteName,
            url: siteUrl,
          },
          about: {
            "@type": "Organization",
            name: siteName,
            url: siteUrl,
          },
        }}
      />
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: siteName,
          url: siteUrl,
          email: settings?.contact_email,
          founder: founder
            ? {
                "@type": "Person",
                name: founder.full_name,
                jobTitle: founder.role_title,
                url: `${pageUrl}#founder`,
              }
            : undefined,
        }}
      />
      {founder ? (
        <StructuredData
          data={{
            "@context": "https://schema.org",
            "@type": "Person",
            name: founder.full_name,
            jobTitle: founder.role_title,
            description: founder.short_introduction,
            worksFor: {
              "@type": "Organization",
              name: siteName,
              url: siteUrl,
            },
            url: `${pageUrl}#founder`,
            email: founder.email ?? undefined,
            image: founder.profilePhoto?.secure_url,
            homeLocation: founder.location
              ? { "@type": "Place", name: founder.location }
              : undefined,
            knowsAbout: [...founder.skills, ...founder.technologies],
            sameAs: [
              founder.linkedin_url,
              founder.github_url,
              founder.twitter_url,
              founder.facebook_url,
              founder.instagram_url,
              founder.portfolio_url,
            ].filter((url): url is string => Boolean(url)),
          }}
        />
      ) : null}
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: siteUrl,
            },
            { "@type": "ListItem", position: 2, name: "Team", item: pageUrl },
          ],
        }}
      />
    </>
  );
}
