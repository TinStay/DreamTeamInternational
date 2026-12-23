/** Links a client pastes (a shared folder, an example film), told apart from the words around them. Without https a link
 * needs www or a path (`we.tl/t-abc`), or every file name (`logo.ai`, `brief.pdf`) would read as a website. */
const WEB_LINK = /^(?:https?:\/\/[^\s/.]+(?:\.[^\s/.]+)+\S*|www\.(?:[\w-]+\.)+[a-z]{2,}(?:\/\S*)?|(?:[\w-]+\.)+[a-z]{2,}\/\S+)$/i;

/** The address to open for one word, or `null` when it is not a web link. Only http(s) ever comes out of it. */
export function linkHref(word: string): string | null {
  const bare = word.replace(/[),.;]+$/, "");
  if (!WEB_LINK.test(bare)) return null;
  return /^https?:\/\//i.test(bare) ? bare : `https://${bare}`;
}

export const hasLink = (text: string) => text.split(/[\s,]+/).some((word) => linkHref(word) !== null);
