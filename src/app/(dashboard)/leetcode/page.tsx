import { getUserProfile } from "@/actions/user";
import { getLeetCodeStats } from "@/actions/leetcode";
import { LeetCodeView } from "@/features/leetcode/components/LeetCodeView";

export const metadata = {
  title: "LeetCode Stats - Developer Productivity Hub",
  description: "Track your solved coding challenges and practice achievements.",
};

export default async function LeetCodePage() {
  const profile = await getUserProfile();
  const leetcodeUsername = profile?.leetcodeUsername;

  let leetcodeStats = null;
  if (leetcodeUsername) {
    leetcodeStats = await getLeetCodeStats(leetcodeUsername);
  }

  return (
    <div className="container py-6 max-w-6xl mx-auto">
      <LeetCodeView 
        initialUsername={leetcodeUsername} 
        initialStats={leetcodeStats} 
      />
    </div>
  );
}
