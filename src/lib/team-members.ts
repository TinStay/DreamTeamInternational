/**
 * The people on the About page's team section (`components/about-page-view.tsx`), in the order they appear. All three
 * share one title; `brings` is the background each adds to it (the owner's words, 22-12-2026).
 * `linkedin` is each person's own profile (from the owner, 26-12-2026). Without one the LinkedIn badge is drawn
 * without a link, so nobody is sent to LinkedIn's front page.
 */
export type TeamMember = {
  name: string;
  role: string;
  /** The experience they bring, after "Brings". */
  brings: string;
  bio: string;
  linkedin?: string;
  photo?: string;
};

const ROLE = "Managing Partner & Creative Director";

export const TEAM_MEMBERS: TeamMember[] = [
  {
    name: "Stoyan",
    role: ROLE,
    brings: "business development and partnerships",
    bio: "Works with clients and partners, and makes sure each video starts from what the business needs it to do.",
    linkedin: "https://www.linkedin.com/in/stoyanyanchev/",
    photo: "/team/stoyan.jpg",
  },
  {
    name: "Martin",
    role: ROLE,
    brings: "IT and programming",
    bio: "Looks after the technology: the AI agents we work with and the platform where you follow your project.",
    linkedin: "https://www.linkedin.com/in/martin-staykov/",
    photo: "/team/martin.jpg",
  },
  {
    name: "Simeon",
    role: ROLE,
    brings: "editing and filmmaking",
    bio: "Brings the filmmaker's eye: how a story is told, how scenes fit together and how the final cut feels.",
    linkedin: "https://www.linkedin.com/in/simeonradkov/",
    photo: "/team/simeon.jpg",
  },
];
