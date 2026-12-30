import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { displayNameOf, signInName } from "./display-name";

/** A stand-in for the one query the helper makes: profiles → full_name of one id. */
const withProfile = (answer: () => Promise<{ data: { full_name: string | null } | null }>) =>
  ({ from: () => ({ select: () => ({ eq: () => ({ maybeSingle: answer }) }) }) }) as unknown as SupabaseClient;

const emailUser = { id: "u1", email: "plan3012@example.com", user_metadata: {} };
const googleUser = { id: "u2", email: "ana@example.com", user_metadata: { full_name: "Ana Google" } };

describe("displayNameOf", () => {
  it("uses the name on the profile, before anything the sign-in account says", async () => {
    expect(await displayNameOf(withProfile(async () => ({ data: { full_name: " Plan Tester " } })), emailUser)).toBe("Plan Tester");
    expect(await displayNameOf(withProfile(async () => ({ data: { full_name: "Ana Petrova" } })), googleUser)).toBe("Ana Petrova");
  });

  it("falls back to the sign-in name, then to the first part of a client's email", async () => {
    expect(await displayNameOf(withProfile(async () => ({ data: { full_name: null } })), googleUser)).toBe("Ana Google");
    expect(await displayNameOf(withProfile(async () => ({ data: null })), emailUser)).toBe("plan3012");
  });

  it("never signs a team reply with the first part of an email address", async () => {
    expect(await displayNameOf(withProfile(async () => ({ data: { full_name: "" } })), emailUser, { team: true })).toBe("");
    expect(await displayNameOf(withProfile(async () => ({ data: { full_name: "Stoyan Yanchev" } })), emailUser, { team: true })).toBe("Stoyan Yanchev");
  });

  it("keeps the sign-in name when the profile cannot be read", async () => {
    const broken = withProfile(async () => {
      throw new Error("offline");
    });
    expect(await displayNameOf(broken, googleUser)).toBe("Ana Google");
    expect(signInName(emailUser)).toBe("plan3012");
  });
});
