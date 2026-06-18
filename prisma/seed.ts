import { PrismaClient } from "@prisma/client";
import { calculateOpportunityScore, generateOpportunityNotes } from "../lib/scoring";
import { ProspectStatus } from "../lib/status";

process.env.DATABASE_URL ??= "file:./data/prospectos.db";

const prisma = new PrismaClient();

const towns = ["Reading", "North Reading", "Wilmington", "Danvers", "Burlington", "Wakefield", "Andover"];
const niches = ["HVAC", "Plumbing", "Electrical", "Roofing", "Dentists", "Chiropractors", "Physical Therapy", "Gyms", "Salons"];
const statuses: ProspectStatus[] = [
  "RESEARCHING",
  "NOT_CONTACTED",
  "CALLED",
  "EMAILED",
  "TEXTED",
  "FOLLOW_UP_NEEDED",
  "DISCOVERY_SCHEDULED",
  "PROPOSAL_SENT",
  "WON",
  "LOST"
];

const names = [
  "Summit", "Bay State", "North Star", "Heritage", "Maple", "Prime", "Cedar", "Elm", "Patriot", "Beacon",
  "Stoneham", "Ironwood", "Evergreen", "Main Street", "Riverbend", "Metro", "Crown", "Reliable", "Union", "Middlesex",
  "Bright", "Anchor", "Oak Hill", "True North", "Apex", "Cornerstone", "Blue Line", "Granite", "Village", "Commonwealth"
];

function auditFor(index: number) {
  const hasWebsite = index % 7 !== 0;
  const audit = {
    hasWebsite,
    contactForm: hasWebsite && index % 3 !== 0,
    bookingSystem: hasWebsite && index % 4 === 0,
    testimonials: hasWebsite && index % 5 !== 0,
    reviewSection: hasWebsite && index % 2 === 0,
    chatWidget: hasWebsite && index % 6 === 0,
    mobileFriendly: hasWebsite && index % 4 !== 1
  };
  return audit;
}

async function main() {
  await prisma.timelineEvent.deleteMany();
  await prisma.outreach.deleteMany();
  await prisma.note.deleteMany();
  await prisma.task.deleteMany();
  await prisma.websiteAudit.deleteMany();
  await prisma.prospect.deleteMany();

  for (let i = 0; i < 30; i += 1) {
    const town = towns[i % towns.length];
    const niche = niches[i % niches.length];
    const reviewCount = 8 + ((i * 17) % 180);
    const googleRating = Number((3.6 + ((i * 7) % 14) / 10).toFixed(1));
    const audit = auditFor(i);
    const score = calculateOpportunityScore({ ...audit, reviewCount, googleRating });
    const businessName = `${names[i]} ${niche === "Dentists" ? "Dental" : niche}`;

    const prospect = await prisma.prospect.create({
      data: {
        businessName,
        niche,
        town,
        phone: `(978) 555-${String(1000 + i).slice(-4)}`,
        email: `hello@${businessName.toLowerCase().replace(/[^a-z0-9]+/g, "")}.com`,
        website: audit.hasWebsite ? `https://${businessName.toLowerCase().replace(/[^a-z0-9]+/g, "")}.com` : null,
        address: `${100 + i} Main St, ${town}, MA`,
        googleRating,
        reviewCount,
        ownerName: ["Alex", "Taylor", "Morgan", "Jordan", "Casey", "Riley"][i % 6],
        status: statuses[i % statuses.length],
        opportunityScore: score,
        notes: i % 2 === 0 ? "Potential fit for appointment automation and review follow-up." : "Needs more research before outreach.",
        nextAction:
          i % 5 === 4
            ? null
            : i % 3 === 0
              ? "Call owner about booking automation"
              : i % 3 === 1
                ? "Send follow-up email with audit"
                : "Review website and prep pitch",
        nextActionDate: i % 5 === 4 ? null : new Date(Date.now() + ((i % 7) - 2) * 24 * 60 * 60 * 1000),
        audit: {
          create: {
            ...audit,
            opportunityNotes: generateOpportunityNotes({ ...audit, reviewCount, googleRating })
          }
        },
        notesList: {
          create: [
            {
              content: i % 2 === 0 ? "Website has visible friction around conversion paths." : "Check owner and preferred contact channel.",
              tags: i % 2 === 0 ? "website issues, ideas" : "owner info, research"
            }
          ]
        },
        outreach: i % 3 === 0 ? {
          create: {
            method: "CALL",
            result: i % 6 === 0 ? "Owner unavailable" : "Receptionist answered",
            notes: "Try a late morning follow-up."
          }
        } : undefined,
        tasks: {
          create: {
            title: i % 3 === 0 ? "Call owner" : "Review website",
            dueDate: new Date(Date.now() + (i + 1) * 24 * 60 * 60 * 1000),
            notes: "Prioritize quick win automation angles."
          }
        },
        timeline: {
          create: {
            type: "created",
            title: "Prospect added",
            body: "Imported from seed prospect list."
          }
        }
      }
    });

    if (i % 5 === 0) {
      await prisma.timelineEvent.create({
        data: {
          prospectId: prospect.id,
          type: "note",
          title: "Research note added",
          body: "Look for missed-call text-back or booking automation opportunity."
        }
      });
    }
  }
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
